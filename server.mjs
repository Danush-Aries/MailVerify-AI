import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {makeVerifier} from './mailbox.mjs';
const files=new Map([['/','index.html'],['/index.html','index.html'],['/core.mjs','core.mjs'],['/app.mjs','app.mjs']]);
export function makeServer({key,limit=100,request=fetch}={}){
  const verify=makeVerifier({key,limit,request});
  return createServer(async(req,res)=>{
    const json=(status,value)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(value))};
    const port=req.socket.localPort;
    const host='127.0.0.1:'+port;
    if(req.headers.host!==host) return json(403,{error:'Invalid host'});
    if(req.url==='/api/status'&&req.method==='GET') return json(200,{available:!!key,limit});
    if(req.url==='/api/verify'&&req.method==='POST'){
      if(req.headers.origin!=='http://'+host||req.headers['content-type']!=='application/json')return json(403,{error:'Same-origin JSON only'});
      try{
        let body='';
        for await(const chunk of req){body+=chunk;if(body.length>4096)return json(413,{error:'Too large'});}
        const {email,consent}=JSON.parse(body);
        if(consent!==true)return json(403,{error:'Consent required'});
        return json(200,{result:await verify(email,true)});
      }catch{return json(400,{error:'Invalid request'});}
    }
    if(req.method!=='GET'||!files.has(req.url))return json(404,{error:'Not found'});
    try{const file=files.get(req.url);const data=await readFile(new URL(file,import.meta.url));res.writeHead(200,{'Content-Type':file.endsWith('.html')?'text/html; charset=utf-8':'text/javascript; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(data);}catch{return json(500,{error:'Static file unavailable'});}
  });
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const limit=Number(process.env.MAILVERIFY_MAX_CHECKS||100);
  if(!Number.isInteger(limit)||limit<1||limit>1000)throw Error('MAILVERIFY_MAX_CHECKS must be 1–1000');
  makeServer({key:process.env.ZEROBOUNCE_API_KEY,limit}).listen(8787,'127.0.0.1',()=>console.log('MailVerify: http://127.0.0.1:8787'));
}

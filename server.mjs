import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {makeVerifier} from './mailbox.mjs';
const files=new Map([['/','index.html'],['/index.html','index.html'],['/core.mjs','core.mjs'],['/app.mjs','app.mjs']]);
export function makeServer({host,port=25,sender,domains=[],limit=100,request}={}){
 const verify=makeVerifier({host,port,sender,domains,limit,request});
 return createServer(async(req,res)=>{
  const json=(status,value)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(value))};
  const authority='127.0.0.1:'+req.socket.localPort;
  if(req.headers.host!==authority)return json(403,{error:'Invalid host'});
  if(req.url==='/api/status'&&req.method==='GET')return json(200,{available:!!(host&&sender&&domains.length),limit});
  if(req.url==='/api/verify'&&req.method==='POST'){
   if(req.headers.origin!=='http://'+authority||req.headers['content-type']!=='application/json')return json(403,{error:'Same-origin JSON only'});
   try{let body='';for await(const chunk of req){body+=chunk;if(body.length>4096)return json(413,{error:'Too large'});}
   const {email,consent}=JSON.parse(body);if(consent!==true)return json(403,{error:'Consent required'});
   return json(200,{result:await verify(email,true)});}catch{return json(400,{error:'Invalid request'});}
  }
  if(req.method!=='GET'||!files.has(req.url))return json(404,{error:'Not found'});
  try{const file=files.get(req.url),data=await readFile(new URL(file,import.meta.url));res.writeHead(200,{'Content-Type':file.endsWith('.html')?'text/html; charset=utf-8':'text/javascript; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(data);}catch{return json(500,{error:'Static file unavailable'});}
 });
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const limit=Number(process.env.MAILVERIFY_MAX_CHECKS||100),port=Number(process.env.MAILVERIFY_SMTP_PORT||25);
 if(!Number.isInteger(limit)||limit<1||limit>1000||!Number.isInteger(port)||port<1||port>65535)throw Error('Invalid limits');
 makeServer({host:process.env.MAILVERIFY_SMTP_HOST,port,sender:process.env.MAILVERIFY_SENDER,domains:(process.env.MAILVERIFY_AUTHORIZED_DOMAINS||'').split(',').map(x=>x.trim()).filter(Boolean),limit}).listen(8787,'127.0.0.1',()=>console.log('MailVerify: http://127.0.0.1:8787'));
}

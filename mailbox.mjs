import {createConnection} from 'node:net';
import {createInterface} from 'node:readline';
import {domainOf} from './core.mjs';

export function classify({code,text}){
  if(code===250||code===251)return ['SMTP accepted','Recipient accepted; mailbox existence and delivery not guaranteed'];
  if(code===550&&/^5\.1\.1(?:\s|$)/.test(text))return ['Invalid / undeliverable','Authorized server reports mailbox not found (5.1.1)'];
  return ['Unknown','SMTP did not establish mailbox status ('+code+')'];
}
export async function probe({host,port=25,sender,email,timeout=8000}){
  if(!domainOf(sender)||!domainOf(email))throw Error('Invalid address');
  const socket=createConnection({host,port});
  const reader=createInterface({input:socket,crlfDelay:Infinity});
  const lines=reader[Symbol.asyncIterator]();
  socket.on('error',()=>reader.close());
  const timer=setTimeout(()=>socket.destroy(),timeout);
  async function reply(){
    let code=0;for(let i=0;i<50;i++){
      const next=await lines.next();if(next.done)throw Error('SMTP closed');
      const m=/^(\d{3})([ -])(.*)$/.exec(next.value);if(!m||next.value.length>2048)throw Error('Invalid SMTP response');
      if(code&&code!==Number(m[1]))throw Error('Inconsistent SMTP response');code=Number(m[1]);
      if(m[2]===' ')return {code,text:m[3]};
    }throw Error('Too many reply lines');
  }
  async function cmd(line){socket.write(line+'\r\n');return reply();}
  try{
    if((await reply()).code!==220)throw Error('No greeting');
    if((await cmd('EHLO '+domainOf(sender))).code!==250)throw Error('EHLO rejected');
    if((await cmd('MAIL FROM:<'+sender+'>')).code!==250)throw Error('Sender rejected');
    const result=classify(await cmd('RCPT TO:<'+email+'>'));
    await cmd('RSET');await cmd('QUIT');return result;
  }finally{clearTimeout(timer);reader.close();socket.destroy();}
}
export function makeVerifier({host,port=25,sender,domains=[],limit=100,request=probe}={}){
  const allowed=new Set(domains.map(x=>x.toLowerCase()));let used=0,busy=false,last=0;const cache=new Map();
  return async (email,consent=false)=>{
    if(typeof email!=='string'||!domainOf(email))return ['Invalid syntax','Unsupported or malformed address'];
    if(!consent||!host||!domainOf(sender||'')||!allowed.has(domainOf(email)))return ['Unknown','SMTP requires a configured server and an authorized recipient domain'];
    if(cache.has(email))return cache.get(email);
    if(busy||used>=limit||Date.now()-last<1000)return ['Unknown','Local rate or session limit reached'];
    used++;busy=true;last=Date.now();
    try{const result=await request({host,port,sender,email});cache.set(email,result);return result;}
    catch{return ['Unknown','SMTP unavailable, blocked or timed out'];}
    finally{busy=false;}
  };
}

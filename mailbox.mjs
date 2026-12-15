import {domainOf} from './core.mjs';

export function classify(data) {
  switch(data?.status) {
    case 'valid': return ['Likely deliverable','Provider reports valid; delivery not guaranteed'];
    case 'invalid': return ['Invalid / undeliverable','Provider reports invalid'];
    case 'catch-all': return ['Risky','Catch-all; individual mailbox unconfirmed'];
    case 'spamtrap': case 'abuse': case 'do_not_mail': return ['Risky','Provider recommends against sending'];
    default: return ['Unknown','Provider could not confirm deliverability'];
  }
}
export function makeVerifier({key,limit=100,request=fetch}={}) {
  let used=0, busy=false;
  const cache=new Map();
  return async (address,consent=false)=>{
    if(!consent || !key) return ['Unknown','Provider key and explicit consent required'];
    if(typeof address!=='string'||!domainOf(address)) return ['Invalid syntax','Unsupported or malformed address'];
    if(cache.has(address)) return cache.get(address);
    if(busy || used>=limit) return ['Unknown','Local request limit reached or busy'];
    used++; busy=true;
    try {
      const url=new URL('https://api.zerobounce.net/v2/validate');
      url.searchParams.set('api_key',key);url.searchParams.set('email',address);
      const r=await request(url,{signal:AbortSignal.timeout(25000),redirect:'error'});
      if(!r.ok) return ['Unknown','Verification provider HTTP '+r.status];
      const result=classify(await r.json()); cache.set(address,result);return result;
    } catch {return ['Unknown','Verification provider unavailable or timed out']}
    finally {busy=false;}
  };
}

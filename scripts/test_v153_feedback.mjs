import {bindCoordinator} from './fixtures/pmm_coordinator.mjs';
import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
if(!globalThis.crypto)globalThis.crypto=webcrypto;

function makeKV(){
 const memory=new Map();
 return {
  memory,
  async get(key,format){const value=memory.get(key);if(value==null)return null;return format==='json'?JSON.parse(value):value;},
  async put(key,value){memory.set(key,String(value));},
  async delete(key){memory.delete(key);},
  async getWithMetadata(key){const value=memory.get(key);return value==null?null:{value,metadata:{contentType:'image/png'}};},
  async list({prefix='',limit=1000,cursor}={}){
   const all=[...memory.keys()].filter(k=>k.startsWith(prefix)).sort();
   const offset=cursor?Number(cursor):0;const keys=all.slice(offset,offset+limit).map(name=>({name}));
   const next=offset+keys.length;return {keys,cursor:next<all.length?String(next):undefined,list_complete:next>=all.length};
  }
 };
}

for(const file of ['worker.js','cloudflare-dashboard-single-file.js']){
 const {default:app,PmmWriteCoordinator}=await import('../online-content/'+file+'?feedback-test');
 const kv=makeKV();
 const env={PMM_CONTENT:kv,PMM_ADMIN_PASSWORD:'FEEDBACK-TEST-ADMIN-PASSWORD-ONLY',PMM_SESSION_SECRET:'FEEDBACK-TEST-SESSION-SECRET-ONLY-0123456789'};
 bindCoordinator(env,PmmWriteCoordinator);
 const origin='https://test.example';let cookie='';
 const request=(path,{method='GET',body,contentType='application/json',headers={}}={})=>app.fetch(new Request(origin+path,{method,headers:{origin:headers.origin===undefined?origin:headers.origin,...(cookie?{cookie}:{}),...(contentType?{'content-type':contentType}:{}),...Object.fromEntries(Object.entries(headers).filter(([k])=>k!=='origin'))},body}),env);
 const submit=(payload,ip='198.51.100.10')=>request('/api/feedback',{method:'POST',contentType:'text/plain;charset=UTF-8',headers:{origin:'null','cf-connecting-ip':ip},body:JSON.stringify({...payload,formStartedAt:Date.now()-2500})});
 let res=await request('/api/feedback',{method:'OPTIONS',body:undefined,contentType:null,headers:{origin:'null'}});
 assert.equal(res.status,204);assert.equal(res.headers.get('access-control-allow-origin'),'*');
 const originalManifest={schema:1,revision:12,updatedAt:null,items:[{id:'existing-session',section:'see_god',title:'جلسه ۱۹'}]};
 await kv.put('manifest-v1',JSON.stringify(originalManifest));
 res=await submit({type:'suggestion',subject:'بهبود متن',name:'کاربر آزمایشی',contact:'test@example.com',message:'لطفاً فهرست موضوعی جلسات را اضافه کنید.',consent:true,website:''});
 assert.equal(res.status,201);assert.equal(res.headers.get('access-control-allow-origin'),'*');
 const accepted=await res.json();assert.equal(accepted.ok,true);assert.ok(accepted.id);
 const feedbackKeys=[...kv.memory.keys()].filter(k=>k.startsWith('feedback:item:'));assert.equal(feedbackKeys.length,1);
 const stored=JSON.parse(kv.memory.get(feedbackKeys[0]));assert.equal(stored.id,accepted.id);assert.equal(stored.status,'new');assert.equal(stored.type,'suggestion');assert.equal(stored.contact,'test@example.com');assert.equal(stored.website,undefined);assert.equal(stored.formStartedAt,undefined);assert.equal(JSON.stringify(stored).includes('198.51.100.10'),false);
 assert.deepEqual(await kv.get('manifest-v1','json'),originalManifest,'feedback must never mutate the public content manifest');
 res=await submit({type:'criticism',message:'این پیام بدون تأیید نباید ثبت شود.',consent:false},'198.51.100.11');assert.equal(res.status,400);
 res=await submit({type:'issue',message:'این پیام راه تماس نامعتبر دارد.',contact:'not-an-email',consent:true},'198.51.100.12');assert.equal(res.status,400);
 res=await submit({type:'other',message:'ربات آزمایشی',consent:true,website:'https://spam.invalid'},'198.51.100.13');assert.equal(res.status,200);assert.equal((await res.json()).ok,true);assert.equal([...kv.memory.keys()].filter(k=>k.startsWith('feedback:item:')).length,1);
 res=await submit({type:'other',message:'متن کوتاه',consent:true,formStartedAt:Date.now()},'198.51.100.14');assert.equal(res.status,400);
 // Three messages per IP per ten-minute bucket are accepted; the fourth is rejected.
 for(let i=0;i<3;i++){res=await submit({type:'issue',message:'گزارش آزمایشی شماره '+i,consent:true},'203.0.113.77');assert.equal(res.status,201);}
 res=await submit({type:'issue',message:'ارسال چهارم باید محدود شود.',consent:true},'203.0.113.77');assert.equal(res.status,429);
 // Admin API is protected by the existing signed admin session.
 res=await request('/api/admin/feedback');assert.equal(res.status,401);
 res=await request('/api/login',{method:'POST',body:JSON.stringify({password:env.PMM_ADMIN_PASSWORD})});assert.equal(res.status,200);cookie=res.headers.get('set-cookie').split(';')[0];
 res=await request('/api/admin/feedback?limit=2');assert.equal(res.status,200);let page=await res.json();assert.equal(page.ok,true);assert.equal(page.items.length,2);assert.equal(page.items[0].status,'new');assert.ok(page.hasMore);
 const target=page.items[0];
 res=await request('/api/admin/feedback/status',{method:'POST',body:JSON.stringify({key:target.key,status:'reviewed',expectedUpdatedAt:target.createdAt})});assert.equal(res.status,200);let changed=await res.json();assert.equal(changed.item.status,'reviewed');assert.ok(changed.item.updatedAt);
 res=await request('/api/admin/feedback/status',{method:'POST',body:JSON.stringify({key:target.key,status:'invalid'})});assert.equal(res.status,400);
 res=await request('/api/admin/feedback?limit=100');page=await res.json();assert.equal(page.items.length,4);assert.equal(page.items.filter(x=>x.status==='reviewed').length,1);
 // Native manager-app login receives a narrow-scope bearer token; it cannot publish content.
 res=await request('/api/manager/login',{method:'POST',body:JSON.stringify({password:'wrong-password'}) ,headers:{'cf-connecting-ip':'192.0.2.9'}});assert.equal(res.status,401);
 res=await request('/api/manager/login',{method:'POST',body:JSON.stringify({password:env.PMM_ADMIN_PASSWORD}),headers:{'cf-connecting-ip':'192.0.2.10'}});assert.equal(res.status,200);const managerToken=(await res.json()).token;assert.ok(managerToken);
 res=await app.fetch(new Request(origin+'/api/admin/feedback?limit=100',{headers:{authorization:'Bearer '+managerToken}}),env);assert.equal(res.status,200);
 res=await app.fetch(new Request(origin+'/api/admin/feedback/status',{method:'POST',headers:{authorization:'Bearer '+managerToken,'content-type':'application/json'},body:JSON.stringify({key:target.key,status:'archived',expectedUpdatedAt:changed.item.updatedAt})}),env);assert.equal(res.status,200);
 res=await app.fetch(new Request(origin+'/api/admin/state',{headers:{authorization:'Bearer '+managerToken}}),env);assert.equal(res.status,403,'feedback-manager token must not access the publishing/content admin APIs');
 res=await app.fetch(new Request(origin+'/api/admin/publish',{method:'POST',headers:{authorization:'Bearer '+managerToken,'content-type':'application/json'},body:JSON.stringify({section:'towhid',title:'نباید منتشر شود',url:'https://www.aparat.com/v/test'})}),env);assert.equal(res.status,403,'feedback-manager token must never publish content');
 res=await app.fetch(new Request(origin+'/api/manager/logout',{method:'POST',headers:{authorization:'Bearer '+managerToken}}),env);assert.equal(res.status,200);
 res=await app.fetch(new Request(origin+'/api/admin/feedback',{headers:{authorization:'Bearer '+managerToken}}),env);assert.equal(res.status,401,'logged-out manager token must be revoked server-side');
 console.log('PASS '+file+': CORS, anonymous feedback, validation, honeypot, per-IP rate cap, isolated KV records, unchanged content manifest, authenticated admin list/status API and restricted native-manager bearer token.');
}

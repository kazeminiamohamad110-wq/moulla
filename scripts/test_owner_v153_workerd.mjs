import assert from 'node:assert/strict';
import { Miniflare } from 'miniflare';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
const dir=await fs.mkdtemp(path.join(os.tmpdir(),'pmm-workerd-'));
const password='SYNTHETIC-ONLY-TEST-PASSWORD-123';
const options={
 modules:true,
 script:await fs.readFile(new URL('../online-content/cloudflare-dashboard-single-file.js',import.meta.url),'utf8'),
 compatibilityDate:'2026-07-30',
 bindings:{PMM_ADMIN_PASSWORD:password,PMM_SESSION_SECRET:'SYNTHETIC-ONLY-TEST-SESSION-SECRET-1234567890'},
 kvNamespaces:{PMM_CONTENT:'synthetic-pmm-content'},
 durableObjects:{PMM_WRITE_COORDINATOR:{className:'PmmWriteCoordinator',useSQLite:true}},
 kvPersist:path.join(dir,'kv'),
 durableObjectsPersist:path.join(dir,'do')
};
const base='https://owner-content.example';
let mf=new Miniflare(options);
try{
 const original={schema:1,revision:2,updatedAt:null,items:[{id:'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa',section:'see_god',title:'Original fixture',url:'https://www.aparat.com/v/old',revision:2}]};
 const kv=await mf.getKVNamespace('PMM_CONTENT');
 await kv.put('manifest-v1',JSON.stringify(original));
 const call=(p,body,headers={})=>mf.dispatchFetch(base+p,{method:body===undefined?'GET':'POST',headers:{origin:base,'content-type':'application/json',...headers},body:body===undefined?undefined:JSON.stringify(body)});
 let res=await call('/api/login',{password});assert.equal(res.status,200);
 const owner={cookie:res.headers.get('set-cookie').split(';')[0]};
 const limited=await call('/api/manager/login',{password});assert.equal(limited.status,200);
 const token=(await limited.json()).token;
 assert.equal((await call('/api/admin/state',undefined,{cookie:'pmm_admin='+token})).status,403);
 assert.equal((await call('/api/admin/feedback',undefined,{authorization:'Bearer '+token})).status,200);
 const publish=(title,url='https://www.aparat.com/v/test',section='towhid')=>call('/api/admin/publish',{title,url,section},owner);
 assert.equal((await publish('Invalid clip','https://dl.kazeminia110.ir/Video/video-clip/video-clip1.mp4','videos')).status,400);
 assert.equal((await publish('Unknown group','https://www.aparat.com/v/test','nahj_audio')).status,400);
 const outcomes=await Promise.all([publish('Concurrent A'),publish('Concurrent B'),publish('Concurrent C')]);
 assert.deepEqual(outcomes.map(x=>x.status),[200,200,200]);
 let m=(await (await call('/api/admin/state',undefined,owner)).json()).manifest;
 assert.equal(m.revision,5);assert.deepEqual(m.items[0],original.items[0]);
 assert.deepEqual(new Set(m.items.slice(1).map(x=>x.title)),new Set(['Concurrent A','Concurrent B','Concurrent C']));
 assert.deepEqual(await (await call('/api/manifest')).json(),m);
 await mf.dispose();mf=new Miniflare(options);
 assert.equal((await publish('After restart')).status,200);
 m=(await (await call('/api/admin/state',undefined,owner)).json()).manifest;
 assert.equal(m.revision,6);assert.equal(m.items.length,5);assert.deepEqual(m.items[0],original.items[0]);
 res=await call('/api/feedback',{type:'suggestion',message:'A valid synthetic long-written feedback message',consent:true,formStartedAt:Date.now()-7200000},{'cf-connecting-ip':'192.0.2.10'});
 assert.equal(res.status,201);
 const feedbackHeaders={authorization:'Bearer '+token};
 let inbox=await call('/api/admin/feedback',undefined,feedbackHeaders);assert.equal(inbox.status,200);
 const row=(await inbox.json()).items[0];assert.ok(row);
 const status=(status,expectedUpdatedAt)=>call('/api/admin/feedback/status',{key:row.key,status,expectedUpdatedAt},feedbackHeaders);
 res=await status('reviewed',row.createdAt);assert.equal(res.status,200);
 const changed=(await res.json()).item;
 assert.equal((await status('archived',row.createdAt)).status,409);
 assert.equal((await status('archived',changed.updatedAt)).status,200);
 assert.equal((await call('/api/admin/state')).status,401);
 assert.deepEqual(await (await call('/api/manifest')).json(),m);
 console.log('PASS workerd: real SQLite Durable Object and local KV, three concurrent writes, restart, original fixture unchanged, scoped auth, long feedback and status conflict');
}finally{await mf.dispose();await fs.rm(dir,{recursive:true,force:true});}

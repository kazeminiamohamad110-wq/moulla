/* PMM owner-requested online CONTENT updates only; no executable code updates.
   Source-of-truth is HTTPS manifest loaded by the restricted Android bridge.
   No remote content is stored in localStorage, IndexedDB, or files.
   The only persisted value is the acknowledged numeric revision. */
(function(){
'use strict';
var REVISION_KEY='pmm_content_accepted_revision_v1';
var sections={
  nahj_audio:{legacy:'nahj',name:'شرح جامع صوتی نهج‌البلاغه'},
  towhid:{legacy:'towhid',name:'توحید کاربردی'},
  see_god:{legacy:'life',name:'دیدن خدا در زندگی'},
  kafi:{legacy:'kafi',name:'شرح اصول کافی'},
  videos:{legacy:'clips',name:'کلیپ‌های تصویری'},
  photo_quotes:{legacy:'gallery',name:'عکس‌نوشته'},
  guest_sentence_new:{legacy:'wisdom',name:'یک جمله مهمان مولا'}
};
var current=null,shown=false,accepted=0;
var appliedTexts=Object.create(null),appliedTextItems=[],appliedCatalog=null;
var textSections=new Set(['nahj_audio','towhid','see_god','kafi']);
var inMemoryIds=new Set();
var onlineBySection={};
Object.keys(sections).forEach(function(k){onlineBySection[k]=[]});
try{accepted=Math.max(0,parseInt(localStorage.getItem(REVISION_KEY)||'0',10)||0)}catch(_){}
var scene=document.getElementById('scene');
if(!scene)return;

var modal=document.createElement('section');
modal.id='pmm-update-dialog';modal.className='pmm-update-overlay';modal.hidden=true;
modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-labelledby','pmm-update-heading');
modal.innerHTML=
  '<div class="pmm-update-card" dir="rtl">'+
  '<div class="pmm-update-emblem" aria-hidden="true">✦</div>'+
  '<h2 id="pmm-update-heading">مطالب جدید پای منبر مولا</h2>'+
  '<p class="pmm-update-subtitle">مطالب تازه برای شما آماده شده است</p>'+
  '<div id="pmm-update-summary" class="pmm-update-summary" aria-live="polite"></div>'+
  '<p class="pmm-update-footnote">مطالب جدید به‌صورت آنلاین نمایش داده می‌شوند و فضای ذخیره‌سازی گوشی را اشغال نمی‌کنند. برای مشاهده آن‌ها اینترنت لازم است.</p>'+
  '<div class="pmm-update-actions">'+
  '<button type="button" id="pmm-update-accept" class="pmm-update-confirm">دریافت مطالب جدید</button>'+
  '<button type="button" id="pmm-update-later" class="pmm-update-later">بعداً</button>'+
  '</div></div>';
scene.appendChild(modal);
var summary=document.getElementById('pmm-update-summary');
var acceptButton=document.getElementById('pmm-update-accept');
var laterButton=document.getElementById('pmm-update-later');
var focusBefore=null;

function allowedLink(value) {
  try {
    var u=new URL(value);
    return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&
      ((u.hostname==='eitaa.com'&&/^\/(?:joinchat\/[a-zA-Z0-9]+|[a-zA-Z0-9_]+\/[0-9]+)\/?$/.test(u.pathname))||
       ((u.hostname==='aparat.com'||u.hostname==='www.aparat.com')&&/^\/v\/[a-zA-Z0-9_-]+\/?$/.test(u.pathname)));
  }catch(_){return false;}
}
// Only exact owner-hosted media may enter native media players (not random URLs).
function ownerAudioUrl(url,section){
 try{
  var u=new URL(url);
  if(u.protocol!=='https:'||u.hostname!=='dl.kazeminia110.ir'||u.port||u.username||u.password||u.search||u.hash)return false;
  if(section==='kafi')return /^\/Audio\/kafi\/(?:kafi(?: |%20)kotobe(?: |%20)arbae|kafi(?: |%20)[1-9][0-9]{0,2})\.mp3$/.test(u.pathname);
  if(section==='nahj_audio')return /^\/Audio\/nahj-al-balaghe\/tartibi\/(?:khotbe\/khotbe|name\/name|hekmat\/hekmat)(?: |%20)[A-Za-z0-9. &%]+\.mp3$/i.test(u.pathname);
  return false;
 }catch(_){return false}
}
function ownerVideoUrl(url){
 try{
  var u=new URL(url);
  return u.protocol==='https:'&&u.hostname==='dl.kazeminia110.ir'&&!u.username&&!u.password&&!u.port&&!u.search&&!u.hash&&
   /^\/Video\/video-clip\/video-clip(?: |%20)[1-9][0-9]{0,4}\.mp4$/i.test(u.pathname);
 }catch(_){return false}
}
function safePhotoUrl(value){
  try {
    var host=String(window.PMM_UPDATE_ORIGIN||'');
    if(!host)return false;
    var u=new URL(value);
    return u.protocol==='https:'&&u.origin===host&&/^\/media\/[a-f0-9-]{36}$/.test(u.pathname)&&!u.search&&!u.hash;
  }catch(_){return false;}
}
function transcriptBytes(value){var n=0;for(var c of value){var cp=c.codePointAt(0);n+=cp<128?1:cp<2048?2:cp<65536?3:4;if(n>128*1024)return n;}return n;}
function validManifest(value) {
  if(!value||value.schema!==1||!Number.isSafeInteger(value.revision)||value.revision<0||!Array.isArray(value.items)||value.items.length>3000)return false;
  var ids=new Set();
  var itemsValid=value.items.every(function(item){
    if(!item||!Object.prototype.hasOwnProperty.call(sections,item.section)||!Number.isSafeInteger(item.revision)||item.revision<1||item.revision>value.revision||typeof item.id!=='string'||!(/^[0-9a-f-]{36}$/.test(item.id))||
      ids.has(item.id)||typeof item.title!=='string'||item.title.trim().length<2||item.title.length>180)return false;
    ids.add(item.id);
    if(item.section==='guest_sentence_new'){
      return typeof item.arabic==='string'&&item.arabic.trim().length>=3&&item.arabic.length<=3500&&
             typeof item.persian==='string'&&item.persian.trim().length>=3&&item.persian.length<=3500;
    }
    if(item.section==='photo_quotes')return safePhotoUrl(item.url);
    if(item.section==='videos')return (allowedLink(item.url)||ownerVideoUrl(item.url))&&
      (!item.coverUrl||safePhotoUrl(item.coverUrl));
    if(item.section==='kafi'||item.section==='nahj_audio')
      return allowedLink(item.url)||ownerAudioUrl(item.url,item.section);
    return allowedLink(item.url);
  });
  if(!itemsValid)return false;
  if(value.transcripts===undefined)return true;
  if(!value.transcripts||typeof value.transcripts!=='object'||Array.isArray(value.transcripts))return false;
  return Object.entries(value.transcripts).every(([id,entry])=>{
    var item=value.items.find(row=>row.id===id);
    return !!item&&textSections.has(item.section)&&entry&&Number.isSafeInteger(entry.revision)&&entry.revision>=item.revision&&entry.revision<=value.revision&&typeof entry.text==='string'&&entry.text.trim()&&!entry.text.includes('\0')&&transcriptBytes(entry.text)<=128*1024;
  });
}
function faNum(n){return Number(n).toLocaleString('fa-IR')}
function bundled(item){
  if(item.section==='videos')return VIDEO_CLIPS.some(v=>v.pmmOwnerId===item.id);
  if(['towhid','see_god','kafi'].includes(item.section))return DATA[sections[item.section].legacy].some(row=>row.pmmOwnerId===item.id);
  return false;
}
function titleCounts(manifest){
  var counts={};
  manifest.items.forEach(function(item){
    if(Number(item.revision||0)>accepted&&!bundled(item))counts[item.section]=(counts[item.section]||0)+1;
  });
  var descriptions=Object.keys(counts).filter(function(k){return counts[k]>0}).map(function(k){
    return faNum(counts[k])+' مورد در «'+sections[k].name+'»';
  });
  var textCount=Object.values(manifest.transcripts||{}).filter(t=>t.revision>accepted).length;
  if(textCount)descriptions.push(faNum(textCount)+' متن جلسه جدید یا اصلاح‌شده');
  return descriptions.length?descriptions:['فهرست مطالب یا متن جلسات به‌روزرسانی شده است.'];
}
function showModal(manifest){
  if(shown)return;
  var descriptions=titleCounts(manifest);
  summary.textContent='';
  descriptions.forEach(function(line){
    var p=document.createElement('p');p.textContent='✦ '+line;summary.appendChild(p);
  });
  shown=true;focusBefore=document.activeElement;
  modal.hidden=false;acceptButton.focus({preventScroll:true});
}
function closeModal(){
  shown=false;modal.hidden=true;
  if(focusBefore&&focusBefore.isConnected)focusBefore.focus({preventScroll:true});
}
// Every new record is added to its ORIGINAL native renderer. No extra card styles.
function titleNumber(title){
  var digits=String(title).match(/(?:جلسه|شماره|خطبه|نامه|حکمت)[\s\u200c]*(?:شماره[\s\u200c]*)?([0-9۰-۹٠-٩]{1,4})(?![0-9۰-۹٠-٩])/);
  return digits?Number(digits[1].replace(/[۰-۹]/g,d=>String(d.charCodeAt(0)-1776))
   .replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-1632))):0;
}
function sameMedia(a,b){
  try{var x=new URL(a),y=new URL(b);return x.origin===y.origin&&decodeURI(x.pathname).replace(/\/$/,'')===decodeURI(y.pathname).replace(/\/$/,'')&&x.search===y.search&&x.hash===y.hash}catch(_){return a===b}
}
function appendNativeLesson(item,target){
  var records=DATA[target];
  if(!Array.isArray(records))throw Error('Native lesson catalog missing: '+target);
  if(records.some(row=>row.pmmOnlineId===item.id||row.pmmOwnerId===item.id||sameMedia(row.url,item.url)))return;
  var max=records.reduce((v,row)=>Math.max(v,Number(row.number)||0),0);
  var suggested=titleNumber(item.title);
  var number=suggested>max&&suggested<=500?suggested:max+1;
  records.push({number,title:item.title,url:item.url,source:'آنلاین',pmmOnlineId:item.id});
}
function nahjGroup(item){
  var url=String(item.url),title=String(item.title);
  if(/\/khotbe\/khotbe(?: |%20)/.test(url)||/خطبه/.test(title))return 'sermons';
  if(/\/name\/name(?: |%20)/.test(url)||/نامه/.test(title))return 'letters';
  if(/\/hekmat\/hekmat(?: |%20)/.test(url)||/حکمت/.test(title))return 'wisdoms';
  return null;
}
function appendNativeNahj(item){
  var group=nahjGroup(item);
  if(!group)throw Error('عنوان نهج البلاغه باید مشخص کند: خطبه، نامه یا حکمت.');
  var records=NAHJ_AUDIO_ITEMS[group];
  if(!Array.isArray(records))throw Error('Nahj owner audio group unavailable');
  if(records.some(row=>row.pmmOnlineId===item.id||
      (Array.isArray(NAHJ_AUDIO_PARTS[row.id])&&NAHJ_AUDIO_PARTS[row.id].some(url=>sameMedia(url,item.url)))))return;
  var number=titleNumber(item.title);
  if(!number){number=records.reduce((n,row)=>Math.max(n,Number(row.number)||0),0)+1;}
  var id='online-'+group+'-'+item.id;
  records.push({id,kind:'online',title:item.title,number,pmmOnlineId:item.id});
  NAHJ_AUDIO_PARTS[id]=[item.url];
}
function pruneStaleEntries(active){
  ['towhid','life','kafi'].forEach(target=>{
   var records=DATA[target];if(!Array.isArray(records))return;
   for(var i=records.length-1;i>=0;i--){
     if(!records[i].pmmOwnerId&&records[i].pmmOnlineId&&!active.has(records[i].pmmOnlineId))records.splice(i,1);
   }
  });
  ['sermons','letters','wisdoms'].forEach(group=>{
   var records=NAHJ_AUDIO_ITEMS[group];if(!Array.isArray(records))return;
   for(var i=records.length-1;i>=0;i--){
     var row=records[i];
     if(row.pmmOnlineId&&!active.has(row.pmmOnlineId)){
       records.splice(i,1);delete NAHJ_AUDIO_PARTS[row.id];
     }
   }
  });
  for(var i=VIDEO_CLIPS.length-1;i>=0;i--){
   if(!VIDEO_CLIPS[i].pmmOwnerId&&VIDEO_CLIPS[i].pmmOnlineId&&!active.has(VIDEO_CLIPS[i].pmmOnlineId))VIDEO_CLIPS.splice(i,1);
  }
  VIDEO_CLIPS.forEach((clip,index)=>{if(clip.pmmOnlineId)clip.number=index+1});
  inMemoryIds.forEach(id=>{if(!active.has(id))inMemoryIds.delete(id)});
}
var initialRenderList=renderList;
renderList=function(){initialRenderList()};
var initialRenderClips=renderClips;
renderClips=function(){
  initialRenderClips();
  if(VIDEO_CLIPS.length){
    var note=contents.querySelector('.pmm-clips-note');
    if(note)note.textContent='برای تماشای کلیپ، قاب مربوط را لمس کنید.';
  }
};
function applyManifest(manifest){
  if(!validManifest(manifest))throw Error('فهرست محتوای نامعتبر دریافت شد.');
  // Validate all destinations BEFORE touching any existing native content.
  manifest.items.forEach(item=>{
    if(item.section==='nahj_audio'&&!nahjGroup(item))
      throw Error('نوع خطبه/نامه/حکمت مشخص نشده است: '+item.title);
  });
  var nextCatalog=JSON.stringify(manifest.items);
  // Text-only updates must not rebuild the player or scroll position.
  if(appliedCatalog===nextCatalog){appliedTexts=Object.assign(Object.create(null),manifest.transcripts||{});appliedTextItems=manifest.items;return;}
  var active=new Set(manifest.items.map(item=>item.id));
  pruneStaleEntries(active);
  var urls=[],guest=[];
  var groups={};Object.keys(sections).forEach(k=>{groups[k]=[]});
  manifest.items.forEach(function(item){
    groups[item.section].push(item);
    if(item.section==='photo_quotes'){urls.push(item.url);return;}
    if(item.section==='guest_sentence_new'){guest.push(item);return;}
    if(inMemoryIds.has(item.id))return;
    if(item.section==='videos'){
      if(!VIDEO_CLIPS.some(v=>v.pmmOnlineId===item.id||v.pmmOwnerId===item.id||sameMedia(v.url,item.url)))
        VIDEO_CLIPS.push({number:VIDEO_CLIPS.length+1,title:item.title,url:item.url,
         tags:'',coverUrl:item.coverUrl||'',pmmOnlineId:item.id});
    }else if(item.section==='nahj_audio'){
      appendNativeNahj(item);
    }else{
      appendNativeLesson(item,sections[item.section].legacy);
    }
    inMemoryIds.add(item.id);
  });
  Object.keys(sections).forEach(k=>{onlineBySection[k]=groups[k]});
  if(!window.PMM_PHOTO_QUOTES_VIEW||typeof window.PMM_PHOTO_QUOTES_VIEW.setOnlinePhotos!=='function')
    throw Error('Native photo gallery not ready');
  window.PMM_PHOTO_QUOTES_VIEW.setOnlinePhotos(urls);
  if(!window.PMM_WISDOM_UI||typeof window.PMM_WISDOM_UI.setOnlineSentences!=='function')
    throw Error('Native wisdom reader not ready');
  window.PMM_WISDOM_UI.setOnlineSentences(guest);
  appliedTexts=Object.assign(Object.create(null),manifest.transcripts||{});appliedTextItems=manifest.items;appliedCatalog=nextCatalog;
  if(screen==='list'&&['nahj','towhid','life','kafi','clips'].includes(section))render();
  if(screen==='gallery'&&typeof galleryRenderGrid==='function')galleryRenderGrid();
}
// A malformed individual record must not block unrelated approved updates.
 // Never infer deletion from a partially invalid manifest; retain known rows.
 function recoverManifest(raw){
   if(!raw||raw.schema!==1||!Number.isSafeInteger(raw.revision)||raw.revision<0||!Array.isArray(raw.items)||raw.items.length>3000)return null;
   if(validManifest(raw)&&raw.items.every(item=>item.section!=='nahj_audio'||nahjGroup(item)))return raw;
   var items=[],seen=new Set(),badRows=false;
   for(var item of raw.items){
     if(!validManifest({schema:1,revision:raw.revision,items:[item]})||seen.has(item.id)||(item.section==='nahj_audio'&&!nahjGroup(item))){badRows=true;continue;}
     seen.add(item.id);items.push(item);
   }
   if(raw.items.length&&!items.length)return null;
   if(badRows&&current)for(var old of current.items)if(!seen.has(old.id)&&old.revision<=raw.revision){seen.add(old.id);items.push(old);}
   var out={schema:1,revision:raw.revision,items:items};
   var badTexts=false,texts=Object.create(null);
   if(raw.transcripts!==undefined){
     if(!raw.transcripts||typeof raw.transcripts!=='object'||Array.isArray(raw.transcripts))badTexts=true;
     else for(var [id,entry] of Object.entries(raw.transcripts)){
       var row=items.find(x=>x.id===id);
       if(row&&validManifest({schema:1,revision:raw.revision,items:[row],transcripts:{[id]:entry}}))texts[id]=entry;
       else badTexts=true;
     }
   }
   if((badRows||badTexts)&&current)for(var [id,entry] of Object.entries(current.transcripts||{})){
     var row=items.find(x=>x.id===id);
     if(!Object.prototype.hasOwnProperty.call(texts,id)&&row&&validManifest({schema:1,revision:raw.revision,items:[row],transcripts:{[id]:entry}}))texts[id]=entry;
   }
   if(raw.transcripts!==undefined||Object.keys(texts).length)out.transcripts=texts;
   if(!validManifest(out))return null;
   if(current&&JSON.stringify(out.items)===JSON.stringify(current.items)&&JSON.stringify(out.transcripts||{})===JSON.stringify(current.transcripts||{}))return null;
   console.warn('PMM: invalid online records ignored; known content retained.');
   return out;
 }
 function receiveManifest(raw){
  var manifest;
  try{manifest=typeof raw==='string'?JSON.parse(raw):raw}catch(_){return;}
  manifest=recoverManifest(manifest);
  if(!manifest)return;
  if(manifest.revision<accepted||(current&&manifest.revision<current.revision))return;
  current=manifest;
  if(manifest.revision>accepted){
    // Do not suppress a deletion or unrelated new record just because some content is bundled.
    if(manifest.transcripts===undefined&&manifest.items.length&&manifest.items.every(bundled)&&!inMemoryIds.size){
      try{applyManifest(manifest);accepted=manifest.revision;localStorage.setItem(REVISION_KEY,String(accepted));closeModal()}catch(err){showModal(manifest)}
      return;
    }
    showModal(manifest);return;
  }
  try{applyManifest(manifest)}catch(err){console.warn('PMM content integration:',err.message)}
}
acceptButton.addEventListener('click',function(){
  if(!current)return;
  acceptButton.disabled=true;
  try{
    applyManifest(current);
    accepted=current.revision;
    try{localStorage.setItem(REVISION_KEY,String(accepted))}catch(_){}
    closeModal();
    if(window.PMM_NEW_UI&&window.PMM_NEW_UI.showToast)window.PMM_NEW_UI.showToast('مطالب جدید در بخش‌های مربوط در دسترس است.');
  }catch(err){
    console.warn('Could not activate online content',err);
    var p=document.createElement('p');p.textContent='نمایش مطالب جدید انجام نشد. اتصال اینترنت را بررسی کنید و دوباره تلاش کنید.';summary.appendChild(p);
  }finally{acceptButton.disabled=false;}
});
laterButton.addEventListener('click',closeModal);
// Physical Android Back while the dialog is open behaves as "بعداً"; never exits.
var previousBack=goBack;
goBack=function(){if(shown){closeModal();return}return previousBack()};
modal.addEventListener('keydown',function(e){
  if(e.key==='Tab'){
    if(e.shiftKey&&document.activeElement===acceptButton){e.preventDefault();laterButton.focus()}
    else if(!e.shiftKey&&document.activeElement===laterButton){e.preventDefault();acceptButton.focus()}
  }
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeModal()}
});
window.PMM_CONTENT_UPDATES=Object.freeze({
  receiveManifest:receiveManifest,
  getTranscript:function(section,id,url){
    if(!textSections.has(section)||typeof url!=='string'||!url)return null;
    var matches=appliedTextItems.filter(row=>row.section===section&&sameMedia(row.url,url)&&(!id||row.id===id));
    if(matches.length!==1)return null;
    return appliedTexts[matches[0].id]?.text||null;
  },
  isVisible:function(){return shown},
  acceptedRevision:function(){return accepted},
  getOnlineCounts:function(){return Object.keys(onlineBySection).reduce(function(out,k){out[k]=onlineBySection[k].length;return out},{})}
});
// The Android host calls checkContentUpdates() on each fresh application load.
// No permission for remote server to inject scripts, HTML, Android intents, or arbitrary native actions.
})();
/* Optional aggregate analytics. Separate storage, no content or reminder changes. */
(function(){
'use strict';
if(!window.PMMNative||typeof window.PMMNative.getAppVersion!=='function'||typeof document.addEventListener!=='function'||typeof MutationObserver==='undefined')return;
const KEY='pmm.analytics.v3',DAY=86400000,GAP=1800000;
const ENDPOINT='https://pmm-content-updates.kazeminia-mohamad110.workers.dev/api/analytics/events';
const ids=new Set(['nahj_audio','towhid','see_god','kafi','videos','photo_quotes','guest_sentence_new','offline_course']);
const routeMap={nahj:'nahj_audio',towhid:'towhid',life:'see_god',kafi:'kafi',clips:'videos'};
let s=null,inFlight=false,epoch=0,lastRoute='',retryAt=0,queuedTimer=0;
function uuid(){const b=crypto.getRandomValues(new Uint8Array(16));b[6]=(b[6]&15)|64;b[8]=(b[8]&63)|128;const h=Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');return h.slice(0,8)+'-'+h.slice(8,12)+'-'+h.slice(12,16)+'-'+h.slice(16,20)+'-'+h.slice(20)}
function day(at){return new Date(at+12600000).toISOString().slice(0,10)}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(s));return true}catch(_){s=null;return false}}
try{const saved=JSON.parse(localStorage.getItem(KEY)||'null');if(saved&&saved.enabled===true&&typeof saved.install==='string'&&Array.isArray(saved.queue))s=saved}catch(_){}
function record(type,extra){if(!s)return false;try{const at=Date.now();s.queue=s.queue.filter(e=>e.at>=at-6*DAY&&e.at<=at+300000).slice(-199);s.queue.push(Object.assign({id:uuid(),at,type},extra||{}));return persist()}catch(_){return false}}
function schedule(){if(!s||queuedTimer)return;queuedTimer=setTimeout(()=>{queuedTimer=0;flush()},1500)}
async function flush(){
 if(!s||inFlight||Date.now()<retryAt||!navigator.onLine)return;
 const now=Date.now();s.queue=s.queue.filter(e=>e.at>=now-6*DAY&&e.at<=now+300000);if(!persist()||!s.queue.length)return;
 const gen=epoch,events=s.queue.slice(0,100),sent=new Set(events.map(e=>e.id));inFlight=true;
 let ctl,timer;
 try{
  if(typeof AbortController!=='undefined'){ctl=new AbortController();timer=setTimeout(()=>ctl.abort(),8000)}
  const res=await fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({install:s.install,events}),credentials:'omit',signal:ctl?ctl.signal:undefined});
  if(!res.ok)throw Error('analytics unavailable');
  const out=await res.json();
  if(!Number.isInteger(out.accepted)||!Number.isInteger(out.duplicates)||out.accepted<0||out.duplicates<0||out.accepted+out.duplicates!==events.length)throw Error('bad acknowledgement');
  if(s&&gen===epoch){s.queue=s.queue.filter(e=>!sent.has(e.id));persist();retryAt=0;}
 }catch(_){retryAt=Date.now()+120000}
 finally{if(timer)clearTimeout(timer);inFlight=false;if(s&&s.queue.length&&Date.now()>=retryAt)schedule()}
}
function touch(){if(s){s.lastActivity=Date.now();persist()}}
function courseConfiguration(configured){if(!s||typeof configured!=='boolean')return;const d=day(Date.now());if(s.configDay===d&&s.configured===configured)return;if(record('course_configuration',{configured})){s.configDay=d;s.configured=configured;persist();schedule()}}
function courseEngagement(){if(!s)return;const d=day(Date.now());if(s.courseDay===d)return;if(record('course_engagement')){s.courseDay=d;persist();schedule()}}
function snapshot(){try{const status=window.PMM_OFFLINE_COURSE?.getStatus?.();if(status)courseConfiguration(!!(status.accepted&&status.plan))}catch(_){}}
function activeRoute(){
 const scene=document.getElementById('scene'),course=document.getElementById('offline-course-scroll');
 if(course&&!course.hidden&&scene?.dataset.screen==='offline-course')return 'offline_course';
 const view=window.PMM_V7?.getState?.();if(!view)return '';
 if(view.screen==='wisdom'||view.screen==='guest')return 'guest_sentence_new';
 if(view.screen==='gallery')return 'photo_quotes';
 if(view.legacyVisible&&['list','player'].includes(view.screen))return routeMap[view.section]||'';
 return '';
}
function refreshRoute(){try{if(!s)return;const key=activeRoute();if(key!==lastRoute){lastRoute=key;if(ids.has(key)){record('section_view',{section:key});touch();schedule()}}}catch(_){}}
function foreground(){try{if(!s)return;const now=Date.now();if(!Number.isFinite(s.lastActivity)||now<s.lastActivity||now-s.lastActivity>=GAP){record('app_open');lastRoute=''}touch();snapshot();refreshRoute();schedule()}catch(_){}}
function toggle(){try{
 if(s){if(!window.confirm('ارسال آمار اختیاری متوقف شود؟ آمار تجمیعی گذشته باقی می‌ماند.'))return;epoch++;s=null;localStorage.removeItem(KEY);lastRoute='';}
 else{if(!window.confirm('ارسال آمار اختیاری استفاده از برنامه؟ فقط شناسه تصادفی نصب، زمان ورود، بخش‌های کلی و وضعیت تنظیم و فعالیت دوره ارسال می‌شود. هیچ نام، شماره، متن یادداشت یا مکان ارسال نمی‌شود. عدم پذیرش تأثیری بر برنامه ندارد.'))return;epoch++;s={enabled:true,install:uuid(),queue:[],lastActivity:null};if(persist())foreground()}
 decorate();
 }catch(_){}}
function decorate(){try{const menu=document.querySelector('.about-menu');if(!menu)return;let b=document.getElementById('pmm-analytics-consent');if(!b){b=document.createElement('button');b.type='button';b.id='pmm-analytics-consent';b.className='about-entry';b.addEventListener('click',toggle);menu.appendChild(b)}const label=s?'ارسال آمار اختیاری: فعال (توقف)':'ارسال آمار اختیاری: غیرفعال (فعال‌سازی)';if(b.textContent!==label)b.textContent=label;}catch(_){}}
window.PMM_ANALYTICS=Object.freeze({courseConfiguration,courseEngagement});
let routeTimer=0;
function checkSoon(){if(routeTimer)return;routeTimer=setTimeout(()=>{routeTimer=0;decorate();refreshRoute()},0)}
document.addEventListener('click',()=>{touch();checkSoon()},{capture:true,passive:true});
window.addEventListener('pmm:app-foreground',foreground);
window.addEventListener('online',()=>{retryAt=0;schedule()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)touch();else foreground()});
const scene=document.getElementById('scene'),content=document.getElementById('contents');
if(scene)new MutationObserver(checkSoon).observe(scene,{attributes:true,attributeFilter:['data-screen']});
if(content)new MutationObserver(checkSoon).observe(content,{childList:true});
setTimeout(()=>{decorate();foreground()},900);
setInterval(()=>{if(s&&!document.hidden){snapshot();refreshRoute();if(Date.now()>=retryAt)schedule()}},60000);
})();

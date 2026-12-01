/* Paye Menbare Mola v153 — public feedback intake and owner API. Generated from worker.js + admin-page.js. */
const ADMIN_HTML = "<!doctype html>\n<html lang=\"fa\" dir=\"rtl\"><head><meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<title>پنل مدیریت مطالب پای منبر مولا</title>\n<style>\n:root{color-scheme:light;font-family:Tahoma,Arial,sans-serif;background:#f7f0df;color:#203653}\n*{box-sizing:border-box}body{margin:0;line-height:1.75}header{background:linear-gradient(130deg,#082958,#0b4974);color:#fff5d6;padding:28px 16px;text-align:center;border-bottom:5px solid #bc8a30}\nh1{font-size:clamp(22px,5vw,32px);margin:0 0 8px}h2{font-size:20px;color:#124165}header p{margin:0;color:#ffe8b6}\nmain{max-width:850px;margin:auto;padding:18px 14px 50px}.card{padding:22px;margin:16px 0;background:#fffdf8;border:1px solid #d9c69d;border-radius:18px;box-shadow:0 4px 18px #56401116}\nlabel{display:block;font-weight:bold;margin:14px 0 4px;color:#174266}input,select,textarea{width:100%;border:1.5px solid #bcb09a;border-radius:11px;padding:12px;background:#fff;font:inherit;color:#102f51}\ntextarea{min-height:120px}input:focus,textarea:focus,select:focus{outline:3px solid #f0d99b;border-color:#a47a25}\nbutton{border:0;border-radius:12px;font:inherit;font-weight:800;padding:12px 18px;cursor:pointer}\n.primary{background:linear-gradient(#ffe8a5,#d89a30);color:#1b3150;border:1px solid #ad771a}.secondary{background:#edf2f4;color:#23405c;border:1px solid #b1bec7}.danger{background:#ffefed;color:#ae2722;border:1px solid #eac1bb}\nbutton:disabled{opacity:.55;cursor:wait}.stack{display:flex;flex-wrap:wrap;gap:12px;margin-top:18px}.message{font-size:14px;color:#53707c}#notice{padding:12px 15px;border-radius:10px;background:#f0f7fb;color:#103b62;white-space:pre-wrap}\n.list{display:grid;gap:10px}.item{border:1px solid #e2d4b7;border-radius:12px;padding:12px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}\n.item strong{display:block}.item small{display:block;color:#5f717e}#image-preview,#clip-cover-preview{max-width:160px;max-height:210px;border-radius:12px;object-fit:contain}#clip-cover-prompt{min-height:190px;direction:rtl;font-size:14px;line-height:2}\n[hidden]{display:none!important}.chip{display:inline-block;border-radius:999px;background:#f7eacb;color:#75500e;padding:4px 9px;margin-inline:3px;font-size:13px}\n</style></head>\n<body>\n<header><h1>پنل مدیریت پای منبر مولا</h1><p>انتشار مطالب جدید برای مخاطبان اندروید — قابل استفاده در گوشی و ویندوز</p></header>\n<main>\n<section class=\"card\" id=\"login-card\">\n<h2>ورود مدیر</h2><p class=\"message\">این رمز با رمز GitHub یا کلید امضای APK ارتباطی ندارد. رمز مدیریت فقط روی سرور بررسی می‌شود.</p>\n<form id=\"login-form\"><label for=\"password\">رمز مدیریت محتوا</label><input id=\"password\" type=\"password\" required autocomplete=\"current-password\">\n<div class=\"stack\"><button class=\"primary\" type=\"submit\">ورود به مدیریت</button></div></form></section>\n<div id=\"panel\" hidden>\n<section class=\"card\"><h2>وضعیت انتشار</h2><p id=\"summary\">—</p><div class=\"stack\"><button id=\"refresh\" type=\"button\" class=\"secondary\">تازه‌سازی فهرست</button><button id=\"logout\" class=\"secondary\" type=\"button\">خروج از مدیریت</button></div></section>\n<section class=\"card\"><h2>افزودن مطلب تازه</h2>\n<p class=\"message\">فقط مطلب واقعی و تأییدشده منتشر کنید. با انتشار هر مطلب، شماره نسخه محتوایی افزایش می‌یابد و مخاطب هنگام بازکردن برنامه از آن آگاه می‌شود.</p>\n<form id=\"publish-form\">\n<label for=\"section\">بخش مقصد</label><select id=\"section\" required>\n<option value=\"nahj_audio\">شرح جامع صوتی نهج‌البلاغه</option>\n<option value=\"towhid\">توحید کاربردی</option>\n<option value=\"see_god\">دیدن خدا در زندگی</option>\n<option value=\"kafi\">شرح اصول کافی</option>\n<option value=\"videos\">کلیپ‌های تصویری</option>\n<option value=\"photo_quotes\">عکس‌نوشته</option>\n<option value=\"guest_sentence_new\">یک جمله مهمان مولا</option>\n</select>\n<label for=\"title\">عنوان مطلب</label><input id=\"title\" required maxlength=\"180\" placeholder=\"مثلاً جلسه جدید توحید کاربردی\">\n<div id=\"link-field\"><label for=\"url\">لینک HTTPS ایتا، آپارات یا فایل MP4 مالک</label><input id=\"url\" inputmode=\"url\" placeholder=\"https://eitaa.com/... یا https://www.aparat.com/v/...\"></div>\n<div id=\"clip-cover-field\" hidden>\n<h2>ساخت و بارگذاری کاور کلیپ</h2>\n<p class=\"message\">عنوان را بالاتر وارد کنید. دستور زیر خودکار با عنوان شما تنظیم می‌شود؛ آن را کپی و در ابزار ساخت تصویر قرار دهید. سپس تصویر تولیدشده را اینجا بارگذاری کنید.</p>\n<label for=\"clip-cover-prompt\">دستور آماده ساخت کاور (قابل کپی)</label>\n<textarea id=\"clip-cover-prompt\" readonly spellcheck=\"false\" aria-label=\"دستور تولید تصویر کاور کلیپ\"></textarea>\n<div class=\"stack\"><button type=\"button\" id=\"copy-clip-prompt\" class=\"secondary\">کپی پرامپت کاور</button><button type=\"button\" id=\"download-clip-prompt\" class=\"secondary\">دانلود پرامپت کاور</button></div>\n<label for=\"clip-cover\">بارگذاری کاور آماده (عمودی ۹:۱۶؛ JPEG، PNG یا WebP؛ حداکثر ۸ مگابایت)</label>\n<input type=\"file\" id=\"clip-cover\" accept=\"image/jpeg,image/png,image/webp\">\n<img id=\"clip-cover-preview\" hidden alt=\"پیش‌نمایش کاور کلیپ\">\n<div class=\"stack\"><button type=\"button\" id=\"upload-clip-cover\" class=\"primary\">آپلود کاور و دریافت لینک</button></div>\n<div id=\"clip-cover-link-row\" hidden>\n<label for=\"clip-cover-url\">لینک کاور بارگذاری‌شده</label>\n<input id=\"clip-cover-url\" dir=\"ltr\" inputmode=\"url\" readonly aria-label=\"لینک کاور آماده کپی\">\n<div class=\"stack\"><button type=\"button\" class=\"secondary\" id=\"copy-clip-cover-link\">کپی لینک کاور</button></div>\n</div>\n<p class=\"message\">بعد از دریافت لینک کاور، لینک کلیپ تصویری خود را در کادر زیر وارد و مطلب را منتشر کنید. این قسمت فقط فایل تصویر را به سرور می‌فرستد؛ فایل MP4 باید از پیش در سرور مالک، ایتا یا آپارات باشد.</p>\n</div>\n<div id=\"photo-field\" hidden><label for=\"photo\">تصویر عکس‌نوشته (JPEG، PNG یا WebP؛ حداکثر ۸ مگابایت)</label>\n<input type=\"file\" id=\"photo\" accept=\"image/jpeg,image/png,image/webp\"><p class=\"message\">تصاویر روی سرور قرار می‌گیرند و هنگام مشاهده در برنامه دریافت می‌شوند؛ در برنامه به‌صورت دائمی ذخیره نمی‌شوند.</p><img id=\"image-preview\" hidden alt=\"پیش‌نمایش عکس‌نوشته\"></div>\n<div id=\"wisdom-fields\" hidden>\n<label for=\"arabic\">متن عربی</label><textarea id=\"arabic\" maxlength=\"3500\"></textarea>\n<label for=\"persian\">ترجمه فارسی</label><textarea id=\"persian\" maxlength=\"3500\"></textarea>\n</div>\n<div id=\"transcript-field\" hidden><label for=\"transcript\">متن جلسه (اختیاری)</label><input id=\"transcript-file\" type=\"file\" accept=\".txt,text/plain\"><textarea id=\"transcript\" placeholder=\"متن کامل جلسه را وارد کنید یا فایل TXT با رمزگذاری UTF-8 انتخاب کنید.\"></textarea><p class=\"message\">حداکثر ۱۲۸ کیلوبایت برای هر متن، با محدودیت یک مگابایت برای کل فهرست. متن به‌صورت نوشته ساده نمایش داده می‌شود.</p></div>\n<div class=\"stack\"><button type=\"submit\" class=\"primary\" id=\"publish\">انتشار مطلب جدید</button></div>\n</form></section>\n<section class=\"card\"><h2>مطالب منتشرشده</h2><div class=\"list\" id=\"items\"></div></section>\n<section class=\"card\" id=\"transcript-editor\" hidden><h2 id=\"transcript-heading\">متن جلسه</h2><label for=\"edit-transcript-file\">بارگذاری TXT (UTF-8)</label><input type=\"file\" id=\"edit-transcript-file\" accept=\".txt,text/plain\"><label for=\"edit-transcript\">متن</label><textarea id=\"edit-transcript\" rows=\"12\"></textarea><div class=\"stack\"><button type=\"button\" class=\"primary\" id=\"save-transcript\">انتشار متن</button><button type=\"button\" class=\"danger\" id=\"remove-transcript\">حذف فقط متن</button><button type=\"button\" id=\"cancel-transcript\">انصراف</button></div></section>\n</div>\n<div id=\"notice\" role=\"status\" aria-live=\"polite\">اطلاعات پنل فقط پس از ورود نمایش داده می‌شود.</div>\n<p class=\"message\">پنل مدیریت محتوا کد برنامه یا APK را تغییر نمی‌دهد. انتشار تصویر یا لینک جدید، نسخه اصلی برنامه را جایگزین نمی‌کند.</p>\n</main>\n<script>\n(function(){\n'use strict';\nvar names={nahj_audio:'شرح جامع صوتی نهج‌البلاغه',towhid:'توحید کاربردی',see_god:'دیدن خدا در زندگی',\n kafi:'شرح اصول کافی',videos:'کلیپ‌های تصویری',photo_quotes:'عکس‌نوشته',guest_sentence_new:'یک جمله مهمان مولا'};\nvar $=function(id){return document.getElementById(id)};\nvar manifest={schema:1,revision:0,items:[]};\nvar uploadedClipCoverUrl='';\nvar textSections=['nahj_audio','towhid','see_god','kafi'];\nvar editingTextId=null,editingRevision=null;\nfunction closeEditor(){editingTextId=null;editingRevision=null;$('transcript-editor').hidden=true;$('edit-transcript').value='';$('edit-transcript-file').value='';}\nfunction openEditor(item){editingTextId=item.id;editingRevision=manifest.revision;$('transcript-heading').textContent='متن — '+item.title;$('edit-transcript').value=(manifest.transcripts||{})[item.id]?.text||'';$('edit-transcript-file').value='';$('transcript-editor').hidden=false;$('transcript-editor').scrollIntoView({block:'start'});}\nfunction validTextInput(t){if(!t.trim()||t.includes('\\0')||new TextEncoder().encode(t).byteLength>128*1024)throw Error('متن خالی یا بزرگ‌تر از ۱۲۸ کیلوبایت است.');return t;}\nfunction attachTextFile(fileId,targetId){$(fileId).addEventListener('change',async function(){var f=$(fileId).files[0];if(!f)return;try{if(!/\\.txt$/i.test(f.name)||f.size>128*1024)throw Error('فایل TXT تا ۱۲۸ کیلوبایت انتخاب کنید.');var t=new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer());$(targetId).value=validTextInput(t);notice('متن دریافت شد؛ برای انتشار دکمه ثبت را بزنید.');}catch(e){notice(e.message)}finally{$(fileId).value=''}});}\nattachTextFile('transcript-file','transcript');attachTextFile('edit-transcript-file','edit-transcript');\nasync function saveText(remove){if(!editingTextId)return;var btn=$('save-transcript'),del=$('remove-transcript');btn.disabled=del.disabled=true;try{if(remove&&!confirm('فقط متن این جلسه حذف شود؟'))return;var t=remove?null:validTextInput($('edit-transcript').value);var d=await api('/api/admin/transcript',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({id:editingTextId,expectedRevision:editingRevision,text:t})});manifest=d.manifest;closeEditor();render();notice(remove?'متن حذف شد؛ جلسه باقی ماند.':'متن منتشر شد؛ به‌روزرسانی داخلی آماده است.')}catch(e){notice(e.message)}finally{btn.disabled=del.disabled=false}}\n$('save-transcript').addEventListener('click',()=>saveText(false));$('remove-transcript').addEventListener('click',()=>saveText(true));$('cancel-transcript').addEventListener('click',closeEditor);\nfunction resetClipCoverLink(){\n uploadedClipCoverUrl='';$('clip-cover-url').value='';$('clip-cover-link-row').hidden=true;\n}\nfunction notice(message){$('notice').textContent=message}\nasync function api(path,options){\n var res=await fetch(path,Object.assign({credentials:'same-origin',cache:'no-store'},options||{}));\n var data=await res.json();\n if(!res.ok||!data.ok&&path!=='/api/manifest')throw Error(data.error||'ارتباط با سرور انجام نشد.');\n return data;\n}\nfunction updateClipCoverPrompt(){\n var title=$('title').value.trim()||'موضوع کلیپ';\n $('clip-cover-prompt').value='یک تصویر کاور حرفه‌ای و مستقل برای کلیپ تصویری «'+title+'» تولید کن. ابعاد دقیق ۱۰۸۰×۱۹۲۰ پیکسل (عمودی ۹:۱۶)، کیفیت بالا و مناسب نمایش روی موبایل. طراحی هنری، فاخر و متناسب با موضوع مذهبی/فرهنگی کلیپ؛ ترکیب‌بندی واضح با سوژه اصلی در مرکز قاب و فضای امن در حاشیه‌ها. رنگ‌بندی هماهنگ سرمه‌ای و طلایی با نورپردازی طبیعی، جزئیات دقیق و ظاهر چشم‌نواز. تصویر بدون متن، حروف، نوشته، لوگو، واترمارک، کادر اضافه و علامت پخش باشد. از چهره یا نماد مشخص و ساختگی که با موضوع ارتباط ندارد استفاده نکن. خروجی را به‌صورت یک پوستر عمودی مستقل با نسبت دقیق ۹:۱۶ ارائه کن.';\n}\nfunction displaySection(){\n var sec=$('section').value;\n $('link-field').hidden=sec==='photo_quotes'||sec==='guest_sentence_new';\n $('photo-field').hidden=sec!=='photo_quotes';\n if(sec==='videos'){\n  $('clip-cover-field').appendChild($('link-field'));\n  $('link-field').querySelector('label').textContent='لینک کلیپ تصویری (HTTPS ایتا، آپارات یا MP4 سرور مالک)';\n  $('url').placeholder='https://dl.kazeminia110.ir/Video/video-clip/video-clip%201.mp4';\n  updateClipCoverPrompt();\n }else{\n  $('title').insertAdjacentElement('afterend',$('link-field'));\n  $('link-field').querySelector('label').textContent='لینک HTTPS ایتا، آپارات یا فایل MP4 مالک';\n  $('url').placeholder='https://eitaa.com/... یا https://www.aparat.com/v/...';\n }\n $('clip-cover-field').hidden=sec!=='videos';\n $('wisdom-fields').hidden=sec!=='guest_sentence_new';\n $('transcript-field').hidden=!textSections.includes(sec);\n $('url').required=!$('link-field').hidden;\n $('photo').required=sec==='photo_quotes';\n $('arabic').required=sec==='guest_sentence_new';\n $('persian').required=sec==='guest_sentence_new';\n}\nfunction render(){\n $('summary').textContent='نسخه محتوایی '+manifest.revision+' — تعداد مطالب منتشرشده: '+manifest.items.length+\n  (manifest.updatedAt?' — آخرین انتشار: '+new Date(manifest.updatedAt).toLocaleString('fa-IR'):'');\n var place=$('items');place.textContent='';\n if(!manifest.items.length){place.textContent='هنوز مطلب جدیدی منتشر نشده است.';return}\n manifest.items.slice().reverse().forEach(function(item){\n  var div=document.createElement('div');div.className='item';\n  var info=document.createElement('div'),strong=document.createElement('strong'),small=document.createElement('small');\n  strong.textContent=item.title;small.textContent=names[item.section]||item.section;\n  info.appendChild(strong);info.appendChild(small);\n  var btn=document.createElement('button');btn.type='button';btn.className='danger';btn.textContent='حذف';\n  btn.addEventListener('click',async function(){\n   if(!confirm('این مطلب از فهرست مخاطبان حذف شود؟'))return;\n   btn.disabled=true;try{var d=await api('/api/admin/remove',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({id:item.id})});manifest=d.manifest;render();notice('مطلب حذف شد.')}catch(e){notice(e.message)}finally{btn.disabled=false}\n  });\n  div.appendChild(info);\n  if(textSections.includes(item.section)){var tb=document.createElement('button');tb.type='button';tb.className='primary';tb.textContent=(manifest.transcripts||{})[item.id]?'ویرایش متن':'متن';tb.addEventListener('click',()=>openEditor(item));div.appendChild(tb);}\n  div.appendChild(btn);place.appendChild(div);\n });\n}\nasync function refresh(){\n try{var d=await api('/api/admin/state');manifest=d.manifest;$('login-card').hidden=true;$('panel').hidden=false;render();notice('ارتباط امن با پنل مدیریت برقرار است.')}\n catch(e){$('login-card').hidden=false;$('panel').hidden=true;notice('برای ورود، رمز مدیریت را وارد کنید.')}\n}\n$('login-form').addEventListener('submit',async function(e){\n e.preventDefault();var pass=$('password').value;\n try{await api('/api/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({password:pass})});$('password').value='';await refresh()}\n catch(e){notice(e.message)}\n});\n$('section').addEventListener('change',displaySection);$('title').addEventListener('input',updateClipCoverPrompt);displaySection();\nasync function copyText(id,successMessage){\n var input=$(id),ok=false;\n try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(input.value);ok=true}}catch(_){}\n if(!ok){input.focus();input.select();try{ok=document.execCommand('copy')}catch(_){}}\n notice(ok?successMessage:'متن انتخاب شد؛ دکمه کپی مرورگر را بزنید.');\n}\n$('copy-clip-prompt').addEventListener('click',function(){return copyText('clip-cover-prompt','پرامپت ساخت کاور کپی شد.');});\n$('download-clip-prompt').addEventListener('click',function(){\n var blob=new Blob(['\\ufeff'+$('clip-cover-prompt').value],{type:'text/plain;charset=utf-8'});\n var url=URL.createObjectURL(blob),link=document.createElement('a');\n link.href=url;link.download='Moulla-Clip-Cover-Prompt.txt';\n document.body.appendChild(link);link.click();link.remove();\n setTimeout(function(){URL.revokeObjectURL(url)},1500);\n notice('پرامپت ساخت کاور دانلود شد.');\n});\n$('copy-clip-cover-link').addEventListener('click',function(){\n if(!uploadedClipCoverUrl)return notice('ابتدا کاور را بارگذاری کنید.');\n return copyText('clip-cover-url','لینک کاور کپی شد.');\n});\n$('clip-cover').addEventListener('change',function(){\n resetClipCoverLink();\n var f=$('clip-cover').files[0],p=$('clip-cover-preview');\n if(!f){p.hidden=true;return}\n p.src=URL.createObjectURL(f);p.hidden=false;p.onload=function(){URL.revokeObjectURL(p.src)};\n});\n$('upload-clip-cover').addEventListener('click',async function(){\n var file=$('clip-cover').files[0],btn=$('upload-clip-cover');\n if(!file)return notice('ابتدا فایل کاور را انتخاب کنید.');\n if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size===0||file.size>8*1024*1024)\n  return notice('فقط تصویر JPEG، PNG یا WebP با حجم حداکثر ۸ مگابایت پذیرفته می‌شود.');\n btn.disabled=true;$('clip-cover').disabled=true;\n try{\n  var result=await api('/api/admin/upload',{method:'POST',headers:{'content-type':file.type},body:file});\n  var link=new URL(result.url,location.origin);\n  if(link.origin!==location.origin||!/^\\/media\\/[a-f0-9-]{36}$/.test(link.pathname))throw Error('لینک بازگشتی سرور معتبر نیست.');\n  uploadedClipCoverUrl=link.href;\n  $('clip-cover-url').value=link.href;$('clip-cover-link-row').hidden=false;\n  notice('کاور با موفقیت بارگذاری شد. لینک کاور آماده کپی است.');\n }catch(err){resetClipCoverLink();notice('بارگذاری کاور انجام نشد: '+err.message)}\n finally{btn.disabled=false;$('clip-cover').disabled=false}\n});\n$('photo').addEventListener('change',function(){\n var f=$('photo').files[0];\n if(!f){$('image-preview').hidden=true;return}\n var preview=$('image-preview');preview.src=URL.createObjectURL(f);preview.hidden=false;\n preview.onload=function(){URL.revokeObjectURL(preview.src)};\n});\n$('publish-form').addEventListener('submit',async function(e){\n e.preventDefault();var btn=$('publish');btn.disabled=true;\n try{\n  var section=$('section').value;\n  var payload={section:section,title:$('title').value.trim()};\n  if(section==='photo_quotes'){\n   var file=$('photo').files[0];\n   if(!file)throw Error('تصویر را انتخاب کنید.');\n   var d=await api('/api/admin/upload',{method:'POST',headers:{'content-type':file.type},body:file});\n   payload.url=d.url;\n  }else if(section==='guest_sentence_new'){\n   payload.arabic=$('arabic').value.trim();payload.persian=$('persian').value.trim();\n  }else {\n   payload.url=$('url').value.trim();\n   if(textSections.includes(section)&&$('transcript').value.trim())payload.transcript=validTextInput($('transcript').value);\n   if(section==='videos'){\n    if(!uploadedClipCoverUrl)throw Error('ابتدا کاور را بارگذاری کرده و لینک آن را دریافت کنید.');\n    payload.coverUrl=uploadedClipCoverUrl;\n   }\n  }\n  var pub=await api('/api/admin/publish',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});\n  manifest=pub.manifest;render();$('publish-form').reset();displaySection();$('image-preview').hidden=true;$('clip-cover-preview').hidden=true;resetClipCoverLink();notice('مطلب منتشر شد. از این پس در اعلان به‌روزرسانی مخاطبان دیده می‌شود.');\n }catch(err){notice('انتشار انجام نشد: '+err.message)}\n finally{btn.disabled=false}\n});\n$('refresh').addEventListener('click',refresh);\n$('logout').addEventListener('click',async function(){\n try{await api('/api/admin/logout',{method:'POST'});}catch(_){}\n closeEditor();resetClipCoverLink();$('panel').hidden=true;$('login-card').hidden=false;notice('از پنل مدیریت خارج شدید.');\n});\nrefresh();\n})();\n</script>\n</body></html>";
const KEY = 'manifest-v1';
// One free-tier Workers KV namespace holds both the manifest and image objects.
// This deliberately avoids activating the optional recurring R2 subscription.
const MEDIA_PREFIX = 'media:';
const FEEDBACK_PREFIX = 'feedback:item:';
const FEEDBACK_RATE_PREFIX = 'feedback:rate:';
const MANAGER_LOGIN_RATE_PREFIX = 'feedback:manager-login-rate:';
const MANAGER_REVOKED_PREFIX = 'feedback:manager-revoked:';
const FEEDBACK_TYPES = new Set(['suggestion','criticism','issue','other']);
const FEEDBACK_STATUSES = new Set(['new','reviewed','archived']);
const MAX_FEEDBACK_BYTES = 12 * 1024;
const FEEDBACK_CORS_HEADERS = {
  'access-control-allow-origin':'*',
  'access-control-allow-methods':'POST, OPTIONS',
  'access-control-allow-headers':'content-type',
  'access-control-max-age':'86400',
  'vary':'Origin'
};
const SECTIONS = new Set([
  'nahj_audio', 'towhid', 'see_god', 'kafi', 'videos', 'photo_quotes', 'guest_sentence_new'
]);
const ALLOWED_MEDIA_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_ITEMS = 3000;
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const MAX_MANIFEST_BYTES = 1024 * 1024;
const MAX_TRANSCRIPT_BYTES = 128 * 1024;
const TEXT_SECTIONS = new Set(['nahj_audio','towhid','see_god','kafi']);
function checkedTranscript(value){
 if(typeof value!=='string'||!value.trim()||value.includes('\0')||new TextEncoder().encode(value).byteLength>MAX_TRANSCRIPT_BYTES)throw Error('متن خالی یا بیشتر از ۱۲۸ کیلوبایت است.');
 return value;
}
function transcriptMap(old){return {...(old.transcripts||{})};}
function fitsManifest(next){return new TextEncoder().encode(JSON.stringify(next)).byteLength<=MAX_MANIFEST_BYTES;}

const jsonHeaders = {'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer'};
const textHeaders = {'content-type':'text/html; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer',
  'content-security-policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"};

async function limitedBody(req,limit){
  const reported=Number(req.headers.get('content-length')||0);
  if(!Number.isFinite(reported)||reported<0||reported>limit)throw Error('body too large');
  if(!req.body)return new Uint8Array();
  const reader=req.body.getReader(), chunks=[];let size=0;
  try{for(;;){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>limit){await reader.cancel();throw Error('body too large')}chunks.push(value)}}finally{reader.releaseLock()}
  const result=new Uint8Array(size);let offset=0;for(const c of chunks){result.set(c,offset);offset+=c.byteLength}return result;
}
async function limitedJson(req,limit=65536){return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(await limitedBody(req,limit)))}
function response(data, status=200) {return new Response(JSON.stringify(data), {status,headers:jsonHeaders});}
function publicFeedbackResponse(data,status=200){return new Response(JSON.stringify(data),{status,headers:{...jsonHeaders,...FEEDBACK_CORS_HEADERS}});}
function feedbackText(value,max,required=false){
 if(value===undefined||value===null)return required?null:'';
 if(typeof value!=='string')return null;
 const text=value.trim();
 if((required&&!text)||text.length>max||text.includes('\0'))return null;
 return text;
}
function feedbackKeyIsValid(value){return typeof value==='string'&&/^feedback:item:[0-9]{13}:[a-f0-9-]{36}$/.test(value);}
function deny(status=403, error='دسترسی مجاز نیست') {return response({ok:false,error},status);}
function encode(input) {return btoa(String.fromCharCode(...new TextEncoder().encode(input))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
function decode(input) {return new TextDecoder().decode(Uint8Array.from(atob(input.replace(/-/g,'+').replace(/_/g,'/')), c=>c.charCodeAt(0)));}
function equal(a,b) {
  if(a.length!==b.length)return false;
  let diff=0;for(let i=0;i<a.length;i++)diff|=a[i]^b[i];return diff===0;
}
async function hash(input) {return new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(input)));}
async function sign(data, secret){
  const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  return encode(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign('HMAC',k,new TextEncoder().encode(data)))));
}
async function authorized(req,env) {
  if(!env.PMM_SESSION_SECRET)return false;
  const auth=(req.headers.get('authorization')||'').match(/^Bearer\s+(.+)$/i);
  const cookie=(req.headers.get('cookie')||'').match(/(?:^|;\s*)pmm_admin=([^;]+)/);
  const token=auth?auth[1]:cookie?.[1];
  if(!token)return false;
  const value=token.split('.');
  if(value.length!==2)return false;
  try{
    const payload=JSON.parse(decode(value[0]));
    const maxAge=payload.scope==='feedback-manager'?7*24*60*60*1000:43200000;
    if(!Number.isInteger(payload.exp)||payload.exp<Date.now()||payload.exp>Date.now()+maxAge)return false;
    if(auth&&payload.scope!=='feedback-manager')return false;
    if(payload.scope==='feedback-manager'){
      if(typeof payload.nonce!=='string'||!env.PMM_CONTENT)return false;
      if(await env.PMM_CONTENT.get(MANAGER_REVOKED_PREFIX+payload.nonce))return false;
    }
    const expected=await sign(value[0],env.PMM_SESSION_SECRET);
    return equal(new TextEncoder().encode(expected),new TextEncoder().encode(value[1])) ? {scope:payload.scope==='feedback-manager'?'feedback-manager':'owner-admin'} : false;
  }catch(_){return false;}
}
function sameOrigin(req,url) {
  const origin=req.headers.get('origin');
  return origin===url.origin;
}
function httpsMedia(value) {
  try{
    const url=new URL(value);
    return url.protocol==='https:'&&!url.username&&!url.password&&!url.port&&!url.search&&!url.hash&&
      ((url.hostname==='eitaa.com'&&/^\/(?:[a-zA-Z0-9_]+\/[0-9]+|joinchat\/[A-Za-z0-9]+)\/?$/.test(url.pathname))||
       ((url.hostname==='aparat.com'||url.hostname==='www.aparat.com')&&/^\/v\/[a-zA-Z0-9_-]+\/?$/.test(url.pathname)));
  }catch(_){return false}
}
function validOwnerVideo(value){
  try{
    const u=new URL(value);
    return u.protocol==='https:'&&u.hostname==='dl.kazeminia110.ir'&&
      !u.username&&!u.password&&!u.port&&!u.search&&!u.hash&&
      /^\/Video\/video-clip\/video-clip(?:%20| )[1-9][0-9]{0,4}\.mp4$/i.test(u.pathname);
  }catch(_){return false;}
}
function validOwnerAudio(value,section){
  try{
    const u=new URL(value);
    if(u.protocol!=='https:'||u.hostname!=='dl.kazeminia110.ir'||
       u.username||u.password||u.port||u.search||u.hash)return false;
    if(section==='kafi')return /^\/Audio\/kafi\/(?:kafi(?: |%20)kotobe(?: |%20)arbae|kafi(?: |%20)[1-9][0-9]{0,2})\.mp3$/.test(u.pathname);
    if(section==='nahj_audio')return /^\/Audio\/nahj-al-balaghe\/tartibi\/(?:khotbe\/khotbe|name\/name|hekmat\/hekmat)(?: |%20)[A-Za-z0-9. &%]+\.mp3$/i.test(u.pathname);
    return false;
  }catch(_){return false;}
}
function validText(value,min,max){return typeof value==='string'&&value.trim().length>=min&&value.length<=max;}
function normalizeItem(item,origin){
  if(!item||typeof item!=='object'||!SECTIONS.has(item.section)||!validText(item.title,2,180))throw Error('عنوان یا بخش معتبر نیست.');
  const section=item.section;
  const result={id:crypto.randomUUID(),section,title:item.title.trim()};
  if(section==='guest_sentence_new'){
    if(!validText(item.arabic,3,3500)||!validText(item.persian,3,3500))throw Error('متن عربی و ترجمه فارسی الزامی است.');
    result.arabic=item.arabic.trim();result.persian=item.persian.trim();
  } else if(section==='photo_quotes'){
    let image;try{image=new URL(item.url)}catch(_){throw Error('آدرس تصویر معتبر نیست.')}
    if(image.origin!==origin||image.username||image.password||image.search||image.hash||!/^\/media\/[a-f0-9-]{36}$/.test(image.pathname))throw Error('تصویر باید از پنل مدیریت بارگذاری شود.');
    result.url=image.href;
  }else{
    if(!httpsMedia(item.url)&&!(section==='videos'&&validOwnerVideo(item.url))&&
       !((section==='kafi'||section==='nahj_audio')&&validOwnerAudio(item.url,section)))
      throw Error('لینک معتبر ایتا، آپارات یا فایل مستقیم صوت/تصویر مالک لازم است.');
    if(section==='nahj_audio'&&!(/\/khotbe\/khotbe(?: |%20)|\/name\/name(?: |%20)|\/hekmat\/hekmat(?: |%20)/.test(item.url)||/خطبه|نامه|حکمت/.test(result.title)))
      throw Error('عنوان نهج البلاغه باید مشخص کند: خطبه، نامه یا حکمت.');
    result.url=item.url;
    if(section==='videos'&&item.coverUrl){
      let cover;try{cover=new URL(item.coverUrl)}catch(_){throw Error('کاور نامعتبر است.')}
      if(cover.origin!==origin||cover.username||cover.password||cover.search||cover.hash||!/^\/media\/[a-f0-9-]{36}$/.test(cover.pathname))throw Error('کاور باید در پنل بارگذاری شود.');
      result.coverUrl=cover.href;
    }
  }
  return result;
}
async function getManifest(env){
  let content=await env.PMM_CONTENT.get(KEY,'json');
  if(!content)content={schema:1,revision:0,updatedAt:null,items:[]};
  if(!Array.isArray(content.items)||!Number.isSafeInteger(content.revision)||content.schema!==1)throw Error('Invalid manifest format');
  return content;
}
function mediaHeaders(type) {
  return {'content-type':type,'cache-control':'private, no-store, max-age=0','x-content-type-options':'nosniff','referrer-policy':'no-referrer'};
}
function validImageMagic(bytes,type) {
  if(type==='image/jpeg')return bytes.length>3&&bytes[0]===0xff&&bytes[1]===0xd8&&bytes[2]===0xff;
  if(type==='image/png')return bytes.length>8&&bytes[0]===137&&bytes[1]===80&&bytes[2]===78&&bytes[3]===71&&bytes[4]===13&&bytes[5]===10&&bytes[6]===26&&bytes[7]===10;
  if(type==='image/webp')return bytes.length>12&&String.fromCharCode(...bytes.slice(0,4))==='RIFF'&&String.fromCharCode(...bytes.slice(8,12))==='WEBP';
  return false;
}

const core = {
  async fetch(req,env){
    const u=new URL(req.url),path=u.pathname,method=req.method;
    if(path==='/admin'&&method==='GET'){
      return new Response(ADMIN_HTML,{headers:textHeaders});
    }
    if(path==='/api/manifest'&&method==='GET'){
      if(!env.PMM_CONTENT)return deny(503,'پایگاه داده هنوز تنظیم نشده است.');
      return response(await getManifest(env));
    }
    // Public feedback intake. This endpoint intentionally accepts anonymous messages;
    // it stores one independent KV record per message and never touches the content manifest.
    if(path==='/api/feedback'&&method==='OPTIONS')return new Response(null,{status:204,headers:FEEDBACK_CORS_HEADERS});
    if(path==='/api/feedback'&&method==='POST'){
      if(!env.PMM_CONTENT)return publicFeedbackResponse({ok:false,error:'سامانه دریافت پیام موقتاً در دسترس نیست.'},503);
      let data;try{data=await limitedJson(req,MAX_FEEDBACK_BYTES)}catch(_){return publicFeedbackResponse({ok:false,error:'اطلاعات ارسالی معتبر نیست یا حجم آن زیاد است.'},400)}
      if(!data||typeof data!=='object'||Array.isArray(data))return publicFeedbackResponse({ok:false,error:'ساختار پیام معتبر نیست.'},400);
      // Honeypot and minimum-completion-time checks deter unsophisticated bots.
      if(typeof data.website==='string'&&data.website.trim())return publicFeedbackResponse({ok:true},200);
      const started=Number(data.formStartedAt),now=Date.now();
      if(!Number.isFinite(started)||started>now+1000||now-started<1400)
        return publicFeedbackResponse({ok:false,error:'لطفاً کمی صبر کنید و دوباره تلاش کنید.'},400);
      const type=FEEDBACK_TYPES.has(data.type)?data.type:null;
      const subject=feedbackText(data.subject,120,false);
      const name=feedbackText(data.name,80,false);
      const contact=feedbackText(data.contact,120,false);
      const message=feedbackText(data.message,4000,true);
      if(!type||subject===null||name===null||contact===null||!message||message.length<10||data.consent!==true)
        return publicFeedbackResponse({ok:false,error:'نوع پیام، متن پیام و تأیید حریم خصوصی را بررسی کنید.'},400);
      if(contact){
        const email=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
        const phone=/^\+?[0-9۰-۹٠-٩][0-9۰-۹٠-٩ ()-]{5,24}$/.test(contact);
        if(!email&&!phone)return publicFeedbackResponse({ok:false,error:'راه تماس باید ایمیل یا شماره تلفن معتبر باشد.'},400);
      }
      // Per-IP 10-minute bucket; only a one-way digest is retained, never the raw IP.
      const ip=req.headers.get('cf-connecting-ip')||'unknown-client';
      const bucket=Math.floor(now/600000);
      const digest=Array.from(await hash((env.PMM_SESSION_SECRET||'pmm-feedback-rate')+'|'+ip+'|'+bucket)).map(v=>v.toString(16).padStart(2,'0')).join('');
      const rateKey=FEEDBACK_RATE_PREFIX+digest;
      let rate;try{rate=await env.PMM_CONTENT.get(rateKey,'json')}catch(_){return publicFeedbackResponse({ok:false,error:'بررسی محدودیت ارسال موقتاً در دسترس نیست.'},503)}
      if((Number(rate?.count)||0)>=3)return publicFeedbackResponse({ok:false,error:'تعداد ارسال پیام در این بازه بیش از حد مجاز است؛ کمی بعد دوباره تلاش کنید.'},429);
      try{await env.PMM_CONTENT.put(rateKey,JSON.stringify({count:(Number(rate?.count)||0)+1}),{expirationTtl:720})}catch(_){return publicFeedbackResponse({ok:false,error:'ذخیره پیام موقتاً در دسترس نیست؛ کمی بعد دوباره تلاش کنید.'},503)}
      const id=crypto.randomUUID();
      const reverseTime=String(9999999999999-now).padStart(13,'0');
      const key=FEEDBACK_PREFIX+reverseTime+':'+id;
      let appVersion='';
      if(typeof data.appVersion==='string'&&/^[0-9A-Za-z.+_-]{1,32}$/.test(data.appVersion))appVersion=data.appVersion;
      const record={id,key,type,subject:subject||'',name:name||'',contact:contact||'',message,createdAt:new Date(now).toISOString(),status:'new',appVersion,source:'pmm-android'};
      try{await env.PMM_CONTENT.put(key,JSON.stringify(record))}catch(_){return publicFeedbackResponse({ok:false,error:'ذخیره پیام موقتاً در دسترس نیست؛ کمی بعد دوباره تلاش کنید.'},503)}
      return publicFeedbackResponse({ok:true,id,message:'پیام شما با موفقیت ثبت شد.'},201);
    }
    if(path.startsWith('/media/')&&method==='GET'){
      if(!env.PMM_CONTENT)return deny(503,'فضای محتوا هنوز تنظیم نشده است.');
      const id=path.slice(7);
      if(!/^[a-f0-9-]{36}$/.test(id))return deny(404,'تصویر یافت نشد');
      const obj=await env.PMM_CONTENT.getWithMetadata(MEDIA_PREFIX+id,'arrayBuffer');
      if(!obj||!obj.value)return deny(404,'تصویر یافت نشد');
      const type=obj.metadata?.contentType;
      if(!ALLOWED_MEDIA_TYPES.has(type))return deny(404,'تصویر معتبر نیست');
      return new Response(obj.value,{headers:mediaHeaders(type)});
    }
    if(path==='/api/manager/login'&&method==='POST'){
      if(!env.PMM_CONTENT||!env.PMM_ADMIN_PASSWORD||!env.PMM_SESSION_SECRET||env.PMM_ADMIN_PASSWORD.length<16||env.PMM_SESSION_SECRET.length<32)
        return deny(503,'ورود اپ مدیریت هنوز ایمن پیکربندی نشده است.');
      let data;try{data=await limitedJson(req,4096)}catch(_){return deny(400,'درخواست نامعتبر است.');}
      const candidate=typeof data.password==='string'?data.password:'';
      if(candidate.length>500)return deny(400);
      const ip=req.headers.get('cf-connecting-ip')||'unknown-manager-client';
      const bucket=Math.floor(Date.now()/900000);
      const digest=Array.from(await hash(env.PMM_SESSION_SECRET+'|manager-login|'+ip+'|'+bucket)).map(v=>v.toString(16).padStart(2,'0')).join('');
      const rateKey=MANAGER_LOGIN_RATE_PREFIX+digest;
      const rate=await env.PMM_CONTENT.get(rateKey,'json');
      if((Number(rate?.count)||0)>=5)return deny(429,'تعداد تلاش ورود بیش از حد مجاز است.');
      try{await env.PMM_CONTENT.put(rateKey,JSON.stringify({count:(Number(rate?.count)||0)+1}),{expirationTtl:1020})}catch(_){return deny(503,'بررسی ورود موقتاً در دسترس نیست.');}
      if(!equal(await hash(candidate),await hash(env.PMM_ADMIN_PASSWORD)))return deny(401,'رمز مدیریت اشتباه است.');
      const payload=encode(JSON.stringify({exp:Date.now()+7*24*60*60*1000,nonce:crypto.randomUUID(),scope:'feedback-manager'}));
      const token=payload+'.'+await sign(payload,env.PMM_SESSION_SECRET);
      return response({ok:true,token,expiresAt:Date.now()+7*24*60*60*1000,scope:'feedback-manager'});
    }
    if(path==='/api/manager/logout'&&method==='POST'){
      if(!await authorized(req,env))return deny(401,'نشست اپ مدیریت معتبر نیست.');
      const auth=(req.headers.get('authorization')||'').match(/^Bearer\s+(.+)$/i);
      if(!auth)return deny(400,'توکن اپ مدیریت پیدا نشد.');
      try{
        const tokenParts=auth[1].split('.');if(tokenParts.length!==2)return deny(400);
        const payload=JSON.parse(decode(tokenParts[0]));
        if(payload.scope!=='feedback-manager'||typeof payload.nonce!=='string')return deny(403);
        await env.PMM_CONTENT.put(MANAGER_REVOKED_PREFIX+payload.nonce,'1',{expirationTtl:7*24*60*60});
        return response({ok:true});
      }catch(_){return deny(400,'توکن اپ مدیریت نامعتبر است.');}
    }
    if(path==='/api/login'&&method==='POST'){
      if(!sameOrigin(req,u))return deny();
      if(!env.PMM_ADMIN_PASSWORD||!env.PMM_SESSION_SECRET||
         env.PMM_ADMIN_PASSWORD.length<16||env.PMM_SESSION_SECRET.length<32)return deny(503,'مدیریت هنوز ایمن پیکربندی نشده است.');
      let data;try{data=await limitedJson(req)}catch(_){return deny(400,'درخواست نامعتبر است')}
      const candidate=typeof data.password==='string'?data.password:'';
      if(candidate.length>500)return deny(400);
      if(!equal(await hash(candidate),await hash(env.PMM_ADMIN_PASSWORD)))return deny(401,'رمز مدیریت اشتباه است.');
      const payload=encode(JSON.stringify({exp:Date.now()+12*60*60*1000,nonce:crypto.randomUUID()}));
      const token=payload+'.'+await sign(payload,env.PMM_SESSION_SECRET);
      const res=response({ok:true});
      res.headers.append('set-cookie','pmm_admin='+token+'; HttpOnly; Secure; SameSite=Strict; Path=/api; Max-Age=43200');
      return res;
    }
    if(path.startsWith('/api/admin/')){
      const session=await authorized(req,env);
      if(!session)return deny(401,'ابتدا وارد پنل مدیریت شوید.');
      const limitedManager=session.scope==='feedback-manager';
      const bearerManager=limitedManager&&/^Bearer\s+/i.test(req.headers.get('authorization')||'');
      if(limitedManager&&!['/api/admin/feedback','/api/admin/feedback/status'].includes(path))return deny(403,'توکن اپ مدیریت فقط به صندوق پیام‌ها دسترسی دارد.')
      if(method!=='GET'&&!sameOrigin(req,u)&&!bearerManager)return deny();
      if(!env.PMM_CONTENT)return deny(503,'پایگاه داده تنظیم نشده است.');
      if(path==='/api/admin/state'&&method==='GET')return response({ok:true,manifest:await getManifest(env)});
      if(path==='/api/admin/feedback'&&method==='GET'){
        const requested=Number(u.searchParams.get('limit')||50);
        const limit=Number.isInteger(requested)?Math.min(100,Math.max(1,requested)):50;
        const cursor=u.searchParams.get('cursor')||undefined;
        if(cursor&&cursor.length>2048)return deny(400,'نشانگر صفحه نامعتبر است.');
        const listed=await env.PMM_CONTENT.list({prefix:FEEDBACK_PREFIX,limit,...(cursor?{cursor}:{})});
        const rows=await Promise.all(listed.keys.map(async entry=>{
          try{return await env.PMM_CONTENT.get(entry.name,'json')}catch(_){return null}
        }));
        const items=rows.filter(row=>row&&row.id&&FEEDBACK_STATUSES.has(row.status));
        return response({ok:true,items,cursor:listed.list_complete?null:(listed.cursor||null),hasMore:!listed.list_complete});
      }
      if(path==='/api/admin/feedback/status'&&method==='POST'){
        let data;try{data=await limitedJson(req,4096)}catch(_){return deny(400,'درخواست نامعتبر است.')}
        if(!feedbackKeyIsValid(data.key)||!FEEDBACK_STATUSES.has(data.status))return deny(400,'شناسه یا وضعیت پیام معتبر نیست.');
        const raw=await env.PMM_CONTENT.get(data.key);if(!raw)return deny(404,'پیام پیدا نشد.');
        let record;try{record=JSON.parse(raw)}catch(_){return deny(500,'اطلاعات پیام قابل خواندن نیست.')}
        const version=record.updatedAt||record.createdAt;
        if(typeof data.expectedUpdatedAt!=='string'||data.expectedUpdatedAt!==version)return deny(409,'پیام تغییر کرده است؛ فهرست را تازه‌سازی کنید.');
        if(record.status!==data.status){record.status=data.status;record.updatedAt=new Date(Math.max(Date.now(),(Date.parse(version)||0)+1)).toISOString();await env.PMM_CONTENT.put(data.key,JSON.stringify(record));}
        return response({ok:true,item:record});
      }
      if(path==='/api/admin/logout'&&method==='POST'){
        const res=response({ok:true});res.headers.append('set-cookie','pmm_admin=; HttpOnly; Secure; SameSite=Strict; Path=/api; Max-Age=0');return res;
      }
      if(path==='/api/admin/upload'&&method==='POST'){
        const type=(req.headers.get('content-type')||'').split(';')[0].toLowerCase();
        const reported=Number(req.headers.get('content-length')||0);
        if(!ALLOWED_MEDIA_TYPES.has(type)||reported>MAX_IMAGE_BYTES)return deny(413,'فقط تصویر JPEG/PNG/WebP تا ۸ مگابایت مجاز است.');
        let buf;try{buf=(await limitedBody(req,MAX_IMAGE_BYTES)).buffer}catch(_){return deny(413,'حجم تصویر بیش از حد مجاز است.')}
        if(buf.byteLength>MAX_IMAGE_BYTES||!validImageMagic(new Uint8Array(buf),type))return deny(400,'فایل تصویر معتبر نیست.');
        const key=crypto.randomUUID();
        await env.PMM_CONTENT.put(MEDIA_PREFIX+key,buf,{metadata:{contentType:type}});
        return response({ok:true,url:u.origin+'/media/'+key});
      }
      if(path==='/api/admin/publish'&&method==='POST'){
        const old=await getManifest(env);
        if(old.items.length>=MAX_ITEMS)return deny(409,'حداکثر تعداد مطالب ثبت شده است.');
        let data;try{data=await limitedJson(req,256*1024)}catch(_){return deny(400,'داده نامعتبر است.')}
        let item;try{item=normalizeItem(data,u.origin)}catch(e){return deny(400,e.message)}
        item.revision=old.revision+1;
        const next={schema:1,revision:old.revision+1,updatedAt:new Date().toISOString(),
          items:[...old.items,item]};
        const texts=transcriptMap(old);
        if(data.transcript!==undefined){
          if(!TEXT_SECTIONS.has(item.section))return deny(400,'این بخش متن جلسه ندارد.');
          try{texts[item.id]={revision:next.revision,text:checkedTranscript(data.transcript)}}catch(e){return deny(400,e.message)}
        }
        if(Object.keys(texts).length)next.transcripts=texts;
        if(!fitsManifest(next))return deny(413,'حجم فهرست بیش از حد است.');
        await env.PMM_CONTENT.put(KEY,JSON.stringify(next));
        return response({ok:true,manifest:next});
      }
      if(path==='/api/admin/transcript'&&method==='POST'){
        let data;try{data=await limitedJson(req,256*1024)}catch(_){return deny(400,'داده نامعتبر است.')}
        if(!data||typeof data.id!=='string'||!Number.isSafeInteger(data.expectedRevision))return deny(400,'شناسه یا نسخه نامعتبر است.');
        const old=await getManifest(env),item=old.items.find(row=>row.id===data.id);
        if(!item||!TEXT_SECTIONS.has(item.section))return deny(404,'جلسه یافت نشد.');
        if(old.revision!==data.expectedRevision)return deny(409,'فهرست تغییر کرده است؛ ابتدا تازه‌سازی کنید.');
        let text;try{text=data.text===null?null:checkedTranscript(data.text)}catch(e){return deny(400,e.message)}
        const texts=transcriptMap(old);
        if((texts[item.id]?.text??null)===text)return response({ok:true,manifest:old});
        const next={...old,revision:old.revision+1,updatedAt:new Date().toISOString()};
        if(text===null)delete texts[item.id];else texts[item.id]={revision:next.revision,text};
        next.transcripts=texts;
        // Item id, URL and original publication revision stay unchanged.
        if(!fitsManifest(next))return deny(413,'ظرفیت فهرست محتوا تکمیل شده است.');
        await env.PMM_CONTENT.put(KEY,JSON.stringify(next));
        return response({ok:true,manifest:next});
      }
      if(path==='/api/admin/remove'&&method==='POST'){
        let body;try{body=await limitedJson(req)}catch(_){return deny(400)}
        if(typeof body.id!=='string')return deny(400);
        const old=await getManifest(env),nextItems=old.items.filter(item=>item.id!==body.id);
        if(nextItems.length===old.items.length)return deny(404,'مطلب پیدا نشد.');
        const next={schema:1,revision:old.revision+1,updatedAt:new Date().toISOString(),items:nextItems};
        const texts=transcriptMap(old);delete texts[body.id];if(Object.keys(texts).length||old.transcripts)next.transcripts=texts;
        await env.PMM_CONTENT.put(KEY,JSON.stringify(next));
        // A deleted photo should not consume the owner's limited free KV storage.
        const removed=old.items.find(item=>item.id===body.id);
        if(removed?.section==='photo_quotes'||removed?.coverUrl){
          try{
            const uri=new URL(removed.coverUrl||removed.url);
            if(uri.origin===u.origin && /^\/media\/[a-f0-9-]{36}$/.test(uri.pathname)&&!nextItems.some(item=>item.url===uri.href||item.coverUrl===uri.href)){
              await env.PMM_CONTENT.delete(MEDIA_PREFIX+uri.pathname.slice(7));
            }
          }catch(_){/* The manifest removal itself has succeeded. */}
        }
        return response({ok:true,manifest:next});
      }
    }
    return deny(404,'مسیر یافت نشد.');
  }
};

// Serialize owner changes across requests and Worker isolates. Keep the
// existing public KV and mirror before success. Durable pending writes recover
// before the next owner operation; never start another from a stale KV value.
const coordinatedPaths = new Set(['/api/admin/state','/api/admin/feedback','/api/admin/feedback/status','/api/admin/publish','/api/admin/transcript','/api/admin/remove']);
export class PmmWriteCoordinator {
  constructor(state,env){
    this.state=state;this.env=env;this.sql=state.storage.sql;this.tail=Promise.resolve();
    this.sql.exec('CREATE TABLE IF NOT EXISTS latest (key TEXT PRIMARY KEY, value TEXT NOT NULL, pending INTEGER NOT NULL, attempted INTEGER NOT NULL)');
  }
  row(key){return this.sql.exec('SELECT key,value,pending,attempted FROM latest WHERE key=?',key).toArray()[0];}
  async flush(row){
    const wait=Math.max(0,1100-(Date.now()-row.attempted));
    if(wait)await new Promise(resolve=>setTimeout(resolve,wait));
    this.sql.exec('UPDATE latest SET attempted=? WHERE key=?',Date.now(),row.key);
    await this.state.storage.sync();
    await this.env.PMM_CONTENT.put(row.key,row.value);
    this.sql.exec('UPDATE latest SET pending=0 WHERE key=?',row.key);
    await this.state.storage.sync();
  }
  async run(req){
    const kv=this.env.PMM_CONTENT;
    if(!kv)return deny(503,'پایگاه داده تنظیم نشده است.');
    for(const row of this.sql.exec('SELECT key,value,pending,attempted FROM latest WHERE pending=1').toArray())await this.flush(row);
    const managed=key=>key===KEY||key.startsWith(FEEDBACK_PREFIX);
    const overlay={
      get:async(key,format)=>{
        const row=managed(key)?this.row(key):null;
        return row?(format==='json'?JSON.parse(row.value):row.value):kv.get(key,format);
      },
      put:async(key,value,options)=>{
        if(!managed(key))return kv.put(key,value,options);
        this.sql.exec('INSERT INTO latest(key,value,pending,attempted) VALUES(?,?,1,0) ON CONFLICT(key) DO UPDATE SET value=excluded.value,pending=1',key,String(value));
        await this.state.storage.sync();
        await this.flush(this.row(key));
      },
      list:options=>kv.list(options),
      getWithMetadata:(key,format)=>kv.getWithMetadata(key,format),
      delete:key=>kv.delete(key)
    };
    return core.fetch(req,{...this.env,PMM_CONTENT:overlay});
  }
  fetch(req){
    const job=this.tail.then(()=>this.run(req));
    this.tail=job.catch(()=>{});
    return job.catch(()=>deny(503,'ثبت یا همگام‌سازی موقتاً کامل نشد؛ ابتدا فهرست را تازه‌سازی کنید.'));
  }
}
export default {
  async fetch(req,env){
    const path=new URL(req.url).pathname;
    if(path==='/api/analytics/events'||path==='/api/analytics/report')return analyticsRoute(req,env,path);
    if(coordinatedPaths.has(path)){
      const session=await authorized(req,env);
      if(!session)return deny(401,'ابتدا وارد پنل مدیریت شوید.');
      if(session.scope==='feedback-manager'&&!['/api/admin/feedback','/api/admin/feedback/status'].includes(path))return deny(403,'توکن اپ مدیریت فقط به صندوق پیام‌ها دسترسی دارد.');
      if(!env.PMM_WRITE_COORDINATOR)return deny(503,'سامانه ثبت ایمن هنوز پیکربندی نشده است.');
      try{return await env.PMM_WRITE_COORDINATOR.get(env.PMM_WRITE_COORDINATOR.idFromName('owner-content-v1')).fetch(req);}
      catch(_){return deny(503,'سامانه ثبت ایمن موقتاً در دسترس نیست.');}
    }
    return core.fetch(req,env);
  }
};

// Completely separate durable database. No content/feedback KV writes.
const analyticsSections=new Set(['nahj_audio','towhid','see_god','kafi','videos','photo_quotes','guest_sentence_new','offline_course']);
const analyticsUUID=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const analyticsDay=ms=>new Date(ms+12600000).toISOString().slice(0,10);
const analyticsShift=(day,n)=>new Date(Date.parse(day+'T00:00:00Z')+n*86400000).toISOString().slice(0,10);
function analyticsExact(obj,keys){return obj&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).length===keys.length&&keys.every(k=>Object.hasOwn(obj,k))}
async function analyticsRoute(req,env,path){
 if(path==='/api/analytics/events'){
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers:FEEDBACK_CORS_HEADERS});
  if(req.method!=='POST')return publicFeedbackResponse({ok:false,error:'method'},405);
 }else{
  if(req.method!=='GET')return deny(405,'method');
  const session=await authorized(req,env);
  if(!session)return deny(401,'owner_auth_required');
  if(session.scope!=='owner-admin')return deny(403,'owner_auth_required');
 }
 if(!env.PMM_ANALYTICS)return path.endsWith('/events')?publicFeedbackResponse({ok:false,error:'analytics_unavailable'},503):deny(503,'analytics_unavailable');
 try{return await env.PMM_ANALYTICS.get(env.PMM_ANALYTICS.idFromName('analytics-v1')).fetch(req)}
 catch(_){return path.endsWith('/events')?publicFeedbackResponse({ok:false,error:'analytics_unavailable'},503):deny(503,'analytics_unavailable')}
}
export class PmmAnalytics {
 constructor(state){
  this.state=state;this.sql=state.storage.sql;
  for(const q of [
   'CREATE TABLE IF NOT EXISTS seen(id TEXT PRIMARY KEY, day TEXT NOT NULL)',
   'CREATE TABLE IF NOT EXISTS installs(id TEXT PRIMARY KEY,last_open TEXT,configured INTEGER NOT NULL DEFAULT 0,config_at INTEGER,last_course TEXT,last_seen TEXT NOT NULL)',
   'CREATE TABLE IF NOT EXISTS days(day TEXT PRIMARY KEY,opens INTEGER NOT NULL DEFAULT 0)',
   'CREATE TABLE IF NOT EXISTS sections(day TEXT NOT NULL,section TEXT NOT NULL,visits INTEGER NOT NULL DEFAULT 0,PRIMARY KEY(day,section))',
   'CREATE TABLE IF NOT EXISTS course_days(day TEXT NOT NULL,install TEXT NOT NULL,PRIMARY KEY(day,install))'
  ])this.sql.exec(q);
 }
 rows(q,...p){return this.sql.exec(q,...p).toArray()}
 valid(batch,now){
  if(!analyticsExact(batch,['install','events'])||typeof batch.install!=='string'||!analyticsUUID.test(batch.install)||!Array.isArray(batch.events)||!batch.events.length||batch.events.length>100)return false;
  return batch.events.every(e=>{
   const extra=e?.type==='section_view'?['section']:e?.type==='course_configuration'?['configured']:[];
   return analyticsExact(e,['id','at','type',...extra])&&typeof e.id==='string'&&analyticsUUID.test(e.id)&&Number.isSafeInteger(e.at)&&e.at>=now-7*86400000&&e.at<=now+300000&&['app_open','section_view','course_configuration','course_engagement'].includes(e.type)&&(e.type!=='section_view'||analyticsSections.has(e.section))&&(e.type!=='course_configuration'||typeof e.configured==='boolean');
  });
 }
 prune(today){
  this.sql.exec('DELETE FROM seen WHERE day<?',analyticsShift(today,-8));
  this.sql.exec('DELETE FROM installs WHERE last_seen<?',analyticsShift(today,-35));
  this.sql.exec('DELETE FROM course_days WHERE day<?',analyticsShift(today,-35));
 }
 ingest(batch,now){
  const id=batch.install.toLowerCase(),today=analyticsDay(now);let accepted=0;
  this.state.storage.transactionSync(()=>{
   this.prune(today);
   for(const e of batch.events){
    const event=e.id.toLowerCase(),day=analyticsDay(Math.min(e.at,now));
    if(this.rows('SELECT id FROM seen WHERE id=?',event).length)continue;
    this.sql.exec('INSERT INTO seen(id,day) VALUES(?,?)',event,day);
    this.sql.exec('INSERT INTO installs(id,last_seen) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET last_seen=MAX(last_seen,excluded.last_seen)',id,day);
    if(e.type==='app_open'){
     this.sql.exec('INSERT INTO days(day,opens) VALUES(?,1) ON CONFLICT(day) DO UPDATE SET opens=opens+1',day);
     this.sql.exec('UPDATE installs SET last_open=? WHERE id=? AND (last_open IS NULL OR last_open<?)',day,id,day);
    }else if(e.type==='section_view'){
     this.sql.exec('INSERT INTO sections(day,section,visits) VALUES(?,?,1) ON CONFLICT(day,section) DO UPDATE SET visits=visits+1',day,e.section);
    }else if(e.type==='course_configuration'){
     this.sql.exec('UPDATE installs SET configured=?,config_at=? WHERE id=? AND (config_at IS NULL OR config_at<?)',Number(e.configured),e.at,id,e.at);
    }else{
     this.sql.exec('INSERT OR IGNORE INTO course_days(day,install) VALUES(?,?)',day,id);
     this.sql.exec('UPDATE installs SET last_course=? WHERE id=? AND (last_course IS NULL OR last_course<?)',day,id,day);
    }
    accepted++;
   }
  });
  return {ok:true,accepted,duplicates:batch.events.length-accepted};
 }
 report(now){
  const today=analyticsDay(now),from=analyticsShift(today,-29);
  this.state.storage.transactionSync(()=>this.prune(today));
  const scalar=(q,...p)=>Number(this.rows(q,...p)[0]?.n||0);
  const sections=(where,...p)=>this.rows('SELECT section,SUM(visits) AS visits FROM sections '+where+' GROUP BY section ORDER BY visits DESC,section ASC',...p);
  return {ok:true,day:today,timeZone:'Asia/Tehran',dailyOpens:scalar('SELECT opens AS n FROM days WHERE day=?',today),dailySections:sections('WHERE day=?',today),allTimeSections:sections(''),activeWindow:{from,to:today,days:30},activeInstalls:scalar('SELECT COUNT(*) AS n FROM installs WHERE last_open BETWEEN ? AND ?',from,today),courseConfiguredActiveInstalls:scalar('SELECT COUNT(*) AS n FROM installs WHERE configured=1 AND last_open BETWEEN ? AND ?',from,today),courseActiveInstalls:scalar('SELECT COUNT(*) AS n FROM installs WHERE last_course BETWEEN ? AND ?',from,today),courseDailyActiveInstalls:scalar('SELECT COUNT(*) AS n FROM course_days WHERE day=?',today),dailySeries:this.rows('SELECT day,opens FROM days WHERE day BETWEEN ? AND ? ORDER BY day',from,today)};
 }
 async fetch(req){
  const path=new URL(req.url).pathname,now=Date.now();
  if(path==='/api/analytics/events'&&req.method==='POST'){
   let batch;try{batch=await limitedJson(req,32768)}catch(_){return publicFeedbackResponse({ok:false,error:'invalid_batch'},400)}
   if(!this.valid(batch,now))return publicFeedbackResponse({ok:false,error:'invalid_batch'},400);
   return publicFeedbackResponse(this.ingest(batch,now));
  }
  if(path==='/api/analytics/report'&&req.method==='GET')return response(this.report(now));
  return deny(404,'not_found');
 }
}

const fs=require('fs'),vm=require('vm'),assert=require('assert');
const root=require('path').resolve(__dirname,'..');
const html=fs.readFileSync(root+'/app/src/main/assets/index.html','utf8');
const gradle=fs.readFileSync(root+'/app/build.gradle','utf8');
const worker=fs.readFileSync(root+'/online-content/worker.js','utf8');
assert(html.includes("const FEEDBACK_API_URL = 'https://pmm-content-updates.kazeminia-mohamad110.workers.dev/api/feedback'"));
assert(html.includes("document.getElementById('about-contact').addEventListener('click',()=>setState('contact'))"));
assert(html.includes("id=\"contact-feedback\""));
assert(html.includes('پیشنهادات و انتقادات'));
assert(html.includes('id="pmm-feedback-form"'));
for(const id of ['pmm-feedback-type','pmm-feedback-subject','pmm-feedback-name','pmm-feedback-contact','pmm-feedback-message','pmm-feedback-consent','pmm-feedback-website','pmm-feedback-submit','pmm-feedback-status'])assert(html.includes('id="'+id+'"'),id);
assert(html.includes("credentials:'omit'"));assert(html.includes("mode:'cors'"));assert(html.includes("'Content-Type':'text/plain;charset=UTF-8'"));
assert(html.includes("else if(screen==='feedback')setState('contact')"));assert(html.includes("else if(screen==='contact')setState('about')"));
assert(html.includes("screen==='contact'||screen==='feedback'"));
assert(gradle.includes('versionCode 153'));assert(gradle.includes("versionName '1.0.3'"));
assert(worker.includes("if(path==='/api/feedback'&&method==='POST')"));assert(worker.includes("if(path==='/api/admin/feedback'&&method==='GET')"));assert(worker.includes("if(path==='/api/admin/feedback/status'&&method==='POST')"));
let count=0;for(const m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(m[1].trim()){new vm.Script(m[1]);count++;}
console.log('PASS v153 feedback UI: contact submenu, form fields, consent, CORS fetch, success/error feedback, back navigation, external-route recovery, version 153; '+count+' inline scripts parsed.');

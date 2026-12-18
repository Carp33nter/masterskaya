'use strict';
const E=SiteGen.esc,root=document.getElementById('editor'),statusEl=document.getElementById('status');
let data, published, current=-1, images=[];
function message(t){statusEl.textContent=t}
function db(){return new Promise((ok,no)=>{let r=indexedDB.open('masterskaya-drafts',1);r.onupgradeneeded=()=>r.result.createObjectStore('draft');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
async function draftRead(){let d=await db();try{return await new Promise((ok,no)=>{let r=d.transaction('draft').objectStore('draft').get(location.pathname);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}finally{d.close()}}
async function save(){try{let d=await db();await new Promise((ok,no)=>{let tx=d.transaction('draft','readwrite');tx.objectStore('draft').put(data,location.pathname);tx.oncomplete=ok;tx.onerror=()=>no(tx.error)});d.close();message('Черновик сохранён в браузере.')}catch(e){message('Не удалось сохранить черновик. Скачайте архив перед закрытием страницы.')}}
function list(){
root.innerHTML='<label>Название блога</label><input id="name" value="'+E(data.name)+'"><button data-action="name">Сохранить название</button><h2>Публикации</h2>'+
data.posts.map((p,i)=>'<div class="editRow"><b>'+E(p.title)+'</b><br><button data-action="edit" data-i="'+i+'">Изменить</button><button data-action="delete" data-i="'+i+'">Удалить</button></div>').join('')+
'<button class="primary" data-action="new">Новая публикация</button><h2>Публикация сайта</h2><button class="primary" data-action="export">Скачать ZIP для GitHub</button><button data-action="restore">Загрузить опубликованную версию</button>';
}
function edit(i){current=i;let p=data.posts[i]||{title:'',category:'Обзоры',body:'',images:[],date:SiteGen.today()};images=[...p.images];
root.innerHTML='<h2>'+(i<0?'Новая публикация':'Редактирование')+'</h2><label>Заголовок</label><input id="title" value="'+E(p.title)+'"><label>Категория</label><input id="category" value="'+E(p.category)+'"><label>Дата публикации</label><input id="date" type="date" value="'+E(p.date||SiteGen.today())+'"><label>Текст</label><textarea id="body">'+E(p.body)+'</textarea><label>Добавить фотографии</label><input id="photos" type="file" accept="image/*" multiple><div class="preview" id="preview"></div><p><button class="primary" data-action="save">Сохранить статью</button><button data-action="cancel">Отмена</button></p>';
preview();document.getElementById('photos').onchange=async e=>{let input=e.target;input.disabled=true;root.querySelector('[data-action=save]').disabled=true;try{let added=await Promise.all(Array.from(input.files).filter(f=>f.type.startsWith('image/')).map(f=>new Promise((ok,no)=>{let r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(f)})));images.push(...added);preview()}catch(err){message('Не удалось прочитать фото.')}finally{input.disabled=false;input.value='';root.querySelector('[data-action=save]').disabled=false}};
}
function preview(){document.getElementById('preview').innerHTML=images.map((src,i)=>'<div><img src="'+E(src)+'" alt="Фото"><button data-action="remove" data-i="'+i+'">Убрать</button></div>').join('')}
root.addEventListener('click',async e=>{let b=e.target.closest('button[data-action]');if(!b)return;let a=b.dataset.action,i=Number(b.dataset.i);
if(a==='name'){let n=document.getElementById('name').value.trim();if(n){data.name=n;await save()}}
if(a==='new')edit(-1);
if(a==='edit')edit(i);
if(a==='cancel')list();
if(a==='remove'){images.splice(i,1);preview()}
if(a==='save'){let title=document.getElementById('title').value.trim(),body=document.getElementById('body').value.trim();if(!title){message('Введите заголовок.');return}
let p={date:document.getElementById('date').value||SiteGen.today(),id:current<0?'post-'+Date.now()+'-'+Math.random().toString(36).slice(2,8):data.posts[current].id,title,body,category:document.getElementById('category').value.trim()||'Обзоры',images:[...images]};
if(current<0)data.posts.unshift(p);else data.posts[current]=p;await save();list()}
if(a==='delete'&&confirm('Удалить статью из черновика?')){data.posts.splice(i,1);await save();list()}
if(a==='restore'&&confirm('Заменить локальный черновик опубликованной версией?')){data=structuredClone(published);await save();list()}
if(a==='export'){b.disabled=true;try{message('Готовлю архив…');await exportZip();message('Архив скачан. Распакуйте его и загрузите содержимое в GitHub.')}catch(err){message('Не удалось подготовить архив: '+err.message)}finally{b.disabled=false}}
});
const progress=document.createElement('progress');
progress.style.cssText='width:100%;max-width:600px;height:16px;display:none;margin:8px 0';
progress.setAttribute('aria-label','Подготовка архива');
statusEl.after(progress);
async function bytes(url){
 let last;
 for(let attempt=0;attempt<2;attempt++){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);
  try{let r=await fetch(url,{signal:controller.signal});if(!r.ok)throw Error('HTTP '+r.status);return new Uint8Array(await r.arrayBuffer())}
  catch(e){last=e;if(url.startsWith('data:'))break}
  finally{clearTimeout(timer)}
 }
 throw Error('Не удалось загрузить файл '+(url.startsWith('data:')?'фотографии':url)+' — '+(last?.name==='AbortError'?'время ожидания истекло':last?.message||'ошибка сети'));
}
async function exportZip(){
 let copy=structuredClone(data),files={},jobs=[];
 for(const p of copy.posts){for(let i=0;i<p.images.length;i++){
  let src=p.images[i],mime=src.startsWith('data:')?src.slice(5,src.indexOf(';')):'';
  let ext=mime==='image/png'?'png':mime==='image/webp'?'webp':mime==='image/gif'?'gif':(src.match(/\.(jpg|jpeg|png|webp|gif)(?:$|\?)/i)||[])[1]||'jpg';
  let path='assets/'+p.id+'-'+(i+1)+'.'+ext;
  jobs.push({src,path});p.images[i]=path;
 }}
 for(const f of ['site.css','sitegen.js','editor.html','editor.js'])jobs.push({src:f,path:f});
 let next=0,done=0,failure=null;
 progress.max=jobs.length||1;progress.value=0;progress.style.display='block';
 message('Загрузка файлов: 0 из '+jobs.length);
 try{
  async function worker(){
   while(!failure){
    let i=next++;if(i>=jobs.length)return;
    let job=jobs[i];
    try{files[job.path]=await bytes(job.src);done++;progress.value=done;message('Загрузка файлов: '+done+' из '+jobs.length)}
    catch(e){failure=e;return}
   }
  }
  await Promise.all(Array.from({length:Math.min(6,jobs.length)},()=>worker()));
  if(failure)throw failure;
  files['content.json']=JSON.stringify(copy,null,2);
  files['content.js']='globalThis.BlogContent='+JSON.stringify(copy)+';';
  Object.assign(files,SiteGen.build(copy));
  message('Собираю ZIP…');await new Promise(resolve=>setTimeout(resolve,30));
  let blob=zip(files),url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='masterskaya-blog.zip';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
 }finally{progress.style.display='none'}
}
function zip(files){
const enc=new TextEncoder(),chunks=[],central=[];let offset=0,centralSize=0,count=0;
let table=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;table[n]=c>>>0}
function crc(b){let c=0xffffffff;for(let x of b)c=table[(c^x)&255]^(c>>>8);return (c^0xffffffff)>>>0}
function header(size){let b=new Uint8Array(size),v=new DataView(b.buffer);return {b,u:(o,n)=>v.setUint16(o,n,true),w:(o,n)=>v.setUint32(o,n,true)}}
for(const [name,value] of Object.entries(files)){let n=enc.encode(name),b=typeof value==='string'?enc.encode(value):value,c=crc(b),h=header(30);h.w(0,0x04034b50);h.u(4,20);h.u(6,0x800);h.u(12,33);h.w(14,c);h.w(18,b.length);h.w(22,b.length);h.u(26,n.length);
let ch=header(46);ch.w(0,0x02014b50);ch.u(4,20);ch.u(6,20);ch.u(8,0x800);ch.u(14,33);ch.w(16,c);ch.w(20,b.length);ch.w(24,b.length);ch.u(28,n.length);ch.w(42,offset);
chunks.push(h.b,n,b);central.push(ch.b,n);offset+=30+n.length+b.length;centralSize+=46+n.length;count++}
let end=header(22);end.w(0,0x06054b50);end.u(8,count);end.u(10,count);end.w(12,centralSize);end.w(16,offset);return new Blob([...chunks,...central,end.b],{type:'application/zip'});
}
published=structuredClone(globalThis.BlogContent);data=structuredClone(published);list();
(async()=>{try{let saved=await draftRead();if(saved){data=saved;for(const p of data.posts){if(!p.date)p.date=published.posts.find(x=>x.id===p.id)?.date||SiteGen.today()}list();message('Открыт локальный черновик.')}}catch(e){}})();

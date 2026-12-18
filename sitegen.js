(function(root){
'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function page(title,body,name,prefix=''){
return '<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+' — '+esc(name)+'</title><link rel="stylesheet" href="'+prefix+'site.css"></head><body><header class="top"><div class="wrap bar"><a class="brand" href="'+prefix+'index.html"><span class="mark">⚒</span>'+esc(name)+'</a><nav class="nav"><a href="'+prefix+'index.html">Главная</a><a href="'+prefix+'index.html#posts">Публикации</a></nav></div></header><main class="wrap">'+body+'</main><footer class="footer"><div class="wrap">'+esc(name)+' · Блог об инструменте · <a class="back" href="'+prefix+'editor.html">Редактор</a></div></footer></body></html>';
}
function picture(src,alt,more=''){return '<img src="'+esc(src)+'" alt="'+esc(alt)+'" '+more+'>'}
function build(data){
let files={},posts=data.posts||[],first=posts[0],name=data.name||'Мастерская';
let hero=first?'<section class="hero"><div class="heroText"><span class="tag">Главная публикация</span><h2>'+esc(first.title)+'</h2><p>'+esc(first.body.slice(0,130))+'</p><a class="cta" href="post-'+esc(first.id)+'.html">Читать обзор ↗</a></div>'+(first.images[0]?picture(first.images[0],first.title,'fetchpriority="high"'):'')+'</section>':'';
let cards=posts.map(p=>'<a class="card" href="post-'+esc(p.id)+'.html">'+(p.images[0]?picture(p.images[0],p.title,'loading="lazy" decoding="async"'):'')+'<div class="cardBody"><span class="mini">'+esc(p.category)+'</span><h3>'+esc(p.title)+'</h3><p>'+esc(p.body.slice(0,100))+'</p></div></a>').join('');
files['index.html']=page(name,'<div class="intro"><div class="eyebrow">Блог об инструменте</div><h1>'+esc(name)+'</h1></div>'+hero+'<section class="section" id="posts"><h2>Публикации</h2><div class="cards">'+cards+'</div></section>',name);
for(const p of posts){let gallery=p.images.map((im,i)=>picture(im,p.title+' — фото '+(i+1),i===0?'decoding="async"':'loading="lazy" decoding="async"')).join('');
files['post-'+p.id+'.html']=page(p.title,'<article class="article"><a class="back" href="index.html#posts">← Все публикации</a><p class="mini">'+esc(p.category)+'</p><h1>'+esc(p.title)+'</h1><p class="articleText">'+esc(p.body)+'</p>'+gallery+'<p><a class="back" href="index.html#posts">← Все публикации</a></p></article>',name);
}return files;
}
root.SiteGen={build,esc};
if(typeof module!=='undefined'&&module.exports)module.exports=root.SiteGen;
})(globalThis);

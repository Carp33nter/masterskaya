(function(root){
'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function excerpt(value,limit=100){
 const s=String(value??'').replace(/\s+/g,' ').trim();
 const chars=Array.from(s);if(chars.length<=limit)return s;
 let cut=chars.slice(0,limit).join('');
 if(chars[limit] && !/\s/.test(chars[limit])){let n=cut.lastIndexOf(' ');cut=n>0?cut.slice(0,n):s.split(' ')[0]}
 return cut.trimEnd().replace(/[,;:.…]+$/u,'')+'…';
}
function today(){let d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function dateLabel(s){let m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||'');return m?m[3]+'.'+m[2]+'.'+m[1]:''}
function dateTag(s){let label=dateLabel(s);return label?'<time class="pubDate" datetime="'+esc(s)+'">'+label+'</time>':''}
function page(title,body,name,home=false){
 const contact=home?' · Связь с администратором: <a class="back" href="mailto:midastirit@gmail.com">midastirit@gmail.com</a>':'';
 return '<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+' — '+esc(name)+'</title><link rel="stylesheet" href="site.css"></head><body><header class="top"><div class="wrap bar"><a class="brand" href="index.html"><span class="mark">⚒</span>'+esc(name)+'</a><nav class="nav"><a href="index.html">Главная</a><a href="index.html#posts">Публикации</a></nav></div></header><main class="wrap">'+body+'</main><footer class="footer"><div class="wrap">'+esc(name)+' · Блог об инструменте'+contact+'</div></footer></body></html>';
}
function picture(src,alt,more=''){return '<img src="'+esc(src)+'" alt="'+esc(alt)+'" '+more+'>'}
function build(data){
 let files={},posts=[...(data.posts||[])].sort((a,b)=>(b.date||'').localeCompare(a.date||'')),first=posts[0],name=data.name||'Мастерская';
 let hero=first?'<section class="hero"><div class="heroText"><span class="tag">Главная публикация</span><h2>'+esc(first.title)+'</h2>'+dateTag(first.date)+'<p>'+esc(excerpt(first.body,130))+'</p><a class="cta" href="post-'+esc(first.id)+'.html">Читать обзор ↗</a></div>'+(first.images[0]?'<div class="heroImage">'+picture(first.images[0],first.title,'fetchpriority="high"')+'</div>':'')+'</section>':'';
 let cards=posts.map(p=>'<a class="card" href="post-'+esc(p.id)+'.html">'+(p.images[0]?picture(p.images[0],p.title,'loading="lazy" decoding="async"'):'')+'<div class="cardBody"><span class="mini">'+esc(p.category)+'</span><h3>'+esc(p.title)+'</h3>'+dateTag(p.date)+'<p>'+esc(excerpt(p.body,100))+'</p></div></a>').join('');
 files['index.html']=page(name,'<div class="intro"><div class="eyebrow">Блог об инструменте</div><h1>'+esc(name)+'</h1></div>'+hero+'<section class="section" id="posts"><h2>Публикации</h2><div class="cards">'+cards+'</div></section>',name,true);
 for(const p of posts){let gallery=p.images.map((im,i)=>picture(im,p.title+' — фото '+(i+1),i===0?'decoding="async"':'loading="lazy" decoding="async"')).join('');
 files['post-'+p.id+'.html']=page(p.title,'<article class="article"><a class="back" href="index.html#posts">← Все публикации</a><p class="mini">'+esc(p.category)+'</p><h1>'+esc(p.title)+'</h1>'+dateTag(p.date)+'<p class="articleText">'+esc(p.body)+'</p>'+gallery+'<p><a class="back" href="index.html#posts">← Все публикации</a></p></article>',name);
 }return files;
}
root.SiteGen={build,esc,excerpt,today,dateLabel};
if(typeof module!=='undefined'&&module.exports)module.exports=root.SiteGen;
})(globalThis);

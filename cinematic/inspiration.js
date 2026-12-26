(()=>{
'use strict';
const section=document.querySelector('#inspiration'),arch=document.querySelector('#inspoArch'),track=document.querySelector('#inspoTrack'),dialog=document.querySelector('#inspoPreview'),body=document.querySelector('#inspoPreviewBody');
if(!section||!arch||!track||!dialog)return;
const entries=[
  [
    "Chậu hoa đào len",
    "Crochet peach blossom pot",
    "mini",
    "catalog-assets/2e7df7db7e42ed191782df63.webp"
  ],
  [
    "Móc khóa thú cưng bằng len",
    "Crochet pet keychain",
    "key",
    "catalog-assets/25f7f922f98945e5c78924a2.webp"
  ],
  [
    "Bó lưu ly len mini",
    "Mini crochet forget-me-not bouquet",
    "bouquet",
    "catalog-assets/021ebae2fdc61cab5bd604af.webp"
  ],
  [
    "Búp bê len áo dài đội nón lá",
    "Crochet doll in ao dai and conical hat",
    "plush",
    "catalog-assets/a5f51f5c17edeaa9a5ae9185.webp"
  ],
  [
    "Hộp quà thú bông và búp bê len",
    "Plush and crochet doll gift box",
    "gifts",
    "catalog-assets/ccc1b1a65b575eedb10f2a13.webp"
  ],
  [
    "Thú len amigurumi thêu tên",
    "Personalized embroidered amigurumi plush",
    "plush",
    "catalog-assets/8b3a9efa36961f7f6e1ad475.webp"
  ],
  [
    "Bó hồng mẫu đơn cánh kép",
    "Double-petal peony rose bouquet",
    "otherflower",
    "catalog-assets/6d17472c1d11e3d75d50c564.webp"
  ],
  [
    "Móc khóa thú len mini treo ba lô",
    "Mini crochet animal backpack keychain",
    "key",
    "catalog-assets/c52cdeb1a25bf21cc0e21bcb.webp"
  ],
  [
    "Bộ quà sinh nhật bằng len",
    "Crochet birthday gift set",
    "gifts",
    "catalog-assets/cc773f4f584dba0260542b3f.webp"
  ],
  [
    "Móc khóa thỏ bông bằng len",
    "Crochet bunny plush keychain",
    "key",
    "catalog-assets/ed5c33c69ded55e20464a007.webp"
  ]
];
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches,tr=(v,e)=>document.documentElement.lang==='en'?e:v,esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let width=0,height=0,u=1,pitch=196,offset=0,velocity=0,dragging=false,downX=0,downY=0,previousX=0,previousT=0,moved=false,suppressUntil=0,visible=false,paused=reduced,hover=false,keyFocus=false,raf=0,last=0,active=0;
track.innerHTML=entries.map(([vi,en],i)=>'<button class="inspo-tile" type="button" data-tile="'+i+'" style="--i:'+i+'" aria-label="'+esc(tr(vi,en))+'"><img loading="lazy" decoding="async" src="'+entries[i][3]+'" alt=""><span class="inspo-card-title" data-vi="'+esc(vi)+'" data-en="'+esc(en)+'">'+esc(tr(vi,en))+'</span><span class="inspo-icon" aria-hidden="true">↗</span></button>').join('');
const tiles=[...track.querySelectorAll('.inspo-tile')];
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),mod=(x,n)=>((x%n)+n)%n;
function roundedQuad(points,r){const rounded=points.map((p,i)=>{let prev=points[(i+points.length-1)%points.length],next=points[(i+1)%points.length];let a=Math.min(r,Math.hypot(p.x-prev.x,p.y-prev.y)*.45),b=Math.min(r,Math.hypot(p.x-next.x,p.y-next.y)*.45);let pa=Math.hypot(p.x-prev.x,p.y-prev.y)||1,pb=Math.hypot(p.x-next.x,p.y-next.y)||1;return {p,entry:{x:p.x+(prev.x-p.x)*a/pa,y:p.y+(prev.y-p.y)*a/pa},exit:{x:p.x+(next.x-p.x)*b/pb,y:p.y+(next.y-p.y)*b/pb}}});let f=p=>p.x.toFixed(1)+' '+p.y.toFixed(1),d='M '+f(rounded[0].entry);for(let i=0;i<rounded.length;i++){let q=rounded[i];if(i)d+=' L '+f(q.entry);d+=' Q '+f(q.p)+' '+f(q.exit)}return d+' Z'}
function layout(){let w=arch.clientWidth,h=arch.clientHeight;if(!w||!h)return;let old=pitch;width=w;height=h;u=w<=820?w/620:w/1440;pitch=196*u;offset=old?offset*pitch/old:0;render()}
function render(){if(!width)return;let total=pitch*entries.length,half=width/2;offset=mod(offset,total);for(let i=0;i<tiles.length;i++){let t=mod((i-4)*pitch-offset+total/2,total)-total/2,d=clamp(Math.abs(t)/Math.max(1,half),0,1.4),x=half+t*(1+.083*d*d),w=(170+48*d*d)*u,dl=clamp(Math.abs(x-w/2-half)/Math.max(1,half),0,1.28),dr=clamp(Math.abs(x+w/2-half)/Math.max(1,half),0,1.28),hl=(280+92*Math.pow(dl,2.6))*u,hr=(280+92*Math.pow(dr,2.6))*u,h=Math.max(hl,hr),y=height*.5-12*u*d*d-h/2,left=x-w/2;let el=tiles[i],onscreen=left+w>0&&left<width;
if(!onscreen){el.style.visibility='hidden';el.tabIndex=-1;continue}el.style.visibility='visible';el.tabIndex=(left>0&&left+w<width)?0:-1;el.style.width=w.toFixed(1)+'px';el.style.height=h.toFixed(1)+'px';el.style.transform='translate3d('+left.toFixed(1)+'px,'+y.toFixed(1)+'px,0)';let path=roundedQuad([{x:0,y:(h-hl)/2},{x:w,y:(h-hr)/2},{x:w,y:(h+hr)/2},{x:0,y:(h+hl)/2}],Math.max(6,15*u));el.style.clipPath='path("'+path+'")';el.style.zIndex=String(30-Math.round(d*10));}}
function tick(now){raf=0;let dt=Math.min(.055,Math.max(0,(now-last)/1000));last=now;
if(visible&&!document.hidden&&!dragging&&!dialog.open){if(Math.abs(velocity)>1){offset+=velocity*dt;velocity*=Math.exp(-3.6*dt)}else{velocity=0;if(!paused&&!keyFocus&&!hover)offset+=50*u*dt}render()}
if(visible&&!document.hidden)raf=requestAnimationFrame(tick)}
function start(){if(!raf&&visible&&!document.hidden){last=performance.now();raf=requestAnimationFrame(tick)}}
const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;section.classList.toggle('is-visible',visible);if(visible){layout();start()}else if(raf){cancelAnimationFrame(raf);raf=0}},{threshold:.05});observer.observe(arch);
addEventListener('resize',layout);document.addEventListener('visibilitychange',()=>{if(document.hidden&&raf){cancelAnimationFrame(raf);raf=0}else start()});
arch.addEventListener('pointerdown',e=>{if(e.button!==0&&e.pointerType==='mouse')return;dragging=true;moved=false;downX=previousX=e.clientX;downY=e.clientY;previousT=performance.now();velocity=0});
arch.addEventListener('pointermove',e=>{if(!dragging)return;let dx=e.clientX-downX,dy=e.clientY-downY;if(!moved&&Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>8){dragging=false;return}if(!moved&&Math.abs(dx)>6){moved=true;arch.classList.add('dragging');try{arch.setPointerCapture(e.pointerId)}catch{}}if(!moved)return;let now=performance.now(),delta=e.clientX-previousX,dt=Math.max(10,now-previousT);offset-=delta;velocity=clamp(-delta/dt*1000,-1800,1800);previousX=e.clientX;previousT=now;render()});
function finish(e){if(!dragging)return;dragging=false;arch.classList.remove('dragging');if(moved){suppressUntil=performance.now()+350;if(performance.now()-previousT>100)velocity=0}else velocity=0;try{if(arch.hasPointerCapture(e.pointerId))arch.releasePointerCapture(e.pointerId)}catch{}start()}
arch.addEventListener('pointerup',finish);arch.addEventListener('pointercancel',finish);arch.addEventListener('lostpointercapture',finish);
arch.addEventListener('mouseenter',()=>{hover=true});arch.addEventListener('mouseleave',()=>{hover=false;if(dragging&&!moved){dragging=false;velocity=0}});arch.addEventListener('focusin',()=>keyFocus=true);arch.addEventListener('focusout',e=>{if(!arch.contains(e.relatedTarget))keyFocus=false});
function nudge(dir){offset+=dir*pitch;velocity=0;render();start()}
document.querySelector('#inspoPrev').onclick=()=>nudge(-1);document.querySelector('#inspoNext').onclick=()=>nudge(1);
const pause=document.querySelector('#inspoPause');function syncPause(){section.classList.toggle('is-paused',paused);pause.textContent=paused?'▶':'Ⅱ';pause.setAttribute('aria-label',paused?tr('Phát carousel','Play carousel'):tr('Dừng carousel','Pause carousel'));pause.setAttribute('aria-pressed',String(paused))}
pause.onclick=()=>{paused=!paused;velocity=0;syncPause();start()};
arch.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();nudge(e.key==='ArrowRight'?1:-1)}});
function shop(filter){dialog.close();let reset=document.querySelector('#reset');if(reset){reset.click();if(filter){let chip=document.querySelector('.chip[data-cat="'+filter+'"]');if(chip)chip.click()}}}
function openPreview(i){active=i;let e=entries[i],label=tr(e[0],e[1]);body.innerHTML='<img src="'+entries[i][3]+'" alt="'+esc(label)+'"><div><small class="eyebrow">'+tr('GÓC CẢM HỨNG','GIFT INSPIRATION')+'</small><h2>'+esc(label)+'</h2><p>'+tr('Khám phá các mẫu cùng nhóm trong bộ sưu tập DecoreX.','Explore more gifts from this DecoreX collection.')+'</p><button class="inspo-cta" id="inspoShopLink" type="button">'+tr('Xem bộ sưu tập ↗','Shop this collection ↗')+'</button></div>';document.querySelector('#inspoShopLink').onclick=()=>shop(e[2]);if(!dialog.open)dialog.showModal()}
tiles.forEach((el,i)=>el.onclick=e=>{if(performance.now()<suppressUntil){e.preventDefault();return}openPreview(i)});
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});dialog.addEventListener('close',()=>{keyFocus=false;start()});document.querySelector('#inspoBrowse').onclick=e=>{e.preventDefault();shop('')};
new MutationObserver(()=>{tiles.forEach((el,i)=>{el.setAttribute('aria-label',tr(entries[i][0],entries[i][1]));el.querySelector('.inspo-card-title').textContent=tr(entries[i][0],entries[i][1])});syncPause();if(dialog.open)openPreview(active)}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
syncPause();layout(); const nav=document.querySelector('#nav'); const updateNav=()=>nav.classList.toggle('scrolled',document.documentElement.scrollTop>innerHeight*.3||location.hash==='#inspiration'||location.hash==='#story'||location.hash==='#yarnRun'||location.hash==='#yarnShop'); addEventListener('load',updateNav,{once:true}); requestAnimationFrame(updateNav);
})();

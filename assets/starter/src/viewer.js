(()=>{
'use strict';
const $=id=>document.getElementById(id);
const {config,draft}=JSON.parse($('data').textContent),{c,m}=config;
const guide=c.mode==='guide',W=m.width,H=m.height;
const features=new Map(m.features.map(f=>[f.id,f]));
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
const display=$('art'),screen=display.getContext('2d');
const world=document.createElement('canvas'),g=world.getContext('2d',{alpha:false});
// Keep the sharp pins outside the same lens used by the full-size artwork.
const back=document.createElement('canvas'),flat=createCanvasLens();
let lens=null;
function setup(){
 const gl=back.getContext('webgl',{alpha:false,antialias:false,depth:false});
 if(!gl)return;
 try{
  function compile(type,code){
   const s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
   return s
  }
  const tri=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,tri);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  lens=createLens(gl,0,tri,compile)
 }catch(e){console.warn('镜头使用 Canvas 2D',e)}
}
back.addEventListener('webglcontextlost',e=>{e.preventDefault();lens=null;dirty=true});
back.addEventListener('webglcontextrestored',()=>{setup();dirty=true});
function finish(dest,img,plane){
 if(!plane.amount){dest.drawImage(img,0,0);return}
 if(!lens){flat(dest,img,plane);return}
 lens.begin();lens.finish(img,plane);dest.drawImage(back,0,0)
}
const life=window.placeLife||{},state={},sprites=[],buttons=[],paths=new Map();
const chapters=c.chapters||[],nav=[],stops=new Map(c.stops.map(s=>[s.ref,s]));
const owner=new Map(chapters.flatMap(ch=>ch.stops.map(id=>[id,ch])));
let chapter=null,arrived=0,trip=null,auto=false;
const cloud=c.clouds?new CloudDrift(W,H):null;
let clock=0,last=0,selected=null,when=0,dirty=true,paused=reduced,tilt=c.lens.enabled,pins=guide,fit=guide;
let x=0,y=0,x1=0,y1=0,w=W,h=H,k=1,dpr=1,drag=null,focus=.5,picture;
const at=s=>{
 if(s.anchor)return s.anchor;
 const f=features.get(s.ref),pts=f.points;
 if(f.type!=='polygon')return pts[Math.floor(pts.length/2)];
 return [0,1].map(a=>pts.reduce((z,p)=>z+p[a],0)/pts.length)
};
function ctx(dt=0){return {g,config:c,features,picture,clock,dt,selected,elapsed:clock-when,reduced:reduced||paused,state,at,
 chapter,since:clock-arrived,auto,view:{x,y,w,h}}}
function controls(){
 for(const [id,val] of [['tilt',tilt],['pins',pins],['pause',paused],['fit',fit]])$(id).setAttribute('aria-pressed',String(val));
 $('tour').setAttribute('aria-pressed',String(auto));
 $('tour').textContent=auto?'停止漫游':'自动漫游';
 $('pause').textContent=paused?'继续':'暂停';dirty=true
}
function frameAt([u,v]){return [clamp(u-w*.5,0,W-w),clamp(v-h*.5,0,H-h)]}
function aim(point,instant){
 [x1,y1]=frameAt(point);
 if(instant||paused||reduced){x=x1;y=y1}
}
// Moving the camera must never simulate a user click or erase earlier choices.
function describe(s){
 const next=owner.get(s.ref)||null,changed=chapter!==next;
 selected=s;when=clock;dirty=true;chapter=next;
 buttons.forEach((b,i)=>{
  b.hidden=!!chapter&&!chapter.stops.includes(c.stops[i].ref);
  b.setAttribute('aria-current',String(c.stops[i]===s))
 });
 $('name').textContent=features.get(s.ref).label;
 $('copy').textContent=s.text;
 $('source').textContent=[c.level,c.source,s.source,c.checked&&'核对日期 '+c.checked].filter(Boolean).join(' · ');
 if(changed){
  arrived=clock;nav.forEach((b,i)=>b.setAttribute('aria-current',String(chapters[i]===chapter)));
  life.enter?.(ctx())
 }
}
function manual(){
 if(auto||trip){auto=false;trip=null;controls()}
 x1=x;y1=y
}
function interact(s,center=false){
 manual();
 if(center||!chapter)aim(at(s),false);
 describe(s);life.select?.(ctx())
}
function locate(){
 if(!chapter||fit)return;
 let best=Infinity,near=chapter;
 for(const ch of chapters){
  const [u,v]=frameAt(ch.focus),d=Math.hypot((u-x)/w,(v-y)/h);
  if(d<best){best=d;near=ch}
 }
 if(near!==chapter)describe(stops.get(near.stops[0]))
}
function visit(ch,seconds){
 if(fit){fit=false;size();controls()}
 const [u,v]=frameAt(ch.focus);
 if(paused||reduced||!seconds||Math.hypot(x-u,y-v)<1){
  x=x1=u;y=y1=v;trip=null;
  describe(stops.get(ch.stops[0]));arrived=clock
 }else trip={ch,a:x,b:y,u,v,start:clock,seconds}
}
function camera(dt){
 if(auto&&!trip&&clock-arrived>=(chapter.hold??6)){
  const next=chapters[chapters.indexOf(chapter)+1];
  if(next)visit(next,next.travel??3.8);
  else{auto=false;controls()}
 }
 if(trip){
  const {a,b,u,v,ch,start,seconds}=trip;
  const p=clamp((clock-start)/seconds,0,1),q=p*p*(3-2*p);
  x=x1=a+(u-a)*q;y=y1=b+(v-b)*q;
  if(p>=1)visit(ch,0)
 }else{
  const a=paused||reduced?1:1-Math.exp(-dt*6);
  x+=(x1-x)*a;y+=(y1-y)*a
 }
}
function size(){
 const bw=$('stage').clientWidth;
 const room=chapters.length>1?innerHeight-$('stage').getBoundingClientRect().top-scrollY-(bw<740?150:114):Infinity;
 const bh=Math.max(215,Math.min(innerHeight*.66,bw*1.33,room));
 const contain=Math.min(bw/W,bh/H);
 // Leave room for the next discovery even on a phone the shape of the full scroll.
 const journeyZoom=W<H?Math.max(Math.min(bw,bh*1.65)/W,bh/(H*.46)):
                       Math.max(Math.min(bh,bw*1.4)/H,bw/(W*.46));
 const zoom=fit?contain:chapters.length>1?journeyZoom:Math.min(Math.max(bw/W,bh/H),contain*2.7);
 w=Math.min(W,bw/zoom);h=Math.min(H,bh/zoom);
 const a=Math.max(1,Math.round(w*zoom)),b=Math.max(1,Math.round(h*zoom));
 dpr=Math.min(2,devicePixelRatio||1,1900/Math.max(a,b));
 display.width=back.width=world.width=Math.round(a*dpr);display.height=back.height=world.height=Math.round(b*dpr);
 display.style.width=a+'px';display.style.height=b+'px';k=display.width/w;
 drag=null;
 if(trip)visit(trip.ch,0);
 else if(selected)aim(chapter?.focus??at(selected),true);
 dirty=true
}
function drawLayer(fn,dt){if(fn){g.save();fn(ctx(dt));g.restore()}}
function pathsFor(f){
 if(!paths.has(f.id)){
  let p=new Path2D();for(const [i,pt] of f.points.entries())i?p.lineTo(...pt):p.moveTo(...pt);
  if(f.type==='polygon')p.closePath();
  paths.set(f.id,p)
 }
 return paths.get(f.id)
}
function travel(s){
 let d=(clock/s.duration+(s.offset||0))%1;
 if(s.pingpong)d=1-Math.abs(d*2-1);
 const q=d*s.length;
 for(const seg of s.segs)if(q<=seg.end){
  const t=(q-seg.start)/(seg.end-seg.start);
  return [seg.a[0]+t*seg.dx,seg.a[1]+t*seg.dy]
 }
 return s.segs.at(-1).b
}
const visibleMasks=new Map();
function outsideCover(id){
 if(!visibleMasks.has(id)){
  const p=new Path2D();
  p.rect(0,0,W,H);
  p.addPath(pathsFor(features.get(id)));
  visibleMasks.set(id,p)
 }
 return visibleMasks.get(id)
}
function move(){
 for(const s of sprites){
  const [u,v]=s.pos=travel(s);
  // Clip only this sprite. Drawing the original plate over it would erase
  // live shadows, water, other sprites and the night palette.
  g.save();
  for(const id of s.covers||[])g.clip(outsideCover(id),'evenodd');
  g.drawImage(s.img,u-s.width/2,v-s.height/2,s.width,s.height);
  g.restore()
 }
}
function plate(dt){
 if(!dirty&&paused)return;
 camera(dt);life.update?.(ctx(dt));
 dirty=false;
 g.setTransform(k,0,0,k,-x*k,-y*k);
 g.drawImage(picture,0,0);
 drawLayer(life.draw,dt);move();drawLayer(life.front,dt);
 if(cloud){cloud.update(dt,state.wind||0);cloud.shade(g,y,h);cloud.draw(g,y,h)}
 const slope=Math.tan(c.lens.angle*Math.PI/180)*w/h;
 const [u,v]=trip?[x+w*.5,y+h*.5]:at(selected);
 const f=(u<x||u>x+w||v<y||v>y+h)?.5:clamp((v-y)/h-((u-x)/w-.5)*slope,.08,.92);
 focus=focus+(f-focus)*(dt?1-Math.exp(-dt*8):1);
 finish(screen,world,{y:focus,tilt:slope,band:c.lens.band*.5,amount:tilt?c.lens.strength:0});
 if(pins){
  screen.save();screen.scale(dpr,dpr);screen.textAlign='center';screen.textBaseline='middle';screen.font='600 13px system-ui';
  for(const [i,s] of c.stops.entries()){
   const [u,v]=at(s),a=(u-x)*k/dpr,b=(v-y)*k/dpr;
   screen.beginPath();screen.arc(a,b,13,0,Math.PI*2);screen.fillStyle=s===selected?'#a44126':'#254436';screen.fill();screen.strokeStyle='#fff8e2';screen.lineWidth=2;screen.stroke();screen.fillStyle='#fff8e2';screen.fillText(String(i+1),a,b+.5)
  }screen.restore()
 }
}
function frame(now){
 const dt=paused||document.hidden?0:clamp((now-last)*.001,0,.05);last=now;clock+=dt;
 if(!document.hidden)plate(dt);requestAnimationFrame(frame)
}
function hit(u,v){
 g.save();g.setTransform(1,0,0,1,0,0);
 let candidate,best=25*dpr/k;
 for(const obj of sprites.slice().reverse()){
  if(!obj.pos||!obj.stop)continue;
  if((obj.covers||[]).some(id=>g.isPointInPath(pathsFor(features.get(id)),u,v,'evenodd')))continue;
  const [a,b]=obj.pos;
  if(Math.abs(u-a)<=obj.width/2&&Math.abs(v-b)<=obj.height/2){
   const s=c.stops.find(s=>s.ref===obj.stop);g.restore();return s
  }
 }
 for(const s of c.stops){
  const f=features.get(s.ref),[a,b]=at(s),d=Math.hypot(u-a,v-b);
  if(d<best){best=d;candidate=s}
  if(!candidate&&f.type==='polygon'&&g.isPointInPath(pathsFor(f),u,v))candidate=s;
  g.lineWidth=33*dpr/k;
  if(!candidate&&f.type==='line'&&g.isPointInStroke(pathsFor(f),u,v))candidate=s
 }
 g.restore();return candidate
}
function pointer(e){
 const r=display.getBoundingClientRect();return [(e.clientX-r.left)*w/r.width,(e.clientY-r.top)*h/r.height]
}
display.onpointerdown=e=>{
 if(!e.isPrimary||e.button)return;
 display.setPointerCapture(e.pointerId);manual();
 drag={id:e.pointerId,pt:pointer(e),x,y,moved:false}
};
display.onpointermove=e=>{
 if(!drag||e.pointerId!==drag.id)return;
 const [u,v]=pointer(e),dx=drag.pt[0]-u,dy=drag.pt[1]-v;
 if(Math.hypot(dx,dy)*k>5*dpr)drag.moved=true;
 if(drag.moved){x=x1=clamp(drag.x+dx,0,W-w);y=y1=clamp(drag.y+dy,0,H-h);locate();dirty=true}
};
display.onpointerup=e=>{
 if(!drag||e.pointerId!==drag.id)return;
 if(!drag.moved){
  let [u,v]=pointer(e);u+=x;v+=y;
  const s=hit(u,v);
  if(!paused)cloud?.part(u,v);
  if(s)interact(s);else locate()
 }
 drag=null
};
display.onlostpointercapture=display.onpointercancel=()=>drag=null;
async function image(uri){const a=new Image();a.src=uri;await a.decode();return a}
async function start(){
 document.title=$('title').textContent=c.title;$('sub').textContent=c.subtitle;
 if(guide)document.body.classList.add('guide');
 $('proof').textContent=[draft?'内部预览 · 待核验':'',guide?'图示用于浏览点位，现场通行请遵循场馆或景区指引。':''].filter(Boolean).join('　');
 picture=await image(config.base);
 if(picture.naturalWidth!==W||picture.naturalHeight!==H)throw Error('请先校正原图朝向并重新标定');
 for(const item of c.sprites){
   const s={...item,img:await image(config.art[item.file]),segs:[],length:0};
   s.height=s.width*s.img.naturalHeight/s.img.naturalWidth;
   const pts=features.get(s.path).points;
   for(let i=1;i<pts.length;i++){
    const a=pts[i-1],b=pts[i],dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);
    if(!length)continue;
    s.segs.push({a,b,dx,dy,start:s.length,end:s.length+length});s.length+=length
   }
   sprites.push(s)
 }
 for(const [i,s] of c.stops.entries()){
  const b=document.createElement('button');b.textContent=(i+1)+'　'+features.get(s.ref).label;
  b.onclick=()=>interact(s,true);buttons.push(b);$('places').appendChild(b)
 }
 if(chapters.length>1){
  document.body.classList.add('journey');
  $('journey').hidden=false;
  for(const ch of chapters){
   const b=document.createElement('button');b.textContent=ch.title;
   b.onclick=()=>{manual();visit(ch,1.35)};nav.push(b);$('chapters').append(b)
  }
  $('tour').onclick=()=>{
   if(auto){manual();locate();return}
   manual();auto=true;paused=false;visit(chapters[0],1.4);controls()
  }
 }
 $('pins').onclick=()=>{pins=!pins;controls()};
 $('pause').onclick=()=>{paused=!paused;controls()};
 $('tilt').onclick=()=>{tilt=!tilt;controls()};
 $('fit').onclick=()=>{manual();fit=!fit;size();controls()};
 window.addEventListener('resize',size);
 setup();controls();size();
 if(chapters.length)visit(chapters[0],0);
 else{describe(c.stops[0]);aim(at(selected),true)}
 plate(0);
 last=performance.now();requestAnimationFrame(frame)
}
start().catch(err=>{$('proof').textContent=err.message;console.error(err)})
})();

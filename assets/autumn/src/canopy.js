/*
 * Autumn valley • paper foliage. Keep the existing 1530 x 2720 watercolour
 * sheet as the fixed underprint. The fork, rocks, track and river never flex.
 * 2–8 matte leaf cards per crown, paper fibre from the original print;
 * red maple #d2512c, birch #eab643, pine #254f49, umber #522e22.
 * Key from upper left at ~50°, cream #ffe4aa on exposed stock only.
 * Contact + 2–5 px warm shade; blue night light shared with the scenery.
 * Same orthographic scroll framing and sharpness as the painted valley.
 * Click: one crease leads, its neighbours follow at 45–105 ms, the
 * impulse settles by 0.85s. No squash, page warp or perpetual wobble.
 * Train, stream, birds, small animals, paper leaves and audio stay live.
 * Inspect center maple at rest / +100 / +320 / +950 ms, upper and lower
 * crowns in sun and rain, the night tint, and narrow touch viewports.
 */
window.woodcuts=[];
(()=>{
'use strict';
const S=1000/1530, {abs,min,max,sin,cos,hypot,exp}=Math;
function bounds(d){
  // Paths are authored with absolute M, L, Q and C coordinates.
  const q=d.match(/-?(?:\d+\.?\d*|\.\d+)/g).map(Number);
  let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
  for(let k=0;k<q.length;k+=2){
    l=min(l,q[k]);r=max(r,q[k]);t=min(t,q[k+1]);b=max(b,q[k+1])
  }
  return [Math.floor(l),Math.floor(t),Math.ceil(r),Math.ceil(b)]
}
const accents={
 red:['#fda751','#9f2f22','#ffd68b'],rust:['#ffbc55','#ab4623','#ffdf9f'],
 gold:['#ffe78c','#b36b22','#fff3bd'],green:['#c8ca65','#586531','#f7de97'],
 pine:['#89a77a','#173534','#bacc9c']
};
function ornament(g,c){
 const [a,b,l]=accents[c.kind]||accents.rust;
 const count=min(6,Math.floor(c.w*c.h/3900));
 let v=(17+((c.x+500)*187+c.y*1103))>>>0;
 const rnd=()=>(v=(Math.imul(1664525,v)+1013904223)>>>0)/4294967296;
 // Little folded leaves printed on the same sheet, not free-floating particles.
 for(let n=0;n<count;n++){
   const x=c.cx+(rnd()-.5)*(c.w-26)*.72,y=c.cy+(rnd()-.53)*(c.h-26)*.70;
   g.save();g.translate(x,y);g.rotate((rnd()-.5)*1.7);
   const sz=.62+rnd()*.6;g.scale(sz,sz);
   const pine=c.kind==='pine';
   g.globalAlpha=.55;
   const front=pine?'M0 6 Q-7 0 -8 -8 Q-2 -5 0 6Z M1 4 Q1 -5 7 -10 Q7 -3 1 4Z':
     'M0 7Q-8 2 -3 -8Q5 -5 0 7Z M1 6Q3 -2 11 -3Q10 4 1 6Z';
   const leaf=new Path2D(front);
   g.fillStyle=b;g.translate(1.3,1.6);g.fill(leaf);g.translate(-1.3,-1.6);
   g.fillStyle=rnd()<.66?a:b;g.fill(leaf);
   g.clip(leaf);g.globalAlpha=.43;g.fillStyle=l;g.fill(new Path2D(pine?'M0 6 L-8 -8 -13 -4Z M1 4 L7 -10 -2 0Z':'M0 7 L-3 -8 -11 0Z M1 6 L11 -3 3 -7Z'));
   g.restore()
 }
}
function print(g,c,pic){
 const {u,v,x,y,w,h,shape:p}=c;
 g.save();g.setTransform(1,0,0,1,u-x,v-y);
 g.beginPath();g.rect(x+1,y+1,w-2,h-2);g.clip();
 const cool=c.kind==='pine'||c.kind==='green',depth=c.depth;
 // The lower ply is espresso or deep olive. One short offset defines real
 // thickness, the more diffuse second contact is proportional to the gap.
 g.lineJoin='round';g.lineCap='round';
 g.save();
 g.fillStyle=cool?'#24382b':'#693320';
 g.shadowColor=cool?'rgba(31,40,24,.58)':'rgba(86,35,13,.53)';
 g.shadowOffsetX=1.65+depth*2;g.shadowOffsetY=2.0+depth*2.6;g.shadowBlur=3.4+depth*2.4;
 g.translate(.6,1.08);g.fill(p);g.restore();
 g.strokeStyle=cool?'rgba(28,43,30,.69)':'rgba(83,39,23,.7)';g.lineWidth=1.36;g.stroke(p);
 g.clip(p);
 g.drawImage(pic,x,y,w,h,x,y,w,h);
 const wash=g.createLinearGradient(x,y,x+w*.46,y+h);
 wash.addColorStop(0,cool?'rgba(226,239,179,.115)':'rgba(255,223,143,.13)');
 wash.addColorStop(.55,'rgba(242,193,83,.025)');
 wash.addColorStop(1,cool?'rgba(20,55,39,.16)':'rgba(119,38,14,.135)');
 g.fillStyle=wash;g.fillRect(x,y,w,h);
 ornament(g,c);
 // Stroke only the side facing the light. The winding of every cut is
 // independent: take a geometric difference with a translated copy.
 const lip=new Path2D(c.d+" M"+x+" "+y+"h"+w+"v"+h+"h-"+w+"Z");
 g.save();g.translate(1.08,1.43);
 g.fillStyle=cool?'rgba(245,237,172,.36)':'rgba(255,226,158,.54)';g.fill(lip,'evenodd');g.restore();
 g.save();g.translate(-.76,-1);g.fillStyle='rgba(90,40,18,.35)';g.fill(lip,'evenodd');g.restore();
 g.restore()
}
class PaperCanopy{
 constructor(pic,trees=window.woodcuts){
   this.cuts=[];this.groups=[];
   const sheet=this.atlas=document.createElement('canvas');
   // Each piece gets one transparent rectangle, with a gap for its shadow.
   for(let tree of trees){
    let group=[];this.groups.push(group);
    tree.pieces.forEach(([ax,ay,path],i)=>{
     const [l,t,r,b]=bounds(path),x=l-10,y=t-10,w=r-l+24,h=b-t+24;
     const reach=max(hypot(ax-l,ay-t),hypot(ax-r,ay-t),hypot(ax-l,ay-b),hypot(ax-r,ay-b));
     const c={x,y,w,h,ax,ay,cx:(l+r)*.5,cy:(b+t)*.5,shape:new Path2D(path),d:path,group,
        depth:(i+.5)/tree.pieces.length,kind:tree.kind,phase:(ay*.068+ax*.053),angle:0,
        limit:min(.085,5.65/max(35,reach)),pulses:[]};
     this.cuts.push(c);group.push(c)
    })
   }
   let left=0,top=0,row=0;sheet.width=2048;
   for(let c of [...this.cuts].sort((a,b)=>b.h-a.h)){
    if(left+c.w>sheet.width){top+=row;left=0;row=0}
    c.u=left;c.v=top;left+=c.w;row=max(row,c.h)
   }
   sheet.height=top+row;
   this.pen=sheet.getContext('2d');
   for(let c of this.cuts)print(this.pen,c,pic);
   this.data=new Float32Array(24*this.cuts.length)
 }
 pick(x,y,pad=0){
  x/=S;y/=S;
  let hit=null,best=pad*pad;
  for(let i=this.cuts.length-1;i>=0;i--){
   const c=this.cuts[i];
   if(x<c.x-pad||y<c.y-pad||x>c.x+c.w+pad||y>c.y+c.h+pad)continue;
   const dx=x-c.ax,dy=y-c.ay,ca=cos(c.angle),sa=sin(c.angle);
   if(this.pen.isPointInPath(c.shape,c.ax+ca*dx+sa*dy,c.ay-sa*dx+ca*dy))return c;
   if(pad){
    const d=(c.cx-x)**2+(c.cy-y)**2;
    if(d<best){best=d;hit=c}
   }
  }return hit
 }
 ruffle(x,y,now){
  const first=this.pick(x,y,80);if(!first)return false;
  x/=S;y/=S;
  const sign=(abs(x-first.ax)>9?x-first.ax:first.cx-first.ax)<0?-1:1;
  for(const c of first.group){
    const d=hypot(c.cx-first.cx,c.cy-first.cy);
    if(d>143&&c!==first)continue;
    const weight=c===first?1:.48*exp(-d*d/13000);
    if(c.pulses.length&&now-c.pulses.at(-1).start<.075)continue;
    c.pulses.push({start:now+(c===first?0:min(.11,.031+d*.00046)),weight:weight*sign})
  }
  return first
 }
 // Occlusion and hit testing use the very same crease as the texture.
 // Kept in world space, so pulling the map doesn't dislodge a perched bird.
 cover(c){
   if(!c)return null;
   const a=cos(c.angle),b=sin(c.angle);
   const m=new DOMMatrix([S*a,S*b,-S*b,S*a,S*(c.ax-a*c.ax+b*c.ay),S*(c.ay-b*c.ax-a*c.ay)]);
   const shape=new Path2D();shape.addPath(c.shape,m);
   const open=new Path2D();open.rect(-100,-100,1200,1980);open.addPath(c.shape,m);
   return {shape,open}
 }
 pose(t,wind){
  for(const c of this.cuts){
   let move=0;
   for(let i=c.pulses.length-1;i>=0;i--){
    const q=c.pulses[i],a=t-q.start;
    if(a>.85)c.pulses.splice(i,1);
    else if(a>0)move+=q.weight*2.24*sin(a*12.4)*exp(-a*7.65)*min(1,(.85-a)/.19)
   }
   // Fold rotation only. No change in the rest pose for still air.
   const breeze=wind*(.25+.17*sin(3.6*t+c.phase*.25)+.068*sin(5.7*t+c.phase));
   c.angle=c.limit*max(-1,min(1,move+breeze))
  }
 }
 draw2D(g,top,h){
  g.save();g.scale(S,S);
  for(let c of this.cuts){
    if((c.y+c.h)*S<top||c.y*S>top+h)continue;
    g.save();g.translate(c.ax,c.ay);g.rotate(c.angle);
    g.drawImage(this.atlas,c.u,c.v,c.w,c.h,c.x-c.ax,c.y-c.ay,c.w,c.h);
    g.restore()
  }g.restore()
 }
 vertices(top,h){
  let n=0;
  const out=this.data,uw=1/this.atlas.width,vh=1/this.atlas.height;
  for(let c of this.cuts){
   if((c.y+c.h)*S<top||c.y*S>top+h)continue;
   const a=cos(c.angle),b=sin(c.angle);
   for(let i=0;i<6;i++){
    const dx=(i===1||i===4||i===5)?c.w:0,dy=(i===2||i===3||i===5)?c.h:0;
    const x=c.x+dx-c.ax,y=c.y+dy-c.ay;
    out[n++]=(c.ax+x*a-y*b)*S;
    out[n++]=(c.ay+x*b+y*a)*S;
    out[n++]=(c.u+dx)*uw;out[n++]=(c.v+dy)*vh
   }
  }
  return n/4
 }
}
window.PaperCanopy=PaperCanopy;
})();

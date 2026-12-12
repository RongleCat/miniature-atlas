/*
 * Low clouds viewed from above. Warm lit crowns, thin torn trails and
 * lavender-grey bases. Make the washes once; only their positions change.
 * Coordinates use a 1000 × 1778 design sheet. See banks for placing a new sky.
 */
(()=>{
'use strict';
const W=256,H=120, sin=Math.sin, min=Math.min,max=Math.max;
const clamp=x=>max(0,min(x,1));
function smooth(x){x=clamp(x);return x*x*(3-2*x)}
function canvas(w,h){
  const c=document.createElement('canvas'); c.width=w;c.height=h;return c
}
// Different profiles for the leading bank, broken banks and trailing scraps.
// [centre x, centre y, horizontal and vertical radii, watercolour density]
const profiles=[
 [[54,76,24,15,.64],[87,70,32,24,.82],[112,66,39,27,1],[145,52,30,33,.96],
  [157,68,53,21,.91],[185,57,27,19,.84],[204,60,28,13,.72],[145,85,24,10,.45],[105,91,47,6,.38]],
 [[50,66,39,10,.52],[91,62,41,22,.85],[98,45,26,26,.99],[133,65,30,29,1],
  [167,61,33,19,.89],[177,45,20,17,.75],[209,56,29,12,.64],[160,76,37,12,.55],[67,84,36,5,.36]],
 [[38,73,24,8,.6],[79,65,37,18,.76],[127,58,45,21,.94],[143,40,25,16,.82],
  [169,47,31,24,.99],[198,54,35,14,.8],[146,71,25,14,.71],[208,70,25,5,.42],[89,82,37,6,.48]],
 [[45,74,31,9,.47],[83,71,34,15,.67],[115,59,34,20,.84],[140,66,32,14,.7],
  [186,59,38,8,.55],[201,48,27,8,.49],[168,52,19,9,.6],[108,88,45,4,.32]]
];
// Tiled value noise gives a wet edge to the wash and breaks up long curves.
function mill(seed){
 const data=new Float32Array(16384);
 for(let i=0;i<data.length;i++)data[i]=((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)-.5;
 return (x,y)=>{
   let i=Math.floor(x),j=Math.floor(y),u=smooth(x-i),v=smooth(y-j);
   const a=(j&127)*128,b=((j+1)&127)*128,l=i&127,r=(i+1)&127;
   return (data[a+l]*(1-u)+data[a+r]*u)*(1-v)+(data[b+l]*(1-u)+data[b+r]*u)*v
 }
}
// Filter the actual silhouette, including a generous transparent margin.
// Three box passes at quarter resolution give a soft, wide penumbra.
function penumbra(mask){
 const w=W*3/8,h=H/2,c=canvas(w,h),g=c.getContext('2d'),rgba=g.createImageData(w,h);
 const a=new Float32Array(w*h),b=new Float32Array(w*h);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   a[((y>>2)+H/8)*w+(x>>2)+W/16]+=mask[(y*W+x)*4+3]/16
 }
 for(let i=0;i<3;i++){
   for(let y=0;y<h;y++)for(let x=4;x<w-4;x++){
     let sum=0;for(let k=-4;k<=4;k++)sum+=a[y*w+x+k];
     b[y*w+x]=sum/9
   }
   for(let y=4;y<h-4;y++)for(let x=0;x<w;x++){
     let sum=0;for(let k=-4;k<=4;k++)sum+=b[(y+k)*w+x];
     a[y*w+x]=sum/9
   }
 }
 for(let i=0;i<w*h;i++)rgba.data.set([51,54,71,a[i]],4*i);
 g.putImageData(rgba,0,0);
 return c
}
function paint(parts,index){
 const day=canvas(W,H),night=canvas(W,H);
 const d=day.getContext('2d'),n=night.getContext('2d');
 const ink=d.createImageData(W,H),blue=n.createImageData(W,H),cloud=new Float32Array(W*H);
 const noise=mill(237+index*538);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const a=noise(x*.045,y*.061),b=noise(x*.115,y*.14),s=noise(x*.23,y*.31);
   const u=x+15*a+8*b+3*s,v=y+12*noise(x*.062+23,y*.064)+6*noise(x*.12+47,y*.161)+2*s;
   let body=0;
   for(let j=0;j<parts.length;j++){
     const p=parts[j],dx=(u-p[0])/p[2],dy=(v-p[1])/p[3],k=1-dx*dx-dy*dy;
     if(k>-.5)body=max(body,p[4]*(.81+.19*k)*smooth(1.5*k+.68))
   }
   const ragged=body*(1.02+.2*a+.12*b+.12*s);
   cloud[x+y*W]=clamp(ragged)*smooth(min(x,y,W-1-x,H-1-y)/8)
 }
 // A short edge and a broad flank face the same high, left-hand sun.
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const i=y*W+x,j=i*4,q=cloud[i];if(!q)continue;
   const flank=q-(cloud[i-10*W-6]||0),lip=q-(cloud[i-3*W-2]||0);
   const value=clamp(.6+(.5-y/H)*1.6+.7*flank+.45*lip+noise(x*.25,y*.45)*.08);
   const a=255*clamp(.36*q+.65*smooth((q-.105)/.81));
   const sun=ink.data,moon=blue.data;
   sun[j]=162+99*value;sun[j+1]=179+75*value;sun[j+2]=195+41*value;sun[j+3]=a;
   moon[j]=49+94*value;moon[j+1]=57+103*value;moon[j+2]=92+98*value;moon[j+3]=a
 }
 d.putImageData(ink,0,0);n.putImageData(blue,0,0);
 return {day,night,shade:penumbra(ink.data),mask:ink.data}
}
// Centre, width including air, drift/s, parallax, opacity and print.
const banks=[
 [197,123,305,13,.12,.83,1], [948,215,235,8,.068,.59,2],
 [725,647,305,12,.108,.895,0], [18,722,243,7,.064,.64,2],
 [112,1058,282,14,.12,.83,1],[920,1164,277,9,.083,.71,2],
 [100,1249,241,8,.065,.56,0],[832,1602,304,11,.092,.78,1],
 [92,1669,367,16,.137,.8,0]
];
class CloudDrift{
 constructor(width=1000,height=1000*16/9,layout=banks){
   this.s=width/1000;this.width=width;this.time=0;
   const prints=profiles.map(paint);
   this.sky=[];
   layout.forEach(([x,y,w,v,z,a,k],i)=>{
     const core={x:x*this.s,y:y*height/(1000*16/9),w:w*this.s,v:v*this.s,z,a,
       main:prints[k],trail:prints[3],phase:1.79*i,part:0,parts:[{},{}]};
     this.sky.push(core)
   });
   this.sky.sort((a,b)=>a.z-b.z)
 }
 update(dt,wind=0){
   this.time+=dt;
   for(const c of this.sky){
     c.x+=c.v*dt*(1+wind*3.5+.12*sin(c.phase+.32*this.time));
     if(c.x>this.width+c.w)c.x-=this.width+2*c.w;
     c.part*=Math.exp(-1.08*dt);
     if(c.part<.001)c.part=0
   }
 }
 // Call alongside ordinary taps. Check the actual translucent silhouette,
 // so holes between the strands do not catch the pointer.
 part(x,y){
   let touched=false;
   for(const c of this.sky)for(const p of c.parts){
     if(!p.print)continue;
     const u=(x-p.x)/p.w+.5,v=(y-p.y)/p.h+.5;
     if(u<0||u>=1||v<0||v>=1)continue;
     if(p.print.mask[(Math.floor(v*H)*W+Math.floor(u*W))*4+3]>37){
       if(c.part<.5)c.part=1-c.part;
       touched=true
     }
   }
   return touched
 }
 pass(g,cam,h,dark,rain,ground){
   g.save();
   const alpha=g.globalAlpha,t=this.time;
   for(const c of this.sky){
     const y=c.y+(c.y-cam-h*.5)*c.z+this.s*9*sin(c.phase+.23*t);
     if(y<cam-c.w*.75||y>cam+h+c.w*.6)continue;
     // The passing breeze opens a gap between the low wisp and its parent.
     const open=4*c.part*(1-c.part);
     for(let j=0;j<2;j++){
       const p=c.parts[j],w=c.w*(j?1:.54),height=w*H/W*(j?1:.81);
       const px=c.x+c.w*(j?.15*open:-.42+.038*sin(t*.4+c.phase)-.18*open);
       const py=y+c.w*(j?-.065*open:.07+.022*sin(t*.32+c.phase)+.063*open);
       const print=j?c.main:c.trail;
       const opacity=alpha*c.a*(j?1:.76)*(1-.58*open);
       if(ground){
         const lift=this.s*(.45+c.z*5.4);
         g.globalAlpha=opacity*.31*(1-.73*dark)*(1-.6*rain);
         g.drawImage(print.shade,px+44*lift-w*.75,py+62*lift-height,1.5*w,2*height)
       }else{
         p.x=px;p.y=py;p.w=w;p.h=height;p.print=print;
         // Fainter over the focal strip on tall displays, richer at the edges.
         const fringe=smooth((Math.abs((py-cam)/h-.5)-.12)/.24);
         const a=opacity*(.56+.44*fringe)*(1-.2*rain),cool=dark+(1-dark)*rain*.4;
         if(cool<.999){
           g.globalAlpha=a*(1-cool);g.drawImage(print.day,px-w*.5,py-height*.5,w,height)
         }
         if(cool>.001){
           g.globalAlpha=a*cool*(1-.36*dark);g.drawImage(print.night,px-w*.5,py-height*.5,w,height)
         }
       }
     }
   }
   g.restore()
 }
 shade(g,cam,h,dark=0,rain=0){this.pass(g,cam,h,dark,rain,true)}
 draw(g,cam,h,dark=0,rain=0){this.pass(g,cam,h,dark,rain,false)}
}
window.CloudDrift=CloudDrift;
})();

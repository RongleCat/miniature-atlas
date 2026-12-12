/*
 * 秋日森林 / 微缩镜头
 * 1530×2720 watercolour and cut paper, orthographic scroll viewed from above.
 * Pale ochre #d9b271, vermilion #b54823, jade #347574, spruce #20372f.
 * Warm upper-left sun ~50°, cool cloud shade, amber lamps at night. Maple,
 * creek, stone arch and lacquered train guide the eye to a tiny flag bearer.
 * 3 focal planes (footbridge / railway / jetty), 29% in focus + gentle falloff,
 * optical radius ~15 px at 1080p. Tap pulls focus, holds 2 s, returns smoothly.
 * Check 1336×928 and 390×844, near leaves, rail, doors, lanterns in night rain.
 * All moving layers share the lens, paper border and UI stay outside.
 */
(()=>{
'use strict';
const limit=(x,a,b)=>Math.max(a,Math.min(b,x));
const ease=x=>{x=limit(x,0,1);return x*x*(3-2*x)};
const mix=(a,b,u)=>a+(b-a)*u;
class MiniatureFocus{
 constructor({width,stops,band=.145,strength=1}){
  this.width=width;this.stops=stops;this.band=band;this.strength=strength;
  this.enabled=true;this.value=1;this.shift=0;this.target=null
 }
 aim(x,y,time){this.target=this.enabled?{x,y,time}:null}
 reset(){this.target=null}
 toggle(){this.enabled=!this.enabled;this.reset()}
 step(cam,h,t,dt,anchors,snap=false){
  let i=0;while(i<anchors.length-2&&cam>anchors[i+1])i++;
  const a=this.stops[i],b=this.stops[i+1],u=ease((cam-anchors[i])/Math.max(1,anchors[i+1]-anchors[i]));
  const bias=j=>limit((this.stops[j].y-anchors[j])/h,.27,.72);
  const base=mix(bias(i),bias(i+1),u),tilt=mix(a.slope,b.slope,u)*this.width/h;
  let goal=0;
  if(this.target){
   const {x,y,time}=this.target,age=t-time;
   const at=(y-cam)/h-(x/this.width-.5)*tilt;
   goal=(limit(at,.165,.835)-base)*(1-ease((age-2.05)/1.35));
   if(age>3.4)this.reset()
  }
  if(!snap)this.shift=mix(this.shift,goal,1-Math.exp(-dt*(this.target?9:6)));
  this.value=mix(this.value,+this.enabled,snap?1:1-Math.exp(-dt*11));
  if(Math.abs(this.value-Number(this.enabled))<.002)this.value=Number(this.enabled);
  const portrait=ease((h/this.width-.79)/.53);
  return {y:limit(base+this.shift,.14,.86),tilt,band:this.band+.027*portrait,amount:this.value*this.strength*(1-.2*portrait)}
 }
}
// Every texture uses clamped edges. The radii vary continuously between levels
// so the river keeps moving under the lens without visible seams between bands.
function createLens(gl,attr,triangle,compile,relief=false){
 const vs=compile(gl.VERTEX_SHADER,`
 attribute vec2 a;
 varying highp vec2 uv;
 void main(){uv=a*.5+.5;gl_Position=vec4(a,0.,1.);}`);
 function program(source,units){
  const p=gl.createProgram();
  gl.attachShader(p,vs);
  gl.attachShader(p,compile(gl.FRAGMENT_SHADER,'precision highp float;varying highp vec2 uv;\n'+source));
  gl.bindAttribLocation(p,attr,'a');gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  gl.useProgram(p);
  for(const [name,slot] of Object.entries(units))gl.uniform1i(gl.getUniformLocation(p,name),slot);
  return p
 }
 const composite=program('uniform sampler2D ink;void main(){gl_FragColor=texture2D(ink,uv);}',{ink:3});
 const down=program(`
 uniform sampler2D source;
 uniform vec2 dx;
 void main(){
   vec2 dy=vec2(dx.x,-dx.y);
   vec3 c=texture2D(source,uv+dx).rgb+texture2D(source,uv-dx).rgb;
   c+=texture2D(source,uv+dy).rgb+texture2D(source,uv-dy).rgb;
   c+=texture2D(source,uv).rgb*2.;
   gl_FragColor=vec4(c/6.,1.);
 }`,{source:4});
 const locInput=gl.getUniformLocation(down,'source'),locDx=gl.getUniformLocation(down,'dx');
 const develop=program(`
 uniform sampler2D fullSize,halfSize,quarterSize,eighthSize;
 uniform vec4 focus;
 uniform vec2 scale;
 ${relief?'uniform sampler2D terrain;uniform vec3 field;':''}
 void main(){
   // Signed distance to the plane. The near bank falls off a bit faster.
   float side=1.-uv.y-focus.x-focus.y*(uv.x-.5);
   // The canopy mask supplies a shallow relief above the painted ground.
   ${relief?'side+=field.z*texture2D(terrain,vec2(uv.x,field.x+(1.-uv.y)*field.y)).g;':''}
   float ramp=max(0.,abs(side)-focus.z)/(side>0.?.31:.365);
   float coc=min(1.,ramp*ramp*.67+ramp*.33)*focus.w*scale.x;
   vec3 c=texture2D(fullSize,uv).rgb;
   vec3 b=texture2D(halfSize,uv).rgb;
   if(coc<.8){
     vec3 detail=clamp(c-b,-.115,.115);
     c+=detail*(1.-smoothstep(.0,.8,coc))*.19*focus.w;
   }
   c=mix(c,b,smoothstep(.03,1.24,coc));
   if(coc>1.02){
     vec3 q=texture2D(quarterSize,uv).rgb;
     c=mix(c,q,smoothstep(1.02,2.76,coc));
   }
   if(coc>2.28){
     vec3 outOfFocus=texture2D(eighthSize,uv).rgb;
     // Slightly weight light from the windows and water in the softest areas.
     if(coc>4.4){
       vec2 v=vec2(1.,scale.y)*(.60*sqrt(coc*coc-19.36))/scale.x*.0077*min(1.,scale.y);
       vec2 n=vec2(-v.x,v.y);
       vec3 s=texture2D(eighthSize,uv+v).rgb;
       vec3 t=texture2D(eighthSize,uv-v).rgb;
       vec3 p=texture2D(eighthSize,uv+n).rgb;
       vec3 q=texture2D(eighthSize,uv-n).rgb;
       outOfFocus=sqrt((outOfFocus*outOfFocus+s*s+t*t+p*p+q*q)*.2);
     }
     c=mix(c,outOfFocus,smoothstep(2.28,5.,coc));
   }
   gl_FragColor=vec4(c,1.);
 }`,{fullSize:4,halfSize:5,quarterSize:6,eighthSize:7,terrain:1});
 const locField=gl.getUniformLocation(develop,'field'),locInk=gl.getUniformLocation(composite,'ink');
 const locFocus=gl.getUniformLocation(develop,'focus'),locScale=gl.getUniformLocation(develop,'scale');
 const levels=[];
 for(let slot=3;slot<=7;slot++){
  const image=gl.createTexture();
  gl.activeTexture(gl.TEXTURE0+slot);gl.bindTexture(gl.TEXTURE_2D,image);
  for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.LINEAR);
  for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
  levels.push({slot,image,fb:slot>3?gl.createFramebuffer():null,w:0,h:0})
 }
 const [overlay,frame]=levels;
 function target(tex){
   gl.bindFramebuffer(gl.FRAMEBUFFER,tex.fb);gl.viewport(0,0,tex.w,tex.h)
 }
 function begin(){
  const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
  if(w!==frame.w||h!==frame.h){
   for(let tex of levels){
    const factor=1<<Math.max(0,tex.slot-4);
    tex.w=Math.ceil(w/factor);tex.h=Math.ceil(h/factor);
    gl.activeTexture(gl.TEXTURE0+tex.slot);gl.bindTexture(gl.TEXTURE_2D,tex.image);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,tex.w,tex.h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    if(!tex.fb)continue;
    target(tex);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex.image,0)
   }
  }
  target(frame)
 }
 function finish(live,plane,top=0,h=1,height=1){
   gl.bindBuffer(gl.ARRAY_BUFFER,triangle);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
   gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,overlay.image);
   gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
   gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,live);
   gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
   gl.useProgram(composite);gl.drawArrays(gl.TRIANGLES,0,3);
   gl.disable(gl.BLEND);
   gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
   if(plane.amount===0){
     gl.bindFramebuffer(gl.FRAMEBUFFER,null);
     gl.uniform1i(locInk,4);
     gl.drawArrays(gl.TRIANGLES,0,3);gl.uniform1i(locInk,3);
     return
   }
   gl.useProgram(down);
   for(let i=2;i<levels.length;i++){
    const src=levels[i-1];target(levels[i]);gl.uniform1i(locInput,src.slot);
    gl.uniform2f(locDx,1.06/src.w,1.06/src.h);gl.drawArrays(gl.TRIANGLES,0,3)
   }
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,frame.w,frame.h);
   gl.useProgram(develop);
   if(relief)gl.uniform3f(locField,top/height,h/height,23/h);
   gl.uniform4f(locFocus,plane.y,plane.tilt,plane.band,plane.amount);
   gl.uniform2f(locScale,Math.min(frame.w,frame.h)*.0077,frame.w/frame.h);
   gl.drawArrays(gl.TRIANGLES,0,3)
 }
 return {begin,finish}
}
window.MiniatureFocus=MiniatureFocus;
window.createLens=createLens;
})();

// No WebGL: a small pair of progressively softer bitmap levels behind
// diagonal opacity masks. No canvas reads and no dependency on CSS filters.
window.createCanvasLens=()=>{
 const layer=()=>document.createElement('canvas');
 const middle=layer(),soft=layer(),copy=layer();
 function size(c,w,h){
  if(c.width!==w||c.height!==h){c.width=w;c.height=h}
  const g=c.getContext('2d');g.imageSmoothingEnabled=true;return g
 }
 function blurred(img,buf,divisor,w,h){
  const g=size(buf,Math.ceil(w/divisor),Math.ceil(h/divisor));
  g.globalCompositeOperation='copy';g.drawImage(img,0,0,buf.width,buf.height)
 }
 return (g,live,focus)=>{
  const {width:w,height:h}=g.canvas;
  g.setTransform(1,0,0,1,0,0);g.drawImage(live,0,0);
  if(focus.amount<.002)return;
  const s=Math.min(w,h)/800;
  blurred(g.canvas,middle,Math.max(2,4*s),w,h);
  blurred(middle,soft,Math.max(4,12*s),w,h);
  const cx=w/2,cy=h*focus.y,k=focus.tilt*h/w;
  const dy=h/(1+k*k),dx=-k*dy;
  const tmp=size(copy,w,h);
  function blend(src,mid,end){
    tmp.globalCompositeOperation='copy';tmp.drawImage(src,0,0,w,h);
    const mask=tmp.createLinearGradient(cx-dx,cy-dy,cx+dx,cy+dy);
    for(const [v,alpha] of [[-end,1],[-mid,0],[mid*.94,0],[end*.94,1]])mask.addColorStop((1+v)*.5,'rgba(0,0,0,'+alpha+')');
    tmp.globalCompositeOperation='destination-in';tmp.fillStyle=mask;tmp.fillRect(0,0,w,h);
    g.drawImage(copy,0,0)
  }
  g.save();g.globalAlpha=Math.min(1,focus.amount);
  blend(middle,focus.band,.34);blend(soft,.26,.5);g.restore()
 }
};

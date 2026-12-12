(()=>{
'use strict';
const S=1000/1530,H=2720*S, Y=1778;
function shape(d){
 const v=new Path2D();
 v.addPath(new Path2D(d),new DOMMatrix().scale(S));return v
}
const river=shape(`M572 -8 Q614 58 472 110 L496 157 Q432 185 361 207 L383 243 Q325 259 249 291 L237 354 L311 371 L342 393 L347 431 L296 462 L319 501 Q369 489 406 542 Q502 473 550 499 L527 445 L492 409 L492 347 L554 308 L535 246 L631 201 L657 137 L615 162 L728 -8Z
M462 589 Q545 552 578 547 L625 591 Q645 598 662 677 L702 697 L782 725 L783 758 L900 791 L878 826 L934 843 L1026 886 L981 929 L1002 958 L1089 971 L1116 1016 L1159 1051 L1120 1120 L1056 1117 Q1035 1189 996 1201 L1029 1262 L960 1329 Q837 1290 709 1262 L745 1233 L843 1199 L904 1157 L940 1094 L896 1052 L817 999 L843 957 L786 931 L738 965 L670 934 L635 875 L601 838 L554 854 L511 748 L531 708 L508 650 Z
M652 1439 C754 1426 845 1522 809 1650 L756 1615 L707 1671 L655 1744 L686 1773 L647 1794 L645 1830 L551 1879 Q488 1927 560 1978 Q674 2074 768 2077 L804 2091 L759 2126 L828 2167 L913 2127 L1048 2236 L982 2318 L880 2353 Q852 2412 928 2420 L1048 2483 L1132 2638 L1029 2728 L624 2728 L691 2653 L731 2573 L713 2500 L574 2508 L568 2437 L472 2341 L370 2275 L336 2140 L288 2210 L248 2042 L197 1995 L144 2036 Q154 1963 229 1930 L204 1909 L298 1878 L332 1845 L408 1783 L379 1726 L453 1704 L452 1662 L518 1648 L510 1629 L585 1599 L658 1544 L689 1510 L645 1482Z`);
const falls=shape('M331 382 L407 381 L430 437 L358 450Z M445 376 L483 364 L494 431 L450 430Z M486 617 L536 633 L565 613 L626 593 L680 707 L534 735Z');
const trees=[
 [35,74,156,160],[260,60,109,120],[790,91,188,151],[1009,53,102,129],[1190,120,129,147],[1441,119,117,206],[1100,218,115,132],[1311,329,182,137],[1456,443,129,121],[131,390,151,127],[39,552,143,241],[1414,689,183,226],[1516,870,148,145],[996,632,112,128],[1117,653,108,117],[153,756,159,182],[436,821,118,95],[1170,828,114,147],[58,924,109,196],[171,968,96,154],[391,986,141,141],[584,910,83,109],[1457,1150,105,119],[1077,1192,83,84],
 [112,1478,123,187],[237,1571,94,128],[60,1710,135,150],[768,1753,128,136],[955,1711,86,96],[1191,1693,113,145],[1318,1810,145,137],[1488,1895,124,176],[1360,2103,125,166],[67,2117,120,199],[187,2184,109,196],[358,2338,76,173],[57,2414,163,158],[265,2550,177,156],[472,2429,98,117],[438,2690,252,124],[1242,2418,146,161],[1463,2375,181,217],[1248,2712,187,136]
];
function field(){
 const c=document.createElement('canvas');c.width=1000;c.height=Y;
 const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='black';g.fillRect(0,0,1000,Y);
 for(let [x,y,w,h] of trees){
  g.save();g.translate(x*S,y*S);g.scale(w*S,h*S);
  let d=g.createRadialGradient(0,0,0,0,0,1.17);
  d.addColorStop(0,'#00ff00');d.addColorStop(.53,'#00df00');d.addColorStop(1,'#00ff0000');g.fillStyle=d;g.fillRect(-1.18,-1.18,2.36,2.36);g.restore()
 }
 g.fillStyle='#ff0000';g.fill(river);g.fillStyle='#ff00ff';g.fill(falls);
 return c
}
const fs=`
precision highp float;
uniform sampler2D uPic,uMask;
uniform vec2 camera;
uniform vec2 climate;
uniform float t;
uniform sampler2D paper;
uniform bool card;
varying vec2 sheetUV;
varying vec2 xy;
float wave(vec2 a){return sin(a.x)*cos(a.y);}
void main(){
 vec2 p=vec2(xy.x*1000.,camera.x+xy.y*camera.y);
 vec2 m=vec2(1000.,1777.77778);
 vec3 zone=texture2D(uMask,p/m).rgb;
 float water=zone.r,tree=zone.g,falls=zone.b;
 float sp=t*1.5;
 vec2 flow=vec2(0.);
 if(!card && water>.05){
  float r=sin(.13*p.y-sp*2.+sin(.047*p.x+sp))+.58*sin(.31*p.y+sp*1.4+.059*p.x);
  flow=vec2(r*.94,1.12*sin(.092*p.y-.054*p.x-sp*1.6))*(.76+.33*climate.y);
  if(falls>.1){
   flow=mix(flow,vec2(.85*sin(.44*p.y-10.*t+.17*p.x),2.55*sin(.2*p.y-13.*t+sin(p.x*.3))),falls);
  }
  flow*=water;
 }
 // Only the river refracts. Ground, trunks and rails remain fixed.
 float opacity=1.;
 vec3 col;
 if(card){
  vec4 leaf=texture2D(paper,sheetUV);
  if(leaf.a<.003)discard;
  opacity=leaf.a;
  col=leaf.rgb/opacity;
 }else{
  col=texture2D(uPic,(p+flow)/m).rgb;
 }
 float gold=wave(vec2((p.x+.45*p.y)*.019+t*.35,p.y*.013-t*.43));
 float glow=.5+.5*sin((p.x+.5*p.y)*.039+.66*gold+t*.73);
 col+=vec3(.042,.035,.014)*(gold+.55*glow)*(.68+tree*.54);
 if(!card && water>.1){
   float a=sin(p.x*.071+sin(p.y*.4+sp)+sp*1.7)*sin(p.y*.35-sp*1.2+sin(p.x*.11));
   col+=vec3(.18,.22,.2)*smoothstep(.865,1.,a)*water;
 }
 col=(col-.46)*1.055+.465;
 col=mix(vec3(dot(col,vec3(.27,.61,.12))),col,1.10);
 float dark=climate.x;
 float grey=dot(col,vec3(.28,.58,.14));
 vec3 twilight=col*vec3(.30,.38,.58)+vec3(.018,.044,.113)+vec3(.1,.1,.12)*grey*grey;
 col=mix(col,twilight,dark);
 col=mix(col,col*vec3(.67,.80,.91)+vec3(.018,.027,.041),climate.y*.87);
 vec2 v=xy-.5;
 col*=1.015-.17*dot(v,v);
 gl_FragColor=vec4(col,opacity);
}`;
function gpu(c,pic,mask,crown){
 const gl=c.getContext('webgl',{alpha:false,antialias:false,depth:false,preserveDrawingBuffer:false});
 if(!gl)return null;
 function shader(type,s){let a=gl.createShader(type);gl.shaderSource(a,s);gl.compileShader(a);if(!gl.getShaderParameter(a,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(a));return a}
 const pr=gl.createProgram();gl.attachShader(pr,shader(gl.VERTEX_SHADER,`
 attribute vec2 a;
 attribute vec2 tex;
 uniform highp vec2 camera;
 uniform bool card;
 varying highp vec2 xy;
 varying highp vec2 sheetUV;
 void main(){
  if(card){
   xy=vec2(a.x/1000.,(a.y-camera.x)/camera.y);
   gl_Position=vec4(2.*xy.x-1.,1.-2.*xy.y,0.,1.);
  }else{
   xy=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);
  }
  sheetUV=tex;
 }`));gl.attachShader(pr,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);
 const p=gl.getAttribLocation(pr,'a'),buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(p);
 const tex=gl.getAttribLocation(pr,'tex'),quads=gl.createBuffer();
 gl.bindBuffer(gl.ARRAY_BUFFER,quads);gl.bufferData(gl.ARRAY_BUFFER,crown.data.byteLength,gl.DYNAMIC_DRAW);
 gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 const u={};for(let k of ['camera','climate','t','card','paper','uPic','uMask'])u[k]=gl.getUniformLocation(pr,k);
 function bind(img,i,key){gl.activeTexture(gl.TEXTURE0+i);const a=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,a);for(let q of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,q,gl.LINEAR);for(let q of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,q,gl.CLAMP_TO_EDGE);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.uniform1i(u[key],i)}
 bind(pic,0,'uPic');bind(mask,1,'uMask');
 gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
 bind(crown.atlas,2,'paper');
 const lens=createLens(gl,p,buf,shader,true);
 return (a,h,t,d,r,live,focus)=>{
  lens.begin();gl.useProgram(pr);
  gl.viewport(0,0,c.width,c.height);gl.uniform2f(u.camera,a,h);gl.uniform2f(u.climate,d,r);gl.uniform1f(u.t,t);
  gl.uniform1i(u.card,0);gl.disableVertexAttribArray(tex);gl.disable(gl.BLEND);
  gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0);
  gl.drawArrays(gl.TRIANGLES,0,3);
  // All visible paper layers share one atlas and one draw.
  const count=crown.vertices(a,h);
  if(count){
  gl.bindBuffer(gl.ARRAY_BUFFER,quads);
  gl.bufferSubData(gl.ARRAY_BUFFER,0,crown.data.subarray(0,4*count));
  gl.enableVertexAttribArray(tex);gl.vertexAttribPointer(p,2,gl.FLOAT,false,16,0);
  gl.vertexAttribPointer(tex,2,gl.FLOAT,false,16,8);
  gl.uniform1i(u.card,1);gl.enable(gl.BLEND);gl.drawArrays(gl.TRIANGLES,0,count)
  }
  gl.disableVertexAttribArray(tex);lens.finish(live,focus,a,h,H)
 }
}
class Valley{
 constructor(c,pic){
  this.mask=field();this.zone=this.mask.getContext('2d').getImageData(0,0,1000,Y).data;
  this.river=river;this.crown=new PaperCanopy(pic);
  this.pic=pic;this.c=c;
  const activate=()=>{try{this.render=gpu(c,pic,this.mask,this.crown)}catch(e){console.warn(e)}};
  activate();
  if(this.render){
    c.addEventListener('webglcontextlost',e=>e.preventDefault());c.addEventListener('webglcontextrestored',activate)
  }else{
   let g=c.getContext('2d');
   if(!g){let alt=document.createElement('canvas');alt.id=c.id;c.replaceWith(alt);this.c=alt;c=alt;g=c.getContext('2d')}
   const compose=createCanvasLens();
   this.render=(a,h,t,d,r,live,focus)=>{
    const k=c.width/1000;
    g.setTransform(k,0,0,k,0,-a*k);g.drawImage(pic,0,0,1000,H);
    this.crown.draw2D(g,a,h);
    g.save();g.clip(river);g.globalAlpha=.28;g.drawImage(pic,Math.sin(t*2),Math.sin(t*3)*2,1000,H);g.restore();
    g.fillStyle='rgba(20,35,76,'+Math.min(.76,d*.65+r*.24)+')';g.fillRect(0,a,1000,h);compose(g,live,focus)
   }
  }
 }
 water(x,y){return this.zone[(Math.floor(y)*1000+Math.floor(x))*4]>127}
 canopy(x,y){return this.zone[(Math.floor(y)*1000+Math.floor(x))*4+1]>23}
 ruffle(x,y,t){return this.crown.ruffle(x,y,t)}
 draw(a,h,t,d,r,wind,live,focus){this.crown.pose(t,wind);this.render(a,h,t,d,r,live,focus)}
}
window.Valley=Valley;
})();

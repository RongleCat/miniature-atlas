(()=>{
const {sin,cos,PI}=Math,rand=(l,h)=>l+Math.random()*(h-l),S=1/1.53,tau=PI*2;
const frac=x=>x-Math.floor(x),clamp=x=>Math.max(0,Math.min(1,x));
function circle(g,x,y,r,c,h=r){g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,h,0,0,tau);g.fill()}
function flare(g,x,y,r,rgb,alpha){
 if(alpha<=.005)return;
 let a=g.createRadialGradient(x,y,0,x,y,r),k='rgba('+rgb+',';
 a.addColorStop(0,k+alpha+')');a.addColorStop(.42,k+alpha*.4+')');a.addColorStop(1,k+'0)');
 g.fillStyle=a;g.fillRect(x-r,y-r,r*2,r*2)
}
class FieldDetails{
 constructor(valley){
  this.v=valley;this.spark=[];this.ripples=[];this.rainbow=-99;this.bell=-99;this.cabin=false;this.pumpkin=false;this.signal=-99;
  this.splash=[];this.nightLantern=0;
  for(let k=0;k<5800;k++){
    let x=rand(0,1000),y=rand(0,1777);if(valley.water(x,y))this.spark.push([x,y,rand(0,9),rand(.9,2.9),rand(.6,4.2)])
  }
  for(let k=0;k<85;k++)this.splash.push([rand(0,1),rand(0,6.3),rand(.45,1.3)]);
 }
 ripple(x,y,t){for(let i=0;i<3;i++)this.ripples.push([x,y,t+i*.17]);this.ripples=this.ripples.slice(-60)}
 stream(g,t,a,h,dark,rain,world){
  const al=t-this.rainbow;
  g.save();g.clip(this.v.river);g.lineCap='round';
  g.fillStyle='#ffffdf';g.strokeStyle='#fff8da';
  for(const [x,y,f,b,s] of this.spark){
   if(y<a-8||y>a+h+8)continue;
   const xx=x+2*sin(t*b+f),yy=y+2*cos(f+t);
   let o=Math.max(0,sin(t*b+f))**13;
   if(o>.03){
    g.globalAlpha=o*(.88-dark*.5-rain*.27);g.lineWidth=s*.41;
    g.beginPath();g.moveTo(xx-s,yy+1);g.lineTo(xx+s,yy-1);
    if(s>3.7){g.moveTo(xx-.5,yy-4*o);g.lineTo(xx+.5,yy+4*o)}g.stroke()
   }
   if(rain>.01){
    let z=frac(t*1.35+f*3);if(z<.43){g.globalAlpha=(.43-z)*rain;g.lineWidth=.94;g.beginPath();g.ellipse(x,y,2+z*22,1+z*8,0,0,tau);g.stroke()}
   }
  }
  g.globalAlpha=1;
  this.ripples=this.ripples.filter(r=>t-r[2]<1.45);
  for(const [x,y,start] of this.ripples){const k=(t-start)/1.45;if(k<0)continue;
   g.beginPath();g.ellipse(x,y,k*70+2,k*45+1,0,0,tau);
   g.lineWidth=3*(1-k)+.5;g.strokeStyle='rgba(255,255,235,'+(1-k)*.85+')';g.stroke()
  }
  g.save();
  for(let [x,y,v,w,dx] of [[222,251,33,41,6],[293,241,36,21,5],[324,403,62,27,22],[371,397,71,41,19]]){
   if(y<a-100||y>a+h)continue;
   for(let [u,k,z] of this.splash){
    let n=frac(k+t*(1.2+.8*z)),xx=x+w*u+n*dx,yy=y+v*n+Math.sin(u*5)*4;
    g.beginPath();g.moveTo(xx,yy);g.quadraticCurveTo(xx+2,yy+3,xx+dx*.16,yy+z*12);g.lineWidth=z*1.7;g.strokeStyle='#efffff';g.globalAlpha=(1-Math.abs(n-.5)*2)*(.47-dark*.25);g.stroke()
   }
  }
  g.restore();world.draw(g,dark);g.restore();
  if(a<548){
   for(let [cx,cy,w] of [[269,288,46],[398,467,56]]){
    for(let [u,k,z] of this.splash){
     const amp=al>0&&al<2?1+1.5*Math.sin(PI*al/2):1;
     const n=frac(k+t*(1+.84*z)),ang=u*6.28;
     const x=cx+cos(ang)*(w*.54+31*n*amp),y=cy-4*(1-n)-sin(n*PI)*z*18*amp+11*sin(ang)+n*12;
     circle(g,x,y,z*1.24,'rgba(243,255,249,'+(.72*Math.sin(n*PI)*(1-.5*dark))+')')
    }
   }
   if(al>0&&al<7){
    g.save();g.globalAlpha=clamp(al*1.1)*clamp((7-al)/2)*.78;g.translate(382,471);g.rotate(-.31);g.scale(1,.64);
    let m=g.createRadialGradient(0,0,112,0,0,165);
    for(let [i,col] of ['#bd77fa00','#ba7bff33','#6dabffe3','#6fdfead5','#a0eb99e0','#ffe995e0','#ff9b69c4','#ff714771','#ff7c5500'].entries())m.addColorStop(i/8,col);
    g.strokeStyle=m;g.lineWidth=54;let n=clamp(al*1.08);
    for(let i=0;i<44;i++){
     g.globalAlpha=.69*clamp(al*1.2)*clamp((7-al)/2)*Math.pow(Math.sin(PI*i/44),.79)*clamp(n*49-i);
     g.beginPath();g.arc(0,0,138,PI+i*PI/44,PI+(i+1.04)*PI/44);g.stroke()
    }g.restore()
   }
  }
  world.drawAbove(g,dark)
 }
 details(g,t,a,h,dark){
  g.save();g.scale(S,S);
  const on=y=>y*S>a-215&&y*S<a+h+120;
  const glow=(x,y,w,z,l,skew=.30)=>{if(l<.02)return;g.save();g.globalCompositeOperation='lighter';flare(g,x,y,66,'245,140,23',l*.5);flare(g,x,y,33,'255,164,21',l*.57);g.fillStyle='rgba(255,180,56,'+l*.95+')';g.translate(x,y);g.transform(1,skew,0,1,0,0);
    for(let dx of [-1,1])for(let dy of [-1,1])g.fillRect(dx*w*.25-w*.18,dy*z*.25-z*.18,w*.36,z*.36);g.restore()};
  const smoke=(x,y,amt)=>{
    if(!amt)return;g.save();
    for(let i=0;i<13;i++){
     let f=frac(t*.236+i/13),xx=x-85*f+sin(f*13+t*1.25)*f*24,yy=y-f*146;
     g.globalAlpha=amt*.43*(1-f);flare(g,xx,yy,15+f*47,'255,247,222',.85)
    }g.restore()
  };
  if(on(534)){
   g.save();g.translate(543,541);
   let dt=t-this.bell;g.rotate(.086*sin(t*2.1)+.78*sin(12*dt)*Math.exp(-dt*1.5));
   g.strokeStyle='#6c3420';g.lineWidth=2.6;g.beginPath();g.moveTo(0,0);g.lineTo(0,30);g.stroke();
   g.beginPath();g.moveTo(-12,23);g.bezierCurveTo(-8,16,-10,7,0,7);g.bezierCurveTo(10,7,8,16,12,23);g.closePath();g.fillStyle='#ffbf43';g.fill();g.stroke();circle(g,0,24,3.5,'#673b20');g.fillStyle='#b73120';g.fillRect(-3,30,7,20);g.restore();
   if(dt<2.7)for(let i=0;i<4;i++){let f=(dt-i*.21)/1.72;if(f<0||f>1)continue;
    g.strokeStyle='rgba(255,230,139,'+(.92*(1-f))+')';g.lineWidth=3;g.beginPath();g.ellipse(542,585,16+f*80,11+f*62,0,0,tau);g.stroke()
   }
  }
  if(on(1318)){
   const d=Math.max(0,t-this.signal),pulse=Math.exp(-.48*d)*(.68+.32*Math.cos(d*7));
   let light=clamp(.05+dark*.87+pulse);
   glow(1164,1341,21,21,light);glow(1259,1371,22,22,light);glow(1345,1296,9,18,light,-.54);smoke(1316,1206,.73);
   if(d<3.9)for(let i=0;i<3;i++){let j=d-.35*i;if(j>0&&j<2.5){
    g.strokeStyle='rgba(255,242,171,'+(.93-j*.37)+')';g.lineWidth=3.3;g.beginPath();g.arc(1233,1303,38+j*46,-2.15,-1.0);g.stroke()
   }}
  }
  if(on(1935)){
   let hot=+this.cabin,bright=hot*(.93+.07*sin(6*t));
   glow(1019,1989,23,25,bright);glow(1095,1980,16,19,bright,-.52);smoke(1112,1840,hot);
   if(hot){g.save();g.globalCompositeOperation='lighter';flare(g,971,2015,108,'255,161,55',.34);g.restore()}
   if(this.pumpkin){
    for(const [x,y,r] of [[1194,2065,15],[1237,2036,17],[1227,2085,14]]){
     flare(g,x,y,64,'255,151,40',.58+.1*sin(t*3+x));g.save();g.translate(x,y);g.rotate(.09*sin(4*t+x));
     circle(g,0,0,r,'#f68612',r*.86);g.lineWidth=1.7;g.strokeStyle='#93411b';g.stroke();
     g.strokeStyle='#843113';g.fillStyle='#fff6a3';
     for(let j of [-1,1]){g.beginPath();g.moveTo(j*3,-2);g.lineTo(j*7,-8);g.lineTo(j*10,0);g.closePath();g.stroke();g.fill()}
     g.beginPath();g.moveTo(-10,2);g.quadraticCurveTo(0,17,10,2);g.lineTo(2,5);g.lineTo(0,3);g.closePath();g.stroke();g.fill();g.restore()
    }
    for(let i=0;i<27;i++){let j=frac(i*.62+t*.33);circle(g,1220+50*sin(i*23)+Math.sin(j*5)*20,2080-j*123,1+sin(i+1)*.8,'rgba(255,240,113,'+(1-j)+')')}
   }
  }
  g.restore()
 }
}
window.FieldDetails=FieldDetails
})();

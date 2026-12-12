/* The air column is independent of the ground lighting and water shaders. */
(() => {
  'use strict';
  const sin=Math.sin, cos=Math.cos, tau=Math.PI*2;
  const mod=(a,n)=>a-n*Math.floor(a/n);
  function tile(size,stops) {
    const s=typeof OffscreenCanvas==='function'?new OffscreenCanvas(size,size):
      typeof document!=='undefined'?document.createElement('canvas'):null;
    if(!s)return null;
    s.width=s.height=size;
    const c=s.getContext('2d'),r=size/2;
    const g=c.createRadialGradient(r,r,0,r,r,r);
    stops.forEach(([x,col])=>g.addColorStop(x,col));
    c.fillStyle=g;c.fillRect(0,0,size,size);
    return s;
  }
  class ForestAir{
    constructor(){
      let k=842;const R=()=>((k=Math.imul(1664525,k)+1013904223>>>0)/4294967296);
      this.flecks=Array.from({length:122},()=>[R()*1100,R()*1960,R()*tau,R()]);
      this.streaks=Array.from({length:380},()=>[R()*1120,R(),R()]);
      this.fire=[];
      for(let i=0;i<18;i++){
        const x=100+800*R(),y=75+1600*R();
        for(let j=0;j<6;j++)this.fire.push([x+(R()-.5)*193,y+(R()-.5)*139,R()*tau,.8+.46*R(),R()]);
      }
      this.gold=tile(64,[[0,'#ffffe0'],[.07,'#fff8be'],[.15,'#ffdf67db'],[.31,'#ffd2478c'],[.62,'#ffa20730'],[1,'#ffab0400']]);
      this.lime=tile(64,[[0,'#ffffdf'],[.07,'#ffffb3'],[.15,'#f3ff6dda'],[.3,'#dbff4e7b'],[.56,'#c1ff3b39'],[1,'#c6ff6600']]);
      this.haze=tile(128,[[0,'#dcf3fa'],[.42,'#deeffdc5'],[1,'#d7e6f500']]);
    }
    draw(c,t,camTop,viewH,dusk=0,rain=0,wind=0){
      const lo=camTop,hi=camTop+viewH;
      const sun=(1-dusk)*(1-rain),alpha=c.globalAlpha;
      c.save();
      if(sun>.01){
        c.save(); c.translate(-160+23*sin(t*.12),lo-116);c.rotate(-.54);
        c.globalCompositeOperation='screen';
        for(let i=0;i<6;i++){
          const x=i*170-167+21*sin(i*1.6+t*.19),w=[110,31,185,54,25,135][i];
          const g=c.createLinearGradient(x-w,0,x+w,0);
          g.addColorStop(0,'rgba(255,222,132,0)');g.addColorStop(.48,'rgba(255,232,163,1)');g.addColorStop(1,'rgba(255,235,166,0)');
          c.globalAlpha=alpha*sun*(.045+.018*cos(i+t*.37));
          c.fillStyle=g;c.fillRect(x-w,-20,w*2,viewH*1.4+600);
        }
        c.restore();
        c.fillStyle='#ffefb4';
        for(const [x,y,phase,z] of this.flecks){
          const v=mod(y-t*(3.7+3*z),1960)-88+16*cos(phase+t*.44);
          if(v<lo-8||v>hi+8)continue;
          const u=mod(x+t*(4+6*z),1100)-50+21*sin(phase+t*.62)+wind*(16+25*z);
          const glow=.5+.5*sin(phase+t*(.81+z));
          c.globalAlpha=alpha*sun*(.1+.66*glow);
          const r=.52+1.58*z;
          c.beginPath();c.arc(u,v,r,0,tau);c.fill();
        }
      }
      if(dusk>.01){
        c.save();c.globalCompositeOperation='lighter';
        const intensity=dusk*(1-.77*rain);
        for(const [x,y,f,s,k] of this.fire){
          if(y<lo-85||y>hi+85)continue;
          const q=t*s+f;
          const u=x+31*sin(q*.53)+8*sin(f+q*1.37)+wind*16;
          const v=y+19*cos(q*.74+f)+8*sin(q*1.57);
          const blink=(.5+.5*sin(q*2+.77*sin(q*.77)))**2;
          const r=6+s*10*blink+k*3,bitmap=k>.62?this.lime:this.gold;
          c.globalAlpha=alpha*intensity*(.15+.73*blink);
          if(bitmap)c.drawImage(bitmap,u-r,v-r,r*2,r*2);
          c.fillStyle='#fffcb9';c.beginPath();c.arc(u,v,s*(1.04+.88*blink),0,tau);c.fill();
        }
        c.restore();
      }
      if(rain>.005){
        c.save();c.translate(0,lo);
        if(this.haze){
          c.globalAlpha=alpha*rain*(.158-.055*dusk);
          for(let i=0;i<5;i++){
            let x=mod(t*(13+i*3)+466*i,2420)-710;
            let y=viewH*(.14+i*.19)+46*cos(i*3+t*.23);
            c.drawImage(this.haze,x-711,y-169,1422,338);
          }
        }
        const tilt=.18+.057*sin(t*1.3)+wind*.19;
        c.strokeStyle='#e6f7ff';c.lineCap='round';
        for(let j=0;j<3;j++){
          c.globalAlpha=alpha*rain*(.21+j*.076)*(1-.18*dusk);
          c.lineWidth=.64+j*.39;c.beginPath();
          const a=[0,195,322,380];
          for(let i=a[j];i<a[j+1];i++){
            const [x,y,k]=this.streaks[i],s=497+j*175+164*k;
            const v=mod(y*(viewH+100)+s*t,viewH+100)-58;
            const u=mod(x+t*s*(.19+.023*k)+wind*32,1120)-60;
            const len=10+8*j+10*k;
            c.moveTo(u,v);c.lineTo(u+tilt*len,v+len);
          }
          c.stroke();
        }
        c.restore();
      }
      c.restore();
    }
  }
  window.ForestAir=ForestAir;
})();

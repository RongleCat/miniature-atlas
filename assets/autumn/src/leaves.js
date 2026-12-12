/* Falling maples, silver birch leaves and meadow butterflies. */
(() => {
  'use strict';
  const pi=Math.PI, tau=2*pi, sin=Math.sin, cos=Math.cos;
  const rand=(a,b)=>a+(b-a)*Math.random();
  const clip=(x,a,b)=>Math.max(a,Math.min(b,x));
  function smooth(a,b,x){x=clip((x-a)/(b-a),0,1);return x*x*(3-2*x)}
  const paints=[
    ['#9f391d','#ed4320','#ff8030','#ffe1a0','#c02918'],
    ['#b46320','#ffa519','#ffd44c','#fff3a3','#df6111'],
    ['#b77a21','#ffc429','#ffe665','#fff6b5','#ed8a14'],
    ['#8a241b','#d3241b','#ff6420','#ffc175','#aa151d']
  ];
  function line(c,x,y,u,v,paint,width){
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=width;c.strokeStyle=paint;c.stroke()
  }
  function paintLeaf(c,index){
    const maple=index<4, p=paints[index%4];
    c.save();c.lineJoin='round';c.lineCap='round';
    c.beginPath();c.moveTo(0,6.5);c.quadraticCurveTo(-.6,10,1.8,13.4);
    c.strokeStyle=p[0];c.lineWidth=1.15;c.stroke();
    c.beginPath();
    if(maple){
      c.moveTo(.2,-12.8);
      c.lineTo(1.7,-7.6);c.lineTo(3,-8.6);
      c.quadraticCurveTo(1.7,-.2,3.7,-3);
      c.lineTo(6,-6.3);c.lineTo(6.2,-4.4);c.lineTo(10.9,-6.5);
      c.lineTo(8.9,-2.8);c.lineTo(11,-3.1);c.lineTo(6.3,1.2);
      c.quadraticCurveTo(4.7,2.8,10,2.5);c.lineTo(8.6,3.7);c.lineTo(11,5.8);
      c.lineTo(6.9,6);c.lineTo(7.2,7.3);c.quadraticCurveTo(2.2,6,0,6.9);
      c.lineTo(-6.4,7.6);c.lineTo(-5.8,6.2);c.lineTo(-10.3,5.5);
      c.lineTo(-8.9,3.9);c.lineTo(-10.7,2.4);c.quadraticCurveTo(-4.3,2.9,-6.7,.7);
      c.lineTo(-11.2,-3.3);c.lineTo(-9.9,-3.2);c.lineTo(-11.3,-6.7);
      c.lineTo(-6.7,-4.9);c.lineTo(-6.5,-6.2);c.lineTo(-3.3,-2.3);
      c.quadraticCurveTo(-2,-1,-3,-8.7);c.lineTo(-1.6,-7.5);
    }else{
      c.moveTo(-.4,-12.5);c.quadraticCurveTo(1,-10.7,5.7,-6.1);c.lineTo(5.1,-5.9);
      c.quadraticCurveTo(7.3,-3.7,7.4,.1);c.lineTo(6.8,-.3);
      c.quadraticCurveTo(7.5,6.5,0,8.8);c.quadraticCurveTo(-6.9,8.6,-7.8,2);
      c.lineTo(-7.1,2.4);c.quadraticCurveTo(-9,-4,-.4,-12.5);
    }
    c.closePath();c.lineWidth=1.55;c.strokeStyle=p[0];c.stroke();c.fillStyle=p[1];c.fill();c.clip();
    c.beginPath();c.moveTo(.3,-15);c.lineTo(15,-15);c.lineTo(15,9);c.lineTo(-.1,7.9);
    c.quadraticCurveTo(1.2,3,.3,-15);c.fillStyle=p[2];c.fill();
    c.beginPath();c.moveTo(-13,-11);c.lineTo(3,-16);c.lineTo(-7,5);c.lineTo(-12,7);
    c.fillStyle=p[4];c.fill();
    line(c,0,7,0,-12,p[3],.83);
    for(const side of [-1,1]){
      if(maple){
        line(c,0,5.5,side*9.9,-5.7,p[3],.65);
        line(c,0,6.2,side*8.8,4,p[3],.55);
        line(c,0,-1.4,side*2.4,-7,p[3],.42);
      }else{
        for(let j=0;j<3;j++)line(c,0,6-j*4,side*(6-j*.9),1-j*4,p[3],.55);
      }
    }
    c.restore();
  }

  // Paint once at oversampled resolution. Each instance has its own roll, pitch and drag.
  let sprites;
  function sprite(index) {
    if(!sprites){
      sprites=[];
      for(let i=0;i<8;i++){
        const s=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(104,112):
          (typeof document!=='undefined'?document.createElement('canvas'):null);
        if(!s)break;
        s.width=104;s.height=112;
        const g=s.getContext('2d');g.translate(52,56);g.scale(4,4);
        paintLeaf(g,i);sprites.push(s);
      }
    }
    return sprites[index];
  }
  const blues=['#182b47','#2d96d1','#85f6f1','#fffcdf'];
  const golds=['#59271e','#ff9420','#ffe440','#fff5ad'];
  function oneWing(c,p) {
    c.beginPath();c.moveTo(.4,-2);
    c.bezierCurveTo(5,-8,14,-15.3,17,-11.1);
    c.bezierCurveTo(19,-7,17.6,-.8,11.6,.7);
    c.bezierCurveTo(16,2.7,14,8.5,10,10);
    c.quadraticCurveTo(9,10.4,7.5,12.7);
    c.lineTo(7.4,10.5);c.quadraticCurveTo(2,11.5,.4,3);
    c.closePath();c.fillStyle=p[0];c.fill();
    c.beginPath();c.moveTo(1.2,-1.4);
    c.bezierCurveTo(8,-10,16,-13,14,-6.1);
    c.quadraticCurveTo(12,-.4,1.2,.5);
    c.fillStyle=p[1];c.fill();
    c.beginPath();c.moveTo(.9,-.5);c.quadraticCurveTo(5,-5,12,-7);
    c.quadraticCurveTo(10,-2,.9,-.5);
    c.moveTo(1.7,1.5);c.bezierCurveTo(16,-1,13.2,8.2,8,8.4);
    c.quadraticCurveTo(3,8.6,1.7,1.5);c.fillStyle=p[2];c.fill();
    line(c,1,.5,13,-4,p[1],.7);line(c,1,2,9,7,p[1],.55);
    c.fillStyle=p[3];
    for(let j=0;j<4;j++) {
      c.beginPath();c.arc(16-.48*j*j,-9+2.45*j,1-j*.1,0,tau);c.fill();
    }
    c.beginPath();c.arc(11,6,1.15,0,tau);c.fill();
  }
  function butterfly(c,b) {
    const p=b.blue?blues:golds;
    const phase=b.seed+b.t*b.hz+.55*sin(b.t*5+b.seed);
    const flap=.5+.5*sin(phase), glide=smooth(.72,1,cos(b.seed+b.t*3.15));
    c.save(); c.translate(b.x,b.y+1.65*cos(phase));
    c.rotate(b.angle+pi/2+.12*sin(b.t*5+b.seed));c.scale(b.size,b.size);
    for(const side of [-1,1]){
      const spread= .2+.8*(flap+glide*(1-flap)*.86);
      c.save();c.transform(side*spread, .12*cos(phase), 0,1,.2*side,0);
      oneWing(c,p);c.restore();
      c.strokeStyle=p[0];c.lineWidth=.73;c.beginPath();c.moveTo(.1,-3);
      c.quadraticCurveTo(1*side,-6.7,4.2*side,-8.3);c.stroke();
    }
    c.fillStyle=p[0];c.beginPath();c.ellipse(0,.5,1.55,6.6,0,0,tau);c.fill();
    line(c,.45,-4,.4,2,p[3],.54);
    c.restore();
  }

  class LeafWind {
    constructor(width=1000,height=1778) {
      this.width=width;this.height=height;this.leaves=[];this.butterflies=[];
      this.top=0;this.h=Math.min(height,1000);this.time=0;
      this.blow=0;this.ready=false;this.largeIn=rand(3,5);
    }
    clear(){
      this.leaves.length=0;this.butterflies.length=0;this.ready=false;this.blow=0;
    }
    _spawn(x,y,kind,size,vx,vy,life) {
      const type=Math.random()<.76 ? Math.floor(rand(0,4)) : Math.floor(rand(4,8));
      const b={x,y,kind,type,size,vx,vy,life,t:0,seed:rand(0,tau),roll:rand(0,tau),
        slow:rand(1.1,2.1),fall:rand(22,42)*(.74+size*.36),
        spin:rand(.65,1.9)*(Math.random()<.5?1:-1),flip:rand(1.5,3.9)};
      this.leaves.push(b);return b;
    }
    _ambient(y,large=false){
      this._spawn(rand(0,this.width),y,'drift',large?rand(1.5,2.22):rand(.43,.94),0,0,rand(15,32));
    }
    burst(x,y,count=17,ply=null) {
      // A handful of leaves peel from different branches instead of a
      // point-size particle emitter. Other gestures retain their own arc.
      const nearby=ply ? ply.group.filter(k=>Math.hypot(k.cx-ply.cx,k.cy-ply.cy)<118):null;
      for(let i=0;i<Math.min(32,count);i++){
        const a=(i+Math.random())*tau/count, speed=ply?rand(58,175):rand(93,274);
        const branch=ply&&(i<3?ply:nearby[i%nearby.length]);
        const u=branch?x*.24+branch.cx*.76/1.53:x;
        const v=branch?y*.24+branch.cy*.76/1.53:y;
        const b=this._spawn(u+cos(a)*rand(1,19),v+sin(a)*rand(1,14),'burst',
          ply?rand(.48,1.04):rand(.56,1.37),cos(a)*speed,sin(a)*speed*.83-(ply?48:82),rand(3.55,6.26));
        b.t=ply?-rand(.025,.26):-rand(0,.19);
      }
      this._limit();
    }
    gust(camTop=this.top,viewH=this.h) {
      this.blow=3.4;
      // Three offset eddies carry the leaves on different paths.
      for(let j=0;j<3;j++){
        const base=camTop+viewH*(.23+j*.26);
        for(let i=0;i<28;i++){
          const near=i<3, size=near?rand(1.48,2.5):rand(.48,1.33);
          const b=this._spawn(rand(-120,-24),base+rand(-.17,.17)*viewH,'gust',
            size,0,0,5.9);
          b.t=-rand(0,1.24)-j*.13;
          b.stream=rand(256,366)+78*size;
          b.vortex=rand(64,138)*(j===1?-1:1);b.lane=j;
        }
      }
      this._limit();
    }
    _limit(){
      if(this.leaves.length>172)this.leaves.splice(0,this.leaves.length-172);
    }
    bloom(x,y) {
      const n=Math.floor(rand(7,11));
      for(let i=0;i<n;i++){
        const a=(i+rand(-.26,.26))*tau/n;
        this.butterflies.push({x,y,ox:x,oy:y,a,angle:a,seed:rand(0,tau),
          t:-rand(0,.39),size:rand(.76,1.16),hz:rand(27,41),blue:i%3!==1,
          life:rand(4.9,7.3),speed:rand(22,40),turn:rand(.63,1.4)*(i%2===0?1:-1)});
      }
      if(this.butterflies.length>32)this.butterflies.splice(0,this.butterflies.length-32);
    }
    sweep(x,y,vx=0,vy=0) {
      const speed=Math.hypot(vx,vy);
      if(speed<8)return;
      for(const l of this.leaves) {
        const dx=l.x-x,dy=l.y-y,d=Math.hypot(dx,dy);
        if(d>115||l.t<0)continue;
        const push=(1-d/115)**2*Math.min(115,.14*speed);
        l.vx=clip(l.vx+push*(vx/speed+.82*dx/(1+d)),-360,360);
        l.vy=clip(l.vy+push*(vy/speed+.72*dy/(1+d)-.38),-360,360);
      }
    }
    update(seconds,camTop=this.top,viewH=this.h,dusk=0) {
      const dt=clip(seconds,0,.1),Y=camTop,H=viewH,w=this.width;
      const scroll=Y-this.top;
      this.top=Y;this.h=H;this.time+=dt;this.blow=Math.max(0,this.blow-dt);
      const wind=smooth(0,2.7,this.blow);
      let drifters=0;
      for(let i=this.leaves.length-1;i>=0;i--){
        const b=this.leaves[i];b.t+=dt;
        if(b.t<0)continue;
        const t=b.t,phase=t*b.slow+b.seed,blast=b.kind==='gust';
        let u=20+27*cos(phase)+9*sin(this.time*1.14),v=b.fall+10*sin(phase*2);
        if(blast){
          const curl=t*3.9+b.lane*2.4+b.seed*.24;
          u=b.stream+cos(curl)*b.vortex*1.42;
          v=.18*b.fall+b.vortex*1.75*sin(curl)+48*cos(phase);
        }else{
          u+=wind*(185+84*cos(phase));v+=wind*(72*sin(phase)-57);
        }
        b.x+=(u+b.vx)*dt;b.y+=(v+b.vy)*dt;
        const drag=Math.exp(-2.08*dt);b.vx*=drag;b.vy*=drag;
        b.roll+=dt*b.spin*(.52+1.16*wind+(blast?1.4:.3)+.007*Math.hypot(b.vx,b.vy));
        if(b.y<Y-95 || b.y>Y+H+95 || b.x>w+72 || b.x< -160 || t>b.life){
          this.leaves.splice(i,1);continue;
        }
        if(b.kind==='drift')drifters++;
      }
      const amount=Math.round(16*clip(H/920,.86,1.34));
      while(drifters++<amount){
        const pos=!this.ready||Math.abs(scroll)>H*.5?rand(0,H):Math.abs(scroll)>1?
          (scroll>0?rand(H*.89,H+34):rand(-34,H*.11)):rand(-27,H*.41);
        this._ambient(Y+pos);
      }
      this.ready=true; this.largeIn-=dt;
      if(this.largeIn<0){this._ambient(Y-34,true);this.largeIn=rand(7,11)}
      this._limit();
      for(let i=this.butterflies.length-1;i>=0;i--){
        const b=this.butterflies[i];b.t+=dt;const t=b.t;
        if(t<0)continue;
        const a=b.a+b.turn*(1-Math.exp(-.64*t))*2+.33*sin(b.seed+t*2);
        const r=(1-Math.exp(-t*2.9))*68+t*b.speed;
        const x=b.ox+r*cos(a)+13*sin(b.seed+t*4.1)+t*(9+12*wind);
        const y=b.oy+r*.72*sin(a)-t*23+8*cos(b.seed+t*4.6);
        const dir=Math.atan2(y-b.y,x-b.x);
        b.angle+=Math.atan2(sin(dir-b.angle),cos(dir-b.angle))*(1-Math.exp(-dt*7));
        b.x=x;b.y=y;
        if(t>b.life||x< -75||x>w+75||y<Y-85||y>Y+H+85)this.butterflies.splice(i,1);
      }
    }
    draw(c,dusk=0) {
      c.save();
      const opacity=c.globalAlpha;
      for(const b of this.butterflies){
        if(b.t<=0)continue;
        c.globalAlpha=opacity*smooth(0,.22,b.t)*(1-smooth(b.life-1,b.life,b.t));
        butterfly(c,b);
      }
      for(const b of this.leaves) {
        const t=b.t;
        if(t<=0||b.x< -42||b.x>this.width+42||b.y<this.top-50||b.y>this.top+this.h+50)continue;
        const a=b.seed+t*b.flip, width=cos(a)*.88+.1;
        const alpha=smooth(0,b.kind==='burst'?.16:.73,t)*(1-smooth(b.life-1,b.life,t));
        const bitmap=sprite(b.type), spin=b.roll+.47*sin(a*.69);
        c.save();
        c.translate(b.x,b.y);c.rotate(spin);
        const scale=b.size, sx=scale*(width<0?-1:1)*(.16+.89*Math.abs(width));
        c.transform(sx,.27*scale*sin(a),0,scale*(.88+.16*cos(a*.53)),0,0);
        c.globalAlpha=opacity*alpha*(1-dusk*.21)*(.94+.06*sin(a));
        if(bitmap)c.drawImage(bitmap,-13,-14,26,28);
        else paintLeaf(c,b.type);
        c.restore();
      }
      c.restore();
    }
  }
  window.LeafWind=LeafWind;
})();

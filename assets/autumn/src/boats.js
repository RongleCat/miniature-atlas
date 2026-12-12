(() => {
  'use strict';
  const {sin,cos,atan2,hypot,PI}=Math,tau=PI*2;
  const sat=t=>Math.min(1,Math.max(0,t)),rand=(a,b)=>a+(b-a)*Math.random();
  // River spine digitised in the illustration's source coordinates. The little
  // detours take the boats around the rocks and through the bridge openings.
  const pts=[[680,-50],[571,132],[467,219],[355,321],[377,389],[387,448],[469,499],[551,566],[600,613],[610,689],[666,786],[777,856],[874,926],[994,1028],[1009,1098],[956,1163],[874,1238],[778,1324],[733,1435],[732,1524],[669,1604],[540,1708],[487,1793],[386,1863],[332,1947],[386,2057],[503,2150],[620,2236],[670,2308],[754,2396],[820,2502],[872,2582],[863,2770]];
  const path=[];
  for(let i=0;i<pts.length-1;i++){
    const a=pts[Math.max(i-1,0)],b=pts[i],c=pts[i+1],d=pts[Math.min(i+2,pts.length-1)];
    for(let j=0;j<18;j++){
      const t=j/18;
      const coord=k=>(b[k]+t*.5*(c[k]-a[k]+t*(2*a[k]-5*b[k]+4*c[k]-d[k]+t*(3*(b[k]-c[k])+d[k]-a[k]))))/1.53;
      const x=coord(0),y=coord(1),p=path[path.length-1];
      path.push({x,y,s:p?p.s+hypot(x-p.x,y-p.y):0})
    }
  }
  function nearest(x,y){
    let p,dist=Infinity;
    for(let k of path){const q=(x-k.x)**2+(y-k.y)**2;if(q<dist){dist=q;p=k}}
    return p
  }
  function point(s){
    let l=0,r=path.length-1;
    while(r-l>1){let m=(l+r)>>1;if(path[m].s<s)l=m;else r=m}
    let a=path[l],b=path[r],k=sat((s-a.s)/(b.s-a.s));
    return {x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k}
  }
  function oval(g,x,y,rx,ry,color,angle=0){
    g.beginPath();g.ellipse(x,y,rx,ry,angle,0,tau);g.fillStyle=color;g.fill()
  }
  function poly(g,c,...p){
    g.fillStyle=c;g.beginPath();g.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
    g.closePath();g.fill()
  }
  function aura(g,x,y,r,c){
    let f=g.createRadialGradient(x,y,0,x,y,r);
    f.addColorStop(0,c);f.addColorStop(1,'rgba(255,157,37,0)');
    g.fillStyle=f;g.fillRect(x-r,y-r,r*2,r*2)
  }
  function boatPt(b,s){
    const p=point(s),ease=Math.exp(-b.t*.84);
    if(b.cargo){
      // Leave the main current and swing into the shallows beside the jetty.
      const u=sat((s-1832)/219),k=u*u*(3-2*u);
      p.x+=65*k;p.y-=25*k
    }
    p.x+=ease*b.dx+(1-ease)*4*sin(s*.035+b.seed);
    p.y+=ease*b.dy+1.4*sin(b.t*3+b.seed);return p
  }
  function paper(g,b,dusk) {
    let p=boatPt(b,b.s),r=boatPt(b,b.s-9),q=boatPt(b,b.s+10),a=atan2(q.y-r.y,q.x-r.x);
    g.save();g.globalAlpha*=sat(b.t*5+.25);
    g.save();if(b.cargo)g.globalAlpha*=sat(b.s-427)*sat((2051-b.s)*.1);
    for(let sign of [-1,1]){
      g.beginPath();
      for(let i=0;i<12;i++){
        const pt=boatPt(b,b.s-i*4),pt2=boatPt(b,b.s-i*4+5),t=atan2(pt2.y-pt.y,pt2.x-pt.x);
        const k=sign*(4+i*1.35+sin(b.t*9+i*.8));
        g.lineTo(pt.x-sin(t)*k,pt.y+cos(t)*k)
      }
      let f=g.createLinearGradient(p.x,p.y,p.x-cos(a)*44,p.y-sin(a)*44);
      f.addColorStop(0,'#fffff3ed');f.addColorStop(1,'#fffde600');g.strokeStyle=f;g.lineWidth=1.5;g.stroke()
    }
    g.restore();
    g.translate(p.x,p.y);g.rotate(a+.05*sin(3*b.t));g.scale(b.scale,b.scale);
    oval(g,2,3,19,8,'#1138336b');
    poly(g,'#78563e',-22,0,-4,-10,22,0,-4,11);
    poly(g,'#fff8d9',-21,0,-4,-9.5,21,0,-4,10);
    poly(g,'#bdab98',-18,0,-4,-7,15,0,-4,6);
    poly(g,'#fff9ea',-10,0,5,-6,16,0);
    poly(g,'#d58154',-10,0,16,0,-3,4);
    poly(g,'#fffef2',-20,0,-4,9,21,0,-4,5);
    poly(g,'#d9d1be',-4,9,21,0,-4,5);
    poly(g,'#ea6b3d',-4,0,1,-3,4,0,0,1);
    if(dusk>.12){g.globalAlpha*=dusk*.64;aura(g,0,0,26,'#ffc25e')}
    g.restore()
  }
  // Souvenirs are drawn in two passes. In flight they pass over the trees
  // and platform. Aboard, the same water mask hides hull and cargo together.
  function souvenir(g,type,t){
    g.lineJoin='round';g.lineCap='round';
    if(type==='leaf'){
      g.rotate(-.56+.085*sin(t*2.7));
      poly(g,'#e2481e',0,8,-14,6,-10,2,-17,-6,-9,-5,-8,-11,-4,-7,0,-19,5,-7,10,-11,10,-5,17,-6,11,2,14,6);
      g.strokeStyle='#8c3416';g.lineWidth=1.3;g.stroke();
      poly(g,'#ff9a25',0,-17,0,7,-12,5,-5,2,-12,-4,-8,-3,-7,-8,-4,-5);
      g.strokeStyle='#ffdc6a';g.beginPath();g.moveTo(0,14);g.lineTo(0,-13);g.moveTo(-8,-1);g.lineTo(0,5);g.lineTo(8,-1);g.stroke()
    }else if(type==='bell'){
      g.rotate(.27*sin(4*t));
      aura(g,0,1,27,'#ffb218b0');
      oval(g,0,6,2,3,'#602716');
      poly(g,'#ffba23',-9,5,-6,0,-5,-5,0,-9,5,-5,6,0,9,5);
      g.strokeStyle='#7b391a';g.lineWidth=1.6;g.stroke();
      oval(g,-3,-2,1.4,3,'#fff5a9');oval(g,0,-9,2,2,'#ffe25a')
    }else{
      const v=sin(t*6)*2;
      g.strokeStyle='#653420';g.lineWidth=2.4;g.beginPath();g.moveTo(0,3);g.lineTo(-2,-34);g.stroke();
      oval(g,-2,-35,2.5,2.5,'#ffde81');
      poly(g,'#d73019',-2,-32,10,-35+v,23,-31-v,18,-25,23,-19-v,10,-21+v,-1,-18);
      g.strokeStyle='#fff0ad';g.lineWidth=1.5;g.stroke();
      poly(g,'#ff8c35',-1,-30,10,-33+v,10,-23+v,-1,-20)
    }
  }
  class LetterBoat{
    constructor(){
      this.cargo={leaf:1.4};this.dx=this.dy=this.seed=this.t=0;this.scale=1.52;
      this.bell=this.flag=this.lotus=false;
      this.age=0;this.following=true;this.done=false;this.setAge(0)
    }
    setAge(age){
      this.t=age;this.age=Math.min(age,26);this.done=age>=26;
      // Integrate a linear launch ramp and a longer deceleration into harbour.
      const q=sat((age-4)/20)*20;
      this.s=427+91.5*(q<1.5?q*q/3:q-.75-Math.max(0,q-17)**2/6);
      Object.assign(this,boatPt(this,this.s))
    }
    gifts(g,aloft){
      const {x,y,t}=this;
      for(const [key,start] of Object.entries(this.cargo)){
        const leaf=key==='leaf',bell=key==='bell';
        const f=(t-start)/(leaf?2.3:1.2);
        if(f<0||aloft!==(f<1))continue;
        const u=sat(f),lift=sin(PI*u),k=u*u*(3-2*u);
        const [ox,oy,dx,dy]=leaf?[130,251,0,-4]:bell?[355,356,-15,1]:[702,869,10,-4];
        g.save();
        g.translate(ox+(x+dx-ox)*k+(leaf?33*sin(u*3*PI)*lift:0),oy+(y+dy-oy)*k-lift*(leaf?38:78));
        g.rotate(lift*(leaf?1.45*sin(10*u):-.4));
        g.scale(1+lift*.42,1+lift*.25);
        if(aloft){g.globalAlpha*=sat(u*10);aura(g,0,0,32,'#ffe594b8')}
        souvenir(g,key,t);g.restore()
      }
    }
    draw(g,dusk){
      g.save();g.globalAlpha*=sat((this.t-1)*2);
      aura(g,this.x,this.y,48+2*cos(this.t*4),'#b6fff7a3');
      paper(g,this,dusk);this.gifts(g,false);g.restore()
    }
  }
  // Animated forked tail, translucent pectoral fins and broken vermilion markings.
  function koi(g,phase,air){
    const w=sin(phase),u=sin(phase-.88),f=air?'#fff3cf':'#ffce6e';
    g.save();g.translate(-13,0);g.rotate(.58*w);
    g.fillStyle='#e45225';g.beginPath();g.moveTo(6,-4);g.quadraticCurveTo(-4,-3,-11,u*3);
    g.quadraticCurveTo(-4,3,6,4);g.fill();
    g.translate(-9,u*3);g.rotate(.34*u);
    g.fillStyle='#ff9952';g.beginPath();g.moveTo(2,0);
    g.quadraticCurveTo(-3,-5,-13,-9);g.quadraticCurveTo(-12,-3,-7,0);
    g.quadraticCurveTo(-11,2,-13,8);g.quadraticCurveTo(-3,6,2,0);g.fill();
    poly(g,f,-2,-1,-13,-9,-8,-3);poly(g,f,-3,2,-13,8,-5,5);g.restore();
    for(const sign of [-1,1]){
      oval(g,0,sign*8,9,3.7,'#ff9a47e8',-sign*(.48+.19*w));
      oval(g,-3,sign*10,5,1.1,'#fff3bdc9',-sign*.45)
    }
    g.beginPath();g.moveTo(-18,0);g.bezierCurveTo(-8,-8,12,-13,19,-4);
    g.quadraticCurveTo(23,0,18,5);g.bezierCurveTo(10,11,-6,8,-18,0);
    g.fillStyle=f;g.fill();g.strokeStyle='#ac552a99';g.lineWidth=.8;g.stroke();
    oval(g,10,-.7,6.7,6.2,'#fb4719');oval(g,-6,1,6.6,4.9,'#ef4921');
    oval(g,2,-4,3.8,3.2,'#ff6423');
    poly(g,'#da4925',2,0,-10,-3,-4,1);oval(g,5,-4.4,7,.85,'#fffcd8a3');
    for(let side of [-1,1]){
      oval(g,15,4.1*side,1.7,1.7,'#422c26');oval(g,15.5,4.1*side-.3,.62,.62,'#ffffdc')
    }
  }
  function splash(g,x,y,t,seed){
    if(t<0||t>1.1)return;
    g.save();g.translate(x,y);g.globalAlpha*=sat((1.1-t)*1.6);
    for(let k=0;k<2;k++){
      const r=3+(t-k*.14)*47;if(r<3)continue;
      g.beginPath();g.ellipse(0,0,r,r*.45,0,-.4+k,5.4+k);g.strokeStyle='#fffde9c7';g.lineWidth=1.75;g.stroke()
    }
    for(let i=0;i<24;i++){
      const a=seed+i*2.4,s=26+36*(.5+.5*sin(i*22.73)),h=80+66*(.5+.5*sin(i*75.13));
      if(t>h/185)continue;
      const xx=s*t*cos(a)*1.7,yy=t*(s*sin(a)*.65-h+t*185);
      oval(g,xx,yy,1.05+i%3*.29,2.3+i%4*.6,i%3?'#fffef2':'#c0fff8',atan2(-s*cos(a)*1.7,370*t-h))
    }
    g.restore()
  }
  function leap(g,b,above,dusk){
    const t=b.t;
    if(t<0)return;
    const u=sat(t/b.duration),x=b.x+b.dx*u,y=b.y+b.dy*u,h=4*u*(1-u)*b.h;
    g.save();
    if(!above) {
      if(u<1){
        g.save();g.translate(x,y+4);g.rotate(atan2(b.dy,b.dx));
        oval(g,0,0,21,7,'#133a3991');g.restore()
      }
      for(let i=0;i<4;i++){
        const a=b.seed+i*1.74+t*.99,r=(15+9*i)+t*14;
        g.save();g.translate(b.x+cos(a)*r,b.y+sin(a)*r*.63);
        g.rotate(atan2(.63*cos(a),-sin(a)));g.scale(.52+i*.05,.52+i*.05);
        g.globalAlpha*=sat(t*3)*sat((3.35-t)*.65)*.55;
        koi(g,i+t*10,false);g.restore()
      }
    }else{
      splash(g,b.x,b.y,t,b.seed);
      if(u<1){
        g.save();g.translate(x,y-h);const a=atan2(b.dy+4*b.h*(2*u-1),b.dx);
        g.rotate(a);
        let s=b.scale*(1+.22*sin(PI*u))*(.65+.35*sat(Math.min(u,1-u)*7));g.scale(s,s);
        if(dusk>.2)aura(g,0,0,36,'#ffb2418f');
        koi(g,12*t,true);g.restore()
      }
      splash(g,b.x+b.dx,b.y+b.dy,t-b.duration+.055,b.seed+3);
    }
    g.restore()
  }
  function lotus(g,b,dusk) {
    if(b.t<0)return;
    const t=b.t,k=1-Math.exp(-t*.22),x=495+b.dx*k+4*sin(t*.87+b.seed),y=1418+b.dy*k+2*sin(t*2+b.seed);
    g.save();g.translate(x,y);g.globalAlpha*=sat(t*2.5)*sat((b.ttl-t)*.42);
    g.scale(b.scale,b.scale);g.rotate(sin(t*.84+b.seed)*.048);
    const flick=sin(13*t+b.seed)*1.1;
    g.save();g.globalAlpha*=.56+.37*dusk;g.globalCompositeOperation='screen';
    aura(g,0,-3,52+flick*3,'#ffad28');
    for(let i=0;i<10;i++){
      const a=sin(t*4+i*3.15+b.seed);
      oval(g,4*a,7+i*3.8,Math.max(1,(11-i)*(.68+.33*a)),.8+i%3*.23,i%3?'#ffcc5e92':'#fff9a396')
    }
    g.restore();
    oval(g,1,3,18,5,'#824a285e');
    for(let i=0;i<9;i++){
      const a=i*tau/9,xx=cos(a)*13,yy=sin(a)*6;
      g.save();g.translate(xx*.65,yy*.68-1);g.rotate(atan2(yy-4,xx));
      g.beginPath();g.moveTo(-7,0);g.quadraticCurveTo(1,-8,11,0);
      g.quadraticCurveTo(0,7,-7,0);g.fillStyle=i%2?'#ff8c37':'#ffb53d';g.fill();
      g.strokeStyle='#ffe882';g.lineWidth=.9;g.stroke();g.restore()
    }
    oval(g,0,-3,10,5.4,'#ffe17a');oval(g,0,-5,7,3,'#fff3a7');
    g.beginPath();g.moveTo(flick,-22-flick);g.bezierCurveTo(-1,-17,-10,-6,0,-6);
    g.bezierCurveTo(9,-6,1,-17,flick,-22-flick);g.fillStyle='#fffad3';g.fill();
    aura(g,0,-9,23+flick,'#fff4a5ad');g.restore()
  }
  window.RiverLife=class RiverLife{
    constructor(){this.boats=[];this.koi=[];this.lights=[]}
    post(){return this.letter=new LetterBoat()}
    boat(x,y){
      const p=nearest(x,y),m=Math.max(1,hypot(x-p.x,y-p.y)/78);
      this.boats.push({t:0,dx:(x-p.x)/m,dy:(y-p.y)/m,s:p.s,seed:rand(0,tau),scale:rand(.85,1.03),speed:rand(36,43)});
      if(this.boats.length>24)this.boats.shift()
    }
    fish(x,y){
      const p=nearest(x,y),dir=x>p.x?-1:1;
      this.koi.push({x,y,dx:dir*rand(47,78),dy:rand(8,45),t:0,duration:rand(.91,1.13),h:rand(62,95),seed:rand(0,tau),scale:rand(.95,1.15)});
      if(this.koi.length>6)this.koi.shift()
    }
    lantern(){
      const destinations=[[-224,-20],[-174,67],[-86,-28],[-69,104],[65,52],[-125,29],[-16,48]];
      destinations.forEach(([dx,dy],i)=>this.lights.push({dx:dx+rand(-14,14),dy:dy+rand(-10,10),scale:rand(.78,1.08),t:-i*.58,ttl:rand(15,20),seed:rand(0,tau)}));
      if(this.lights.length>28)this.lights.splice(0,this.lights.length-28)
    }
    update(dt){
      if(this.letter)this.letter.setAge(this.letter.t+dt);
      for(let b of this.boats){
        const y=point(b.s).y;
        b.s+=dt*b.speed*(1+1.64*Math.exp(-(((y-422)/42)**2))+1.35*Math.exp(-(((y-264)/23)**2)));b.t+=dt
      }
      this.boats=this.boats.filter(b=>b.s<path[path.length-1].s);
      this.koi=this.koi.filter(b=>(b.t+=dt)<3.4);
      this.lights=this.lights.filter(b=>(b.t+=dt)<b.ttl)
    }
    draw(g,dusk=0){
      for(const f of this.koi)leap(g,f,false,dusk);
      for(const b of this.boats)paper(g,b,dusk);
      for(const l of this.lights)lotus(g,l,dusk);
      this.letter?.draw(g,dusk)
    }
    drawAbove(g,dusk=0){for(const f of this.koi)leap(g,f,true,dusk)}
  };
})();

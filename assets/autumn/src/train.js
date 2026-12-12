/* Steam excursion train. Coordinates are in the same space as the painted track. */
(() => {
  'use strict';
  const PI = Math.PI, tau = PI * 2;
  const clamp = (x, a, b) => Math.max(a, Math.min(x, b));
  const rnd = (a,b) => a + Math.random()*(b-a);
  function surface(w,h) {
    const c = typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(w,h) : document.createElement('canvas');
    c.width=w; c.height=h;
    return c;
  }
  const deep = '#312727', gold = '#e7b45b';
  function paint(g) {
    function finish(f,s,w) {
      if(f){g.fillStyle=f;g.fill()}
      if(s){g.strokeStyle=s;g.lineWidth=w;g.stroke()}
    }
    function box(x,y,w,h,f,r=0,s=null,sw=.8){
      g.beginPath();
      if (r && g.roundRect) g.roundRect(x,y,w,h,r); else g.rect(x,y,w,h);
      finish(f,s,sw)
    }
    function oval(x,y,w,h,f,s=null,sw=.75){
      g.beginPath();g.ellipse(x,y,w,h,0,0,tau);finish(f,s,sw)
    }
    function line(points,s,w=1,f=null){
      g.beginPath();g.moveTo(points[0],points[1]);
      for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
      if(f)g.closePath();
      finish(f,s,w)
    }
    function grad(y,h,...stops){
      const f=g.createLinearGradient(0,y,0,y+h);
      stops.forEach((col,i)=>f.addColorStop(i/(stops.length-1),col));return f
    }
    g.lineCap='round';g.lineJoin='round';
    return {box,oval,line,grad}
  }
  // Static enamelwork is painted once at high resolution. Piston rods, wheels,
  // lights, steam and the individual coach poses are animated independently.
  function body(engine,n) {
    const c=surface(480,240),g=c.getContext('2d');g.scale(4,4);g.translate(60,30);
    const {box,oval,line,grad}=paint(g);
    const brass=(a,h)=>grad(a,h,'#91603e','#ffdf8a','#cd893e','#795035');
    const ebony=(a,h)=>grad(a,h,'#242a30','#506064','#282c31','#171f24');
    if(engine) {
      // cowcatcher, footplate, cylinders
      line([46,-13,56,-7,56,11,46,16],deep,1.5,'#883628');
      for(let j=-10;j<=14;j+=4)line([47,j,56,2+.7*j],'#ed8150',1.25);
      box(-53,-15,102,29,'#253234',2,deep,1.2);
      box(-52,9,101,5,grad(9,5,'#d25331','#792b23'),1,deep);
      box(-53,-16,101,2.5,'#a33829',1,deep);
      for(const y of [-17,9]){
        box(30,y,15,7,ebony(y,7),1,deep);
        for(const x of [33,42])box(x,y,.9,7,brass(y,7))
      }
      // Boiler, lagging bands and the long side handrail
      oval(42,-4,6,13,'#121e21',deep);
      box(-31,-17,74,26,grad(-17,26,'#202d32','#435453','#39454a','#1f2b2e','#171e22'),3,deep,1);
      box(-30,-14,69,4,grad(-14,4,'#84989778','#a8b5a800'),2);
      for(const x of [-21,-3,16,35]){
        box(x,-17,2.4,26,brass(-17,26),.5,'#44352bbb',.42);
        line([x+.2,-12,x+.2,-6],'#ffe1a3',.8)
      }
      for(const y of [-16.3,6.2]){
        line([-24,y,40,y],'#192229',2);line([-24,y-.25,40,y-.25],'#c09055',.95);
        for(let x=-20;x<41;x+=13)oval(x,y,1,1,'#e8c282')
      }
      // Bell and brass steam domes
      for(const [x,r,col] of [[-13,6.4,'#1e5543'],[6,5.3,'#bb7331'],[19,3.7,'#cc9043']]){
        oval(x+1,-3,r+1,r*.93,'#141e22aa');
        oval(x,-6,r,r*.92,col,deep,.7);oval(x,-7.6,r-.5,r*.65,brass(-12,9),'#65432f');
        oval(x-1,-9,2.6,1.3,'#fee8a8');oval(x,-7.5,1.4,1.2,'#73432c');
      }
      // Flared chimney
      oval(31,-5,8.2,7.3,'#162226');box(25,-13,12,9,ebony(-14,10),1,deep);
      oval(31,-11,8,6,brass(-17,11),deep,1);oval(31,-12,7.9,6,'#485154',deep,1);
      oval(31,-12.2,6,4.6,'#171e22','#9d9d84',.8);
      // Headlight and front beam
      box(41,-9,6.7,8,brass(-9,8),1,deep);oval(47,-5,2.2,3.8,'#fff3b2','#523b2a',.7);
      // Cab and glazed side window
      box(-53,-19,30,31,grad(-19,31,'#316454','#163e38','#124137'),2,deep,1);
      for(const x of [-49,-38]) {
        box(x,-4,9,10,'#603c2b',1.1,gold,.7);
        box(x+.6,-3.7,7.8,8.3,grad(-3,9,'#462c24','#c8803c','#ffd678'),.6);
        line([x+5,-3.4,x+5,4.4],'#68432b',.85);
      }
      box(-53,9,29,1.25,'#ddac55');box(-48,8,8,1,'#f8d67c');
      box(-55,-22,34,22,grad(-22,22,'#193c35','#49806c','#296453','#16392f'),3,deep,1.3);
      line([-54,-19,-24,-19,-23,-16],'#91ae88',1.25);
      for(let x=-51;x<-22;x+=6)line([x,-18,x,-2],'#1c302945',.8);
      box(-46,-15,14,8,'#183e35',1,'#7f9e76',.75);
      for(let x=-44;x<-32;x+=2)box(x,-14,.75,6,'#356252');
      box(-55,-2,34,1.5,'#c29449');
      oval(-22,-10,2,2,'#fce88b',deep);
    } else {
      box(-41,-14,82,29,'#292727',2,deep,1);
      box(-42,-18,84,30,grad(-18,30,'#aa3025','#df5631','#9e3022'),3,deep,1.2);
      box(-41,-5,82,12,'#78291d',1);
      for(let x=-37;x<38;x+=10) {
        box(x,-3,7.7,9.7,'#4f352b',1,'#f2c274',.65);
        box(x+.5,-2.6,6.7,8.6,grad(-3,9,'#6e4934','#e8ac54','#fff0ab'),.8);
        line([x+.5,1,x+7,1],'#794531',.7);
        line([x+1.7,.7,x+1.7,4.8],'#fffbd78c',1.2)
      }
      for(const x of [-38,37])line([x,-3,x,10],'#edbe6d',.85);
      box(-41,8,82,1,gold);box(-40,10,80,1.2,'#cf5f3c');
      box(-43,-21,86,21.3,grad(-21,21,'#9b3423','#e66539','#bf4028','#94281f','#65261e'),4,deep,1.3);
      box(-41,-19,81,1.7,'#feb56d8a',1);
      for(let x=-37;x<39;x+=6) {
        line([x,-19,x,-3],'#682c246e',.85);line([x+.9,-19,x+.9,-7],'#fbbd7952',.7)
      }
      box(-31,-15,62,10,'#662b23',2);
      box(-31,-16.5,62,9,grad(-16,9,'#ffad67','#da5634','#902a25'),2,'#7c3226');
      for(const x of [-23,-8,8,23]) {
        oval(x,-11,2.7,2,'#622e25');oval(x,-12,2.5,1.8,'#e89a57','#9e4630',.6)
      }
      box(-42,-1.8,83,1.25,'#d68946',1);
      if(n===2){oval(-42,8,1.75,2.3,'#ff5032',deep);oval(-42,7.4,.9,.9,'#ffc578')}
    }
    // Subtle dry-brush pigment specks clipped to the painted body.
    g.globalCompositeOperation='source-atop';
    let seed=19471+n;
    const random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
    for(let i=0;i<850;i++)
      box(random()*110-55,random()*42-24,.35+random()*1.5,.4+random()*.55,i%3?'#ffefc417':'#24130f1a');
    return c;
  }
  function mistSprite(index){
    const c=surface(128,128),g=c.getContext('2d');
    function puff(x,y,r,a){
      const f=g.createRadialGradient(x,y,r*.27,x,y,r);
      f.addColorStop(0,'rgba(255,252,230,'+a+')');
      f.addColorStop(.65,'rgba(248,246,228,'+(a*.61)+')');
      f.addColorStop(1,'rgba(242,241,229,0)');
      g.fillStyle=f;g.fillRect(x-r,y-r,2*r,2*r)
    }
    puff(64,64,55,.65);
    for(let i=0;i<8;i++){
      let r=25+Math.cos(i*13+index*3)*7,u=i*.785+index;
      puff(64+Math.cos(u)*r,64+Math.sin(u)*r,24+7*Math.sin(i*45+index),.53)
    }
    return c
  }
  let stock;
  class WoodlandTrain{
    constructor(track, options={}){
      this.track=track;
      this.scale=options.scale||1;this.station=options.station??775;
      this.x=options.startX??545;this.speed=options.speed??9;
      this.time=0;this.stopped=false;this.wait=0;this.passed=this.x>=this.station;
      this.boost=0;this.distance=0;this.smoke=[];this.nextPuff=0;
      this.poses=[];this._locate();
      stock ||= {body:[body(true,0),body(false,1),body(false,2)],mist:[0,1,2].map(mistSprite)};
      for(let i=20;i>0;i--)this._puff(0,i*.092);
    }
    get visible(){return this.x>-56*this.scale&&this.x<1000+235*this.scale}
    _locate(){
      const s=this.scale,t=this.track;
      let x=this.x;
      for(let i=0;i<3;i++){
        if(i){
          let end=x,y=t(x),len=(i===1?101:90)*s;
          x-=len;
          for(let k=0;k<3;k++)x=end-(end-x)*len/(Math.hypot(end-x,t(x)-y)||1)
        }
        const d=(i===0?34:29)*s;
        this.poses[i]={x,y:t(x),angle:Math.atan2(t(x+d)-t(x-d),2*d)}
      }
    }
    hit(x,y){
      return this.poses.some((p,i)=>{
        let dx=(x-p.x)/this.scale,dy=(y-p.y)/this.scale,c=Math.cos(p.angle),s=Math.sin(p.angle);
        return Math.abs(c*dx+s*dy)<(i?47:61)&&Math.abs(-s*dx+c*dy+1)<26
      })
    }
    _puff(type,age=0){
      let p=this.poses[0],s=this.scale;
      const a=p.angle,c=Math.cos(a),v=Math.sin(a),x=[31,-22,36][type],y=[-14,-10,16][type];
      let vx=type===2?rnd(-50,15):rnd(-36,-13),vy=[rnd(-51,-32),rnd(-100,-58),rnd(10,30)][type];
      if(this.smoke.length>98)this.smoke.shift();
      this.smoke.push({
        type,x:p.x+(x*c-y*v+age*(vx-18))*s,y:p.y+(x*v+y*c+age*vy)*s,
        vx,vy,age,ttl:[rnd(1.5,2.75),rnd(.75,1.35),rnd(.38,.85)][type],
        radius:[rnd(23,39),rnd(20,29),rnd(11,23)][type],rot:rnd(0,tau),sprite:Math.floor(rnd(0,3))
      })
    }
    whistle(){
      this.boost=1.95;
      if(this.stopped){this.wait=0;this.stopped=false}
      for(let i=0;i<10;i++){
        this._puff(1,-i*.035);this._puff(2,-i*.05)
      }
    }
    call(){
      if(!this.visible){this._restart();this.x=-22*this.scale;this._locate()}
      this.whistle();
    }
    _restart(){
      this.x=-66*this.scale;this.speed=62;this.boost=0;this.passed=false;this.wait=0;this.stopped=false;
    }
    update(dt){
      if(!(dt>0))return;
      this.time+=dt;this.boost=Math.max(0,this.boost-dt);
      if(this.wait>0) {
        this.wait-=dt;
        if(this.wait<=0){
          this.stopped=false;
          for(let i=0;i<7;i++)this._puff(2,-i*.085)
        }
      }
      if(!this.stopped) {
        let run=this.boost>0?108:this.time<3?13:58;
        if(!this.passed)run=Math.min(run,Math.sqrt(2*34*Math.max(0,this.station-this.x)));
        const accel=this.boost>0?84:20;
        this.speed+=clamp(run-this.speed,-68*dt,accel*dt);
        const previous=this.x;
        this.x+=this.speed*dt;
        if(!this.passed&&this.x>=this.station-.04){
          this.x=this.station;this.wait=5.2;this.stopped=this.passed=true;this.speed=0
        }
        // Arc length along the bridge drives both wheel sizes and the crank pins.
        this.distance+=Math.hypot(this.x-previous,this.track(this.x)-this.track(previous))/this.scale;
        if(this.x>1000+270*this.scale)this._restart();
        this._locate();
      }
      this.nextPuff-=dt;
      if(this.nextPuff<=0){
        this._puff(0);
        if(this.boost>0)this._puff(2);
        this.nextPuff=this.stopped?.21:this.boost>0?.045:.085;
      }
      for(let i=this.smoke.length-1;i>=0;i--){
        let q=this.smoke[i];q.age+=dt;
        if(q.age>q.ttl){this.smoke.splice(i,1);continue}
        if(q.age<0)continue;
        q.x+=(q.vx+8*Math.sin(2*this.time+q.rot))*this.scale*dt;
        q.y+=q.vy*this.scale*dt
      }
    }
    draw(g,dusk=0){
      const s=this.scale;
      g.save();
      const {box,oval,line,grad}=paint(g);
      for(let i=0;i<3;i++){
        const p=this.poses[i],len=i?43:55;
        g.save();g.translate(p.x,p.y);g.rotate(p.angle);g.scale(s,s);
        for(let k=0;k<4;k++)box(3-len-k*1.4,-8-k,2*len+3*k,32+k*2,'rgba(38,27,25,.15)',7);
        g.restore();
        if(i>0){const q=this.poses[i-1];line([q.x,q.y,p.x,p.y],'#352925',6*s);line([q.x,q.y-s,p.x,p.y-s],'#9a7856',1.4*s)}
      }
      for(let i=2;i>=0;i--){
        const p=this.poses[i];g.save();g.translate(p.x,p.y);g.rotate(p.angle);g.scale(s,s);
        const wheels=i===0?[-42,-29,-11,5,21,38]:[-32,-21,21,32];
        for(let j=0;j<wheels.length;j++){
          const x=wheels[j],big=i===0&&j>=2&&j<=4,r=big?7.1:5;
          oval(x,14,r,r*.92,'#241d20','#312422');
          oval(x,14,r-1,r*.92-1,big?'#ab3924':'#453530','#967452',.85);
          const turn=this.distance/r;
          for(let k=0;k<3;k++) {
            let a=turn+k*PI/3,dx=Math.cos(a)*(r-1),dy=Math.sin(a)*(r-1)*.92;
            line([x-dx,14-dy,x+dx,14+dy],big?'#ed8956':'#857063',.85)
          }
          if(big){
            g.beginPath();g.ellipse(x,14,r-.52,r*.92-.48,0,.13,1.34);
            g.strokeStyle='#eaba77';g.lineWidth=.84;g.stroke();
            oval(x+4.1*Math.cos(turn+PI),14+3.77*Math.sin(turn+PI),1.16,1.04,'#95341e','#e7ad64',.5)
          }
          oval(x,14,1.65,1.65,'#f9c875',deep,.6)
        }
        g.drawImage(stock.body[i],-60,-30,120,60);
        if(i===0){
          let dx=3.35*Math.cos(this.distance/7.1),y=14+3.08*Math.sin(this.distance/7.1);
          line([-11+dx,y,21+dx,y,39+dx,13.5],'#452b26',2.8);
          line([-11+dx,y,21+dx,y,39+dx,13.5],'#ecc48a',1.5);
          for(let x of [-11,5,21])oval(x+dx,y,1.35,1.35,'#fbdfa4','#5e412d',.55)
        }
        g.globalCompositeOperation='screen';
        if(i===0){
          const f=g.createLinearGradient(46,0,158,0),bri=.15+.47*dusk;
          f.addColorStop(0,'rgba(255,208,118,'+bri+')');f.addColorStop(1,'rgba(255,212,128,0)');
          line([47,-7,158,-31,158,29,47,-2],null,0,f);
          const a=g.createRadialGradient(48,-5,1,48,-5,15);
          a.addColorStop(0,'#fffacf');a.addColorStop(1,'#ffca5600');
          box(32,-21,32,32,a)
        }
        if(dusk>.01){
          const lum=(.7+.04*Math.sin(this.time*3+i))*dusk;
          g.globalAlpha*=lum;
          const start=i?-37:-49,end=i?37:-37,step=i?10:11;
          for(let x=start;x<=end;x+=step){
            box(x,-2,7.5,7.5,'#ffe38b',.9);
            const a=g.createRadialGradient(x+4,2,1,x+4,2,14);
            a.addColorStop(0,'#ffb52da6');a.addColorStop(1,'#ff912900');
            box(x-10,-12,28,28,a)
          }
        }
        g.restore()
      }
      for(const q of this.smoke){
        if(q.age<0)continue;
        const t=q.age/q.ttl,r=(4+q.radius*Math.pow(t,.69))*s;
        g.save();g.translate(q.x,q.y);g.rotate(q.rot+t*.6);
        g.globalAlpha*=Math.pow(1-t,1.4)*(q.type?.85:.74)*(1-.24*dusk);
        g.drawImage(stock.mist[q.sprite],-r,-r,r*2,r*2);g.restore()
      }
      g.restore()
    }
  }
  window.WoodlandTrain=WoodlandTrain;
})();

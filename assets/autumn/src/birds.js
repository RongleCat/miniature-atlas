/* Magpies over the canopy. World units, seconds, no frame-rate dependent steps. */
(() => {
  'use strict';
  const sin = Math.sin, cos = Math.cos, pi = Math.PI, tau = 2 * pi;
  const rnd = (a, b) => a + (b - a) * Math.random();
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(x, hi));
  function ease(a, b, x) {
    x = clamp((x - a) / (b - a), 0, 1);
    return x * x * (3 - 2 * x);
  }
  function angle(a) { return Math.atan2(sin(a), cos(a)); }
  const plumage = [
    ['#1d2433','#283d4f','#54758a','#8ca8af','#fff2cf','#d6c7b0'],
    ['#251e2b','#39303c','#675666','#bc8a68','#ffdfb0','#dc9b68'],
    ['#172639','#25394b','#42626b','#8eaba2','#fffbe3','#dadabe']
  ];
  const duskPlumage = ['#101523','#24283b','#384460','#8c8491','#ffdfb3','#ab9698'];

  // A bent carpal joint leads the outer primaries. The hand folds on recovery.
  // Each pair is a chordwise and spanwise coordinate in the open wing.
  const outline = [
    1.5,1, 4.8,4,6.6,8,5.9,12.5, 5.2,17,1.6,22.5,-4.9,26,
    -3.2,23.1,-3.4,22.8,-2.9,21.3, -3.9,22.8,-5.8,24.2,-7.3,24,
    -6.3,22.4,-5.5,21.8,-4.6,19.2, -5.4,20.6,-6.7,21.8,-8.3,21.7,
    -7.7,20,-6.4,18.6,-5.6,16.6, -6.6,17.8,-7.6,18.6,-8.4,18.3,
    -7.4,16.3,-6.7,15.7,-6.4,13, -7,13.8,-7.3,14,-8.1,14.2,
    -6.4,10,-6.4,6.4,-4.3,1
  ];
  const coverts = [1.2,1, 4.3,4,6.3,9,5.4,13.5, 3.9,15,1.9,16,.2,16.8, -.8,13,-2,10,-3,8, -4,6,-5,6,-5,4];
  const patch = [.9,1.6, 2.6,4.3,3.4,7.6,3.1,10.2, 1.1,10.8,-1.2,11.5,-4.8,12.6, -4.7,9,-3.6,7,-4.4,4.8, -3,3,-1,2,.9,1.6];
  const quills = [4.8,10, 4.9,15,2.1,18.8,-2.1,22.7, 1.8,17,.8,15,-2,11.2, 1.1,10.5,1.4,10.5,4.8,10];
  const rim = [2.8,3, 5.4,6.6,6.8,10.7,5.4,14.5, 4.8,11,4.8,8,2.8,3];
  const xy = new Float64Array(outline.length);

  function wingPath(c, coords, sign, lift, bend, fold, bank, facing, scaleH, color, border) {
    const theta = lift + sign * bank, tip = theta - bend;
    const ca = cos(theta), sa = sin(theta), ct = cos(tip), st = sin(tip);
    const fx = sin(facing) * .50, fy = cos(facing) * .50;
    for (let i = 0; i < coords.length; i += 2) {
      const u = coords[i + 1];
      const hand = Math.max(0, u - 11.8), arm = u - hand;
      const height = arm * sa + hand * st;
      const span = 1.5 + (arm - 1.5) * ca + hand * ct * (1 - fold * .18);
      xy[i] = coords[i] - fold * (hand * .46 + u * .055) - height * fx;
      xy[i + 1] = span * sign - height * fy;
    }
    c.beginPath();
    c.moveTo(xy[0], xy[1]);
    for (let n = 2; n < coords.length; n += 6) {
      c.bezierCurveTo(xy[n], xy[n+1], xy[n+2], xy[n+3], xy[n+4], xy[n+5]);
    }
    c.closePath();
    c.fillStyle = color; c.fill();
    if (border) {
      c.strokeStyle = border; c.lineWidth = scaleH; c.stroke();
    }
  }
  function wing(c, side, b, pose, palette) {
    const [lift,bend,fold,bank] = pose;
    const a = side * bank + lift;
    const lit = side * cos(b.yaw - .5) - sin(a) * .7 > -.35;
    // Raise the near wing to expose the warm underside as the bird banks.
    const underside = cos(a) - side * sin(a) * cos(b.yaw) * .5 < .24;
    const shape = (data, fill, edge) => wingPath(c,data,side,lift,bend,fold,bank,b.yaw,.55,fill,edge);
    shape(outline,palette[0],'rgba(240,219,169,.42)');
    shape(coverts,palette[lit?2:1]);
    shape(quills,palette[lit?1:2]);
    shape(patch,palette[lit || underside?4:5]);
    shape(rim,palette[lit?4:3]);
  }

  // Feet tuck under the rump, the tail fans and acts as a rudder in a turn.
  function tail(c, b, p) {
    c.save();
    c.translate(-3,0); c.rotate(b.roll*.36);
    const w = 2.2 + Math.abs(b.roll) * 3.2 + (b.far ? 0 : 2.8*(1-ease(.05,.62,b.t)));
    c.scale(b.tail,1);
    c.beginPath();
    c.moveTo(0, -1.4);
    c.quadraticCurveTo(-6.4,-w*.8,-13.8,-w);
    c.lineTo(-12.3,-w*.51);
    c.lineTo(-16,-w*.47);
    c.lineTo(-17,-.3);
    c.lineTo(-14,0);
    c.lineTo(-16,.64);
    c.lineTo(-15,w*.47);
    c.lineTo(-12,w*.51);
    c.lineTo(-13.8,w);
    c.quadraticCurveTo(-5.2,w*.85,0,1.6);
    c.closePath(); c.fillStyle = p[0]; c.fill();
    c.beginPath(); c.moveTo(-2,0); c.lineTo(-15,-w*.39); c.lineTo(-13.2,.2);
    c.closePath(); c.fillStyle = p[2]; c.fill();
    c.fillStyle = p[3]; c.fillRect(-11.2,-w*.75,1,w*.25);
    c.restore();
  }

  function anatomy(c,b,pose,p) {
    c.save();
    c.translate(b.x, b.sy);
    c.scale(b.sz, b.sz * .88);
    c.rotate(b.yaw);
    tail(c, b, p);
    wing(c, -1, b, pose, p); wing(c, 1, b, pose, p);
    c.beginPath();
    c.moveTo(-9.1,0);
    c.bezierCurveTo(-3,-3.4,2,-4.7,6.5,-2.4);
    c.lineTo(8.2,0);
    c.bezierCurveTo(5,4.7,-2,4.3,-9.1,0);
    c.fillStyle=p[0]; c.fill();
    // A slip of the breast is visible on the outside of the turn.
    const side = cos(b.yaw) + b.roll > 0 ? 1 : -1;
    c.beginPath(); c.moveTo(-7.1, .95*side);
    c.quadraticCurveTo(1, (5.8+Math.abs(b.roll))*side, 5.8, 2.1*side);
    c.quadraticCurveTo(2.2,2.1*side,-7.1,.95*side);
    c.fillStyle=p[4]; c.fill();
    c.beginPath(); c.moveTo(-7, -.2); c.quadraticCurveTo(-2, -3.7, 3,-1.5);
    c.quadraticCurveTo(-1, -.4,-7,-.2); c.fillStyle=p[2]; c.fill();
    c.translate(6.7,0); c.rotate(-b.roll*.26);
    c.beginPath(); c.moveTo(1,-1.35); c.lineTo(6,-.25); c.lineTo(1,1.35);
    c.fillStyle=p[0]; c.fill();
    c.beginPath(); c.ellipse(0,0,3.45,2.86,0,0,tau); c.fill();
    c.beginPath(); c.ellipse(.15,-1.6,1.85,.7,.21,0,tau);
    c.fillStyle=p[2]; c.fill();
    c.beginPath(); c.arc(1,1.5*side,.65,0,tau); c.fillStyle=p[4]; c.fill();
    c.restore();
  }

  function shadow(c,b) {
    c.save();
    let h = b.z;
    c.translate(b.x + h * .24, b.y + h * .12);
    c.scale(b.sz * .84, b.sz * .67);
    c.rotate(b.yaw);
    c.globalAlpha *= .09 * (1 - .68 * ease(6,130,b.z));
    c.fillStyle = '#38202a';
    const span = 24 - 7 * b.flight * Math.abs(sin(b.phase));
    // Three feathered passes keep the shadow soft without a full-frame blur.
    for (let j=0; j<3; ++j) {
      const haze = j * (1.35 + .008*h), tip=span+haze;
      c.beginPath(); c.moveTo(10+haze,0);
      c.bezierCurveTo(4+haze,5,12+haze,tip*.54,-5,tip);
      c.quadraticCurveTo(-9-haze,tip*.81,-5-haze,4+haze);
      c.lineTo(-16-haze,2+haze); c.lineTo(-16-haze,-2-haze);
      c.lineTo(-5-haze,-4-haze);
      c.quadraticCurveTo(-9-haze,-tip*.81,-5,-tip);
      c.bezierCurveTo(12+haze,-tip*.54,4+haze,-5,10+haze,0);
      c.fill(); c.globalAlpha *= .69;
    }
    c.restore();
  }
  function makeBird(x,y,yaw,far) {
    return {
      x,y,sy:y,yaw,far,z:0,t:0,v:0,sz:0,roll:0,fade:0,
      tone:plumage[Math.floor(rnd(0,3))], tail:rnd(.7,1.04),
      phase:rnd(0,tau), seed:rnd(0,tau), beat:rnd(4.65,5.9)
    };
  }
  class ForestFlock {
    constructor(width = 1000, height = 2000) {
      this.width = width; this.height = height;
      this.top = 0; this.bottom = Math.min(1000,height);
      this.birds = [];
    }
    clear() { this.birds.length = 0; }
    flush(x,y,count=7,cover=null) {
      count = clamp(Math.round(count),0,16);
      const birds = this.birds;
      const left = x / this.width, upper = (y-this.top) / (this.bottom-this.top);
      const inward = left < .3 ? 1 : left > .7 ? -1 : Math.random() < .5 ? -1 : 1;
      const edge = Math.abs(left-.5)*2;
      // At the top of a viewport, the flock doubles back over the viewer.
      const down = upper < .24;
      const corner = ease(.48,1,edge) * (1-ease(.02,.24,Math.min(upper,1-upper)));
      const base = (down ? 1 : -1) * pi/2 * (1 - inward*(.63-.12*corner)*edge);
      const swirl = rnd(-.25,.25) * (1-.72*corner);
      const ordered = [];
      for (let i = 0; i < count; i++) {
        const fan = ((i+.5)/count*2-1) + rnd(-.09,.09);
        const yaw = base + fan * (down ? 1.31 : 1.54) * (1-.6*corner) + swirl;
        const b = makeBird(x + cos(yaw)*rnd(3,28) + rnd(-7,7), y + sin(yaw)*rnd(1,19)+rnd(-11,11),yaw,false);
        b.cover=cover; b.start = yaw;
        b.depart = base + fan*.86 + swirl * 1.6 + rnd(-.36,.36);
        b.curl = (i%3 ? 1 : -1) * (fan>0 ? 1:-1)*rnd(.36,1.12);
        b.size = rnd(.79,1.13);
        b.life = rnd(4.55,6.5);
        b.altitude = rnd(45,84) * (down ? .64-.22*corner : 1);
        b.speed = rnd(129,182);
        b.rise = rnd(.78,1.13);
        ordered.push(b);
      }
      for(let n=0;n<count;n++) {
        let b=ordered.splice(Math.floor(Math.random()*ordered.length),1)[0];
        b.t=-(n===0?0:rnd(.03,.074)*n);
        birds.push(b);
      }
      if(birds.length>46)birds.splice(0,birds.length-46);
    }
    pass(x,y,dir=1) {
      if (this.birds.length > 22) return;
      const n = Math.floor(rnd(3,7)), heading = dir>0 ? 0 : pi;
      const speed = rnd(91,116), slope = rnd(-.12,.12), seed=rnd(0,tau);
      for(let i=0;i<n;i++){
        const row = Math.ceil(i*.5);
        const b=makeBird(x - Math.sign(dir)*row*rnd(31,48),y+(i%2?1:-1)*row*rnd(15,27),heading,true);
        b.speed=speed+rnd(-2,2); b.size=rnd(.41,.59); b.start=heading+slope;
        b.life=(this.width+320)/speed; b.sync=seed-row*.17;
        this.birds.push(b);
      }
    }
    update(seconds) {
      const birds=this.birds;
      // Small integration steps keep the bank and departure arc smooth at 24 fps.
      let remaining=clamp(seconds,0,.25);
      while(remaining>0) {
        let dt=Math.min(remaining,1/50);remaining-=dt;
        for(let i=birds.length-1;i>=0;i--) {
          const b=birds[i]; b.t+=dt;
          const t=b.t;
          if(t<0) continue;
          if(t>b.life || (t>2.8 && (b.x<-150||b.x>this.width+150||b.sy<-165||b.sy>this.height+150))) {
            birds.splice(i,1); continue;
          }
          let desired;
          if (b.far) {
            desired=b.start+.135*sin(t*1.19+b.sync)+.041*sin(t*2+b.seed);
            b.v=b.speed;
            b.sz=b.size;
            b.fade=.95*ease(0,.28,t)*(1-ease(b.life-.8,b.life,t));
            b.z=2.6*sin(t*2+b.seed);
          } else {
            const turn=ease(.32,2.4,t), rise=ease(0,1.2,t);
            desired=b.start+angle(b.depart-b.start)*turn+b.curl*sin(pi*turn)+.2*sin(t*2.21+b.seed)*rise;
            b.v=b.speed*(.4+.9*ease(0,.33,t)-.3*ease(.45,2.1,t));
            b.z=b.altitude*(1-Math.exp(-2.9*t*b.rise))+6.5*t+sin(t*2.4+b.seed)*2*rise;
            b.sz=b.size*(.46+.6*ease(0,.35,t))*(1-.6*ease(.82,b.life,t));
            b.fade=ease(0,.11,t)*(1-ease(b.life-1.06,b.life,t));
          }
          const d=angle(desired-b.yaw);
          b.roll+=(clamp(d*1.95,-.57,.57)-b.roll)*(1-Math.exp(-8*dt));
          b.yaw+=d*(1-Math.exp(-4.8*dt));
          b.x+=cos(b.yaw)*dt*b.v; b.y+=sin(b.yaw)*dt*b.v;
          b.flight = 1 - .94 * ease(.18,.72, sin(t*3.93 + b.seed)) * (b.far?1:ease(.58,1.16,t));
          b.phase+=tau*b.beat*dt*(.69+.31*b.flight)*(b.far?.78:1.28-.28*ease(.15,1.04,t));
          b.sy=b.y-b.z-1.25*b.flight*cos(b.phase);
        }
      }
    }
    draw(c,dusk=0,crown=null) {
      if(c.getTransform && c.canvas) {
        const m=c.getTransform();
        if (m.d>0 && !m.b && !m.c) {
          this.top=-m.f/m.d; this.bottom=this.top+c.canvas.height/m.d;
        }
      }
      const list=this.birds;
      if(!list.length)return;
      c.save(); c.lineCap='round'; c.lineJoin='round';
      const alpha=c.globalAlpha;
      let masks;
      for(const b of list) {
        if(!b.far && b.fade>.01 && b.y>=this.top-90 && b.y<this.bottom+60) {
          c.globalAlpha=alpha*b.fade; shadow(c,b);
        }
      }
      for(const b of list) {
        if(!b.fade || b.sy<this.top-45 || b.sy>this.bottom+45)continue;
        c.globalAlpha=alpha*b.fade;
        const lift=.13+b.flight*.92*sin(b.phase);
        const bend=b.flight*.53*cos(b.phase-.35);
        const fold=b.flight*ease(-.32,.85,cos(b.phase));
        const p=dusk>.7 ? duskPlumage : b.tone;
        const pose=[lift,bend,fold,b.roll];
        if(crown && b.cover && b.t<.29){
          // A leading wing clears the paper edge before the body rises above it.
          masks ??= new Map();
          if(!masks.has(b.cover))masks.set(b.cover,crown.cover(b.cover));
          const mask=masks.get(b.cover);
          c.save();c.clip(mask.open,'evenodd');anatomy(c,b,pose,p);c.restore();
          if(b.t>.085){
            c.save();c.clip(mask.shape);c.globalAlpha*=ease(.085,.29,b.t);
            anatomy(c,b,pose,p);c.restore()
          }
        }else{
          b.cover=null;anatomy(c,b,pose,p)
        }
      }
      c.restore();
    }
  }
  window.ForestFlock=ForestFlock;
})();

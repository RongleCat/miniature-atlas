/* 枫林边的红狐。坐标原点随四足的落点移动，跳跃仅影响绘制高度。 */
(() => {
  'use strict';
  const {sin, cos, PI, max, min, abs} = Math;
  const clamp = (v, a=0, b=1) => min(b, max(a, v));
  const arch = (v, from, to) => sin(PI * clamp((v-from)/(to-from)));
  const paths = new Map();
  const palettes = [];
  const pigment = {
    ink:0x683023, fur:0xdf511e, sun:0xff9e36, mid:0xeb6620, light:0xffbe5c,
    red:0xb93419, shade:0x8d301e, chest:0xfff3d2, cream:0xffe0a2, cool:0xd5ad7d,
    paw:0x422220, dark:0x271a1b, ear:0xa84b39, pink:0xffac7b, white:0xfffef0,
    heart:0xd23330, tongue:0xf47b6a
  };
  function palette(dusk) {
    const n = Math.round(24*clamp(dusk));
    if (palettes[n]) return palettes[n];
    const out = {}, t = n/24;
    for (const [key, rgb] of Object.entries(pigment)) {
      const r = (rgb>>16)*(1-.32*t)+6*t, g = (rgb>>8&255)*(1-.31*t)+4*t,
            b = (rgb&255)*(1-.18*t)+26*t;
      out[key] = 'rgb('+Math.round(r)+','+Math.round(g)+','+Math.round(b)+')';
    }
    return palettes[n] = out;
  }
  class LittleFox {
    constructor(x=560, y=304, scale=1) {
      this.scale = clamp(+scale || 1, .3, 2);
      this.margin = 33 * this.scale;
      this.x = clamp(x,473+this.margin,681-this.margin);
      this.y = clamp(y,287+this.scale,317-this.scale);
      this.dir = 1;
      this.time = this.stride = 0;
      this.move = null;
      this.petAt = this.restAt = -30;
      this.nextWalk = 7 + Math.random() * 5;
    }
    _go(x,y,idle) {
      const s = this.scale;
      this.dir = x < this.x ? -1 : 1;
      const tx = clamp(x-this.dir*9*s,473+this.margin,681-this.margin);
      const ty = clamp(y,287+s,317-s);
      const dx = tx-this.x, dy = ty-this.y;
      const distance = Math.hypot(dx,dy);
      this.move = {x:this.x, y:this.y, dx, dy, distance, idle, age:0,
        dur:.23+distance/((idle ? 42 : 109)*s)};
      this.petAt = this.restAt = -30;
    }
    call(x=this.x, y=this.y) {
      if (!Number.isFinite(x+y)) return;
      if (this.hit(x,y)) {
        this.move = null;
        this.petAt = this.time;
        this.nextWalk = this.time + 8;
        return 'pet';
      }
      this._go(x,y,false);
      return 'run';
    }
    update(dt) {
      if (!(dt > 0 && Number.isFinite(dt))) return;
      this.time += dt;
      const m = this.move;
      if (m) {
        m.age += dt;
        const u = clamp(m.age/m.dur);
        const ease = u*u*(3-2*u);
        const x = m.x+m.dx*ease, y = m.y+m.dy*ease;
        this.stride += Math.hypot(x-this.x,y-this.y)*PI/(13*this.scale);
        this.x=x; this.y=y;
        if (u===1) {
          this.move = null;
          if (!m.idle) this.restAt = this.time;
          this.nextWalk = this.time+6+Math.random()*8;
        }
      } else if (this.time>this.nextWalk) {
        const side = this.x>578 ? -1 : 1;
        this._go(this.x+side*(44+Math.random()*45),296+Math.random()*15,true);
      }
    }
    _pose() {
      const t = this.time, p = t-this.petAt, a = t-this.restAt, m=this.move;
      const run = m ? min(1, m.distance/16)*sin(PI*clamp(m.age/m.dur)) : 0;
      const pet = clamp((1.95-p)*2), wag = max(pet,clamp((1.94-a)*1.2));
      const jump = 16*arch(p,.11,.54)+7*arch(p,.66,.96);
      const crouch = 3.2*arch(p,0,.13)+2.2*arch(p,.54,.67)+1.2*arch(p,.96,1.13);
      const sniff = !m && !wag ? arch(t%6.6,3.7,4.93)**2 : 0;
      const lift = -jump+crouch-.54*sin(t*3.1)-run*abs(sin(this.stride))*2.3;
      const tilt = .08*sin(t*1.86)+.23*sniff-.24*pet+.16*wag*sin(7*t);
      const tail = .18*sin(t*2.12)+.15*run+.21*wag*sin(t*15)+.1*pet;
      const available=(this.dir===1?this.x-473:681-this.x)/this.scale;
      const tailWidth=clamp((available-11)/43,.47,1);
      return {t,p,run,pet,wag,jump,lift,tilt,tail,sniff,tailWidth};
    }
    hit(x,y) {
      const u = (x-this.x)*this.dir/this.scale, v=(y-this.y)/this.scale;
      const {lift,tail,sniff,tailWidth} = this._pose();
      const ax=(u+11)/tailWidth, ay=v-lift+17;
      const tx=cos(tail)*ax+sin(tail)*ay, ty=cos(tail)*ay-sin(tail)*ax;
      return (u/25)**2+((v-lift+13)/19)**2<=1 ||
        ((u-16)/18)**2+((v-lift+26-6*sniff)/20)**2<=1 ||
        (abs(u-15)<19 && abs(v-lift+36-6*sniff)<11) ||
        (tx>=-44 && tx<=1 && abs(ty-min(0,(tx+24)*.56))<13) ||
        (abs(u)<18 && abs(v)<7);
    }
    draw(g, dusk=0) {
      const {t,p,run,pet,wag,jump,lift,tilt,tail,sniff,tailWidth} = this._pose();
      const C=palette(dusk), phase=this.stride, s=this.scale;
      const oval=(x,y,w,h,fill,angle=0)=>{
        g.beginPath(); g.ellipse(x,y,w,h,angle,0,PI*2);
        g.fillStyle=fill; g.fill();
      };
      const paint=(path,fill,stroke,width=1)=>{
        if(typeof path === 'string'){
          if(!paths.has(path)) paths.set(path,new Path2D(path));
          path=paths.get(path);
        }
        if(fill){g.fillStyle=fill;g.fill(path)}
        if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(path)}
      };
      const wash=(y1,y2,a,b,c)=>{
        const grad = g.createLinearGradient(0,y1,0,y2);
        grad.addColorStop(0,a);grad.addColorStop(.53,b);grad.addColorStop(1,c);
        return grad;
      };
      g.save();
      g.translate(this.x,this.y);g.scale(this.dir*s,s);
      g.lineCap='round';g.lineJoin='round';
      const alpha=g.globalAlpha;
      g.globalAlpha=alpha*(1-jump*.032);
      oval(-2,-1,25,5,'rgba(80,48,27,.21)');
      oval(-2,-2,16,3,'rgba(65,34,25,.25)');
      oval(-19,-4,14,3,'rgba(88,49,28,.10)',.17);
      g.globalAlpha=alpha;
      g.translate(0,lift);
      // Paired diagonal footfalls. Each paw stays planted during its support phase.
      const leg = (front,far)=>{
        const root = front ? 10 : -11, y = far ? -4 : -.4;
        const a=phase+(front!==far?0:PI);
        const footX=root+2*(far?1:-.6)+run*6*cos(a)+(front?-1:1)*jump*.18;
        const footY=y-min(0,lift+jump)-run*max(0,sin(a))*5-jump*.24;
        const knee=front?root-1:root+3.3;
        const ankle=footX+(front?-.45:1);
        const path=new Path2D();
        path.moveTo(root,-16);
        path.quadraticCurveTo(knee,-10,ankle,footY-3.8);
        path.lineTo(footX,footY-1.5);
        paint(path,null,far?C.paw:C.ink,far?3.9:4.8);
        const sock=new Path2D();
        sock.moveTo((ankle+knee)*.5,footY-6.2);
        sock.lineTo(footX,footY-1.5);
        paint(sock,null,far?C.dark:C.paw,3.15);
        oval(footX+.86,footY-1.16,2.67,1.64,C.dark);
      };
      leg(false,true);leg(true,true);
      g.save();
      g.translate(-11,-17);
      g.scale(tailWidth,1);
      g.rotate(tail);
      paint('M3 -3 C-8 -1 -12 -8 -22 -10 Q-29 -11 -34 -15 L-33 -12 Q-38 -13 -40 -18 Q-41 -10 -38 -6 L-40 -7 Q-34 5 -25 7 L-27 8 Q-11 13 1 4 Z',
        wash(-14,9,C.light,C.mid,C.shade),C.ink,1.13);
      paint('M-40 -17 Q-38 -13 -33 -12 L-34 -14 Q-29 -11 -24 -10 L-26 -5 L-23 -6 L-25 -.6 L-22 -2 L-22 3 L-18 2 L-20 7 Q-31 6 -39 -6 L-37 -5 Q-41 -11 -40 -17',
        wash(-13,7,C.white,C.chest,C.cool));
      paint('M-18 -6 Q-13 -4 -9 -1 M-21 -4 L-17 -2 M-13 1 L-9 2',null,C.light,.95);
      paint('M-22 5 Q-16 9 -10 6 M-8 5 L-6 4',null,C.shade,.85);
      g.restore();
      leg(false,false);leg(true,false);
      paint('M-16 -9 Q-21 -18 -14 -24 C-8 -28 -4 -24 2 -26 L10 -30 Q21 -23 16 -15 Q15 -9 10 -7 L10 -10 Q6 -7 -1 -10 Q-7 -12 -9 -8 L-10 -10 L-13 -8 Z',
        wash(-27,-7,C.sun,C.fur,C.shade),C.ink,1.12);
      paint('M-16 -19 Q-16 -26 -6 -24 L0 -25 Q-7 -20 -12 -20 L-10 -22 Z',C.light);
      paint('M-9 -12 Q-4 -15 0 -14 L-2 -15 Q5 -14 7 -18 L9 -10 Q5 -9 -1 -11 Z',C.cream);
      paint('M-14 -14 Q-13 -17 -11 -17 M-10 -19 L-8 -20 M-8 -17 L-6 -18',null,C.mid,1.25);
      paint('M4 -21 Q7 -25 14 -20 L17 -14 L14 -15 L14 -11 L12 -12 L10 -7 L7 -11 L6 -10 Q5 -17 4 -21',
        wash(-21,-8,C.cool,C.white,C.cream));
      // The face is turned slightly towards the viewer, even while trotting.
      g.save();
      g.translate(15+sniff*3,-24+sniff*7-.8*wag+sin(phase*2)*run*.88);
      g.rotate(tilt);
      const ear=(far)=>{
        g.save();g.translate(far?7:-7,-5);g.scale(far?-.84:1,far?.91:1);
        g.rotate(.1*sin(t*4.9)+.29*arch(t%4.7,1.22,1.48)-.42*pet);
        paint('M-4 3 Q-7 -5 -5 -13 Q1 -11 5 -2 L4 2 Z',C.fur,C.ink,1.1);
        paint('M-5 -12 Q-1 -10 3 -3 L-3 -1 Q-5 -6 -5 -12',C.paw);
        paint('M-3 -8 Q0 -6 1 -3 L-3 -2 Z',C.pink);
        g.restore();
      };
      ear(true);ear(false);
      paint('M-12 -3 Q-11 -10 -.2 -10 Q8 -10 11 -3 L14 1 L11 1 L13 3 L9 4 Q7 7 3 8 L1 9 Q-4 8 -10 5 L-14 5 L-11 2 L-14 2 Z',
        wash(-10,7,C.sun,C.mid,C.red),C.ink,1.13);
      paint('M-12 1 Q-6 -.5 -1 3 L2 4 L5 3 Q10 0 13 1 L10 2 L12 3 L8 4 Q4 8 1 8 Q-4 8 -9 4 L-13 4 L-10 2Z',C.chest);
      paint('M-8 -7 L-5 -8 M-5 -6 L-3 -7 M-7 -3 L-5 -3.5 M5 -4 L7 -4',null,C.cream,.98);
      if(pet>.12 || arch(t%4.12,2.18,2.38)>.38) {
        paint('M-6 .3 Q-4 -2.4 -2 0 M6 0 Q7.4 -2.4 9 0',null,C.dark,1.29);
      } else {
        oval(-4,-.7,1.63,2.02,C.dark,-.18);
        oval(7.5,-.9,1.39,1.88,C.dark,.17);
        oval(-4.43,-1.46,.59,.61,C.white);oval(7.15,-1.54,.49,.54,C.white);
      }
      if(pet) oval(2.3,7.08,1.84,2.16*pet,C.tongue);
      paint('M-.4 5.7 Q1 6.7 2.2 5.4 Q3.4 6.6 4.8 5.5',null,C.ink,.83);
      paint('M-.1 3.1 Q2 1.6 4.7 2.8 Q4.6 4.2 2.3 5.4 Q.3 4.8 -.1 3.1',C.dark);
      oval(1.4,3.05,.64,.33,C.white);
      g.restore();
      if (p<1.85) for(let i=0;i<2;i++) {
        const u=clamp((p-.14-i*.31)/1.36);
        if(u<=0||u>=1) continue;
        g.save();g.translate(14+sin(u*3+i)*6+(i?7:-8),-39-19*u+(-lift)*u);
        const r=(i?.7:1.04)*min(1,u*6);
        g.scale(r,r);g.rotate(i?.29:-.19);
        g.globalAlpha=alpha*min(1,(1-u)*3);
        paint('M0 4 C-10 -1 -4 -8 0 -4 C4 -8 10 -2 0 4',C.heart,C.chest,1.14);
        oval(-2.52,-2.55,.83,.61,C.white,-.38);
        g.restore();
      }
      g.restore();
    }
  }
  window.LittleFox=LittleFox;
})();

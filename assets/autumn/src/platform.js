/* Printed stationmaster, hinged signal flag and leather valise.
   The front edge of the timber deck follows y ≈ 900 + .33(x − 680).
   Draw after the station lights and before the carriages. */
(()=>{
 'use strict';
 const smooth=(a,b,x)=>{
   const q=Math.min(1,Math.max(0,(x-a)/(b-a)));
   return q*q*(3-2*q)
 };
 // Copper window light stays on the face, brass and flag after dusk.
 const paints=[
   [0x2b2424,0x15182a],[0x172d39,0x172034],[0x2c5560,0x27354a],
   [0x568181,0x5e6871],[0xeda448,0xcb8140],[0xffe497,0xffd479],
   [0xffce96,0xf3ac69],[0xc87746,0x9d5644],[0xfff6dc,0xf3dcac],
   [0xea4126,0xc22f23],[0x9b2b20,0x761e25],[0xf3843f,0xe06433],
   [0xac532c,0x773c31],[0x743820,0x3f2730],[0x59351e,0x312439]
 ];
 function palette(k){
   return paints.map(([a,b])=>{
     const channel=shift=>Math.round(((a>>shift)&255)*(1-k)+((b>>shift)&255)*k);
     return 'rgb('+channel(16)+','+channel(8)+','+channel(0)+')'
   })
 }
 class PlatformKeeper{
  draw(g,t,train,dark=0,rain=0,signal=-99){
   const key=Math.round(48*Math.min(1,dark+.36*rain));
   if(this.key!==key){this.key=key;this.inks=palette(key/48)}
   const [ink,navy,blue,edge,brass,gilt,skin,shade,ivory,red,fold,orange,leather,brown,hair]=this.inks;
   const dt=t-signal,x=train.x;
   const ring=smooth(0,.31,dt)*(1-smooth(1.55,2.2,dt));
   const greet=smooth(613,671,x)*(1-smooth(725,791,x));
   const depart=smooth(819,845,x)*(1-smooth(901,967,x));
   const lift=Math.max(greet,ring,depart);
   const wave=lift*Math.sin(7.8*t);
   function path(fill,stroke,w,...p){
      g.beginPath();g.moveTo(p[0],p[1]);
      for(let n=2;n<p.length;n+=2)g.lineTo(p[n],p[n+1]);
      if(fill){g.closePath();g.fillStyle=fill;g.fill()}
      if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}
   }
   function dot(x,y,w,h,col,line=null){
      g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);
      g.fillStyle=col;g.fill();
      if(line){g.strokeStyle=line;g.lineWidth=.72;g.stroke()}
   }
   const line=(color,w,...p)=>path(null,color,w,...p);
   g.save();g.lineJoin='round';g.lineCap='round';
   // The case is set down at the stair end of the platform, with a tied tag.
   g.translate(852,944);g.transform(1,.33,0,1,0,0);
   dot(1,-.1,11,2.6,'rgba(56,27,12,.33)');
   dot(0,-.4,8.6,1.5,'rgba(53,24,15,.46)');
   path(leather,ink,.9,-8,0,-8,-8,5,-8,5,0);
   path(brown,ink,.8,5,0,8.3,-3,8.3,-11,5,-8);
   path(brass,ink,.67,-8,-8,-4.7,-11,8.3,-11,5,-8);
   line(ink,1.25,-1.9,-9.6,-1.9,-12.7,1.74,-12.7,1.74,-9.6);
   line(brass,.58,-1.7,-13,1.5,-13);
   line(brown,1,-7.8,-4.7,5,-4.7);
   for(const u of [-5,2]){
     line(brown,1.8,u,0,u,-8,u+3.1,-10.7);
     line(gilt,.98,u-.35,-5,u+.35,-5)
   }
   path(ivory,brown,.42,-1,-7.4,1.6,-5.6,.1,-3,-2.7,-5);
   // Back to an upright figure with both boots planted on the deck.
   g.transform(1,-.33,0,1,0,0);g.translate(711-852,900-944);
   dot(4,-1.4,11,3.4,'rgba(62,35,17,.22)');
   dot(.5,-.35,7,1.8,'rgba(49,25,16,.45)');
   for(const u of [-2.45,2.45]){
     line(ink,3.7,u,-8,u,-1.3);
     line(navy,2.3,u,-7.6,u,-3);
     dot(u-.83,-.87,2.62,1.14,ink);
     line(edge,.64,u-2.4,-1.25,u-1,-1.56)
   }
   line(ink,4.3,4,-16,6.4,-11.3,5.6,-8.2);
   line(blue,2.8,4,-16,6.4,-11.3,5.6,-8.2);
   line(brass,1,4.7,-10.3,7.2,-9.8);
   dot(5.3,-7.9,1.7,1.9,ivory,ink);
   path(blue,ink,1,-4.9,-16,-1,-18.6,4.5,-16.5,4.2,-12,5,-6.9,1,-6.2,-.6,-7.1,-1.6,-6.2,-5.3,-7);
   path(navy,null,0,2.2,-17,4.3,-16.4,3.9,-12,4.55,-7.2,1,-6.7,.4,-12);
   path(ivory,null,0,-3.3,-17.3,1,-18,-1,-13.4);
   line(edge,.9,-4.25,-16,-3.7,-8);
   line(ink,1.5,-4.6,-9.2,4.2,-9.1);
   line(gilt,1.2,-1.5,-9.17,-.4,-9.17);
   for(const y of [-13.3,-11])for(const u of [-2,.46])dot(u,y,.58,.58,gilt);
   // The brim dips towards the engine. A brass band catches the station lamp.
   g.save();g.translate(-.55,-20.35);g.rotate(-.065+.085*wave);
   dot(0,-.2,5.3,5.1,hair,ink);
   dot(-1.18,.48,4.2,4.1,skin);
   dot(3,.5,1.12,1.5,shade);dot(-3.35,.44,.63,.96,ink);
   dot(.11,.47,.71,.99,ink);dot(.96,2,1.05,.53,shade);
   line(hair,.64,-2.9,2.65,-1.7,2.9,-1,2.59);
   path(navy,ink,.95,-5.5,-2.1,-6.8,-6.3,-4.3,-8,1.3,-8.9,6,-7,5.3,-3.4,3.5,-1.8);
   dot(-.24,-6.36,6.3,2.14,blue);
   line(edge,.92,-5.8,-6.7,-3.1,-8,1,-8.36);
   line(brass,1.16,-5.4,-3.58,2,-3.8,4.8,-4.5);
   dot(-2,-4.57,1.28,1.36,gilt,brown);
   path(navy,ink,.67,2.2,-2.9,-.1,-1.34,-6.1,-1,-7.7,-1.88,-5.3,-2.9);
   g.restore();
   // Shoulder and forearm swing in succession. The flag folds over its staff.
   const hx=-7.5-3.8*lift,hy=-10.9-10.1*lift+.46*wave;
   const arm=[-4.7,-14.5,-6.3-2.45*lift,-12.6-3.65*lift,hx,hy];
   line(ink,4.36,...arm);line(blue,2.95,...arm);
   line(edge,.63,-5.38,-15.13,-7.06-2.45*lift,-13.2-3.65*lift);
   g.save();g.translate(hx,hy);g.rotate(-1.43+lift+.26*wave);
   line(ink,1.56,0,2.4,0,-12.5);line(brass,.76,-.22,.7,-.22,-12.5);
   const tip=.46*Math.sin(t*3.8)+.36*wave;
   path(red,fold,.83,0,-12,-4.8,-12.4,-10.8,-11.1+tip,-10,-4.5+tip,-5.5,-5.4,0,-5.1);
   path(fold,null,0,-3.7,-12.3,-6.1,-5.5,-4.5,-5.2);
   line(orange,.89,-.75,-11.55,-4.8,-11.97,-10.45,-10.9+tip);
   dot(0,-12.63,.89,.89,gilt);
   dot(0,0,1.92,1.77,ivory,ink);
   g.restore();g.restore()
  }
 }
 window.PlatformKeeper=PlatformKeeper;
})();

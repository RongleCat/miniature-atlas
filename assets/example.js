// 溪谷蝶信。用同一群蝶示范跨景选择与回访，完整手绘样例见 demo。
(()=>{
 const {sin,cos,PI}=Math;
 const clamp=x=>Math.min(1,Math.max(0,x));
 const colors={
  gold:['#ffbf31','#fff2ae','#603c24'],
  falls:['#229bdf','#a8faff','#14365d'],
  maple:['#ed4826','#ffcc5b','#6f1c17']
 };
 function butterfly(g,x,y,a,size,beat,[wing,spot,edge]){
  g.save();g.translate(x,y);g.scale(size,size);
  g.fillStyle='#0b2b343d';g.beginPath();g.ellipse(5,25,12,4,0,0,2*PI);g.fill();
  g.rotate(a);
  g.lineJoin='round';g.strokeStyle=edge;g.lineWidth=1.6;
  for(const side of [-1,1]){
   g.save();g.scale(side*(.58+.38*sin(beat)+side*.07),1);
   g.beginPath();g.moveTo(0,2);g.bezierCurveTo(4,-8,21,-22,22,-12);
   g.quadraticCurveTo(22,-1,12,2);g.bezierCurveTo(22,9,7,18,0,4);
   g.fillStyle=wing;g.fill();g.stroke();
   g.fillStyle=spot;g.beginPath();g.ellipse(13,-6,7,2,-.66,0,PI*2);
   g.moveTo(12,6);g.arc(9,6,3,0,PI*2);g.fill();g.restore()
  }
  g.fillStyle=edge;g.beginPath();g.ellipse(0,1,1.9,8,0,0,PI*2);g.fill();g.restore()
 }
 function windowLight(g,x,y,slant,[wing,spot]){
  g.save();g.translate(x,y);
  const p=g.createRadialGradient(0,0,4,0,0,76);
  p.addColorStop(0,wing+'dd');p.addColorStop(1,wing+'00');
  g.fillStyle=p;g.fillRect(-76,-76,152,152);
  g.transform(1,slant,0,1,0,0);g.fillStyle=spot;
  for(let dx of [-10,2])for(let dy of [-10,2])g.fillRect(dx,dy,8,8);
  g.restore()
 }
 window.placeLife={
  enter({state}){
   // 离开章节不重置选色、队形或灯。未选择时沿溪的是金蝶。
   state.color??='gold'
  },
  select({selected:{action},state,clock}){
   if(action==='falls'||action==='maple')state.color=action;
   if(action==='arch')state.split=!state.split;
   if(action==='lodge')state.lit=!state.lit;
   state.touched=clock;state.action=action
  },
  update({state:s,chapter,view,dt,reduced}){
   // 用画卷实际位置计算飞行进度。手动拖动、漫游、逆行共用同一条曲线。
   const half=view.h/2,cy=view.y+half;
   const start=Math.max(602,half),end=Math.min(2085,2720-half);
   const p=end-start<40?['upper','center','lower'].indexOf(chapter.id):
    cy<1372?clamp((cy-start)/(1372-start)):1+clamp((cy-1372)/(end-1372));
   const blend=reduced?1:1-Math.exp(-dt*5);
   s.flight??=p;s.wingX??=715;s.spread??=0;s.home??=0;
   s.flight+=(p-s.flight)*blend;
   s.wingX+=(({falls:615,maple:967,gold:715})[s.color]-s.wingX)*blend;
   s.spread+=((s.split?1:0)-s.spread)*blend;
   s.home+=((s.lit?1:0)-s.home)*blend
  },
  draw({g,clock:t,state:s,reduced}){
   const age=t-(s.touched??-20),ink=colors[s.color];
   // 水线顺着两条瀑流下落。惊起的蝶在桥洞下留下渐散的波纹。
   g.save();g.lineCap='round';g.strokeStyle='#fdffef';
   for(let i=0;i<34;i++){
    const f=(t*(.93+i%7*.055)+i*.618)%1;
    const x=(i%2?500:562)+i%9*6+f*34,y=(i%2?639:605)+f*94;
    g.globalAlpha=sin(f*PI)*.69;g.lineWidth=2+i%3;
    g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+4,y+6,x+5,y+19);g.stroke()
   }
   for(const [x,y,n] of [[614,742,'falls'],[713,1510,'arch'],[693,2181,'lodge']]){
    const stirred=s.action===n&&age<3;
    for(let j=0;j<3;j++){
     const f=stirred?(reduced ? .4+j*.12 : (age-j*.23)/2.4):((t/5+j/3)%1);
     if(f<0||f>1)continue;
     g.globalAlpha=sin(f*PI)*(stirred ? .95 : .33);
     g.lineWidth=3-f;g.beginPath();g.ellipse(x,y,6+74*f,3+27*f,-.2,j,5+j);g.stroke()
    }
   }
   g.restore();
   if(s.lit){
    windowLight(g,1019,1989,.29,ink);windowLight(g,1095,1980,-.54,ink);
    g.fillStyle=ink[1]+'ad';
    for(let j=0;j<12;j++)g.fillRect(837+11*sin(t*3+j)-j,2186+j*6,10+12*cos(t*2+j*.5),2)
   }
  },
  front({g,clock:t,state:s,reduced}){
   const ink=colors[s.color],age=t-(s.touched??-20);
   const burst=clamp(age*6)*Math.exp(-age*1.6),p=s.flight;
   if(s.action==='maple'&&age<3.6&&!reduced)for(let i=0;i<7;i++){
    const k=clamp((age-i*.12)/2.8);
    g.save();g.globalAlpha=sin(k*PI);
    g.translate(975+71*sin(i*4)+41*sin(i+7*k)-95*k,560+48*cos(i)+181*k);
    g.rotate(5*k+i);g.fillStyle=i%2?'#dc461a':'#ffb834';
    g.beginPath();g.moveTo(0,-14);g.quadraticCurveTo(14,2,0,13);
    g.quadraticCurveTo(-13,1,0,-14);g.fill();g.restore()
   }
   // 蝶群前后错开，离开树梢后沿河湾飞过桥面，再分向木屋和码头。
   const leg=clamp(p),lake=clamp(p-1);
   const x=s.wingX*(1-leg)+733*leg+202*sin(PI*leg)-196*sin(PI*lake)+lake*(65+100*s.home);
   const y=596+832*leg+lake*(669-97*s.home);
   for(let i=0;i<8;i++){
    const a=t*(.75+i*.038)+2.4*i;
    const side=i%2?1:-1,separation=s.spread*leg;
    const dx=(136-68*separation+115*burst)*sin(a)+side*155*separation;
    const dy=(65+38*burst)*cos(a*1.47)+13*sin(4*a)-burst*73+side*47*separation;
    butterfly(g,x+dx,y+dy,.62*cos(a)+.19*sin(a*3),.95+i*.06,a*13+i,ink)
   }
  }
 }
})();

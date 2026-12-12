(()=>{
'use strict';
const $=n=>document.getElementById(n),W=1000,H=1000*16/9,S=1/1.53,clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
const land=$('land'),c=$('live'),g=c.getContext('2d'),notes=$('notes'),audio=WoodsAudio;
const img=new Image();img.src='__PICTURE__';
const rail=[1218,1235,1257,1286,1320,1359,1401,1448,1501,1558,1627,1699];
function track(x){
 let f=x*1.53/150,k=clamp(Math.floor(f),0,rail.length-2);
 return (rail[k]+(rail[k+1]-rail[k])*(f-k))*S
}
const places=[['upper','叠瀑','木桥边挂着风铃，小狐狸就在对岸。'],['center','枫桥站','上下拖动画卷，轻点树梢惊飞喜鹊。'],['lower','镜湖','木屋前有一座小码头，试着放几盏水灯。']];
const pages=[
 ['bird','林间惊鹊',1,233,644,'点一点枫树的树冠。','树叶窸窣，一群喜鹊飞出了林子。'],
 ['train','蒸汽列车',1,516,887,'等车驶来，点车头或任意一节车厢。','呜——列车穿过了秋天。'],
 ['station','枫桥站铃',1,813,861,'点站长或红屋顶，唤一列火车。','站铃响了，站长举起一面小红旗。'],
 ['boat','一叶纸舟',1,655,696,'在石拱桥上游点一处水面。','纸船顺流而下，去找下一个河弯。'],
 ['fox','溪畔红狐',0,563,298,'点一下小狐狸，或在它身边的空地上招手。','小狐狸竖起耳朵，朝你摇了摇尾巴。'],
 ['bell','桥头风铃',0,355,363,'摸一摸木桥上垂下的黄铜风铃。','一声清响，落在山涧里。'],
 ['falls','水雾飞虹',0,386,435,'轻点白色瀑布，等水雾腾起。','水雾刚刚好，接住了一道彩虹。'],
 ['butterfly','草间蝶舞',0,768,333,'轻触林间小路或草地。','一丛蓝蝶和金蝶从草叶间醒来。'],
 ['home','木屋灯火',2,690,1270,'点一下木屋，给窗子点盏灯。','炉火升起，屋顶飘出一缕炊烟。'],
 ['pumpkin','南瓜夜灯',2,803,1347,'找找木屋右边的小南瓜。','三只南瓜，一起笑了。'],
 ['fish','锦鲤跃水',2,382,1472,'轻点码头前的碧绿水潭。','锦鲤一跃，水面留下了一圈涟漪。'],
 ['lotus','莲灯入夜',2,548,1380,'点木屋前的小码头。入夜后水灯更亮。','一盏又一盏，顺水漂向远方。']
];
const byKey=Object.fromEntries(pages.map(p=>[p[0],p]));
const bookKey='qiulin.letter.book.1';
let found=new Set();
try{let old=JSON.parse(localStorage.getItem(bookKey)||'[]');for(const i of old)if(byKey[i])found.add(i)}catch{}
// y is the subject's depth in the valley. A positive slope follows a rail
// descending to the right. Camera anchors are recalculated on every resize.
const lens=new MiniatureFocus({width:W,stops:[
 {y:337,slope:-.076},{y:861,slope:.128},{y:1391,slope:-.088}
]});
let focalPlane,clouds,keeper;
let valley,water,train,leaves,fox,flock,air,details,t=0,last=0,frameId=0,viewH=0,cam=0,idx=1,dpr=1;
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches,rainy=false,night=false,music=false,rain=0,dark=0,wind=0,windTime=-6,nextBird=9,drag=null,glide=0,anim=null,pin=null,tipDue=0,resizing=0,wasStopped=false;
let w,h,preparing=true,paint=true;
const hint=(s,duration=5900)=>{$('line').textContent=s;tipDue=performance.now()+duration};
function save(){
 $('journal').innerHTML=glyph('notes')+'拾秋手记 <small>'+found.size+' / '+pages.length+'</small>';
 $('progress').textContent=found.size===pages.length?'十二枚秋印都收齐了。再去林间走走吧。':'已经收集 '+found.size+' 枚秋印，还有 '+(pages.length-found.size)+' 处风景等你发现。';
 $('stamps').innerHTML=pages.map(([id,name])=>'<button data-key="'+id+'" class="'+(found.has(id)?'found':'')+'" aria-label="'+name+(found.has(id)?'，已收集':'，未收集')+'"><i>'+glyph(id)+'</i>'+name+'</button>').join('');
}
function note(key,msg){
 if(!found.has(key)){
  found.add(key);save();
  try{localStorage.setItem(bookKey,JSON.stringify([...found]))}catch{}
  const j=$('journal');j.classList.remove('pulse');void j.offsetHeight;j.classList.add('pulse');
  if(found.size===pages.length){
    audio.play('finish');leaves.gust(cam,viewH);flock.pass(-25,cam+viewH*.34,1);
    hint('十二枚秋印，装订成了你的秋日森林。',8500);return
  }
 }
 hint(msg||byKey[key][6])
}
function refreshTools(){
 const fullscreen=!!(document.fullscreenElement||document.webkitFullscreenElement);
 const tools=[
 ['music',music?'volume':'mute',music?'静音':'声音',music,'林间声音'],
 ['gust','wind','起风',null,'让秋风卷起枫叶'],
 ['rain','rain',rainy?'雨停':'落雨',rainy,'细雨'],
 ['night',night?'sun':'moon',night?'白昼':'入夜',night,'切换昼夜'],
 ['lens','lens','移轴',lens.enabled,'开关微缩景深（T）'],
 ['pause',paused?'play':'pause',paused?'继续':'暂停',paused,'暂停画卷'],
 ['full',fullscreen?'shrink':'full',fullscreen?'退出':'全屏',null,'切换全屏']
 ];
 for(let [id,icon,txt,state,tip] of tools){
  if(id==='full'&&!document.fullscreenEnabled&&!document.webkitFullscreenEnabled)continue;
  let b=$('do-'+id);if(!b){b=document.createElement('button');b.id='do-'+id;b.onclick=()=>command(id);$('tools').append(b)}
  b.title=tip;b.setAttribute('aria-label',txt+' · '+tip);b.innerHTML=glyph(icon)+'<span>'+txt+'</span>';
  if(state!==null)b.setAttribute('aria-pressed',String(state))
 }
}
// A letter is an object in the stream. Following it is optional. All three
// views share its simulation clock, independent of the camera or the tour.
let tour=null,letter=null;
// Manual light switches outrank the arrival cue, including on subsequent trips.
const manualLights=new Set();
function landing(arrived){
 if(!manualLights.has('cabin'))details.cabin=arrived;
 if(!manualLights.has('pumpkin'))details.pumpkin=arrived&&letter.flag;
 return details.cabin?(details.pumpkin?'小船靠岸，木屋和南瓜都亮了。':'枫叶送到了。木屋亮起一盏灯。'):'枫叶送到了。纸舟就停在码头边。'
}
const postLeg=()=>letter.age<9?0:letter.age<18?1:2;
const postKeys=['bell','station','lotus'];
const prompts=['点桥头风铃，给纸舟捎一枚金铃。','点列车或站房，接住站长的小红旗。','点一点码头，用莲灯迎接纸舟。'];
function mailButton(){
 const leg=letter?postLeg():0;
 const [icon,label]=!letter?['boat','寄一叶秋色']:
  !letter.following&&!letter.done?['boat','跟上纸舟']:
  letter.done?['boat','再寄一叶']:
  paused?['boat',['带铃去车站','带旗去镜湖','放灯靠岸'][leg]]:
  [postKeys[leg],['摇响风铃','请站长挥旗','放莲灯'][leg]];
 $('send').innerHTML=glyph(icon)+'<span>'+label+'</span>'
}
function detach(){
 if(letter?.following){letter.following=false;mailButton()}
}
function follow(){
 if(tour)sweepTour(false);
 anim=null;drag=null;glide=0;clearPin();lens.reset();paint=true;
 letter.following=true;letter.from=cam;letter.start=letter.age;
 mailButton();hint(prompts[postLeg()],7400)
}
function mailAction(id){
 const b=letter;
 if(!b||b.done)return;
 if(id==='train')id='station';
 if(id!==postKeys[postLeg()])return;
 if(id==='bell'){
   if(!b.bell)b.cargo.bell=Math.max(1.7,b.age);
   b.bell=true;fox.call(505,297);return '金铃跟着枫叶，一起去镜湖。'
 }
 if(id==='station'){
   if(!b.flag)b.cargo.flag=b.age;
   details.signal=t;b.flag=true;return '站长挥了挥手，送给纸舟一面小红旗。'
 }
 b.lotus=true;return '码头的灯漂向了纸舟。'
}
function send(){
 if(preparing)return;
 if(!letter||letter.done){
   letter=water.post();landing(false);follow();
   if(paused)letter.setAge(3.8);
   return
 }
 if(!letter.following){follow();return}
 const leg=postLeg(),id=postKeys[leg];
 if(paused){
   // A paused or reduced-motion viewer can read each chapter as a still.
   const msg=mailAction(id);
   if(leg===2){
    water.lantern();water.lights.slice(-7).forEach((l,i)=>l.t=5-i*.42)
   }
   letter.setAge([11.9,21.2,26][leg]);
   if(letter.done)detach();
   note(id,letter.done?landing(true):msg);mailButton();paint=true;return
 }
 const [, , ,x,y]=byKey[id];interact(x,y)
}
function letterFrame(old){
 const b=letter,q=b.age,mark=n=>old<n&&q>=n;
 const ease=(start,len)=>.5-.5*Math.cos(Math.PI*clamp((q-start)/len,0,1));
 if(b.following&&!drag){
   const a=position(1),z=a*ease(5.4,6.5)+(position(2)-a)*ease(15,6.2);
   cam=paused?z:b.from+(z-b.from)*ease(b.start,b.start?1.05:1.65);locate();
   if(!paused)lens.aim(b.x,b.y,t)
 }
 const play=(key,pan)=>{if(b.following)audio.play(key,pan)};
 if(mark(1.4)){
   const cut=valley.ruffle(131,246,t);
   leaves.burst(131,246,8,cut);play('leaves',-.62)
 }
 if(mark(3.7)){details.ripple(b.x,b.y,t);play('water',-.46)}
 if(mark(7.2)){details.rainbow=t;details.ripple(b.x,b.y,t);play('water',-.22)}
 if(mark(9)||mark(18)){
   mailButton();if(b.following)hint(prompts[postLeg()],7200)
 }
 if(mark(11.3)){
   details.signal=t;if(!b.flag)train.call();play('bell',.48)
 }
 if(mark(14.4)){
   flock.flush(509,1110,5,valley.ruffle(509,1110,t));play('birds',.12)
 }
 if(mark(20.6)){water.fish(328,1422);play('fish',-.32)}
 if(mark(23.8)){
   const greeting=landing(true);details.ripple(b.x,b.y,t);play('lantern',.33);
   if(b.bell)play('bell',-.07);
   if(b.following)hint(greeting,6200)
 }
 if(mark(26)){detach();mailButton()}
}
function manual(){if(tour)sweepTour(false);tipDue=0;$('line').textContent=places[idx][2]}
function sweepTour(on){
  if(on){detach();lens.reset();resume();anim=null;glide=0;clearPin();tour={time:0,a:cam};hint('沿溪漫游中，随时轻触画卷即可停下。',4400)}
  else if(tour){tour=null;tipDue=0;$('line').textContent=places[idx][2]}
  $('move').setAttribute('aria-pressed',String(on));
  $('move').innerHTML=on?glyph('pause')+'停止漫游':glyph('tour')+'自动漫游';
}
function tourFrame(dt){
 const old=tour.time;tour.time+=dt;
 const q=tour.time, mark=n=>old<n&&q>=n;
 const ease=(from,to,k)=>from+(to-from)*(.5-.5*Math.cos(Math.PI*clamp(k,0,1)));
 const a=position(1), b=position(2);
 if(q<8)cam=ease(tour.a,0,q/8);
 else if(q<14)cam=0;
 else if(q<22)cam=ease(0,a,(q-14)/8);
 else if(q<24)cam=a;
 else if(q<33)cam=ease(a,b,(q-24)/9);
 else if(q<39)cam=b;
 else cam=ease(b,a,(q-39)/8);
 locate();
 if(mark(.8)){
   const y=cam+viewH*.45;flock.flush(175,y,5,valley.ruffle(175,y,t));leaves.burst(175,y,9);audio.play('birds',-.6)
 }
 if(mark(7.3)){fox.call(492,296);details.bell=t;audio.play('bell',-.31)}
 if(mark(8.5)){details.rainbow=t;audio.play('water',-.23)}
 if(mark(10.9)){leaves.bloom(721,280);fox.call(fox.x,fox.y);audio.play('fox',.14)}
 if(mark(15.3)){water.boat(436,522);details.ripple(436,522,t)}
 if(mark(18.5)){train.call();audio.play('horn',.1)}
 if(mark(21.6)){details.signal=t;audio.play('bell',.5)}
 if(mark(24.5)){flock.flush(800,1120,6,valley.ruffle(800,1120,t));leaves.burst(800,1120,13);audio.play('birds',.6)}
 if(mark(30.2)){water.lantern();details.ripple(494,1428,t);audio.play('lantern',0)}
 if(mark(34.5)){water.fish(314,1414);details.ripple(314,1414,t);audio.play('fish',-.34)}
 if(mark(41.6)){windTime=t;leaves.gust(cam,viewH);audio.play('wind',-.48)}
 if(q>=47)tour={time:0,a:cam}
}
function resume(){if(paused){paused=false;audio.setPaused(notes.open);refreshTools();mailButton();paint=true}}
function command(id){
 if(preparing)return;
 if(id==='music'){
   music=audio.setEnabled(!music);
   if(music)audio.play('chime',0);
   hint(music?'风吹树叶，水落石阶。听听看。':'林中又静了下来。',3500)
 }else if(id==='lens'){
   lens.toggle();hint(lens.enabled?'移轴已开启，轻点景物就能对焦。':'移轴已关闭，远近都清晰了。',3100)
 }else if(id==='pause'){
   paused=!paused;audio.setPaused(paused);mailButton();hint(paused?'秋色停在了这一刻。':'风又吹起来了。',2500)
 }else if(id==='full'){
  try{
   const b=document.documentElement;
   if(document.fullscreenElement||document.webkitFullscreenElement)(document.exitFullscreen||document.webkitExitFullscreen).call(document);
   else (b.requestFullscreen||b.webkitRequestFullscreen).call(b)?.catch(()=>hint('当前窗口不支持全屏。'))
  }catch{hint('当前窗口不支持全屏。')}
 }else{
  resume();
  if(id==='gust'){
   windTime=t;leaves.gust(cam,viewH);audio.play('wind',-.12);hint('一阵山风，把满树秋色吹到眼前。',3900)
  }
  if(id==='rain'){rainy=!rainy;audio.setRain(rainy);if(rainy)audio.play('rain',.3);hint(rainy?'雨落在枫叶上，也落在小溪里。':'雨歇了，听得见水声了。')}
  if(id==='night'){night=!night;document.body.classList.toggle('evening',night);document.querySelector('meta[name="theme-color"]').content=night?"#1a2435":"#faf7ef";audio.play('chime',0);hint(night?'萤火虫醒了。去湖边点一盏灯吧。':'天光又照进了树林。')}
 }
 refreshTools();paint=true
}
function layout(){
 const port=matchMedia('(max-width:920px),(max-aspect-ratio:1/1)').matches;
 const short=matchMedia('(max-height:510px) and (orientation:landscape)').matches;
 const vw=document.documentElement.clientWidth,vh=document.documentElement.clientHeight;
 let foot,maxW,maxH;
 if(short){foot=54;maxW=vw-135;maxH=vh-61}
 else if(port){foot=clamp(vh*.21,154,185);maxW=vw-12;maxH=vh-foot-62}
 else {foot=clamp(vh*.148,103,148);maxW=vw-214;maxH=vh-foot-clamp(vh*.034,16,40)}
 w=Math.max(175,Math.round(Math.min(maxW,maxH*1.54,1660)));
 h=Math.max(175,Math.round(Math.min(maxH,w*1.32)));
 const u=document.documentElement.style;
 u.setProperty('--w',w+'px');u.setProperty('--h',h+'px');u.setProperty('--foot',foot+'px');
 const old=H-viewH,wasAnchor=Math.abs(cam-position(idx))<1;viewH=1000*h/w;
 cam=preparing?position(1):wasAnchor?position(idx):clamp((H-viewH)*cam/old,0,H-viewH);
 if(anim){anim.from=cam;anim.to=position(anim.target);anim.len=clamp(anim.len-(performance.now()-anim.start),140,1350);anim.start=performance.now()}
 dpr=Math.min(devicePixelRatio||1,2.5,1660/w);
 for(let layer of [valley.c,c]){layer.width=Math.round(w*dpr);layer.height=Math.round(h*dpr)}
 paper(w,h);paint=true;locate()
}
function position(i){return i===0?0:i===2?H-viewH:clamp(855-.49*viewH,0,H-viewH)}
function locate(){
 const near=cam<position(1)*.5?0:cam>(position(2)+position(1))*.5?2:1;
 if(near!==idx||!$('route').querySelector('[aria-current=true]')){
  idx=near;[...$('route').children].forEach((b,j)=>b.setAttribute('aria-current',String(j===idx)));
  if(performance.now()>tipDue)$('line').textContent=places[idx][2]
 }
}
function travel(i,stamp=null){
 detach();lens.reset();
 if(tour)sweepTour(false);
 drag=null;glide=0;clearPin();
 let end=position(i);
 if(stamp){let [, , , , y]=stamp;end=clamp(end,Math.max(0,y-viewH+88),Math.min(y-90,H-viewH))}
 const d=Math.abs(cam-end);anim={from:cam,to:end,target:i,start:performance.now(),len:d<2?1:matchMedia('(prefers-reduced-motion: reduce)').matches?50:640+d*.83,stamp};
 paint=true;hint(stamp?stamp[5]:places[i][2],stamp?11000:4000);if(!stamp)audio.play('chime',i-1);
}
function clearPin(){pin=null;$('focuspin').hidden=true}
function mark(p){
 let x=p[3],y=p[4];
 if(p[0]==='train'){
   if(!train.visible||train.x>1170||train.x<40){train.call();x=130}else x=clamp(train.x,54,945);
   y=track(x)
 }
 if(p[0]==='fox'){x=fox.x;y=fox.y-15}
 lens.aim(x,y,t);pin={x,y,id:p[0],until:performance.now()+4000};$('focuspin').hidden=false
}
function coords(e){
 const r=land.getBoundingClientRect();return {x:clamp((e.clientX-r.left)/r.width*1000,0,999.9),y:clamp(cam+(e.clientY-r.top)/r.height*viewH,0,H-.01)}
}
function zone(x,y){
 const oval=(cx,cy,rx,ry)=>((x-cx)/rx)**2+((y-cy)/ry)**2<=1;
 if(train.hit(x,y))return 'train';
 if(fox.hit(x,y)||oval(564,297,122,38))return 'fox';
 if(oval(352,350,94,41)&&Math.abs(y-346+.30*(x-352))<35)return 'bell';
 if(oval(267,266,72,42)||oval(390,438,80,58))return 'falls';
 if(oval(804,1346,49,40))return 'pumpkin';
 if(oval(551,1382,63,40))return 'lotus';
 if(x>=592&&x<=778&&y>=1185&&y<=1339&&oval(685,1271,105,104))return 'home';
 if(Math.abs(y-track(x))<21||x>682&&x<928&&y>773&&y<982&&oval(800,873,137,109)||x>335&&x<645&&y>track(x)&&y<track(x)+56)return 'station';
 if(valley.water(x,y))return y>1200?'fish':'boat';
 if(valley.canopy(x,y)||valley.crown.pick(x,y))return 'bird';
 if(oval(470,695,94,45)||oval(764,311,70,55)||oval(306,250,180,70)||oval(421,1250,58,51)||oval(552,675,44,95)||oval(871,688,38,155)||oval(739,1425,57,55))return 'butterfly';
 if(x>44&&x<408&&y>341&&y<449||x>380&&x<815&&y>162&&y<375||x>400&&x<560&&y>615&&y<797||x>598&&x<823&&y>1316&&y<1470)return 'butterfly';
 return 'bird'
}
function interact(x,y){
 if(preparing||notes.open)return;
 const b=letter,hit=b&&!b.done&&valley.water(x,y)&&valley.water(b.x,b.y)&&Math.hypot(x-b.x,y-b.y)<Math.max(35,19000/w);
 let id=hit?postKeys[postLeg()]:zone(x,y),msg;
 if(paused&&b?.following&&(id===postKeys[postLeg()]||(id==='train'&&postLeg()===1))){send();return}
 resume();
 lens.aim(x,y,t);const parted=clouds.part(x,y);
 clearPin();const play=s=>audio.play(s,x*.0018-.9);
 switch(id){
 case 'bird':{
   const ply=valley.ruffle(x,y,t);
   if(parted&&!ply){
     play('wind');hint('薄云散开了，看看云下藏着什么。',3200);paint=true;return
   }
   flock.flush(x,y,6+Math.floor(Math.random()*4),ply);
   leaves.burst(x,y,10,ply);play('birds');play('leaves');break;
 }
 case 'butterfly':leaves.bloom(x,y);leaves.burst(x,y,5);play('chime');break;
 case 'station':
   train.call();details.signal=t;play('bell');break;
 case 'train':train.whistle();play('horn');break;
 case 'bell':details.bell=t;play('bell');break;
 case 'fox':fox.call(x,y);play('fox');break;
 case 'falls':details.rainbow=t;play('water');play('chime');break;
 case 'fish':water.fish(x,y);details.ripple(x,y,t);play('fish');break;
 case 'boat':water.boat(x,y);details.ripple(x,y,t);play('water');break;
 case 'home':manualLights.add('cabin');details.cabin=!details.cabin;play('lantern');if(!details.cabin)msg='木屋熄了灯，窗外还有星光。';break;
 case 'pumpkin':manualLights.add('pumpkin');details.pumpkin=!details.pumpkin;play('mushroom');if(!details.pumpkin)msg='小南瓜又睡着了。';break;
 case 'lotus':water.lantern();details.ripple(494,1428,t);play('lantern');break;
 }
 note(id,mailAction(id)||msg);paint=true;
}
function input(){
 let prev=null;
 land.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0||preparing)return;
   manual();land.setPointerCapture(e.pointerId);anim=null;glide=0;clearPin();
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,last:e.clientY,t:e.timeStamp,a:cam,moved:false,velocity:0}
 };
 land.onpointermove=e=>{
   if(!e.isPrimary||preparing)return;const p=coords(e);
   if(drag){
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6)drag.moved=true;
    if(drag.moved){
      detach();lens.reset();land.classList.add('dragging');cam=clamp(drag.a+(drag.y-e.clientY)*W/w,0,H-viewH);
      let elapsed=Math.max(7,e.timeStamp-drag.t);drag.velocity=clamp((drag.last-e.clientY)*W/w*1000/elapsed,-1500,1500);drag.last=e.clientY;drag.t=e.timeStamp;paint=true;locate()
    }
   }else{
    land.style.cursor='pointer';
    if(prev&&!paused){let elapsed=Math.max(12,e.timeStamp-prev.t);leaves.sweep(p.x,p.y,(p.x-prev.x)*1000/elapsed,(p.y-prev.y)*1000/elapsed)}
   }
   prev={...p,t:e.timeStamp}
 };
 land.onpointerleave=()=>prev=null;
 land.onpointerup=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  if(!drag.moved){const p=coords(e);interact(p.x,p.y)}else if(e.timeStamp-drag.t<80)glide=drag.velocity;
  drag=null;land.classList.remove('dragging')
 };
 land.onlostpointercapture=land.onpointercancel=()=>{drag=null;land.classList.remove('dragging')};
 land.onwheel=e=>{
   e.preventDefault();manual();detach();lens.reset();anim=null;clearPin();glide=0;
   cam=clamp(cam+e.deltaY*(e.deltaMode===1?18:1)*Math.min(W/w,1.3),0,H-viewH);locate();paint=true
 };
 addEventListener('keydown',e=>{
  if(notes.open||preparing||e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.code==='Space'&&e.target.closest('button'))return;
  let k=e.key.toLowerCase();
  if(k==='arrowdown'||k==='arrowup'||k==='pageup'||k==='pagedown'){e.preventDefault();travel(clamp(idx+(['arrowdown','pagedown'].includes(k)?1:-1),0,2))}
  if(k===' '){e.preventDefault();command('pause')}
  if(k==='t')command('lens');if(k==='h')$('journal').click();if(k==='m')command('music');if(k==='r')command('rain');if(k==='n')command('night');
  if(k==='enter'&&e.target===land)interact(227,idx===1?650:idx===0?215:1570)
 });
 $('journal').onclick=()=>{if(preparing)return;if(tour)sweepTour(false);notes.showModal();audio.setPaused(true)};
 notes.onclose=()=>{audio.setPaused(paused);last=performance.now();paint=true};
 notes.onclick=e=>{if(e.target===notes){const b=notes.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)notes.close()}};
 $('free').onclick=$('close').onclick=()=>notes.close();
 $('stamps').onclick=e=>{const b=e.target.closest('[data-key]');if(!b)return;let p=byKey[b.dataset.key];notes.close();travel(p[2],p)};
 ['fullscreenchange','webkitfullscreenchange'].forEach(n=>document.addEventListener(n,refreshTools));
 addEventListener('resize',()=>{clearTimeout(resizing);resizing=setTimeout(layout,90)});
 document.addEventListener('visibilitychange',()=>{last=performance.now();paint=true})
}
function frame(now){
 frameId=requestAnimationFrame(frame);
 if(!paint&&now-last<14)return;
 let dt=clamp((now-last)/1000,0,.05);last=now;
 if(document.hidden||notes.open)return;
 if(tipDue&&now>=tipDue){tipDue=0;$('line').textContent=places[idx][2]}
 if(anim){
  let f=clamp((now-anim.start)/anim.len,0,1);
  cam=anim.from+(anim.to-anim.from)*(.5-.5*Math.cos(Math.PI*f));locate();paint=true;
  if(f===1){if(anim.stamp)mark(anim.stamp);anim=null}
 }else if(!drag&&Math.abs(glide)>4){
  cam=clamp(cam+glide*dt,0,H-viewH);glide*=Math.exp(-7*dt);locate();paint=true
 }
 if(pin){
   if(now>pin.until)clearPin();
   else{
     if(pin.id==='train'&&train.x>36&&train.x<1140){pin.x=Math.min(train.x,923);pin.y=track(pin.x)}
     $('focuspin').style.left=pin.x/10+'%';$('focuspin').style.top=(pin.y-cam)/viewH*100+'%'
   }
 }
 if(paused&&!paint)return;paint=false;
 if(paused)dt=0;
 t+=dt;if(tour)tourFrame(dt);
 const k=1-Math.exp(-2.15*dt);
 rain+=((+rainy)-rain)*k;dark+=((+night)-dark)*k;audio.setDusk(Math.round(dark*40)/40);
 wind=Math.sin(Math.PI*clamp((t-windTime)/4.5,0,1));
 if(t>nextBird){let side=Math.random()>.5?1:-1;flock.pass(side<0?1030:-30,cam+viewH*(.18+Math.random()*.36),side);nextBird=t+19+Math.random()*16}
 const old=letter?.age;
 water.update(dt);if(letter&&(!letter.done||old<26))letterFrame(old);
 fox.update(dt);train.update(dt);leaves.update(dt,cam,viewH,dark);flock.update(dt);
 if(train.stopped&&!wasStopped&&cam+viewH>837&&cam<967){audio.play('bell',.47);details.signal=t}wasStopped=train.stopped;
 clouds.update(dt,wind);
 focalPlane=lens.step(cam,viewH,t,dt,[0,position(1),position(2)],paused);
 const sc=c.width/W;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);
 g.setTransform(sc,0,0,sc,0,-cam*sc);
 details.stream(g,t,cam,viewH,dark,rain,water);
 details.details(g,t,cam,viewH,dark);
 if(cam<345)fox.draw(g,dark);if(cam<1150&&cam+viewH>602){
   keeper.draw(g,t,train,dark,rain,details.signal);
   train.draw(g,dark)
 }
 letter?.gifts(g,true);
 clouds.shade(g,cam,viewH,dark,rain);
 air.draw(g,t,cam,viewH,dark,rain,wind);
 flock.draw(g,dark,valley.crown);leaves.draw(g,dark);
 clouds.draw(g,cam,viewH,dark,rain);
 valley.draw(cam,viewH,t,dark,rain,wind,c,focalPlane);
}
async function start(){
 await img.decode();
 clouds=new CloudDrift(W,H);keeper=new PlatformKeeper();
 valley=new Valley($('base'),img);details=new FieldDetails(valley);air=new ForestAir();water=new RiverLife();
 train=new WoodlandTrain(track,{scale:1.06,station:814,startX:528});
 leaves=new LeafWind(1000,H);flock=new ForestFlock(1000,H);fox=new LittleFox(559,304,1.08);
 $('route').innerHTML=places.map(([i,name])=>'<button type="button" aria-label="前往'+name+'">'+glyph(i)+'<span>'+name+'</span></button>').join('');
 [...$('route').children].forEach((b,j)=>b.onclick=()=>travel(j));
 sweepTour(false);$('move').onclick=()=>sweepTour(!tour);$('close').innerHTML=glyph('close');
 $('send').onclick=send;mailButton();
 refreshTools();save();layout();input();audio.setPaused(paused);
 for(let i=0;i<96;i++)leaves.update(.033,cam,viewH,0);
 preparing=false;
 last=performance.now();frame(last);land.classList.add('ready');
 window.forest={zone,interact,travel,position,track,get state(){return {delivery:letter&&{...letter,cargo:{...letter.cargo},cabin:details.cabin,pumpkin:details.pumpkin},tiltShift:lens.enabled,focus:{...focalPlane},paperCuts:valley.crown.cuts.length,cam,idx,viewH,t,paused,dark,rain,music,tour:tour?.time,found:[...found],gpu:!!valley.c.getContext('webgl'),car:train.x,fox:[fox.x,fox.y],flock:flock.birds.length,boats:water.boats.length,fish:water.koi.length,lights:water.lights.length}}}
}
start().catch(e=>{$('opening').textContent='画卷未能展开，请用浏览器重新打开。';console.error(e)});
})();

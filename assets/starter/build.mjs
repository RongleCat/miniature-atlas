import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const root=fs.realpathSync(fileURLToPath(new URL('.',import.meta.url)));
const flag=process.argv[2]||'--preview',release=flag==='--release';
function assert(value,reason){if(!value)throw Error(reason)}
function read(file){
 assert(typeof file==='string'&&file&&!path.isAbsolute(file),'请填写项目内文件名');
 const p=fs.realpathSync(path.resolve(root,file));
 assert(p.startsWith(root+path.sep),'只读取项目内文件');
 return fs.readFileSync(p)
}
const json=file=>JSON.parse(read(file).toString()),text=v=>typeof v==='string'&&v.trim().length>0;
const between=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max;
// No decoders required. Compare the stored raster size to the plot before packing.
function image(file,pack=true){
 const b=read(file);
 let w,h,mime;
 if(b.length>32&&b.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex'))){
  w=b.readUInt32BE(16);h=b.readUInt32BE(20);mime='image/png'
 }else if(b[0]===255&&b[1]===216){
  mime='image/jpeg';let i=2;
  while(i+8<b.length&&b[i]===255){
   while(b[i]===255)i++;
   const marker=b[i++],len=b.readUInt16BE(i);
   if(marker===218||marker===217||len<2)break;
   if([192,193,194,195,197,198,199,201,202,203,205,206,207].includes(marker)){
    h=b.readUInt16BE(i+3);w=b.readUInt16BE(i+5);break
   }
   i+=len
  }
 }
 assert(w&&h,file+' 需要完整、朝向已校正的 PNG 或 JPEG');
 return {w,h,uri:pack?'data:'+mime+';base64,'+b.toString('base64'):''}
}
function build(){
 assert(['--preview','--check','--release'].includes(flag),'使用 --preview、--check 或 --release');
 const c=json('scene.json'),guide=c.mode==='guide',l=c.lens;
 assert(guide||c.mode==='scene','模式应为 scene 或 guide');
 assert(text(c.title),'请填写作品标题');
 assert(typeof c.clouds==='boolean'&&typeof l?.enabled==='boolean'&&between(l.angle,-50,50)&&between(l.strength,0,2)&&between(l.band,.04,.94),'检查云层和镜头参数');
 assert(text(c.base)&&fs.existsSync(path.resolve(root,c.base)),'缺少底图。先放入已校正方向的 JPEG 或 PNG，再标定点位。没有图纸时可先做文字索引。');
 const m=json(c.map),pic=image(c.base);
 assert(m.width===pic.w&&m.height===pic.h,'标注尺寸与底图不符，请重新标定');
 const features=new Map();
 for(const f of m.features){
   assert(text(f.id)&&text(f.label)&&!features.has(f.id),'点位 ID、名称缺失或 ID 重复');
   const p=f.points;
   assert(Array.isArray(p)&&((f.type==='point'&&p.length===1)||(f.type==='line'&&p.length>=2)||(f.type==='polygon'&&p.length>=3)),'几何类型或点数错误 '+f.id);
   assert(p.every(q=>Array.isArray(q)&&q.length===2&&q.every(Number.isInteger)&&between(q[0],0,m.width-1)&&between(q[1],0,m.height-1)),'坐标越界或格式错误 '+f.id);
   if(f.type==='polygon')assert(p.reduce((sum,[x,y],i)=>{const [u,v]=p[(i+1)%p.length];return sum+x*v-y*u},0)!==0,'区域面积为零 '+f.id);
   if(f.type==='line')assert(p.some(([x,y])=>x!==p[0][0]||y!==p[0][1]),'轨迹长度为零 '+f.id);
   features.set(f.id,f)
 }
 const refs=new Set();
 assert(Array.isArray(c.stops)&&c.stops.length>0,'需要至少一个已标定的景物');
 for(const s of c.stops){
  assert(features.has(s.ref)&&!refs.has(s.ref)&&text(s.text),'检查景物说明与点位引用 '+s.ref);
  if(s.anchor)assert(Array.isArray(s.anchor)&&s.anchor.length===2&&between(s.anchor[0],0,m.width-1)&&between(s.anchor[1],0,m.height-1),'锚点越界 '+s.ref);
  if(s.source)assert(text(s.source),'来源必须是可公开的文字');
  if(s.action)assert(text(s.action),'动作名应为字符串');
  refs.add(s.ref)
 }
 // A chapter is a place to stay. Many clickable stops can belong to one chapter.
 const chapters=c.chapters??[],owners=new Set(),ids=new Set(),frames=new Set();
 assert(Array.isArray(chapters),'chapters 应为数组');
 for(const ch of chapters){
   assert(text(ch.id)&&!ids.has(ch.id)&&text(ch.title),'请为每一处场景填写标题和唯一 ID');
   ids.add(ch.id);
   const p=ch.focus;
   assert(Array.isArray(p)&&p.length===2&&between(p[0],0,m.width-1)&&between(p[1],0,m.height-1),'场景焦点越界 '+ch.id);
   assert(!frames.has(p.join(',')),'场景焦点重复 '+ch.id);
   frames.add(p.join(','));
   assert(Array.isArray(ch.stops)&&ch.stops.length,'场景没有可玩的景物 '+ch.id);
   for(const ref of ch.stops){
     assert(refs.has(ref)&&!owners.has(ref),'景物不存在或重复归属 '+ref);
     owners.add(ref)
   }
   if(ch.hold!==undefined)assert(between(ch.hold,1,600),'停留时长应为 1–600 秒');
   if(ch.travel!==undefined)assert(between(ch.travel,.1,120),'进入场景的时间应为 0.1–120 秒')
 }
 if(chapters.length)assert(owners.size===refs.size,'请把所有景物分配到对应场景');
 const art={};
 for(const s of c.sprites){
   assert(features.get(s.path)?.type==='line'&&between(s.duration,.1,3600)&&between(s.width,1,pic.w*2),'检查动件的路线、时长和宽度');
   assert((s.offset===undefined||between(s.offset,0,1))&&(s.pingpong===undefined||typeof s.pingpong==='boolean'),'动件 offset 应在 0 到 1 之间，pingpong 应为布尔值');
   assert(!s.stop||refs.has(s.stop),'动件点击目标无效');
   assert((s.covers||[]).every(k=>features.get(k)?.type==='polygon'),'遮挡层需要闭合区域');
   const a=image(s.file);assert(a.uri.startsWith('data:image/png;'),'动件请提供透明 PNG');
   art[s.file]=a.uri
 }
 const issues=[];
 const empty=read('src/life.js').toString().includes('ATLAS_EMPTY');
 if(empty&&(c.stops.some(s=>s.action)||(!guide&&!c.sprites.length)))issues.push('还未实现地点动作。请替换 src/life.js 的空示例并实测。');
 const journey=!guide&&c.singleScene!==true;
 if(journey&&chapters.length<3)issues.push('互动旅程需有至少三处连续场景，请填写 chapters。局部预览可以先试一景。');
 if(journey&&chapters.some(ch=>!c.stops.some(s=>ch.stops.includes(s.ref)&&s.action)))issues.push('请为每一处场景设计能在画中触发的动作');
 if(journey&&empty)issues.push('请在 src/life.js 中实现贯穿整段旅程的联动');
 if(guide){
   if(!text(c.level)||!text(c.source)||!/^\d{4}-\d{2}-\d{2}$/.test(c.checked||'')||!Number.isFinite(Date.parse(c.checked))||new Date(c.checked).toISOString().slice(0,10)!==c.checked)issues.push('实用导览需填写区域或楼层、公开来源及核验日期 YYYY-MM-DD');
   if(!c.stops.every(s=>text(s.source)))issues.push('逐点补齐可公开的依据');
   if(l.enabled)issues.push('实用导览首屏应清晰可读，请关闭默认移轴')
 }
 const scripts=['lens','clouds','life','viewer'].map(n=>read('src/'+n+'.js').toString()).join('\n;\n');
 new Function(scripts);
 const tpl=read('src/index.html').toString();
 const config=JSON.stringify({c,m,art,base:pic.uri});
 const stamp=createHash('sha256').update(config).update(scripts).update(tpl).digest('hex').slice(0,16);
 console.log('版本',stamp);
 if(release){
   assert(issues.length===0,issues.join('，'));
   const review=json('review.json');
   assert(review.version===stamp,'请先查看当前预览，验收后把版本号填入 review.json 的 version');
   assert(text(review.identity)&&text(review.interaction),'补充地点辨识与交互实测记录');
   if(journey)assert(text(review.journey),'请记录沿途两次过渡、互动对终点的影响和折返实测结果');
   if(guide)assert(text(review.guideEvidence),'补充资料版本与点位复核记录');
   const a=image(review.desktop,false),b=image(review.mobile,false);
   assert(a.w>a.h&&b.h>b.w,'请附桌面横屏与手机竖屏实测截图');
 }
 for(const warning of issues)console.warn('待核对',warning);
 if(flag==='--check')return;
 const payload=JSON.stringify({config:JSON.parse(config),draft:!release}).replaceAll('<','\\u003c');
 const html=tpl.replace('/*DATA*/',()=>payload).replace('/*LOGIC*/',()=>scripts.replace(/<\/script/gi,'<\\/script'));
 const file=release?'index.html':'preview.html';
 fs.writeFileSync(path.join(root,file),html);
 console.log('已生成',file,release?'':'（带预览标识）')
}
try{build()}catch(e){console.error('构建未完成。'+e.message);process.exitCode=1}

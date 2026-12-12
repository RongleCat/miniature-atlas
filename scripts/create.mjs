#!/usr/bin/env node
// The destination must be new. All paths resolve relative to this installed skill.
import {resolve,join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {cpSync,existsSync,mkdirSync,writeFileSync} from 'node:fs';
const assets=fileURLToPath(new URL('../assets/',import.meta.url));
const [mode,dir,...rest]=process.argv.slice(2);
if(!['demo','scene','guide','example'].includes(mode)||!dir||rest.length){
 console.error('用法  node create.mjs demo|scene|guide|example "新目录"');process.exit(2)
}
const out=resolve(dir),base=join(assets,'autumn');
if(existsSync(out)){console.error('目标已存在，请使用新目录。');process.exit(2)}
mkdirSync(dirname(out),{recursive:true});mkdirSync(out);
function copy(file,sub=file,from=base){
 cpSync(join(from,file),join(out,sub),{recursive:true,force:false,errorOnExist:true})
}
if(mode==='demo'){
 for(const name of ['assets','src','build.mjs'])copy(name)
}else{
 const guide=mode==='guide',example=mode==='example';
 const write=(name,obj)=>writeFileSync(join(out,name),JSON.stringify(obj,null,2)+'\n','utf8');
 const starter=join(assets,'starter');
 copy('src','src',starter);copy('build.mjs','build.mjs',starter);copy('plotter.html','plotter.html',assets);
 for(const m of ['lens','clouds'])copy('src/'+m+'.js');
 mkdirSync(join(out,'art'));
 if(example)copy('assets/woodland.jpg','art/base.jpg');
 const cfg={mode:guide?'guide':'scene',title:example?'溪谷蝶信':'',subtitle:example?'在叠瀑选一群蝴蝶，沿溪去镜湖':'',
  base:'art/base.jpg',map:'features.json',source:'',checked:'',level:'',
  lens:{enabled:!guide,angle:example?7:0,band:.29,strength:1},clouds:!guide,
  chapters:example?[
   {id:'upper',title:'叠瀑',focus:[760,602],stops:['falls','maple']},
   {id:'center',title:'枫桥站',focus:[763,1372],stops:['arch']},
   {id:'lower',title:'镜湖',focus:[819,2085],stops:['lodge']}
  ]:[],
  stops:example?[
   {ref:'falls',text:'轻点瀑布唤蓝蝶，也可以碰一碰右岸红枫。',action:'falls'},
   {ref:'maple',text:'一群朱蝶会陪你去下游。',action:'maple'},
   {ref:'arch',text:'点桥洞惊起蝴蝶，看看镜湖会有几群。',action:'arch'},
   {ref:'lodge',text:'点木屋开关窗灯，看看跟来的蝴蝶。',action:'lodge'}
  ]:[],sprites:[]};
 write('scene.json',cfg);
 write('features.json',{width:example?1530:0,height:example?2720:0,features:example?[
   {id:'falls',type:'polygon',label:'叠瀑',points:[[489,586],[637,556],[712,736],[652,796],[519,789]]},
   {id:'maple',type:'polygon',label:'红枫',points:[[893,616],[973,475],[1055,497],[1116,649],[1032,737],[909,716]]},
   {id:'arch',type:'polygon',label:'石拱桥',points:[[550,1343],[915,1428],[815,1608],[548,1572]]},
   {id:'lodge',type:'polygon',label:'木屋',points:[[903,1912],[1118,1805],[1190,1907],[1162,2036],[1049,2057],[925,2000]]}
 ]:[]});
 copy(example?'example.js':'empty.js','src/life.js',assets);
 write('review.json',{version:'',identity:'',interaction:'',journey:'',desktop:'',mobile:'',guideEvidence:'',limitations:''});
}
console.log('已创建',out);
console.log(mode==='demo'||mode==='example'?'进入目录，执行 node build.mjs':'先放入已核验的画稿，用 plotter.html 标定并导出 features.json，再填写 scene.json 与 src/life.js。'+(mode==='scene'?' 在 chapters 中沿游览顺序组织三处或更多场景。':''));

#!/usr/bin/env node
// Check the evidence chain for a proposed walk, never manufacture missing links.
import {readFileSync} from 'node:fs';
const text=s=>typeof s==='string'&&s.trim().length>0;
const date=s=>text(s)&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
function check(r){
 const problems=[];
 if(!text(r.start)||!text(r.end)||!date(r.visit)||!['walking','wheelchair'].includes(r.mode))throw Error('请填写起终点、计划参观日期和 walking 或 wheelchair。');
 if(!Array.isArray(r.nodes)||!Array.isArray(r.legs)||!r.legs.length)throw Error('缺节点或逐段记录。');
 const levels=new Map();
 for(const n of r.nodes){
   if(!text(n?.id)||!text(n.level)||levels.has(n.id))throw Error('节点 ID 需唯一且注明楼层或区域。');
   levels.set(n.id,n.level)
 }
 let previous=r.start;
 r.legs.forEach((leg,i)=>{
  const add=s=>problems.push('第 '+(i+1)+' 段 '+s);
  if(leg.from!==previous||leg.from===leg.to)add('与前段不连续或起终点相同');
  if(!levels.has(leg.from)||!levels.has(leg.to))add('节点不存在');
  if(!text(leg.kind)||!text(leg.source)||!date(leg.checked)||leg.checked>r.visit)add('缺设施类型、有效核对日期或明确依据');
  if(leg.open!==true||leg.directionConfirmed!==true)add('开放状态或通行方向未确认');
  if(levels.get(leg.from)!==levels.get(leg.to)&&leg.connectionConfirmed!==true)add('跨层或跨区连接未确认');
  if((leg.until!=null&&(!date(leg.until)||leg.until<r.visit))||(leg.since!=null&&(!date(leg.since)||leg.since>r.visit)))add('不在有效日期内');
  if(r.mode==='wheelchair'&&(leg.accessible!==true||!text(leg.accessSource)||/stairs?|escalator|台阶|楼梯|扶梯/i.test(leg.kind)))add('缺轮椅通行依据或途经楼梯、扶梯');
  previous=leg.to
 });
 if(previous!==r.end)problems.push('末段未抵达终点');
 if(problems.length)throw Error(problems.join('\n'));
 console.log('通行记录的字段、顺序和日期检查通过。未核实资料真伪、现场开放或实际可达性，请由场馆复核。')
}
try{
 if(!process.argv[2])throw Error('用法  node check-route.mjs route.json');
 check(JSON.parse(readFileSync(process.argv[2],'utf8')))
}catch(e){console.error('路线未通过检查。请保留为点位浏览。\n'+e.message);process.exitCode=1}

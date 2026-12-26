import {inspectionItems} from './pricing.mjs'
import {prepare,state,normalizeReturns,receivePackage,dispatch,processLine,validate,mergeOrders,describe} from './flow.mjs'
export const root=new URL(location.pathname.endsWith('/admin/')||location.pathname.endsWith('/admin/index.html')?'../':'./',location.href)
export const prefix='sgs-static-v2:'+root.pathname+':'
const key=prefix+'orders'
export const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10)
export const company='红河示范实业有限公司',contact='陈工',phone='13800000000'
export const id=()=>Date.now()*1000+Math.floor(Math.random()*1000)
export function page(list,q){
 const size=Number(q.pageSize)||10,start=((Number(q.pageNum||q.pageNo)||1)-1)*size
 return {total:list.length,list:list.slice(start,start+size)}
}
export const standards=['质量测量','长度校准','压力检测','温度校准','水分','微生物指标','重金属含量'].map((name,i)=>({id:i+1,itemId:i+1,standItemId:i+1,standItemCode:'JC-0'+(i+1),standItemName:name,itemName:name,price:100,methodName:'标准方法',itemWay:i===1||i===3?'校准':'检测',unit:'项'}))
standards.push(...inspectionItems.map(item=>({
 id:item.id,itemId:item.id,standItemId:item.id,standItemCode:item.standItemCode,standItemName:item.standItemName,itemName:item.standItemName,
 price:item.price,methodName:item.sopName,itemWay:item.businessType==='meter'?'校准':'检测',unit:item.unit,businessType:item.businessType
})))

function make(kind,n,data,draft=false){
 const meter=kind==='meter',no=(meter?'JL':'ZJ')+String(n)
 const o={kind,key:kind+'-'+n,projectId:n,projectNo:no,createTime:today(),createName:contact,companyName:company,company,...data}
 if(meter){
  o.projectId=n
  o.samples=data.samples.map((s,i)=>({...s,sampleId:i+1}))
  o.itemCount=o.samples.length
  o.status=draft?'draft':'pending_acceptance'
  o.statusText=draft?'草稿':'待受理'
 }else{
  Object.assign(o,data.project,data.sample,{sampleId:n,sampleNo:'YP'+String(n),sampleStatusText:'待收样',tests:[],children:[]})
  for(const g of data.groups||[]){
   const child=g.scName?addChild(o,g):null
   for(const itemId of g.itemIds)addTest(o,{itemId,scUid:child?.scUid})
  }
 }
 if(!draft)prepare(o)
 return o
}
function addChild(o,d){
 const child={scUid:String(id()),scName:d.scName,scNo:o.sampleNo+'-'+(o.children.length+1),tests:[]}
 o.children.push(child);return child
}
function addTest(o,d){
 const item=standards.find(i=>i.id==d.itemId)
 const child=o.children.find(c=>c.scUid===d.scUid)
 o.tests.push({...item,itemId:d.itemId,itemName:item?.itemName||'检测项目 '+d.itemId,testId:id(),scUid:d.scUid,scName:child?.scName,scNo:child?.scNo})
}
export function examples(){
 const meter=make('meter',101,{contact,phone,certOrgName:company,projectTime:today(),deliveryMethod:'send',samples:['电子天平','数字压力表'].map((sampleName,i)=>({sampleName,factoryNumber:'DEMO-00'+(i+1),modelSpec:i?'Y-100':'ES-200',suitCount:1,standItemId:i?3:1}))})
 const quality=make('quality',102,{project:{entrustName:company,entrustLinkName:contact,entrustLinkPhone:phone},sample:{sampleName:'普洱茶',sampleRegistAmount:3,sampleAmountUnit:'袋',sampleSpeci:'200 g'}})
 dispatch(quality,{method:'hand',contact,phone,eta:today()},Math.floor(Date.now()/86400000)*86400000)
 return [meter,quality].map(o=>({...o,demo:true}))
}
function snapshot(){
 const data=localStorage.getItem(key)
 if(data!==null)return data
 const initial=JSON.stringify(examples())
 localStorage.setItem(key,initial)
 return initial
}
export function orders(){
 return normalizeReturns(JSON.parse(snapshot()))
}
export function change(fn){
 const raw=snapshot(),list=normalizeReturns(JSON.parse(raw))
 const result=fn(list)
 validate(list)
 if(localStorage.getItem(key)!==raw)throw Error('委托已更新，请刷新后重试')
 try{localStorage.setItem(key,JSON.stringify(list))}catch{throw Error('存储空间不足，请先导出备份并减少照片大小')}
 window.dispatchEvent(new Event('sgs-update'))
 return result
}
export function send(key,data){change(list=>dispatch(list.find(o=>o.key===key),data))}
export function act(key,lineId,action,data){change(list=>processLine(list.find(o=>o.key===key),lineId,action,data))}
export function confirmReturn(orderKey,parcel,staff){
 change(list=>receivePackage(list.find(o=>o.key===orderKey),parcel,staff))
}
export function watchOrders(fn){
 const listener=e=>{if(!e.key||e.key===key)fn()}
 for(const k of ['storage','sgs-update','pageshow'])window.addEventListener(k,listener)
 return ()=>{for(const k of ['storage','sgs-update','pageshow'])window.removeEventListener(k,listener)}
}
export function download(list){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify({schema:'sgs-linked-v2',orders:list.filter(o=>o.lines)},null,2)],{type:'application/json'}))
 a.download='sgs-orders-'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
export async function importFile(file){
 if(!file)return
 if(file.size>6e6)throw Error('文件过大')
 const doc=JSON.parse(await file.text())
 if(doc.schema!=='sgs-linked-v2')throw Error('请选择集成版送检文件')
 change(list=>{
  // Separate browsers seed examples on different days. Replace untouched examples only.
  const keep=list.filter(x=>!(x.demo&&x.lines.every(l=>l.events.length<2)&&doc.orders.some(o=>o.demo&&o.key===x.key)))
  const merged=mergeOrders(keep,doc.orders)
  list.splice(0,list.length,...merged)
 })
}
export function view(o){
 const accepted=o.lines?.find(l=>['accepted','stored'].includes(state(l)))
 const receipt=accepted?new Date(accepted.events[1].at).toLocaleDateString('sv-SE'):null
 const v={...o,receiveDate:receipt,sampleReceiveDate:receipt,testCount:o.tests?.length}
 if(o.kind==='quality'){
  v.sampleStatusText=describe(o)
  v.children=o.children.map(c=>({...c,tests:o.tests.filter(t=>t.scUid===c.scUid)}))
 }
 return v
}
export function report(kind,path,method,d,q){
 const [part,action,arg]=path.split('/')
 if(part==='options')return {companyId:1,companyName:company,contact,phone,certOrgName:company,projectTime:today(),entrustEmail:'/',entrustLinkName:contact,entrustLinkPhone:phone,signDate:today(),productDeals:[{label:'留样',value:'1'}],statusOptions:[]}
 if(part==='busi-options')return [{busiId:1,busiName:'食品检验'},{busiId:2,busiName:'工业产品检测'}]
 if(part==='stand-items'||path==='tests/catalog')return page(standards.filter(t=>(!t.businessType||t.businessType===kind||kind==='quality'&&t.businessType==='medicine')&&t.itemName.includes(q.name||q.itemName||'')),q)
 if(part==='page')return page(orders().filter(o=>o.kind===kind&&(!q.status||o.status===q.status)&&(!q.keyword||[o.companyName,o.projectNo,o.certOrgName].join().includes(q.keyword))&&(!q.sampleName||o.sampleName.includes(q.sampleName))&&(!q.sampleNo||o.sampleNo.includes(q.sampleNo))).map(view),q)
 if(method==='GET'){
  const o=orders().find(o=>o.kind===kind&&o.projectId==part)
  if(!o)throw Error('未找到委托')
  return action?view(o)[action]:view(o)
 }
 return change(list=>{
  if(kind==='meter'&&(!part||part==='create')){
   const o=make(kind,d.projectId||id(),d,!part)
   const idx=list.findIndex(x=>x.key===o.key)
   if(idx<0)list.unshift(o)
   else if(list[idx].status==='draft')list[idx]=o
   else throw Error('只能编辑草稿')
   return o
  }
  if(kind==='quality'&&part==='submit'){
   const o=make(kind,id(),d);list.unshift(o);return {...o,warnings:[]}
  }
  const o=list.find(x=>x.kind===kind&&x.projectId==part)
  if(!o)throw Error('未找到委托')
  if(kind==='meter'){
   if(o.status!=='draft')throw Error('只能处理草稿')
   if(action==='submit'){prepare(o);o.status='pending_acceptance';o.statusText='待受理';return}
   if(method==='DELETE'){list.splice(list.indexOf(o),1);return}
  }else if(action==='tests'){
   if(method==='POST')addTest(o,d);else o.tests=o.tests.filter(t=>t.testId!=arg)
   return o.tests
  }else if(action==='children'){
   if(method==='POST')return addChild(o,d)
   o.children=o.children.filter(c=>c.scUid!=arg);o.tests=o.tests.filter(t=>t.scUid!=arg);return
  }
  throw Error('不支持此委托操作')
 })
}

export const stages = {waiting:'待送检', mail:'运输中', hand:'待现场送检', accepted:'已接收，待入库', refused:'拒收，待退回', stored:'已入库', returning:'运输中', returned:'已退回'}
export const ways={mail:'快递邮寄',hand:'现场自送'}
export const checks=kind=>['包装与封口','外观完整性',kind==='meter'?'受潮、锈蚀与污染':'变质、渗漏与污染','品名、型号与数量']
export const state=line=>line.events.at(-1)?.stage||'waiting'
export const final=line=>['stored','returned'].includes(state(line))
export const serial=()=>Date.now().toString(36).toUpperCase()+Math.random().toString(36).slice(2,7).toUpperCase()
export const time=t=>new Date(t).toLocaleString('zh-CN',{hour12:false})
function need(x,msg){if(!x)throw Error(msg)}
function field(s,name,max=64){
 need(typeof s==='string'&&s.trim()&&s.trim().length<=max,'请填写'+name+'（最多 '+max+' 字）')
 return s.trim()
}
function waybill(data){
 const carrier=field(data.carrier,'快递公司',24), tracking=field(data.tracking,'运单号',40).toUpperCase()
 need(/^[A-Z0-9][A-Z0-9-]{5,39}$/.test(tracking),'运单号须为 6 至 40 位字母、数字或短横线')
 return {carrier,tracking}
}
function phone(s){
 need(typeof s==='string' && /^\+?[0-9][\d -]{5,17}\d$/.test(s.trim()) && s.replace(/\D/g,'').length>=7,'请核对联系电话')
 return s.trim()
}
export function lines(order){
 if(order.kind==='meter')return order.samples.map((s,i)=>({name:s.sampleRealName || s.sampleName,spec:s.modelSpec,code:s.factoryNumber,qty:(s.suitCount||1)+' 套',id:order.key+'-'+(i+1),events:[]}))
 return [{name:order.sampleName,spec:order.sampleSpeci,code:order.sampleNo,qty:order.sampleRegistAmount+' '+order.sampleAmountUnit,id:order.key+'-1',events:[]}]
}
export function prepare(order){
 need(!order.lines,'已提交，不能重复登记')
 if(order.deliveryMethod==='scene')return
 order.lines=lines(order)
 need(order.lines.length,'缺少送检明细')
}
export function dispatch(order,data,at=Date.now()){
 need(order.lines?.length&&!order.dispatch,'请勿重复送检')
 need(['hand','mail'].includes(data.method),'请选择送检方式')
 const detail=data.method==='mail'?waybill(data):{eta:field(data.eta,'预计送达日期',10)}
 if(detail.eta)need(/^\d{4}-\d\d-\d\d$/.test(detail.eta)&&Number.isFinite(Date.parse(detail.eta))&&new Date(detail.eta).toISOString().slice(0,10)===detail.eta,'送达日期无效')
 order.dispatch={method:data.method,contact:field(data.contact,'送检人',30),phone:phone(data.phone),note:data.note?field(data.note,'运输备注',200):'',at,...detail}
 for(const line of order.lines)line.events.push({stage:data.method,at,staff:order.dispatch.contact})
}
export function processLine(order,id,action,data,at=Date.now()){
 const line=order.lines?.find(l=>l.id===id)
 need(order.dispatch && line,'该委托尚未送检')
 const prev=state(line),event={at,staff:field(data.staff,'经办人',30)}
 need(Number.isSafeInteger(at)&&at>=line.events.at(-1).at,'操作时间早于上一环节')
 if(action==='inspect'){
  need(['mail','hand'].includes(prev),'仅待到院的物品可以收件初检')
  need(Array.isArray(data.results)&&data.results.length===4&&checks(order.kind).every((_,i)=>['ok','bad'].includes(data.results[i])),'请完成全部初检项目')
  event.results=[...data.results]
  event.stage=event.results.includes('bad')?'refused':'accepted'
  if(event.stage==='refused'||data.reason) event.reason=field(data.reason,'初检说明或拒收原因',250)
  if(data.photo){
   need(typeof data.photo==='string' && data.photo.length<300000 && /^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(data.photo),'请使用压缩后的初检照片')
   event.photo=data.photo
  }
 }else if(action==='store'){
  need(prev==='accepted','只有已正式接收的物品可以入库')
  Object.assign(event,{stage:'stored',location:field(data.location,'入库库位'),number:'RK-'+id.toUpperCase()})
 }else if(action==='return'){
  need(prev==='refused','只有拒收的物品可以办理退回')
  need(['hand','mail'].includes(data.back),'请选择退回方式')
  const detail=data.back==='mail'?waybill(data):{}
  need(!detail.tracking || detail.tracking!==order.dispatch.tracking,'退回运单不能使用寄入单号')
  Object.assign(event,{stage:data.back==='mail'?'returning':'returned',back:data.back,recipient:field(data.recipient,'收件人或领回人',30),phone:phone(data.phone),...detail})
 }else if(action==='receive'){
  need(prev==='returning','只有寄回运输中的包裹可以签收')
  event.stage='returned'
 }else throw Error('未知操作')
 if(action!=='inspect'&&data.note)event.note=field(data.note,'备注',200)
 line.events.push(event)
}
// 旧版的快递退回只有寄出记录，没有企业签收记录。保留原时间和经办人。
export function normalizeReturns(orders){
 for(const o of orders)for(const l of o.lines||[]){
  const sent=l.events[2]
  if(sent?.stage==='returned'&&sent.back==='mail')sent.stage='returning'
 }
 return orders
}
export function pendingPackages(order){
 const groups=new Map()
 for(const l of order.lines||[]){
  if(state(l)!=='returning')continue
  const {carrier,tracking}=l.events.at(-1)
  const key=carrier+'|'+tracking
  if(!groups.has(key))groups.set(key,{key,carrier,tracking,lines:[]})
  groups.get(key).lines.push(l)
 }
 return [...groups.values()]
}
export function receivePackage(order,parcel,staff,at=Date.now()){
 const current=order&&pendingPackages(order).find(x=>x.key===parcel.key)
 need(current&&current.lines.map(l=>l.id).join()===parcel.lines.map(l=>l.id).join(),'退件状态已更新，请重新核对')
 for(const line of current.lines)processLine(order,line.id,'receive',{staff},at)
}
export function eventLabel(event){
 if(event.stage==='returned')return event.back==='hand'?'现场交还 · 已退回':'企业已签收 · 已退回'
 if(event.stage==='returning')return '退件已寄出'
 if(event.results)return event.stage==='accepted'?'初检合格 · 正式接收':'初检不合格 · 拒绝接收'
 return event.stage==='mail'?'登记邮寄':event.stage==='hand'?'登记自送':stages[event.stage]
}
export function validate(orders){
 const seen=new Map()
 for(const order of orders){
  for(const d of [order.dispatch,...(order.lines||[]).map(l=>l.events[2])]){
   if(!d?.tracking)continue
   const k=d.carrier.toLowerCase()+'|'+d.tracking
   need(!seen.has(k)||seen.get(k)===order.key,'同一快递公司的运单已在其他委托使用')
   seen.set(k,order.key)
  }
 }
}
export function describe(o){
 if(!o.lines)return o.deliveryMethod==='scene'?'现场检测':'草稿'
 if(!o.dispatch)return stages.waiting
 const counts={}
 for(const l of o.lines)counts[state(l)]=(counts[state(l)]||0)+1
 return Object.entries(counts).map(([k,n],_,a)=>stages[k]+(a.length>1?' '+n:'' )).join(' / ')
}
// Only merge histories that can be reproduced from the same immutable submission.
export function mergeOrders(current,incoming){
 need(Array.isArray(incoming),'文件内容无效')
 const copy=normalizeReturns(structuredClone(current))
 for(const o of normalizeReturns(structuredClone(incoming))){
  need(['meter','quality'].includes(o.kind)&&Number.isSafeInteger(o.projectId)&&o.key===o.kind+'-'+o.projectId&&o.lines?.length,'缺少委托信息')
  need(typeof o.projectNo==='string'&&o.projectNo.length>0,'缺少委托编号')
  if(o.kind==='quality')need(Array.isArray(o.children)&&Array.isArray(o.tests)&&typeof o.sampleNo==='string'&&typeof o.sampleName==='string'&&o.sampleId===o.projectId,'质检样品信息无效')
  if(o.kind==='meter')need(Array.isArray(o.samples)&&o.samples.every(s=>typeof s.sampleName==='string')&&(!o.customerSign||/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(o.customerSign)),'计量器具或签名信息无效')
  const old=copy.find(x=>x.key===o.key)
  const raw={...o};delete raw.lines;delete raw.dispatch
  if(old){
   const original={...old};delete original.lines;delete original.dispatch
   need(JSON.stringify(original)===JSON.stringify(raw),'委托信息存在冲突')
  }
  need(o.status!=='draft','不支持导入未提交的草稿')
  prepare(raw)
  need(raw.lines?.length===o.lines.length,'明细不一致')
  if(o.dispatch){
   need(Number.isSafeInteger(o.dispatch.at),'日期无效')
   dispatch(raw,o.dispatch,o.dispatch.at)
   for(const line of o.lines){
    for(const item of line.events.slice(1)){
     const action={stored:'store',returning:'return',returned:item.back==='hand'?'return':'receive',accepted:'inspect',refused:'inspect'}[item.stage]
     processLine(raw,line.id,action,item,item.at)
    }
   }
  }
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
  need(same(raw.lines,o.lines)&&same(raw.dispatch,o.dispatch),'单据状态与初检结果不符')
  if(!old){copy.unshift(raw);continue}
  if(!old.dispatch)old.dispatch=raw.dispatch
  if(raw.dispatch)need(same(old.dispatch,raw.dispatch),'送检信息冲突')
  raw.lines.forEach((l,i)=>{
    const a=old.lines[i].events,b=l.events,n=Math.min(a.length,b.length)
    need(same(a.slice(0,n),b.slice(0,n)),'存在不同初检或处置记录，已取消导入')
    if(a.length<b.length)old.lines[i].events=b
  })
 }
 validate(copy);return copy
}

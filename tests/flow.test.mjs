import test from 'node:test'
import assert from 'node:assert/strict'
import {prepare,dispatch,processLine,validate,state,describe,mergeOrders,final,pendingPackages,receivePackage} from '../shared/flow.mjs'

const hand={method:'hand',eta:'2026-12-23',contact:'企业',phone:'13800000000'}
const mail={...hand,method:'mail',carrier:'快递',tracking:'abc123456'}
const staff={staff:'院方'}
const pass={...staff,results:['ok','ok','ok','ok']}
const fail={...pass,results:['ok','bad','ok','ok'],reason:'破损'}
const giveBack={...staff,back:'hand',recipient:hand.contact,phone:hand.phone}
function create(n=1){
 const order={key:'meter-'+n,projectId:n,projectNo:'JL'+n,kind:'meter',samples:['天平','量筒'].map(sampleRealName=>({sampleRealName,sampleName:'检定'}))}
 prepare(order)
 return order
}
function act(o,i,a,d,t=11){processLine(o,o.lines[i].id,a,d,t)}
test('未送检、重复送检和现场检测的边界',()=>{
 const o=create()
 assert.equal(describe(o),'待送检')
 assert.throws(()=>act(o,0,'inspect',pass))
 assert.throws(()=>dispatch(o,{...mail,tracking:''}))
 assert.throws(()=>dispatch(o,{...hand,eta:'2026-02-30'}))
 assert.throws(()=>dispatch(o,{...mail,phone:'xxx'}))
 dispatch(o,hand,10)
 assert.throws(()=>dispatch(o,mail,10))
 const onsite={deliveryMethod:'scene'}
 prepare(onsite)
 assert.equal(describe(onsite),'现场检测')
 assert.throws(()=>dispatch(onsite,hand))
})
test('四项全检后才可接收，入库必须有库位，禁止重复办理',()=>{
 const o=create()
 dispatch(o,mail,10)
 assert.equal(o.lines[0].name,'天平')
 assert.throws(()=>act(o,0,'store',staff))
 assert.throws(()=>act(o,0,'inspect',{...staff,results:['ok']}))
 assert.throws(()=>act(o,0,'inspect',pass,9))
 act(o,0,'inspect',pass)
 assert.equal(state(o.lines[0]),'accepted')
 assert.throws(()=>act(o,0,'inspect',fail))
 assert.throws(()=>act(o,0,'return',giveBack))
 assert.throws(()=>act(o,0,'store',{...staff,location:' '}))
 act(o,0,'store',{...staff,location:'A1'})
 assert.throws(()=>act(o,0,'store',{...staff,location:'A1'}))
 assert.equal(state(o.lines[0]),'stored')
})
test('不合格必须拒收并注明原因，寄回须另填单号',()=>{
 const o=create()
 dispatch(o,mail,10)
 assert.throws(()=>act(o,1,'inspect',{...fail,reason:''}))
 act(o,1,'inspect',fail)
 assert.equal(state(o.lines[1]),'refused')
 assert.throws(()=>act(o,1,'store',{...staff,location:'B2'}))
 const back={...giveBack,...mail,back:'mail'}
 assert.throws(()=>act(o,1,'return',back))
 act(o,1,'return',{...back,tracking:'BACK111234'})
 assert.equal(state(o.lines[1]),'returning')
 assert.equal(final(o.lines[1]),false)
 assert.throws(()=>act(o,1,'inspect',pass))
 assert.throws(()=>act(o,1,'return',back))
 const [parcel]=pendingPackages(o)
 const old=structuredClone(o)
 old.lines[1].events[2].stage='returned'
 assert.deepEqual(mergeOrders([],[old]),[o])
 receivePackage(o,parcel,'企业签收人',12)
 assert.equal(state(o.lines[1]),'returned')
 assert.equal(final(o.lines[1]),true)
 assert.throws(()=>receivePackage(o,parcel,'企业签收人',13))
 assert.deepEqual(mergeOrders([old],[o]),[o])
 assert.deepEqual(mergeOrders([o],[old]),[o])
 assert.throws(()=>act(o,1,'return',giveBack))
})
test('同一运单不能绑定两份委托',()=>{
 const a=create(),b=create(2)
 dispatch(a,mail,10)
 dispatch(b,{...mail,tracking:mail.tracking.toUpperCase()},10)
 assert.throws(()=>validate([a,b]))
})
test('分项合并、重放幂等、不倒退、拒绝冲突和伪造状态',()=>{
 const o=create()
 dispatch(o,hand,10)
 const x=structuredClone(o),y=structuredClone(o)
 act(x,0,'inspect',pass)
 act(x,0,'store',{...staff,location:'库区B1'})
 act(y,1,'inspect',fail)
 act(y,1,'return',giveBack)
 const merged=mergeOrders([x],[y])
 assert.match(describe(merged[0]),/已入库.*已退回/)
 assert.deepEqual(mergeOrders(merged,[o]),merged)
 assert.deepEqual(mergeOrders(merged,merged),merged)
 assert.deepEqual(mergeOrders([],JSON.parse(JSON.stringify(merged))),merged)
 act(y,0,'inspect',fail)
 assert.throws(()=>mergeOrders(merged,[y]))
 const fake=structuredClone(merged)
 fake[0].lines[0].events[1].results[0]='bad'
 assert.throws(()=>mergeOrders([],fake))
 assert.equal(state(merged[0].lines[0]),'stored')
})

test('同单号合并签收，不同包裹分别确认，现场交还无需再签收',()=>{
 for(const same of [true,false]){
  const o=create()
  dispatch(o,hand,10)
  assert.throws(()=>act(o,0,'receive',{staff:'企业'}))
  for(const i of [0,1]){
   act(o,i,'inspect',fail)
   act(o,i,'return',{...giveBack,back:'mail',carrier:'中国邮政',tracking:'POST000'+(same?0:i)})
  }
  const parcels=pendingPackages(o)
  assert.equal(parcels.length,same?1:2)
  receivePackage(o,parcels[0],'企业',12)
  assert.equal(state(o.lines[0]),'returned')
  assert.equal(state(o.lines[1]),same?'returned':'returning')
  assert.deepEqual(mergeOrders([],[o]),[o])
 }
 const o=create()
 dispatch(o,hand,10)
 act(o,0,'inspect',fail)
 act(o,0,'return',giveBack)
 assert.equal(state(o.lines[0]),'returned')
 assert.equal(pendingPackages(o).length,0)
 assert.throws(()=>act(o,0,'receive',{staff:'企业'}))
})

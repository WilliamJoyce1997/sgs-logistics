import test from 'node:test'
import assert from 'node:assert/strict'
import {quote,packages,itemPriceText,inspectionItems} from '../shared/pricing.mjs'

test('基准价“免费、未知、异常”区分，禁止跨类或无效报价',()=>{
 assert.equal(itemPriceText(inspectionItems.find(x=>x.id==='quality-11')),'0.00')
 assert.throws(()=>quote({businessType:'quality',itemIds:['quality-12']}),/暂无有效价格/)
 assert.throws(()=>quote({businessType:'quality',itemIds:['meter-1']}),/当前业务/)
 assert.throws(()=>quote({businessType:'quality',itemIds:['quality-1'],packageId:'quality-basic'}),/一个套餐/)
})
test('政策隐藏不改变计价，基础套餐叠加、专项套餐互斥',()=>{
 const input={businessType:'quality',packageId:'quality-basic'}
 const hidden=quote(input,{},'2026-12-25')
 const shown=quote(input,{'demo-quality':true},'2026-12-25')
 assert.equal(hidden.total,shown.total)
 assert.equal(hidden.policyVisible,false)
 assert.equal(shown.policyVisible,true)
 assert.equal(shown.policyApplied,true)
 assert.equal(quote({...input,packageId:'quality-plus'},{},'2026-12-25').policyApplied,false)
 assert.equal(shown.itemIds.length,packages[0].itemIds.length)
})
test('四种报告费用组合及单次快递费用',()=>{
 const totals=[]
 for(const language of ['zh','en'])for(const medium of ['digital','paper']){
  const result=quote({businessType:'meter',itemIds:['meter-1'],quantity:2,report:{language,medium,copies:2,delivery:'mail'}},{},'2026-12-25')
  totals.push(result.languageFee+result.printFee+result.deliveryFee)
 }
 assert.deepEqual(totals,[0,76,70,146])
})

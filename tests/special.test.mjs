import test from 'node:test'
import assert from 'node:assert/strict'
import {addEvent,canApply,demoEvents,devices,identities,nextApplication,scopedDevices,stages} from '../shared/special.mjs'

test('七类身份、设备范围、九阶段及重复维保',()=>{
 assert.equal(identities.length,7)
 assert.equal(new Set(demoEvents.map(x=>x.stage)).size,stages.length)
 assert.equal(scopedDevices('insurer').length,1)
 const values={stage:'维护',date:'2027-01-01',description:'复查',status:'在用'}
 const event=addEvent('maintainer',devices[0],values,demoEvents)
 assert.equal(event.stage,'维护')
 assert.throws(()=>addEvent('insurer',devices[0],values,demoEvents),/无权/)
 assert.throws(()=>addEvent('owner',devices[1],{...values,stage:'报废'},demoEvents),/已报废/)
})
test('报检操作按身份和设备状态执行',()=>{
 assert.equal(canApply('owner',devices[0]),true)
 assert.equal(canApply('owner',devices[1]),false)
 assert.equal(canApply('insurer',devices[0]),false)
 assert.equal(nextApplication('inspector','待受理'),'待检验')
 assert.equal(nextApplication('inspector','待检验'),'已检验')
 assert.equal(nextApplication('owner','待检验'),null)
})

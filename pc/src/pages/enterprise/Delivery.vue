<script setup>
import {ref,computed,onUnmounted,reactive} from 'vue'
import {Truck,X} from '@lucide/vue'
import {carriers} from '../../../../shared/carriers.mjs'
import {pendingPackages} from '../../../../shared/flow.mjs'
import ReturnConfirmation from './ReturnConfirmation.vue'
import {orders,send,watchOrders,today} from '../../../../shared/orders'
import {describe,ways} from '../../../../shared/flow.mjs'
import Receipt from '../../../../shared/Receipt.vue'
const props=defineProps({orderKey:String,inline:Boolean,autoOnly:Boolean})
const record=ref(orders().find(x=>x.key===props.orderKey))
const refresh=()=>record.value=orders().find(x=>x.key===props.orderKey)
onUnmounted(watchOrders(refresh))
const open=ref(false),error=ref('')
const parcels=computed(()=>record.value?pendingPackages(record.value):[])
const f=reactive({})
function start(){
 refresh()
 const o=record.value
 Object.assign(f,{contact:o.contact||o.entrustLinkName||'',phone:o.phone||o.entrustLinkPhone||'',method:'mail',carrier:'',otherCarrier:'',tracking:'',eta:today(),note:''})
 error.value='';open.value=true
}
function submit(){
 try{
  if(f.method==='hand'&&f.eta<today())throw Error('预计送达日期不能早于今天')
  send(props.orderKey,{...f,carrier:f.carrier==='other'?f.otherCarrier:f.carrier});refresh();error.value=''
 }catch(e){error.value=e.message}
}
defineExpose({start})
</script>
<template>
<div v-if="record?.lines" class="my-1 text-left text-[11px]">
 <template v-if="inline"><ReturnConfirmation :order="record"/><Receipt :order="record"/></template>
 <button v-if="!autoOnly && (!inline||!record.dispatch)" type="button" class="inline-flex items-center gap-1 rounded-[3px] bg-brand-soft px-2 py-1 font-medium text-brand hover:bg-brand-mist" @click.stop="start">
  <Truck :size="13"/>{{record.dispatch?ways[record.dispatch.method]+' · '+describe(record):'待送检 · 选择送检方式'}}
 </button>
 <button v-if="parcels.length && !inline && !autoOnly" type="button" class="ml-2 text-brand underline" @click.stop="start">签收退件</button>
 <Teleport to="body">
  <div v-if="open" class="fixed inset-0 z-[150] flex justify-end text-[12px] text-ink" @keydown.esc="open=false">
   <div class="absolute inset-0 bg-black/30" @click="open=false"/>
   <aside role="dialog" aria-label="送检物流" class="relative flex h-full w-full max-w-[540px] flex-col bg-white shadow-xl">
    <div class="flex items-center justify-between border-b border-brand-line px-5 py-4">
     <h3 class="font-serif text-[16px] font-bold">{{record.dispatch?'物流详情':'选择送检方式'}}</h3>
     <button aria-label="关闭物流" @click="open=false"><X :size="16"/></button>
    </div>
    <div class="flex-1 overflow-y-auto p-5">
     <form v-if="!record.dispatch" class="delivery" @submit.prevent="submit">
      <p class="mb-4 text-ink-soft">委托已提交。请核对本批送检物品，实物到院后由工作人员初检。</p>
      <div class="grid grid-cols-2 gap-3">
       <label v-for="(label,k) in ways" :key="k" class="cursor-pointer rounded-card border p-3" :class="f.method===k?'border-brand bg-brand-soft text-brand':'border-brand-line'">
        <input v-model="f.method" type="radio" name="method" :value="k" class="mr-1 accent-brand">{{label}}
       </label>
       <label>送检人 *<input name="contact" v-model.trim="f.contact" required maxlength="30"></label>
       <label>联系电话 *<input name="phone" v-model.trim="f.phone" required maxlength="18"></label>
       <template v-if="f.method==='mail'">
        <label>快递公司 *
         <select v-model="f.carrier" required aria-label="快递公司">
          <option value="" disabled>请选择快递公司</option>
          <option v-for="name in carriers" :key="name" :value="name">{{name==='顺丰速运'?'顺丰速运（顺丰快递）':name}}</option>
          <option value="other">其他物流公司</option>
         </select>
        </label>
        <label>快递单号 *<input v-model.trim="f.tracking" required placeholder="寄件运单号" maxlength="40"></label>
        <label v-if="f.carrier==='other'" class="col-span-2">物流公司名称 *<input v-model.trim="f.otherCarrier" required placeholder="填写物流公司名称" maxlength="24"></label>
       </template>
       <label v-else class="col-span-2">预计送达日期 *<input v-model="f.eta" type="date" :min="today()" required></label>
       <label class="col-span-2">送检备注<input v-model.trim="f.note" maxlength="200" placeholder="运输或存放注意事项"></label>
      </div>
      <p role="alert" class="mt-2 text-brand">{{error}}</p>
      <button type="submit" class="my-4 rounded-[3px] bg-brand px-5 py-2 text-white hover:bg-brand-dark">确认送检</button>
     </form>
     <ReturnConfirmation :order="record"/>
     <Receipt :order="record"/>
    </div>
    <footer class="flex justify-between border-t border-brand-line p-4">
     <a class="text-brand" href="./admin/#/business/inspect" target="_blank" rel="noopener">院方收件初检演示 ↗</a>
     <button @click="open=false">{{record.dispatch?'完成':'稍后登记'}}</button>
    </footer>
   </aside>
  </div>
 </Teleport>
</div>
</template>
<style scoped>
.delivery select,.delivery input:not([type=radio]){background:white;display:block;width:100%;margin-top:5px;padding:8px;border:1px solid #ead7d3;border-radius:3px;outline-color:#8a1c24}
</style>

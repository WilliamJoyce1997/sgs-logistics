<script setup>
import {computed,ref} from 'vue'
import {useEnterpriseAuth} from '../../composables/useEnterpriseAuth'
import {pendingPackages} from '../../../../shared/flow.mjs'
import {confirmReturn} from '../../../../shared/orders'
const {user}=useEnterpriseAuth()
const props=defineProps({order:Object})
const parcels=computed(()=>pendingPackages(props.order))
const confirming=ref(null),receiptError=ref('')
function receive(parcel){
 try{
  if(!user.value)throw Error('请先登录企业账号')
  confirmReturn(props.order.key,parcel,user.value.nickname||user.value.username)
  confirming.value=null
  receiptError.value=''
 }catch(e){receiptError.value=e.message}
}
</script>

<template>
 <section v-for="parcel in parcels" :key="parcel.key" class="mb-3 rounded-card border border-brand-line bg-brand-soft p-3 text-left text-[12px] text-ink">
  <div class="mb-1 flex flex-wrap items-center justify-between gap-2">
   <strong>退件待签收</strong>
   <span>{{parcel.carrier}} · {{parcel.tracking}}</span>
  </div>
  <p v-for="l in parcel.lines" :key="l.id" class="text-ink-soft">{{l.name}}　{{l.code}}　{{l.qty}}</p>
  <div class="mt-2 flex flex-wrap items-center gap-3">
   <template v-if="confirming?.key===parcel.key">
    <p class="w-full">已收到并核对包裹内的全部物品吗？确认后将标记为已退回。</p>
    <button type="button" class="rounded-[3px] bg-brand px-3 py-1.5 text-white" @click="receive(confirming)">确认已收到</button>
    <button type="button" class="text-ink-soft" @click="confirming=null;receiptError=''">尚未收到</button>
    <p v-if="receiptError" role="alert" class="text-brand">{{receiptError}}</p>
   </template>
   <button v-else type="button" class="rounded-[3px] bg-brand px-3 py-1.5 text-white" @click="confirming=parcel;receiptError=''">确认收到退件</button>
  </div>
 </section>
</template>

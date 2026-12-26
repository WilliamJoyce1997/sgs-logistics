<script setup lang="ts">
import { computed, ref } from 'vue'
import BaseModal from '../../../components/quote/BaseModal.vue'
import {history,reuse} from '../../../../../shared/enterprise-demo.js'
const props=defineProps<{kind:'meter'|'quality'}>()
const emit=defineEmits<{apply:[ReturnType<typeof reuse>]}>()
const open=ref(false),keyword=ref(''),from=ref(''),to=ref(''),page=ref(1),selected=ref(''),error=ref('')
const rows=computed(()=>open.value?history(props.kind).filter(x=>[x.no,x.summary].join(' ').includes(keyword.value.trim())&&(!from.value||x.date>=from.value)&&(!to.value||x.date<=to.value)):[])
const visible=computed(()=>rows.value.slice((page.value-1)*6,page.value*6))
const preview=computed(()=>rows.value.find(x=>x.key===selected.value))
function apply(){
 try{emit('apply',reuse(props.kind,selected.value));open.value=false}
 catch(e){error.value=(e as Error).message}
}
</script>
<template>
 <button class="rounded-sm border border-brand-line px-3 py-1.5 text-brand" @click="open=true; page=1; selected='';error=''">从历史委托带入</button>
 <BaseModal :open="open" title="从历史委托带入" @close="open=false">
  <div class="space-y-2 p-3 text-xs">
   <input v-model="keyword" placeholder="委托编号、样品或器具" class="border border-brand-line p-2" @input="page=1">
   <label> 起期 <input v-model="from" type="date" @change="page=1"></label><label> 止期 <input v-model="to" type="date" @change="page=1"></label>
   <div v-for="row in visible" :key="row.key" class="border-b border-brand-line p-2"><label><input v-model="selected" type="radio" :value="row.key"> {{row.no}} · {{row.summary}} · {{row.date}}</label></div>
   <p v-if="!rows.length">没有符合条件的历史记录</p>
   <div class="flex gap-4"><button :disabled="page<=1" @click="page--">上一页</button><button :disabled="page*6>=rows.length" @click="page++">下一页</button></div>
   <p v-if="preview">预览 · {{preview.summary}}。带入后请核对样品、器具和当前报价。</p>
   <p v-if="error" role="alert">{{error}}</p>
   <button :disabled="!preview" class="bg-brand px-3 py-2 text-white disabled:opacity-50" @click="apply">选择并带入</button>
  </div>
 </BaseModal>
</template>

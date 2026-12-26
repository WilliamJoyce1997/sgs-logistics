<script setup lang="ts">
import {ref,onBeforeUnmount} from 'vue'
const props=defineProps<{company:string;identity:string}>()
defineEmits<{back:[]}>()
const state=ref('idle')
let timer:ReturnType<typeof setTimeout>|undefined
function open(){
 state.value='loading'
 timer=setTimeout(()=>{state.value='error'},420)
}
onBeforeUnmount(()=>clearTimeout(timer))
</script>
<template>
 <div class="space-y-3 rounded-sm border border-brand-line bg-white p-4 text-xs">
  <h2 class="font-bold">院方设备子应用</h2>
  <p>当前单位 {{props.company}} · {{props.identity}}</p>
  <p>子应用地址与单点登录配置等待院方提供。</p>
  <p v-if="state==='loading'" role="status">正在检查设备子应用配置…</p>
  <p v-if="state==='error'" role="alert">加载失败。当前演示环境未配置院方设备子应用。</p>
  <button v-if="state!=='loading'" class="mr-4 bg-brand px-3 py-2 text-white" @click="open">{{state==='error'?'重试':'打开院方设备子应用'}}</button>
  <button class="text-brand" @click="$emit('back')">返回主应用</button>
 </div>
</template>

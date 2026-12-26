<script setup>
import {stages,state,ways,time,checks,eventLabel} from './flow.mjs'
import {download} from './orders'
defineProps({order:Object})
function print(event){
 const copy=event.currentTarget.closest('.shipment').cloneNode(true)
 copy.querySelectorAll('button').forEach(b=>b.remove())
 copy.classList.add('print-copy')
 document.body.append(copy)
 try{window.print()}finally{copy.remove()}
}
</script>
<template>
<section v-if="order?.lines" class="shipment">
 <header><b>送检物流 · {{order.projectNo}}</b><span><button @click="download([order])">导出此单</button><button @click="print">打印</button></span></header>
 <div>{{order.entrustName || order.companyName}} · {{order.kind==='meter'?'计量委托':'质检委托'}} {{order.sampleNo}}</div>
 <div v-if="order.projectName">{{order.projectName}}　{{order.sampleBatchNo}}</div>
 <div v-if="order.dispatch" class="way">
  <b>{{ways[order.dispatch.method]}}</b>　{{order.dispatch.contact}} · {{order.dispatch.phone}}
  <div v-if="order.dispatch.tracking">{{order.dispatch.carrier}}　{{order.dispatch.tracking}}</div>
  <div v-else>预计到院 {{order.dispatch.eta}}</div>
  {{order.dispatch.note}}
 </div>
 <article v-for="l in order.lines" :key="l.id">
  <header><strong>{{l.name}} · {{l.qty}}</strong><b :class="state(l)">{{stages[state(l)]}}</b></header>
  <div v-if="state(l)==='returning'" class="returning">退件运输中 · 待企业签收</div>
  <div>{{l.code}}　{{l.spec}}</div>
  <div class="step" v-for="e in l.events" :key="e.stage">
   <strong>{{eventLabel(e)}}</strong>　{{time(e.at)}} · {{e.staff}}
   <div v-if="e.results" class="checks"><span v-for="(label,i) in checks(order.kind)" :key="label" :class="{refused:e.results[i]==='bad'}">{{label}} · {{e.results[i]==='ok'?'正常':'异常'}}</span></div>
   <div v-if="e.reason">初检说明 · {{e.reason}}</div>
   <img v-if="e.photo" :src="e.photo" alt="现场初检照片">
   <div v-if="e.location">{{e.number}} · 库位 {{e.location}}</div>
   <div v-if="e.back">{{e.back==='mail'?'快递寄回':'现场交还'}}　{{e.recipient}}　{{e.phone}}　{{e.carrier}} {{e.tracking}}</div>
   <div v-if="e.note">{{e.note}}</div>
  </div>
 </article>
</section>
</template>
<style scoped>
.shipment{font:12px/1.8 'Microsoft YaHei',sans-serif;color:#67574f;overflow-wrap:anywhere;text-align:left}
header{display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap}
b,button{color:#8a1c24}button{margin-left:12px}button:hover{text-decoration:underline}
.way,article{margin-top:10px;padding:10px 14px;border-radius:5px;background:#fbf7f4;border:1px solid #f1e4dc}article{background:white}
.returning{color:#a35a0a}strong{color:#322722}.accepted,.stored{color:#167654}.refused,.returned{color:#b53724}
.step{border-left:2px solid #ddc8ba;padding-left:10px;margin:10px 0 2px}
.checks{display:grid;grid-template-columns:1fr 1fr;gap:4px}
img{max-height:150px;margin:6px 0}
.print-copy{display:none}
@media print{
 :global(body > *:not(.print-copy)){display:none!important}
 .print-copy{display:block}
 article,.step{break-inside:avoid}
}
</style>

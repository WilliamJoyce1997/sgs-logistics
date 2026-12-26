<script setup lang="ts">
import {computed,onMounted,onUnmounted,ref,watch} from 'vue'
import {businessNames} from '../../../shared/catalog.mjs'
import {inspectionItems,packages,defaultReport,itemPriceText,money} from '../../../shared/pricing.mjs'
import {getQuote,onDemoChange,type Quote,type QuoteInput} from '../api/demo'
import ReportOptions from './ReportOptions.vue'

const props=defineProps<{business?:string;productId?:number;recommended?:{standardId:string;status?:string;checkedDefault?:string;sort?:number}[];itemFilter?:string[]}>()
const emit=defineEmits<{change:[QuoteInput,Quote|null]}>()
const business=ref(props.business||'quality'), packageId=ref(''), selected=ref<string[]>([])
const report=ref({...defaultReport}), quantity=ref(1), search=ref(''), page=ref(1), refresh=ref(0)
const allowedPackages=computed(()=>packages.filter(p=>p.businessType===business.value&&(!props.productId||props.recommended?.some(r=>r.standardId===p.id&&r.status==='0'))).sort((a,b)=>(props.recommended?.find(r=>r.standardId===a.id)?.sort??0)-(props.recommended?.find(r=>r.standardId===b.id)?.sort??0)))
const selectedPackage=computed(()=>allowedPackages.value.find(x=>x.id===packageId.value))
const items=computed(()=>inspectionItems.filter(i=>i.businessType===business.value&&(selectedPackage.value?selectedPackage.value.itemIds.includes(i.id):(!props.itemFilter?.length||props.itemFilter.includes(i.id))&&[i.standItemName,i.standItemCode].join(' ').toLowerCase().includes(search.value.trim().toLowerCase()))))
const visible=computed(()=>items.value.slice((page.value-1)*6,page.value*6))
const input=computed<QuoteInput>(()=>({businessType:business.value,productId:props.productId,packageId:packageId.value||undefined,itemIds:packageId.value?[]:[...selected.value],quantity:quantity.value,report:{...report.value}}))
const result=computed(()=>{void refresh.value;try{return {quote:getQuote(input.value),error:''}}catch(e){return {quote:null,error:(e as Error).message}}})
watch([()=>props.business,()=>props.productId],()=>{business.value=props.business||'quality';selected.value=[];packageId.value='';page.value=1})
watch(allowedPackages,rows=>{if(packageId.value&&!rows.some(x=>x.id===packageId.value)) packageId.value=''}, {immediate:true})
watch(()=>props.recommended,rows=>{const chosen=rows?.find(x=>x.status==='0'&&x.checkedDefault==='1');if(chosen&&allowedPackages.value.some(x=>x.id===chosen.standardId))packageId.value=chosen.standardId},{immediate:true})
watch(business,()=>{packageId.value='';selected.value=[];search.value='';page.value=1})
watch([packageId,search],()=>{page.value=1})
watch([input,result],()=>emit('change',input.value,result.value.quote),{immediate:true})
let unsubscribe: (()=>void)|undefined
onMounted(()=>{unsubscribe=onDemoChange(()=>refresh.value++)})
onUnmounted(()=>unsubscribe?.())
</script>
<template>
 <div class="space-y-3 text-[12px]">
  <p class="text-ink-soft">演示价格 · 计量单位、优惠及费用参数以院方正式接口为准。</p>
  <label v-if="!props.business" class="flex items-center gap-2">业务类别 <select v-model="business" class="border border-brand-line p-2"><option v-for="(name,key) in businessNames" :key="key" :value="key">{{name}}</option></select></label>
  <fieldset class="flex flex-wrap gap-3 border-b border-brand-line pb-2">
   <legend class="mb-2 font-medium">推荐套餐</legend>
   <label><input v-model="packageId" type="radio" value=""> 自选检测项目</label>
   <label v-for="p in allowedPackages" :key="p.id"><input v-model="packageId" type="radio" :value="p.id"> {{p.packageName}} {{money(p.salePrice)}}</label>
  </fieldset>
  <p v-if="selectedPackage">{{selectedPackage.number}} · {{selectedPackage.version}} · 原价 {{money(selectedPackage.originalPrice)}} · 固定项目</p>
  <input v-else v-model="search" type="search" placeholder="项目名称或编码" class="w-full border border-brand-line p-2">
  <table class="w-full text-left">
   <thead class="bg-brand-soft/30"><tr><th class="p-2">检测项目</th><th class="p-2">基准价(元)</th></tr></thead>
   <tbody><tr v-for="i in visible" :key="i.id" class="border-b border-brand-line"><td class="p-2"><label><input v-if="!selectedPackage" v-model="selected" type="checkbox" :value="i.id"> {{i.standItemName}} <small>{{i.standItemCode}}</small></label></td><td class="p-2">{{itemPriceText(i)}}</td></tr></tbody>
  </table>
  <p v-if="!items.length">没有匹配的项目</p>
  <div v-if="items.length>6" class="flex gap-3"><button :disabled="page<=1" @click="page--">上一页</button><span>{{page}} / {{Math.ceil(items.length/6)}}</span><button :disabled="page*6>=items.length" @click="page++">下一页</button></div>
  <label>检测数量 <input v-model.number="quantity" type="number" min="1" max="99" class="w-16 border border-brand-line p-1"></label>
  <ReportOptions v-model="report"/>
  <dl v-if="result.quote" class="grid grid-cols-2 gap-1 rounded-sm bg-brand-soft/30 p-3">
   <dt>检测项目基准价合计</dt><dd>{{money(result.quote.base)}}</dd>
   <dt v-if="result.quote.packageDiscount">套餐优惠</dt><dd v-if="result.quote.packageDiscount">−{{money(result.quote.packageDiscount)}}</dd>
   <dt v-if="result.quote.policyVisible">{{result.quote.policyName}}</dt><dd v-if="result.quote.policyVisible">{{result.quote.policyApplied?'−'+money(result.quote.policyDiscount):'本套餐不叠加'}}</dd>
   <dt>报告语言费</dt><dd>{{money(result.quote.languageFee)}}</dd><dt>打印费</dt><dd>{{money(result.quote.printFee)}}</dd><dt>快递费</dt><dd>{{money(result.quote.deliveryFee)}}</dd>
   <dt class="font-bold">演示合计</dt><dd class="font-bold text-brand">{{money(result.quote.total)}}</dd>
  </dl>
  <p v-else role="status" class="text-brand">{{result.error}}</p>
 </div>
</template>

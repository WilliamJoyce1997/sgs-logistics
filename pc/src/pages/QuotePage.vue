<script setup lang="ts">
import {ref,computed} from 'vue'
import PageHero from '../components/PageHero.vue'
import AppLink from '../components/AppLink.vue'
import InspectionQuote from '../components/InspectionQuote.vue'
import {saveDemo,type Quote,type QuoteInput} from '../api/demo'
const current=ref<QuoteInput>(), result=ref<Quote|null>(null)
function update(input:QuoteInput,quote:Quote|null){current.value=input;result.value=quote}
const destination=computed(()=>current.value?.businessType==='meter'?'/enterprise/report/meter':current.value?.businessType==='special'?'/enterprise/special':'/enterprise/report/quality')
function prepare(){if(current.value&&result.value)saveDemo('quoteHandoff',{input:current.value,result:result.value})}
</script>
<template>
 <PageHero title="价格查询" kicker="PRICE QUERY" desc="按业务类别查询检测项目、标准套餐和报告费用。" :crumbs="[{label:'首页',href:'/'},{label:'价格查询'}]"/>
 <section class="site-container py-8">
  <div class="max-w-4xl rounded-sm border border-brand-line bg-white p-5">
   <InspectionQuote @change="update"/>
   <AppLink v-if="result" :href="destination" class="mt-4 inline-block bg-brand px-4 py-2 text-white" @click="prepare">前往{{current?.businessType==='special'?'特检业务':'对应委托业务'}}</AppLink>
  </div>
 </section>
</template>

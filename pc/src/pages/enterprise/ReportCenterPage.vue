<script setup lang="ts">
import {computed,ref,watch} from 'vue'
import {useRoute} from 'vue-router'
import {reportList,downloadDemo} from '../../../../shared/enterprise-demo.js'
const route=useRoute()
const keyword=ref(String(route.query.no||'')),kind=ref(''),status=ref(''),page=ref(1)
const names: Record<string,string>={issued:'已出具',pending:'未出具',unavailable:'暂不可下载',expired:'已失效'}
const rows=computed(()=>reportList().filter(x=>(!kind.value||x.kind===kind.value)&&(!status.value||x.status===status.value)&&[x.number,x.projectNo,x.name].join(' ').includes(keyword.value.trim())))
const detail=ref<ReturnType<typeof reportList>[number]>()
watch([keyword,kind,status],()=>page.value=1)
function download(row:ReturnType<typeof reportList>[number]){
 if(row.status==='issued'&&row.medium==='电子报告')downloadDemo(row.number,'报告编号 '+row.number+'\n关联委托 '+row.projectNo+'\n对象 '+row.name+'\n语言 '+row.language+'\n本文件不含正式检测结论。')
}
</script>
<template>
 <section class="space-y-4 text-xs">
  <h1 class="font-serif text-xl font-bold">检测报告</h1>
  <p>查看本企业委托关联的演示报告及签发状态。</p>
  <div class="flex flex-wrap gap-3">
   <input v-model="keyword" placeholder="报告编号、委托编号或名称" class="border border-brand-line p-2">
   <select v-model="kind" aria-label="检测业务" class="border border-brand-line p-2"><option value="">全部业务</option><option value="quality">质检业务</option><option value="meter">计量业务</option></select>
   <select v-model="status" aria-label="报告状态" class="border border-brand-line p-2"><option value="">全部状态</option><option v-for="(name,key) in names" :key="key" :value="key">{{name}}</option></select>
  </div>
  <div class="overflow-x-auto rounded-sm border border-brand-line bg-white">
   <table class="w-full text-left"><thead class="bg-brand-soft/30"><tr><th v-for="label in ['报告编号','委托编号','业务','对象','出具时间','语言 / 介质','状态','操作']" :key="label" class="p-3">{{label}}</th></tr></thead>
   <tbody><tr v-for="row in rows.slice((page-1)*8,page*8)" :key="row.id" class="border-t border-brand-line"><td class="p-3">{{row.number}}</td><td>{{row.projectNo}}</td><td>{{row.kind==='meter'?'计量':'质检'}}</td><td>{{row.name}}</td><td>{{row.issuedAt||'—'}}</td><td>{{row.language}} / {{row.medium}}</td><td>{{names[row.status]}}</td><td><button class="mr-2 text-brand" @click="detail=row">详情</button><button v-if="row.status==='issued'&&row.medium==='电子报告'" class="text-brand" @click="download(row)">下载</button></td></tr></tbody></table>
   <p v-if="!rows.length" class="p-4">没有符合条件的报告</p>
  </div>
  <div class="flex gap-3"><button :disabled="page<=1" @click="page--">上一页</button><span>共 {{rows.length}} 条</span><button :disabled="page*8>=rows.length" @click="page++">下一页</button></div>
  <article v-if="detail" class="border border-brand-line bg-white p-4" aria-label="报告详情"><h2 class="mb-2 font-bold">报告详情 · {{detail.number}}</h2><p>委托 {{detail.projectNo}} · {{detail.name}} · {{detail.issuedAt||'尚未出具'}} · {{detail.language}} · {{detail.medium}} · {{names[detail.status]}}</p><p v-if="detail.status!=='issued'">当前状态不支持下载。</p><button class="mt-2 text-brand" @click="detail=undefined">关闭详情</button></article>
 </section>
</template>

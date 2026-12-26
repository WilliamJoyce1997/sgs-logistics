<script setup>
import {ref,onUnmounted,computed} from 'vue'
import {orders,watchOrders,download,importFile,examples,change} from './orders'
import {state,describe} from './flow.mjs'
const props=defineProps({admin:Boolean})
const all=ref(orders()),expanded=ref(false),filter=ref(''),msg=ref('')
onUnmounted(watchOrders(()=>all.value=orders()))
const groups=computed(()=>[
 ['待送检',['waiting'],''],['待收件初检',['hand','mail'],'inspect'],['待入库',['accepted'],'store'],['待退回',['refused'],'return'],[props.admin?'待企业签收':'待签收退件',['returning'],'return'],['已入库',['stored'],'store'],['已退回',['returned'],'return']
].filter(g=>!props.admin||g[2]).map(([title,steps,route])=>({title,steps,route,count:all.value.flatMap(o=>o.lines||[]).filter(l=>steps.includes(state(l))).length})))
const matches=computed(()=>all.value.filter(o=>(!props.admin||o.dispatch)&&o.lines?.some(l=>!filter.value||filter.value.includes(state(l)))))
async function load(e){
 try{await importFile(e.target.files[0]);msg.value='已合并委托记录'}catch(err){msg.value=err.message}
 e.target.value=''
}
function demo(){
 try{
 const active=all.value.some(o=>o.demo)
 if(active&&!confirm('移除两端示例委托及其流转记录？自行提交的委托会保留。'))return
 change(l=>active?l.splice(0,l.length,...l.filter(o=>!o.demo)):l.push(...examples()))
 }catch(e){msg.value=e.message}
}
</script>
<template>
<section :class="admin?'page-card p-5':'rounded-card border border-brand-line bg-white p-5 shadow-card'">
 <div class="flex flex-wrap items-center justify-between gap-2">
  <b class="text-sm">送检物流</b>
  <div class="text-xs text-ink-soft">
   <a v-if="!admin" href="./admin/#/business/inspect" target="_blank" rel="noopener" class="mr-4 text-brand">院方演示 ↗</a>
   <button @click="expanded=!expanded;filter=''">本地记录与交接 {{expanded?'−':'＋'}}</button>
  </div>
 </div>
 <div class="mt-4 flex flex-wrap gap-3">
  <button v-for="g in groups" :key="g.title" class="flex flex-1 items-center justify-between gap-2 whitespace-nowrap rounded border border-brand-line bg-brand-soft px-3 py-2 text-xs text-ink-soft hover:text-brand"
    @click="admin?$router.push('/business/'+g.route+'?status='+g.steps.join(',')):(filter=g.steps,expanded=true)">
    {{g.title}} <strong class="text-lg text-brand">{{g.count}}</strong>
  </button>
 </div>
 <div v-if="expanded" class="mt-3 text-xs">
  <p>演示记录仅保存在当前浏览器，按器具或样品行统计。跨设备请导出后手动导入。文件包含委托及签名，请仅使用虚构信息。</p>
  <div class="my-3 flex flex-wrap gap-4 text-brand"><button @click="download(all)">导出全部送检单</button>
   <label class="cursor-pointer">导入记录<input hidden type="file" accept=".json" @change="load"></label>
   <button @click="demo">{{all.some(o=>o.demo)?'移除':'添加'}}示例委托</button>
   <button @click="filter=''">全部记录</button>{{msg}}
  </div>
  <div v-for="o in matches" :key="o.key" class="flex flex-wrap justify-between gap-2 border-t border-brand-line py-2">
   <span>{{o.demo?'示例 · ':''}}{{o.projectNo}}　{{o.lines.map(l=>l.name).join('、')}}</span>
   <RouterLink class="text-brand" :to="admin?'/business/inspect?keyword='+encodeURIComponent(o.projectNo):'/enterprise/report/'+o.kind+'?ticket='+encodeURIComponent(o.sampleNo||o.projectNo)">{{describe(o)}} ›</RouterLink>
  </div>
  <p v-if="!matches.length">暂无对应送检单</p>
 </div>
</section>
</template>

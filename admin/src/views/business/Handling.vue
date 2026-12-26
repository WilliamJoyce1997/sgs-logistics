<script setup>
import {ref,computed,reactive,onUnmounted,watch} from 'vue'
import {useRoute,useRouter} from 'vue-router'
import {ElMessage} from 'element-plus'
import {useUserStore} from '@/stores/user'
import {orders,act,watchOrders} from '../../../../shared/orders'
import {carriers} from '../../../../shared/carriers.mjs'
import {stages,state,ways,checks,time,eventLabel} from '../../../../shared/flow.mjs'
import Receipt from '../../../../shared/Receipt.vue'
const props=defineProps({mode:String})
const route=useRoute(),router=useRouter(),store=useUserStore()
const titles={inspect:'收件初检',store:'入库管理',return:'退回管理'}
const stagesByPage={inspect:['mail','hand','accepted','refused','stored','returning','returned'],store:['accepted','stored'],return:['refused','returning','returned']}
const rows=ref(orders()),query=ref(''),status=ref(''),method=ref(''),page=ref(1)
const refresh=()=>rows.value=orders()
onUnmounted(watchOrders(refresh))
function reset(){query.value='';status.value='';method.value='';page.value=1}
watch(()=>route.fullPath,()=>{reset();query.value=String(route.query.keyword||'');status.value=String(route.query.status||'')},{immediate:true})
watch([query,status,method],()=>page.value=1)
const items=computed(()=>rows.value.filter(o=>o.dispatch).flatMap(o=>o.lines.map(l=>({o,l,k:state(l),last:l.events.at(-1)}))).filter(({o,l,k,last})=>
 (status.value?status.value.split(','):stagesByPage[props.mode]).includes(k)&&(!method.value||o.dispatch.method===method.value)&&
 [o.projectNo,o.sampleNo,o.entrustName||o.companyName,l.name,l.code,o.dispatch.tracking,o.dispatch.contact,l.events[2]?.tracking,l.events[2]?.carrier,last.tracking,last.location,last.number].join(' ').toLowerCase().includes(query.value.trim().toLowerCase())
).sort((a,b)=>b.last.at-a.last.at))
watch(items,x=>page.value=Math.min(page.value,Math.max(1,Math.ceil(x.length/10))))
const logOpen=ref(false)
const history=computed(()=>items.value.flatMap(({o,l})=>l.events.map(event=>({o,l,event}))).sort((a,b)=>b.event.at-a.event.at))
const visible=ref(false),focus=ref(null),operation=ref(''),form=reactive({}),loading=ref(false)
const selected=computed(()=>rows.value.find(o=>o.key===focus.value?.o.key))
const labels={inspect:'收件初检',store:'登记入库',return:'办理退回',detail:'物流详情'}
const ready=computed(()=>form.results?.every(Boolean)),bad=computed(()=>form.results?.includes('bad'))
function open(item,mode){
 focus.value=item;operation.value=mode
 Object.assign(form,{staff:store.info?.nickname||'收件员',results:['','','',''],reason:'',photo:'',location:'',note:'',back:item.o.dispatch.method,phone:item.o.dispatch.phone,recipient:item.o.dispatch.contact,carrier:'',tracking:''})
 visible.value=true
}
function submit(){
 const {o,l}=focus.value
 try{
  act(o.key,l.id,operation.value,form)
  visible.value=false
  ElMessage.success(operation.value==='inspect'?(bad.value?'已拒收，请办理退回':'已正式接收，请登记入库'):operation.value==='store'?'已入库':form.back==='mail'?'已寄出，等待企业签收':'已现场交还')
 }catch(err){ElMessage.error(err.message)}
}
async function picture(event){
 const file=event.target.files[0]
 if(!file)return
 loading.value=true
 try{
  if(file.size>10000000)throw Error('照片过大，请选择 10 MB 以内图片')
  const bitmap=await createImageBitmap(file),scale=Math.min(1,900/Math.max(bitmap.width,bitmap.height))
  const canvas=document.createElement('canvas')
  canvas.width=bitmap.width*scale;canvas.height=bitmap.height*scale
  canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close()
  const photo=canvas.toDataURL('image/jpeg',.68)
  if(photo.length>=300000)throw Error('照片过大，请缩小后重试')
  form.photo=photo
 }catch(err){ElMessage.error(err.message)}finally{loading.value=false;event.target.value=''}
}
</script>
<template>
<div class="space-y-4">
 <section class="page-card p-4">
  <div class="mb-4 flex items-center justify-between"><h2 class="font-semibold">{{titles[mode]}}</h2><span class="text-xs text-ink-soft">静态演示 · 按器具 / 样品逐项处理</span></div>
  <el-form inline @submit.prevent>
   <el-form-item label="查询"><el-input v-model="query" style="width:280px" clearable placeholder="委托、样品、企业、运单号或库位"/></el-form-item>
   <el-form-item label="送检方式"><el-select v-model="method" clearable placeholder="全部" style="width:130px"><el-option v-for="(v,k) in ways" :key="k" :label="v" :value="k"/></el-select></el-form-item>
   <el-form-item label="状态"><el-select v-model="status" clearable placeholder="全部" style="width:158px">
    <el-option v-if="mode==='inspect'" label="待收件初检" value="hand,mail"/>
    <el-option v-for="k in stagesByPage[mode]" :key="k" :label="k==='returning'?'运输中（退回）':k==='mail'?'运输中（送检）':stages[k]"  :value="k"/>
   </el-select></el-form-item>
   <el-button @click="reset">重置</el-button>
   <el-button @click="logOpen=true">流转记录</el-button>
  </el-form>
 </section>
 <section class="page-card p-4">
 <el-table :data="items.slice((page-1)*10,page*10)" row-key="l.id" stripe empty-text="暂无符合条件的送检物品">
  <el-table-column label="委托 / 送检方" min-width="178"><template #default="{row:r}"><b>{{r.o.projectNo}}</b> {{r.o.demo?'示例':''}}<p class="text-xs">{{r.o.entrustName||r.o.companyName}}</p></template></el-table-column>
  <el-table-column label="器具 / 样品" min-width="162"><template #default="{row:r}">{{r.l.name}} · {{r.l.qty}}<p class="text-xs">{{r.l.code}}　{{r.l.spec}}</p></template></el-table-column>
  <el-table-column label="送检方式" min-width="160"><template #default="{row:r}">{{ways[r.o.dispatch.method]}}<p class="text-xs">{{r.o.dispatch.tracking||r.o.dispatch.eta}}</p></template></el-table-column>
  <el-table-column label="样品状态" width="148"><template #default="{row:r}"><el-tag :type="['returned','refused'].includes(r.k)?'danger':['accepted','stored'].includes(r.k)?'success':'warning'">{{stages[r.k]}}</el-tag><p v-if="r.k==='returning'" class="mt-1 text-xs text-ink-soft">退件待企业签收</p></template></el-table-column>
  <el-table-column label="最近记录" min-width="162"><template #default="{row:r}">{{r.k==='returning'?r.last.carrier+' '+r.last.tracking:r.k==='returned'&&!r.last.back?'企业签收 · '+r.last.staff:r.last.location||r.last.tracking||r.last.reason||r.last.staff}}<p class="text-xs">{{time(r.last.at)}}</p></template></el-table-column>
  <el-table-column label="操作" fixed="right" width="158"><template #default="{row:r}">
   <el-button v-if="['mail','hand'].includes(r.k)" type="primary" link @click="open(r,'inspect')">收件初检</el-button>
   <el-button v-if="r.k==='accepted'" type="primary" link @click="open(r,'store')">登记入库</el-button>
   <el-button v-if="r.k==='refused'" type="danger" link @click="open(r,'return')">办理退回</el-button>
   <el-button link @click="open(r,'detail')">详情</el-button>
  </template></el-table-column>
 </el-table>
 <el-pagination class="mt-4 justify-end" v-model:current-page="page" :total="items.length" layout="total, prev, pager, next"/>
 </section>
 <el-drawer v-model="logOpen" title="流转记录" size="min(660px, 98vw)" destroy-on-close>
   <p class="mb-4 text-xs text-ink-soft">按当前列表筛选范围展示，最近操作在前</p>
   <el-timeline>
    <el-timeline-item v-for="{o,l,event} in history" :key="l.id+event.stage" :timestamp="time(event.at)+' · '+event.staff" placement="top">
     <strong>{{l.name}}　{{eventLabel(event)}}</strong>
     <el-button link type="primary" @click="logOpen=false;open({o,l},'detail')">{{o.projectNo}}</el-button>
     <p class="text-xs">{{l.code}}　{{event.reason||event.location||event.tracking||event.recipient||(event.stage==='mail'?o.dispatch.tracking:'')}}</p>
    </el-timeline-item>
   </el-timeline>
   <el-empty v-if="!history.length" description="暂无流转记录"/>
 </el-drawer>
 <el-drawer v-model="visible"  :title="labels[operation]" size="min(560px, 98vw)" destroy-on-close :close-on-click-modal="false">
  <template v-if="selected">
  <template v-if="operation!=='detail'">
   <div class="mb-4 rounded bg-brand-soft p-3 text-sm">
    <b>{{focus.l.name}} · {{focus.l.qty}}　{{focus.l.code}}</b>
    <p>{{selected.projectNo}} · {{selected.entrustName||selected.companyName}}</p>
    <p>{{selected.dispatch.contact}}　{{selected.dispatch.phone}}　{{selected.dispatch.carrier}} {{selected.dispatch.tracking||'现场自送'}}</p>
    <p v-if="selected.dispatch.note">{{selected.dispatch.note}}</p>
    <p v-if="focus.last.reason">初检说明 · {{focus.last.reason}}</p>
   </div>
   <el-form label-position="top" @submit.prevent>
    <el-form-item required :label="operation==='inspect'?'收件初检人员':'经办人'"><el-input v-model="form.staff" maxlength="30"/></el-form-item>
    <template v-if="operation==='inspect'">
     <div v-for="(label,i) in checks(selected.kind)" :key="label" class="flex flex-wrap items-center justify-between border-t border-brand-line py-2 text-sm">
      <span>{{i+1}}. {{label}}</span><el-radio-group v-model="form.results[i]"><el-radio-button value="ok">正常</el-radio-button><el-radio-button value="bad">异常</el-radio-button></el-radio-group>
     </div>
     <el-alert :closable="false" class="my-3" :type="bad?'error':ready?'success':'info'" :title="bad?'初检异常，拒绝接收并转待退回':ready?'全部合格，确认后正式接收':'请逐项检查，尚未正式接收'"/>
     <el-form-item :required="bad" :label="bad?'拒收原因':'初检说明'"><el-input v-model="form.reason" type="textarea" maxlength="250" placeholder="填写现场检查情况"/></el-form-item>
     <el-form-item label="现场照片（选填，仅限演示图）"><input type="file" accept="image/*" @change="picture">
      <img v-if="form.photo" :src="form.photo" alt="照片预览" class="max-h-28"><el-button v-if="form.photo" link @click="form.photo=''">移除</el-button>
     </el-form-item>
    </template>
    <el-form-item v-if="operation==='store'" required label="入库库位"><el-input v-model="form.location" placeholder="库区 / 货架 / 层位"/></el-form-item>
    <template v-if="operation==='return'">
     <el-form-item label="退回方式"><el-radio-group v-model="form.back"><el-radio-button value="mail">快递退回</el-radio-button><el-radio-button value="hand">现场交还</el-radio-button></el-radio-group></el-form-item>
     <el-form-item required :label="form.back==='mail'?'收件人':'领回人'"><el-input v-model="form.recipient"/></el-form-item>
     <el-form-item required label="联系电话"><el-input v-model="form.phone"/></el-form-item>
     <template v-if="form.back==='mail'">
      <el-form-item required label="快递公司"><el-select v-model="form.carrier" filterable allow-create default-first-option clearable placeholder="选择或输入退件快递公司">
       <el-option v-for="name in carriers" :key="name" :value="name" :label="name==='顺丰速运'?'顺丰速运（顺丰快递）':name"/>
      </el-select></el-form-item>
      <el-form-item required label="退回运单号"><el-input v-model="form.tracking" placeholder="退回运单号"/></el-form-item>
      <p class="mb-3 text-xs text-ink-soft">寄出后样品状态为“运输中”，企业签收后更新为“已退回”。</p>
     </template>
    </template>
    <el-form-item v-if="operation!=='inspect'" label="备注"><el-input v-model="form.note" type="textarea" maxlength="200"/></el-form-item>
   </el-form>
   <el-divider/>
  </template>
  <Receipt :order="selected"/>
  </template>
  <template #footer>
   <el-button @click="visible=false">关闭</el-button>
   <el-button v-if="selected&&operation!=='detail'" :disabled="loading||(operation==='inspect'&&!ready)" :type="operation==='return'||bad?'danger':'primary'" @click="submit">
    {{operation==='inspect'?(bad?'确认拒收':'确认接收'):operation==='store'?'确认入库':'确认退回'}}
   </el-button>
  </template>
 </el-drawer>
</div>
</template>

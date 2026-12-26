<script setup lang="ts">
import {computed,ref,watch} from 'vue'
import {useRoute} from 'vue-router'
import {addEvent,canApply,demoEvents,devices,identities,nextApplication,scopedDevices,stages} from '../../../../shared/special.mjs'
import {downloadDemo} from '../../../../shared/enterprise-demo.js'
import {readDemo,saveDemo} from '../../api/demo'
import DeviceAppHost from './components/DeviceAppHost.vue'

type Identity=typeof identities[number]
type Entry=typeof demoEvents[number]
type Application={id:string;deviceId:string;type:string;institution:string;inspection:string;description:string;attachment:string;date:string;status:string}
const route=useRoute(),identity=ref('owner'),page=ref(route.query.device?'生命周期':'设备档案')
const actor=computed<Identity>(()=>identities.find(x=>x.id===identity.value)??identities[0]!)
const visibleDevices=computed(()=>scopedDevices(actor.value.id))
const deviceId=ref(String(route.query.device||devices[0]?.id||''))
const device=computed(()=>visibleDevices.value.find(x=>x.id===deviceId.value))
const events=ref<Entry[]>(readDemo('deviceEvents',demoEvents))
const applications=ref<Application[]>(readDemo('specialApplications',[]))
const incidentUpdates=ref<Record<string,string>>(readDemo('specialIncidents',{}))
const error=ref(''), stageFilter=ref('全部'), eventOpen=ref(false), applicationOpen=ref(false), step=ref(1)
const eventForm=ref({stage:'',date:new Date().toISOString().slice(0,10),description:'',status:'在用',related:'',attachment:''})
const application=ref({type:'特种设备检验',institution:'云岭示范特检中心',inspection:'定期检验',description:'',attachment:'',identityAccepted:false})
const scopes=computed(()=>new Set(visibleDevices.value.map(x=>x.id)))
const archived=computed(()=>device.value?.status==='报废'||events.value.some(x=>x.deviceId===deviceId.value&&x.stage==='报废'))
const timeline=computed(()=>events.value.filter(x=>x.deviceId===deviceId.value&&(stageFilter.value==='全部'||x.stage===stageFilter.value)).sort((a,b)=>a.date.localeCompare(b.date)))
const filteredApps=computed(()=>applications.value.filter(x=>scopes.value.has(x.deviceId)))
const isApplications=computed(()=>['报检','相关报检','报检受理','检验任务','检测任务'].includes(page.value))
const stageForTab:Record<string,string[]>={'维保计划':['维护'],'维保记录':['维护'],'故障处理':['检修','重大修理'],'安装任务':['安装'],'安装记录':['安装'],'检验记录':['检验'],'检测记录':['检验'],'报告':['检验'],'整改':['检修'],'异常情况':['检修','重大修理'],'整改跟踪':['检修','重大修理']}
const roleRecords=computed(()=>events.value.filter(e=>scopes.value.has(e.deviceId)&&(stageForTab[page.value]?.includes(e.stage)??false)))
watch(actor,()=>{page.value=actor.value.tabs[0]||'生命周期';deviceId.value=visibleDevices.value[0]?.id||'';eventOpen.value=false;applicationOpen.value=false;error.value=''})
watch(page,()=>{error.value='';eventOpen.value=false;applicationOpen.value=false})
function saveEvent(){
 try{
  const result=addEvent(actor.value.id,device.value,eventForm.value,events.value)
  const next=[...events.value,result]
  saveDemo('deviceEvents',next); events.value=next;eventOpen.value=false;error.value=''
 }catch(e){error.value=(e as Error).message}
}
function begin(){eventOpen.value=true;eventForm.value.stage=actor.value.actions[0]||'';error.value=''}
function startApplication(){applicationOpen.value=true;step.value=1;application.value={type:'特种设备检验',institution:'云岭示范特检中心',inspection:'定期检验',description:'',attachment:'',identityAccepted:false};error.value=''}
function advance(){
 error.value=''
 if(step.value===2&&!application.value.identityAccepted){error.value='请确认当前演示单位身份';return}
 if(step.value===3&&(!canApply(actor.value.id,device.value)||archived.value)){error.value='请选择本单位可报检的在用设备';return}
 step.value++
}
function submitApplication(){
 if(!canApply(actor.value.id,device.value)||archived.value||!application.value.identityAccepted||!application.value.description.trim()){error.value='请核实演示身份、设备及申报资料';return}
 const next=[{...application.value,id:'DEMO-INS-'+Date.now(),deviceId:deviceId.value,date:new Date().toISOString().slice(0,10),status:'待受理'},...applications.value]
 saveDemo('specialApplications',next);applications.value=next;applicationOpen.value=false
}
function transition(row:Application){
 const next=nextApplication(actor.value.id,row.status)
 if(!next||!scopes.value.has(row.deviceId))return
 applications.value=applications.value.map(x=>x.id===row.id?{...x,status:next}:x)
 saveDemo('specialApplications',applications.value)
}
function addAttachment(event:Event,target:'event'|'application'){
 const file=(event.target as HTMLInputElement).files?.[0]
 if(!file)return
 if(!file.name.startsWith('演示')||file.size>1024*1024){error.value='请选择名称以“演示”开头且不超过 1 MB 的虚构附件';return}
 error.value=''
 if(target==='event')eventForm.value.attachment=file.name
 else application.value.attachment=file.name
}
function markHandled(id:string){
 const next={...incidentUpdates.value,[id]:'已反馈'}
 saveDemo('specialIncidents',next);incidentUpdates.value=next
}
</script>
<template>
 <section class="space-y-4 text-xs">
  <div class="flex flex-wrap items-center justify-between gap-3"><div><h1 class="font-serif text-xl font-bold">特检业务</h1><p class="mt-2">七类单位业务与数据权限演示 · {{actor.unit}}</p></div>
   <label>业务身份 <select v-model="identity" class="border border-brand-line bg-white p-2"><option v-for="role in identities" :key="role.id" :value="role.id">{{role.name}}</option></select></label>
  </div>
  <nav class="flex flex-wrap gap-2"><button v-for="label in [...actor.tabs,'生命周期','院方设备子应用']" :key="label" class="border border-brand-line px-3 py-2" :class="page===label?'bg-brand text-white':'bg-white text-brand'" @click="page=label">{{label}}</button></nav>
  <DeviceAppHost v-if="page==='院方设备子应用'" :company="actor.unit" :identity="actor.name" @back="page=actor.tabs[0]||'生命周期'"/>
  <template v-else>
   <label v-if="page==='生命周期'||isApplications" class="block">设备 <select v-model="deviceId" class="border border-brand-line p-2"><option v-for="d in visibleDevices" :key="d.id" :value="d.id">{{d.name}}</option></select></label>
   <p v-if="error" role="alert" class="text-brand">{{error}}</p>
   <div v-if="isApplications" class="space-y-3 border border-brand-line bg-white p-4">
    <button v-if="canApply(actor.id,device)&&!archived" class="bg-brand px-3 py-2 text-white" @click="startApplication">新建演示报检</button>
    <div v-if="applicationOpen" class="space-y-2 border border-brand-line p-3">
     <p>第 {{step}} / 4 步 · {{['选择业务及机构','验证单位身份','确认设备','填写申报资料'][step-1]}}</p>
     <div v-if="step===1" class="grid gap-2 sm:grid-cols-3">
      <label>业务类型 <select v-model="application.type"><option>特种设备检验</option><option>电梯检测</option></select></label>
      <label>检验机构 <select v-model="application.institution"><option>云岭示范特检中心</option><option>红河示范检测部</option></select></label>
      <label>检验类型 <select v-model="application.inspection"><option>定期检验</option><option>安装监检</option><option>复检</option><option>委托检验</option></select></label>
     </div>
     <label v-if="step===2"><input v-model="application.identityAccepted" type="checkbox"> 确认以 {{actor.unit}} · {{actor.name}} 提交演示报检</label>
     <p v-if="step===3">{{device?.name}} · {{device?.type}} · {{device?.id}}</p>
     <div v-if="step===4" class="grid gap-2"><textarea v-model="application.description" placeholder="填写演示申报资料" class="border border-brand-line p-2"/><label>模拟附件 <input type="file" @change="addAttachment($event,'application')"> {{application.attachment}}</label></div>
     <button class="mr-3 text-brand" @click="applicationOpen=false">取消</button>
     <button v-if="step>1" class="mr-3 text-brand" @click="step--">上一步</button>
     <button v-if="step<4" class="text-brand" @click="advance">下一步</button>
     <button v-else class="bg-brand px-3 py-2 text-white" @click="submitApplication">模拟提交</button>
    </div>
    <p v-if="!filteredApps.length">当前身份暂无报检记录</p>
    <div v-for="row in filteredApps" :key="row.id" class="flex flex-wrap gap-4 border-t border-brand-line py-2"><span>{{row.id}} · {{row.deviceId}} · {{row.inspection}} · {{row.status}}</span><button v-if="row.attachment" class="text-brand" @click="downloadDemo(row.id,'申报附件记录 '+row.attachment)">附件记录</button><button v-if="nextApplication(actor.id,row.status)" class="text-brand" @click="transition(row)">{{row.status==='待受理'?'确认受理':'登记检验完成'}}</button></div>
   </div>
   <div v-else-if="page==='生命周期'" class="space-y-3 rounded-sm border border-brand-line bg-white p-4">
    <h2 class="font-bold">{{device?.name}} · {{archived?'报废':device?.status}}</h2>
    <label>事件筛选 <select v-model="stageFilter" class="border border-brand-line p-1"><option>全部</option><option v-for="stage in stages" :key="stage">{{stage}}</option></select></label>
    <button v-if="actor.actions.length&&!archived" class="ml-4 bg-brand px-3 py-2 text-white" @click="begin">登记生命周期事件</button>
    <form v-if="eventOpen" class="grid gap-2 border border-brand-line p-3 sm:grid-cols-2" @submit.prevent="saveEvent">
     <label>业务阶段 <select v-model="eventForm.stage"><option v-for="stage in actor.actions" :key="stage">{{stage}}</option></select></label>
     <label>发生日期 <input v-model="eventForm.date" type="date" required></label>
     <label>设备状态 <select v-model="eventForm.status"><option>筹备</option><option>在用</option><option>停用</option></select></label>
     <label>关联记录 <input v-model="eventForm.related" maxlength="64" class="border border-brand-line p-1"></label>
     <textarea v-model="eventForm.description" placeholder="处理内容" required class="border border-brand-line p-2"/>
     <label>演示附件 <input type="file" @change="addAttachment($event,'event')"> {{eventForm.attachment}}</label>
     <button class="bg-brand px-3 py-2 text-white">保存演示事件</button><button type="button" @click="eventOpen=false">取消</button>
    </form>
    <ol class="space-y-3 border-l border-brand-line pl-4">
     <li v-for="event in timeline" :key="event.id">
      <strong>{{event.stage}}</strong> · {{event.date}} · {{event.owner}} · {{event.status}}
      <p>{{event.number}} · {{event.description}}</p><p v-if="event.related">关联 {{event.related}}</p>
      <button v-if="event.attachment" class="text-brand" @click="downloadDemo(event.number,event.attachment+'\n'+event.description)">下载演示附件</button>
     </li>
    </ol>
   </div>
   <div v-else-if="stageForTab[page]" class="space-y-2 rounded-sm border border-brand-line bg-white p-4">
    <p v-if="!roleRecords.length">当前身份暂无相关记录</p>
    <div v-for="event in roleRecords" :key="event.id" class="flex flex-wrap gap-3 border-b border-brand-line py-2">
     <span>{{event.deviceId}} · {{event.stage}} · {{event.date}} · {{event.status}}</span><span>{{incidentUpdates[event.id]||event.description}}</span>
     <button v-if="['故障处理','整改'].includes(page)" :disabled="!!incidentUpdates[event.id]" class="text-brand" @click="markHandled(event.id)">登记处理反馈</button>
     <button v-if="page==='报告'" class="text-brand" @click="downloadDemo(event.number,'关联设备 '+event.deviceId+'\n演示检验记录')">下载演示报告</button>
    </div>
   </div>
   <div v-else class="rounded-sm border border-brand-line bg-white p-4">
    <div v-for="row in visibleDevices" :key="row.id" class="flex flex-wrap gap-4 border-b border-brand-line py-2">
     <span>{{row.name}} · {{row.id}} · {{row.type}} · {{events.some(x=>x.deviceId===row.id&&x.stage==='报废')?'报废':row.status}}</span>
     <span v-if="page==='到期提醒'">下次检验 {{row.due || '—'}}</span><span v-if="page==='保障期限'">演示保障到期 2027-12-31</span>
     <span v-if="page==='授权风险资料'">仅显示已授权设备的演示风险摘要</span>
     <button class="text-brand" @click="deviceId=row.id;page='生命周期'">查看设备档案</button>
    </div>
   </div>
  </template>
 </section>
</template>

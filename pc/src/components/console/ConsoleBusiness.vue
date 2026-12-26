<script setup lang="ts">
import { reactive, ref } from 'vue'
import {
  ClipboardCheck,
  ShoppingCart,
  Calculator,
  Send,
  CheckCircle2,
  FilePlus,
  Download,
  Copy,
  CreditCard,
  Paperclip,
  FileText,
  ArrowRight,
  Stethoscope,
  MessageSquare,
  Boxes,
  ShieldCheck,
  Ruler,
  Building2
} from '@lucide/vue'
import AppLink from '../AppLink.vue'
import { useAuth } from '../../composables/useAuth'

const { user } = useAuth()

type BusinessTab = 'apply' | 'inspection' | 'appointment' | 'complaint' | 'construction' | 'contract' | 'payment' | 'report'
const businessTab = ref<BusinessTab>('apply')

const businessTabOptions: { key: BusinessTab; label: string }[] = [
  { key: 'apply', label: '委托申请' },
  { key: 'inspection', label: '网上报检' },
  { key: 'appointment', label: '预约送检' },
  { key: 'complaint', label: '投诉意见' },
  { key: 'construction', label: '施工告知' },
  { key: 'contract', label: '合同管理' },
  { key: 'payment', label: '缴费与发票' },
  { key: 'report', label: '报告下载' }
]

// 委托申请表单
const applyForm = reactive({
  productName: '',
  sampleDesc: '',
  specModel: '',
  testItems: '',
  sampleCount: '',
  expectedDate: '',
  contactName: user.value?.name ?? '',
  contactPhone: user.value?.phone ?? '',
  remark: ''
})
const applySubmitted = ref(false)

function submitApply() {
  applySubmitted.value = true
  window.setTimeout(() => { applySubmitted.value = false }, 3000)
  Object.assign(applyForm, { productName: '', specModel: '', testItems: '', sampleCount: '', expectedDate: '', remark: '' })
}

// 投诉表单
const complaintForm = reactive({
  type: '服务态度',
  orderNo: '',
  content: '',
  contact: user.value?.name ?? '',
  phone: user.value?.phone ?? ''
})

// 委托单
const entrustOrders = [
  { no: 'HHJCY20261108001', date: '2026-11-08', amount: '¥99', status: '检测中', product: '纺织服装国标检测', progress: 65 },
  { no: 'HHJCY20261105002', date: '2026-11-05', amount: '¥1,000', status: '待付款', product: 'PFAS 全氟化合物测试' },
  { no: 'HHJCY20261015003', date: '2026-10-15', amount: '待报价', status: '已完成', product: '现场检验服务 · 装船前检验' },
  { no: 'HHJCY20260920004', date: '2026-09-20', amount: '¥3,200', status: '已取消', product: '食品微生物检测' }
]

// 网上报检单
const inspectionOrders = [
  { no: 'BJ20261017001', device: '蒸汽锅炉 1 号', code: 'GL-MZ-001', type: '锅炉定期检验', date: '2026-10-17', status: '已受理' },
  { no: 'BJ20261004002', device: '1 号客梯', code: 'DT-MZ-001', type: '电梯定期检验', date: '2026-10-04', status: '已受理' },
  { no: 'BJ20260919003', device: '恒温恒湿箱', code: 'JL-MZ-103', type: '计量器具检定', date: '2026-09-19', status: '检验完成' }
]

// 投诉记录
const complaintRecords = [
  { no: 'TS20260815001', type: '服务态度', content: '现场检验人员态度需要改进...', date: '2026-08-15', status: '处理中' },
  { no: 'TS20260720002', type: '报告质量', content: '检测报告部分数据不够清晰...', date: '2026-07-20', status: '已回复' }
]

// 合同
const contracts = [
  { no: 'HT20260315001', title: '年度检测服务框架协议', party: '红河州检验检测院', signDate: '2026-03-15', amount: '¥50,000', status: '执行中' },
  { no: 'HT20251210002', title: '特种设备检验服务合同', party: '红河州检验检测院', signDate: '2025-12-10', amount: '¥12,000', status: '已完成' },
  { no: 'HT20250905003', title: '计量校准服务合同', party: '红河州检验检测院', signDate: '2025-09-05', amount: '¥8,500', status: '已完成' }
]

// 缴费
const payments = [
  { no: 'FK20261108001', orderNo: 'HHJCY20261108001', amount: '¥99', method: '在线支付', date: '2026-11-08 10:25', status: '已支付' },
  { no: 'FK20261028002', orderNo: 'HHJCY20261028002', amount: '¥1,000', method: '在线支付', date: '2026-10-28 14:12', status: '已支付' },
  { no: 'FK20261015003', orderNo: 'HHJCY20261015003', amount: '¥1,500', method: '银行转账', date: '2026-10-16 09:30', status: '已支付' }
]

// 发票
const invoices = [
  { no: 'FP20261028001', title: '检测服务费', amount: '¥1,000', date: '2026-10-28', status: '已开票', type: '增值税专用发票' },
  { no: 'FP20261016002', title: '检验服务费', amount: '¥1,500', date: '2026-10-16', status: '已开票', type: '增值税普通发票' }
]

// 施工告知
const constructionNotices = [
  { no: 'SG20261015001', device: '2 号客梯安装', type: '电梯安装告知', date: '2026-10-15', status: '已受理' },
  { no: 'SG20260908002', device: '蒸汽锅炉维修', type: '锅炉维修告知', date: '2026-09-08', status: '已完成' }
]

// 报告
const reports = [
  { name: '纺织服装国标检测报告', no: 'SH20261108001', date: '2026-11-10', size: 'PDF · 2.4 MB' },
  { name: 'PFAS 全氟化合物测试报告', no: 'SH20261028002', date: '2026-10-30', size: 'PDF · 1.8 MB' },
  { name: '锅炉定期检验报告', no: 'SH20261017003', date: '2026-10-19', size: 'PDF · 3.1 MB' }
]

const downloaded = ref<number[]>([])
function download(index: number) {
  if (!downloaded.value.includes(index)) downloaded.value = [...downloaded.value, index]
}
</script>

<template>
  <div class="border border-[#E7E3DE] bg-white">
    <!-- Tab切换 -->
    <div class="flex flex-wrap items-center gap-1 border-b border-[#EDE9E4] px-4 py-1">
      <button
        v-for="tab in businessTabOptions"
        :key="tab.key"
        class="relative px-4 py-3 text-[12.5px] transition"
        :class="businessTab === tab.key ? 'font-semibold text-brand' : 'text-ink-soft hover:text-ink'"
        @click="businessTab = tab.key"
      >
        {{ tab.label }}
        <span v-if="businessTab === tab.key" class="absolute inset-x-2 bottom-0 h-[2px] bg-brand" />
      </button>
    </div>

    <!-- 委托申请 -->
    <template v-if="businessTab === 'apply'">
      <div class="grid grid-cols-1 gap-5 p-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,0.85fr)]">
        <div>
          <div class="flex items-center gap-2 border-b border-[#EDE9E4] pb-3">
            <Stethoscope :size="15" class="text-brand" />
            <h3 class="font-serif text-[14px] font-bold text-brand">填写检测委托申请表</h3>
          </div>
          <form class="mt-4 space-y-4" @submit.prevent="submitApply">
            <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label class="block">
                <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>产品名称/样品描述</span>
                <input v-model="applyForm.productName" type="text" required placeholder="如: 混纺面料、苹果汁饮料..." class="h-9 w-full border border-[#E7E3DE] bg-white px-3 text-[11.5px] text-ink outline-none transition focus:border-brand/60" />
              </label>
              <label class="block">
                <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>规格型号</span>
                <input v-model="applyForm.specModel" type="text" placeholder="如: 500ml / 100支" class="h-9 w-full border border-[#E7E3DE] bg-white px-3 text-[11.5px] text-ink outline-none transition focus:border-brand/60" />
              </label>
            </div>
            <label class="block">
              <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>检测项目</span>
              <textarea v-model="applyForm.testItems" required rows="3" placeholder="请描述需要检测的项目..." class="w-full resize-none border border-[#E7E3DE] bg-white px-3 py-2 text-[11.5px] text-ink outline-none transition focus:border-brand/60" />
            </label>
            <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label class="block">
                <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>样品数量</span>
                <input v-model="applyForm.sampleCount" type="text" required placeholder="如: 3件 / 5瓶" class="h-9 w-full border border-[#E7E3DE] bg-white px-3 text-[11.5px] text-ink outline-none transition focus:border-brand/60" />
              </label>
              <label class="block">
                <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>期望完成时间</span>
                <input v-model="applyForm.expectedDate" type="date" required class="h-9 w-full border border-[#E7E3DE] bg-white px-3 text-[11.5px] text-ink outline-none transition focus:border-brand/60" />
              </label>
              <label class="block">
                <span class="mb-1.5 text-[11px] text-ink">联系人</span>
                <input v-model="applyForm.contactName" type="text" class="h-9 w-full border border-[#E7E3DE] bg-white px-3 text-[11.5px] text-ink outline-none transition focus:border-brand/60" />
              </label>
            </div>
            <label class="block">
              <span class="mb-1.5 text-[11px] text-ink">联系电话</span>
              <input v-model="applyForm.contactPhone" type="tel" class="h-9 w-full border border-[#E7E3DE] bg-white px-3 text-[11.5px] text-ink outline-none transition focus:border-brand/60" />
            </label>
            <label class="block">
              <span class="mb-1.5 text-[11px] text-ink">备注说明</span>
              <textarea v-model="applyForm.remark" rows="2" class="w-full resize-none border border-[#E7E3DE] bg-white px-3 py-2 text-[11.5px] text-ink outline-none transition focus:border-brand/60" />
            </label>
            <div class="flex flex-wrap items-center gap-3 pt-2">
              <button type="submit" class="flex items-center gap-1.5 bg-brand px-6 py-2 text-[12px] font-semibold text-white transition hover:bg-brand-dark">
                <Send :size="13" />提交委托申请
              </button>
              <AppLink href="/mall" class="flex items-center gap-1.5 border border-[#E7E3DE] px-6 py-2 text-[12px] text-ink-soft transition hover:border-brand hover:text-brand">浏览检测超市</AppLink>
              <span v-if="applySubmitted" class="flex items-center gap-1 text-[11px] text-green-700"><CheckCircle2 :size="12" />提交成功</span>
            </div>
          </form>
        </div>
        <aside>
          <div class="flex items-center justify-between border-b border-[#EDE9E4] pb-3">
            <h3 class="font-serif text-[14px] font-bold text-brand">我的委托单</h3>
            <span class="text-[10px] text-ink-faint">共 {{ entrustOrders.length }} 笔</span>
          </div>
          <div class="mt-3 space-y-2">
            <div v-for="order in entrustOrders" :key="order.no" class="border border-[#ECE9E4] bg-[#FAFAF8] p-3">
              <div class="flex flex-wrap items-center gap-2 text-[9.5px] text-ink-faint">
                <span class="font-serif text-ink">{{ order.no }}</span>
                <span class="border px-1.5 py-0.5 text-[9px]" :class="
                  order.status === '已完成' ? 'border-green-600/40 bg-green-50 text-green-700'
                  : order.status === '检测中' ? 'border-brand/30 bg-brand-soft/40 text-brand'
                  : order.status === '待付款' ? 'border-gold/60 bg-[#FBF3E2] text-[#8B6A32]'
                  : 'border-[#E7E3DE] bg-[#F5F5F5] text-ink-faint'
                ">{{ order.status }}</span>
              </div>
              <p class="mt-1.5 text-[11.5px] text-ink">{{ order.product }}</p>
              <div v-if="order.status === '检测中' && order.progress" class="mt-2">
                <div class="flex items-center justify-between text-[9.5px] text-ink-faint"><span>办理进度</span><span>{{ order.progress }}%</span></div>
                <div class="mt-1 h-1 w-full bg-[#EFEBE7]"><div class="h-full bg-brand" :style="{ width: order.progress + '%' }" /></div>
              </div>
              <div class="mt-2.5 flex items-center justify-between border-t border-dashed border-[#EDE9E4] pt-2">
                <span class="text-[10px] text-ink-faint">{{ order.date }}</span>
                <div class="flex items-center gap-2">
                  <span class="font-serif text-[12px] font-bold text-brand">{{ order.amount }}</span>
                  <button class="flex items-center gap-0.5 text-[10px] text-brand hover:underline">详情 <ArrowRight :size="10" /></button>
                </div>
              </div>
            </div>
          </div>
          <div class="mt-4 grid grid-cols-2 gap-2">
            <AppLink href="/mall" class="flex items-center justify-center gap-1 border border-brand/40 px-3 py-2 text-[11px] text-brand transition hover:bg-brand hover:text-white"><ShoppingCart :size="12" />检测下单</AppLink>
            <AppLink href="/quote" class="flex items-center justify-center gap-1 border border-brand/40 px-3 py-2 text-[11px] text-brand transition hover:bg-brand hover:text-white"><Calculator :size="12" />价格查询</AppLink>
          </div>
        </aside>
      </div>
    </template>

    <!-- 网上报检 -->
    <template v-else-if="businessTab === 'inspection'">
      <div class="p-5">
        <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="font-serif text-[14px] font-bold text-brand">特种设备/计量器具 网上报检</h3>
            <p class="mt-1 text-[10.5px] text-ink-faint">在线提交报检申请，实时跟踪受理与检验进度</p>
          </div>
          <AppLink href="/quote" class="flex items-center gap-1.5 bg-brand px-4 py-1.5 text-[11px] text-white transition hover:bg-brand-dark"><ClipboardCheck :size="13" />发起新报检</AppLink>
        </div>
        <div class="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <AppLink href="/inspection" class="border border-[#ECE9E4] p-3 transition hover:border-brand/40 hover:bg-brand-soft/30"><Boxes :size="18" class="text-brand" /><p class="mt-2 text-[11.5px] font-medium text-ink">电梯报检</p><p class="mt-0.5 text-[9.5px] text-ink-faint">定期检验/新装验收</p></AppLink>
          <AppLink href="/inspection" class="border border-[#ECE9E4] p-3 transition hover:border-brand/40 hover:bg-brand-soft/30"><ShieldCheck :size="18" class="text-brand" /><p class="mt-2 text-[11.5px] font-medium text-ink">锅炉报检</p><p class="mt-0.5 text-[9.5px] text-ink-faint">内检/外检/水质</p></AppLink>
          <AppLink href="/testing" class="border border-[#ECE9E4] p-3 transition hover:border-brand/40 hover:bg-brand-soft/30"><Ruler :size="18" class="text-brand" /><p class="mt-2 text-[11.5px] font-medium text-ink">计量器具</p><p class="mt-0.5 text-[9.5px] text-ink-faint">检定/校准</p></AppLink>
          <AppLink href="/inspection" class="border border-[#ECE9E4] p-3 transition hover:border-brand/40 hover:bg-brand-soft/30"><Building2 :size="18" class="text-brand" /><p class="mt-2 text-[11.5px] font-medium text-ink">压力容器</p><p class="mt-0.5 text-[9.5px] text-ink-faint">固定式/移动式</p></AppLink>
        </div>
        <div class="overflow-hidden border border-[#EDE9E4]">
          <div class="hidden grid-cols-[140px_minmax(160px,1fr)_140px_110px_120px_100px] gap-3 bg-[#FAFAFA] px-4 py-2 text-[10.5px] text-ink-faint md:grid">
            <span>报检单号</span><span>设备信息</span><span>报检类型</span><span>报检日期</span><span>关联编号</span><span class="text-center">状态</span>
          </div>
          <div v-for="item in inspectionOrders" :key="item.no" class="grid grid-cols-1 gap-1.5 border-t border-[#EDE9E4] px-4 py-3 md:grid-cols-[140px_minmax(160px,1fr)_140px_110px_120px_100px] md:items-center md:gap-3">
            <span class="font-serif text-[11px] text-ink">{{ item.no }}</span>
            <span class="text-[11.5px] text-ink">{{ item.device }}</span>
            <span class="text-[10.5px] text-ink-soft">{{ item.type }}</span>
            <span class="text-[10.5px] text-ink-faint">{{ item.date }}</span>
            <span class="text-[10px] text-ink-faint">{{ item.code }}</span>
            <span class="text-center"><span class="inline-flex border px-1.5 py-0.5 text-[9.5px]" :class="item.status === '检验完成' ? 'border-green-600/40 bg-green-50 text-green-700' : 'border-brand/30 bg-brand-soft/40 text-brand'">{{ item.status }}</span></span>
          </div>
        </div>
      </div>
    </template>

    <!-- 预约送检 -->
    <template v-else-if="businessTab === 'appointment'">
      <div class="p-5">
        <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="font-serif text-[14px] font-bold text-brand">预约送检</h3>
            <p class="mt-1 text-[10.5px] text-ink-faint">提前预约，减少等待时间</p>
          </div>
        </div>
        <div class="mb-5 grid grid-cols-1 gap-3 border border-[#ECE9E4] bg-[#FAFAF8] p-4 sm:grid-cols-2 lg:grid-cols-4">
          <label class="block">
            <span class="mb-1 block text-[10px] text-ink-faint">预约类型</span>
            <select class="h-9 w-full border border-[#E7E3DE] bg-white px-2 text-[11px] outline-none focus:border-brand/50"><option>预约送检</option><option>预约现场</option></select>
          </label>
          <label class="block">
            <span class="mb-1 block text-[10px] text-ink-faint">预约日期</span>
            <input type="date" class="h-9 w-full border border-[#E7E3DE] bg-white px-2 text-[11px] outline-none focus:border-brand/50" />
          </label>
          <label class="block">
            <span class="mb-1 block text-[10px] text-ink-faint">时间段</span>
            <select class="h-9 w-full border border-[#E7E3DE] bg-white px-2 text-[11px] outline-none focus:border-brand/50"><option>09:00-10:00</option><option>10:00-11:00</option><option>14:00-15:00</option></select>
          </label>
          <div class="flex items-end">
            <button class="flex h-9 w-full items-center justify-center gap-1 bg-brand text-[11px] text-white transition hover:bg-brand-dark"><ClipboardCheck :size="13" />立即预约</button>
          </div>
        </div>
        <p class="text-[11px] text-ink-faint">↑ 请使用左侧"预约送检/预约现场"菜单查看和管理您的预约明细</p>
      </div>
    </template>

    <!-- 投诉意见 -->
    <template v-else-if="businessTab === 'complaint'">
      <div class="grid grid-cols-1 gap-5 p-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.9fr)]">
        <div>
          <div class="flex items-center gap-2 border-b border-[#EDE9E4] pb-3">
            <MessageSquare :size="15" class="text-brand" />
            <h3 class="font-serif text-[14px] font-bold text-brand">提交投诉/意见反馈</h3>
          </div>
          <form class="mt-4 space-y-4" @submit.prevent>
            <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label class="block">
                <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>投诉类型</span>
                <select v-model="complaintForm.type" class="h-9 w-full border border-[#E7E3DE] bg-white px-2 text-[11.5px] outline-none focus:border-brand/50"><option>服务态度</option><option>报告质量</option><option>价格争议</option><option>其他</option></select>
              </label>
              <label class="block">
                <span class="mb-1.5 text-[11px] text-ink">关联委托单号</span>
                <input v-model="complaintForm.orderNo" type="text" placeholder="选填" class="h-9 w-full border border-[#E7E3DE] bg-white px-3 text-[11.5px] outline-none focus:border-brand/50" />
              </label>
            </div>
            <label class="block">
              <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>详细描述</span>
              <textarea v-model="complaintForm.content" rows="4" placeholder="请详细描述您遇到的问题或建议..." class="w-full resize-none border border-[#E7E3DE] bg-white px-3 py-2 text-[11.5px] outline-none focus:border-brand/50" />
            </label>
            <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label class="block"><span class="mb-1.5 text-[11px] text-ink">联系人</span><input v-model="complaintForm.contact" type="text" class="h-9 w-full border border-[#E7E3DE] bg-white px-3 text-[11.5px] outline-none focus:border-brand/50" /></label>
              <label class="block"><span class="mb-1.5 text-[11px] text-ink">联系电话</span><input v-model="complaintForm.phone" type="tel" class="h-9 w-full border border-[#E7E3DE] bg-white px-3 text-[11.5px] outline-none focus:border-brand/50" /></label>
            </div>
            <div class="flex items-center gap-3 pt-1">
              <button type="submit" class="flex items-center gap-1.5 bg-brand px-5 py-2 text-[12px] font-semibold text-white transition hover:bg-brand-dark"><Send :size="13" />提交反馈</button>
              <span class="text-[10px] text-ink-faint">我们将在 3 个工作日内回复您</span>
            </div>
          </form>
        </div>
        <aside>
          <h3 class="border-b border-[#EDE9E4] pb-3 font-serif text-[14px] font-bold text-brand">历史反馈</h3>
          <div class="mt-3 space-y-2">
            <div v-for="rec in complaintRecords" :key="rec.no" class="border border-[#ECE9E4] bg-[#FAFAF8] p-3">
              <div class="flex flex-wrap items-center gap-2 text-[9.5px] text-ink-faint">
                <span class="font-serif">{{ rec.no }}</span>
                <span class="border border-brand/30 bg-brand-soft/40 px-1.5 py-0.5 text-[9px] text-brand">{{ rec.type }}</span>
                <span class="ml-auto border px-1.5 py-0.5 text-[9px]" :class="rec.status === '已回复' ? 'border-green-600/40 bg-green-50 text-green-700' : 'border-gold/60 bg-[#FBF3E2] text-[#8B6A32]'">{{ rec.status }}</span>
              </div>
              <p class="mt-1.5 line-clamp-2 text-[11px] text-ink-soft">{{ rec.content }}</p>
              <p class="mt-1 text-[9.5px] text-ink-faint">{{ rec.date }}</p>
            </div>
          </div>
        </aside>
      </div>
    </template>

    <!-- 施工告知 -->
    <template v-else-if="businessTab === 'construction'">
      <div class="p-5">
        <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="font-serif text-[14px] font-bold text-brand">特种设备施工告知</h3>
            <p class="mt-1 text-[10.5px] text-ink-faint">电梯/锅炉/压力容器 安装、改造、维修前需提交施工告知</p>
          </div>
          <AppLink href="/inspection" class="flex items-center gap-1.5 bg-brand px-4 py-1.5 text-[11px] text-white transition hover:bg-brand-dark"><FilePlus :size="13" />新增告知</AppLink>
        </div>
        <div class="overflow-hidden border border-[#EDE9E4]">
          <div class="hidden grid-cols-[140px_minmax(160px,1fr)_140px_110px_100px] gap-3 bg-[#FAFAFA] px-4 py-2 text-[10.5px] text-ink-faint md:grid">
            <span>告知编号</span><span>设备/工程</span><span>告知类型</span><span>提交日期</span><span class="text-center">状态</span>
          </div>
          <div v-for="item in constructionNotices" :key="item.no" class="grid grid-cols-1 gap-1.5 border-t border-[#EDE9E4] px-4 py-3 md:grid-cols-[140px_minmax(160px,1fr)_140px_110px_100px] md:items-center md:gap-3">
            <span class="font-serif text-[11px] text-ink">{{ item.no }}</span>
            <span class="text-[11.5px] text-ink">{{ item.device }}</span>
            <span class="text-[10.5px] text-ink-soft">{{ item.type }}</span>
            <span class="text-[10.5px] text-ink-faint">{{ item.date }}</span>
            <span class="text-center"><span class="inline-flex border px-1.5 py-0.5 text-[9.5px]" :class="item.status === '已完成' ? 'border-green-600/40 bg-green-50 text-green-700' : 'border-brand/30 bg-brand-soft/40 text-brand'">{{ item.status }}</span></span>
          </div>
        </div>
      </div>
    </template>

    <!-- 合同管理 -->
    <template v-else-if="businessTab === 'contract'">
      <div class="p-5">
        <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="font-serif text-[14px] font-bold text-brand">合同管理</h3>
            <p class="mt-1 text-[10.5px] text-ink-faint">与我院签订的服务合同汇总，可在线查看与下载</p>
          </div>
        </div>
        <div class="overflow-hidden border border-[#EDE9E4]">
          <div class="hidden grid-cols-[minmax(180px,1.2fr)_120px_110px_110px_100px_80px] gap-3 bg-[#FAFAFA] px-4 py-2 text-[10.5px] text-ink-faint md:grid">
            <span>合同名称/编号</span><span>签订方</span><span>签订日期</span><span>合同金额</span><span>状态</span><span class="text-center">操作</span>
          </div>
          <div v-for="item in contracts" :key="item.no" class="grid grid-cols-1 gap-1.5 border-t border-[#EDE9E4] px-4 py-3 md:grid-cols-[minmax(180px,1.2fr)_120px_110px_110px_100px_80px] md:items-center md:gap-3">
            <div><p class="text-[11.5px] text-ink">{{ item.title }}</p><p class="mt-0.5 font-serif text-[10px] text-ink-faint">{{ item.no }}</p></div>
            <span class="text-[10.5px] text-ink-soft">{{ item.party }}</span>
            <span class="text-[10.5px] text-ink-faint">{{ item.signDate }}</span>
            <span class="font-serif text-[11.5px] font-bold text-brand">{{ item.amount }}</span>
            <span><span class="inline-flex border px-1.5 py-0.5 text-[9.5px]" :class="item.status === '已完成' ? 'border-green-600/40 bg-green-50 text-green-700' : 'border-brand/30 bg-brand-soft/40 text-brand'">{{ item.status }}</span></span>
            <span class="text-center"><button class="inline-flex items-center gap-1 text-[10px] text-brand hover:underline"><Download :size="11" />下载</button></span>
          </div>
        </div>
      </div>
    </template>

    <!-- 缴费与发票 -->
    <template v-else-if="businessTab === 'payment'">
      <div class="p-5">
        <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="font-serif text-[14px] font-bold text-brand">缴费与发票</h3>
            <p class="mt-1 text-[10.5px] text-ink-faint">在线完成订单缴费，并可申请开具发票</p>
          </div>
          <AppLink href="/mall" class="flex items-center gap-1.5 border border-brand/40 px-4 py-1.5 text-[11px] text-brand transition hover:bg-brand-soft"><CreditCard :size="13" />待缴费订单 1 笔</AppLink>
        </div>
        <!-- 缴费记录 -->
        <div class="mb-6">
          <h4 class="mb-2 flex items-center gap-1.5 font-serif text-[12px] font-bold text-ink"><CreditCard :size="13" class="text-brand" />缴费记录</h4>
          <div class="overflow-hidden border border-[#EDE9E4]">
            <div class="hidden grid-cols-[130px_130px_minmax(80px,1fr)_90px_130px_80px] gap-3 bg-[#FAFAFA] px-4 py-2 text-[10.5px] text-ink-faint md:grid">
              <span>缴费单号</span><span>关联委托单</span><span>金额</span><span>支付方式</span><span>缴费时间</span><span class="text-center">状态</span>
            </div>
            <div v-for="item in payments" :key="item.no" class="grid grid-cols-1 gap-1.5 border-t border-[#EDE9E4] px-4 py-3 md:grid-cols-[130px_130px_minmax(80px,1fr)_90px_130px_80px] md:items-center md:gap-3">
              <span class="font-serif text-[11px] text-ink">{{ item.no }}</span>
              <span class="text-[10.5px] text-ink-faint">{{ item.orderNo }}</span>
              <span class="font-serif text-[11.5px] font-bold text-brand">{{ item.amount }}</span>
              <span class="text-[10.5px] text-ink-soft">{{ item.method }}</span>
              <span class="text-[10.5px] text-ink-faint">{{ item.date }}</span>
              <span class="text-center"><span class="inline-flex border border-green-600/40 bg-green-50 px-1.5 py-0.5 text-[9.5px] text-green-700">{{ item.status }}</span></span>
            </div>
          </div>
        </div>
        <!-- 发票列表 -->
        <div>
          <h4 class="mb-2 flex items-center gap-1.5 font-serif text-[12px] font-bold text-ink"><Paperclip :size="13" class="text-brand" />发票管理</h4>
          <div class="overflow-hidden border border-[#EDE9E4]">
            <div class="hidden grid-cols-[minmax(150px,1fr)_110px_110px_110px_120px_80px] gap-3 bg-[#FAFAFA] px-4 py-2 text-[10.5px] text-ink-faint md:grid">
              <span>发票名称/编号</span><span>发票类型</span><span>金额</span><span>开票日期</span><span>状态</span><span class="text-center">操作</span>
            </div>
            <div v-for="item in invoices" :key="item.no" class="grid grid-cols-1 gap-1.5 border-t border-[#EDE9E4] px-4 py-3 md:grid-cols-[minmax(150px,1fr)_110px_110px_110px_120px_80px] md:items-center md:gap-3">
              <div><p class="text-[11.5px] text-ink">{{ item.title }}</p><p class="mt-0.5 font-serif text-[10px] text-ink-faint">{{ item.no }}</p></div>
              <span class="text-[10.5px] text-ink-soft">{{ item.type }}</span>
              <span class="font-serif text-[11.5px] font-bold text-brand">{{ item.amount }}</span>
              <span class="text-[10.5px] text-ink-faint">{{ item.date }}</span>
              <span class="inline-flex border border-green-600/40 bg-green-50 px-1.5 py-0.5 text-[9.5px] text-green-700">{{ item.status }}</span>
              <span class="text-center"><div class="flex items-center justify-center gap-2"><button class="inline-flex items-center gap-0.5 text-[10px] text-brand hover:underline"><Download :size="11" />下载</button><button class="inline-flex items-center gap-0.5 text-[10px] text-brand hover:underline"><Copy :size="11" />复制</button></div></span>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- 报告下载 -->
    <template v-else-if="businessTab === 'report'">
      <div class="p-5">
        <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="font-serif text-[14px] font-bold text-brand">报告下载</h3>
            <p class="mt-1 text-[10.5px] text-ink-faint">检测/检验/校准 报告集中管理，有效期内可随时下载</p>
          </div>
        </div>
        <div v-for="(report, i) in reports" :key="report.no" class="flex flex-col gap-3 border border-[#ECE9E4] p-3 sm:flex-row sm:items-center sm:justify-between">
          <div class="flex items-start gap-3">
            <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-[2px] bg-brand-soft text-brand"><FileText :size="16" /></span>
            <div>
              <p class="font-serif text-[12px] font-semibold text-ink">{{ report.name }}</p>
              <p class="mt-1 text-[9.5px] text-ink-faint">{{ report.no }} · {{ report.date }} · {{ report.size }}</p>
            </div>
          </div>
          <button class="flex shrink-0 items-center justify-center gap-1.5 border px-3 py-1.5 text-[10.5px] transition" :class="downloaded.includes(i) ? 'border-green-200 bg-green-50 text-green-700' : 'border-brand/25 text-brand hover:bg-brand hover:text-white'" @click="download(i)">
            <CheckCircle2 v-if="downloaded.includes(i)" :size="12" />
            <Download v-else :size="12" />
            {{ downloaded.includes(i) ? '已开始下载' : '下载报告' }}
          </button>
        </div>
        <p class="mt-4 text-[9.5px] text-ink-faint">报告自签发之日起保留 5 年，超期后可联系客服申请补打</p>
      </div>
    </template>
  </div>
</template>

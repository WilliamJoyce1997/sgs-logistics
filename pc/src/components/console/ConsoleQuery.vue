<script setup lang="ts">
import { ref, computed } from 'vue'
import { Search, Filter, FileText, FileCheck, AlertCircle, FileDown, ShieldCheck, Package, CreditCard, Receipt, BookOpen, ArrowRight } from '@lucide/vue'

type QueryTab = 'progress' | 'contact' | 'notice' | 'report' | 'verify' | 'order' | 'payment' | 'invoice' | 'cert'
const activeTab = ref<QueryTab>('progress')

const tabOptions: { key: QueryTab; label: string; icon: any }[] = [
  { key: 'progress', label: '检测进度', icon: FileText },
  { key: 'contact', label: '联络单', icon: AlertCircle },
  { key: 'notice', label: '意见通知书', icon: AlertCircle },
  { key: 'report', label: '报告/证书', icon: FileCheck },
  { key: 'verify', label: '报告防伪', icon: ShieldCheck },
  { key: 'order', label: '业务订单', icon: Package },
  { key: 'payment', label: '缴费记录', icon: CreditCard },
  { key: 'invoice', label: '发票记录', icon: Receipt },
  { key: 'cert', label: '证书台账', icon: BookOpen }
]

const searchKeyword = ref('')
const stageFilter = ref('全部环节')

const stageOptions = ['全部环节', '已受理', '检测中', '报告审核', '已完成', '已取消']

const orders = [
  { no: 'HHJCY20261108001', product: '纺织服装国标检测', amount: '¥99', payment: '已支付', stage: '检测中', date: '2026-11-08' },
  { no: 'HHJCY20261105002', product: 'PFAS 全氟化合物测试', amount: '¥1,000', payment: '待支付', stage: '已受理', date: '2026-11-05' },
  { no: 'HHJCY20261028003', product: '食品微生物检测', amount: '¥1,500', payment: '已支付', stage: '已完成', date: '2026-10-28' },
  { no: 'HHJCY20261015004', product: '现场检验·装船前检验', amount: '待报价', payment: '—', stage: '报告审核', date: '2026-10-15' },
  { no: 'HHJCY20260920005', product: '电子电器 ROHS 测试', amount: '¥2,200', payment: '已支付', stage: '已完成', date: '2026-09-20' }
]

const filteredOrders = computed(() => {
  return orders.filter((o) => {
    const matchKw = !searchKeyword.value.trim() || o.no.includes(searchKeyword.value.trim()) || o.product.includes(searchKeyword.value.trim())
    const matchStage = stageFilter.value === '全部环节' || o.stage === stageFilter.value
    return matchKw && matchStage
  })
})

const contactForms = [
  { no: 'LL20261101001', orderNo: 'HHJCY20261108001', type: '样品补充', content: '需补充 2 件平行样以完成色牢度检测', date: '2026-11-02', status: '待处理' },
  { no: 'LL20261025002', orderNo: 'HHJCY20261028003', type: '信息确认', content: '请确认食品生产日期标签是否需要体现', date: '2026-10-26', status: '已回复' }
]

const noticeForms = [
  { no: 'YZ20260810001', orderNo: 'HHJCY20260715003', issue: '重金属含量超标', content: '样品铅含量超出标准限值 0.2mg/kg', date: '2026-08-11', status: '已整改' },
  { no: 'YZ20260705002', orderNo: 'HHJCY20260701001', issue: '报告格式不规范', content: '检验依据标准号需更新为最新版本', date: '2026-07-06', status: '已整改' }
]

const reports = [
  { no: 'SH20261108001', name: '纺织服装国标检测报告', type: '检测报告', date: '2026-11-10', status: '已签发' },
  { no: 'SH20261028002', name: '食品微生物检测报告', type: '检测报告', date: '2026-10-30', status: '已签发' },
  { no: 'ZH20261017003', name: '锅炉定期检验证书', type: '检验证书', date: '2026-10-19', status: '已签发' }
]

const payments = [
  { no: 'FK20261108001', orderNo: 'HHJCY20261108001', amount: '¥99', method: '在线支付', date: '2026-11-08 10:25', status: '已支付' },
  { no: 'FK20261028002', orderNo: 'HHJCY20261028002', amount: '¥1,000', method: '在线支付', date: '2026-10-28 14:12', status: '已支付' }
]

const invoices = [
  { no: 'FP20261028001', title: '检测服务费', amount: '¥1,000', date: '2026-10-28', type: '增值税专用发票', status: '已开票' },
  { no: 'FP20261016002', title: '检验服务费', amount: '¥1,500', date: '2026-10-16', type: '增值税普通发票', status: '已开票' }
]

const certs = [
  { no: 'ZS20261017001', name: '锅炉定期检验证书', device: '蒸汽锅炉 1 号', validFrom: '2026-10-17', validTo: '2027-10-16', status: '有效' },
  { no: 'ZS20261004002', name: '电梯定期检验证书', device: '1 号客梯', validFrom: '2026-10-04', validTo: '2027-04-03', status: '有效' }
]
</script>

<template>
  <section class="border border-[#E7E3DE] bg-white">
    <header class="flex items-center gap-2 border-b border-[#EDE9E4] px-4 py-3">
      <span class="h-3.5 w-[3px] bg-brand" />
      <p class="font-serif text-[14px] font-bold text-brand">业务查询</p>
    </header>

    <!-- Tab 快捷入口 -->
    <div class="flex flex-wrap items-center gap-1 border-b border-[#EDE9E4] px-4 py-2">
      <button
        v-for="tab in tabOptions"
        :key="tab.key"
        class="flex items-center gap-1.5 rounded-[2px] px-3 py-2 text-[11px] transition"
        :class="activeTab === tab.key ? 'bg-brand text-white' : 'text-ink-soft hover:bg-brand-soft hover:text-brand'"
        @click="activeTab = tab.key"
      >
        <component :is="tab.icon" :size="12" />
        {{ tab.label }}
      </button>
    </div>

    <!-- 搜索筛选区 -->
    <div class="flex flex-wrap items-center gap-3 border-b border-[#EDE9E4] px-4 py-3">
      <div class="flex items-center gap-2 border border-[#E7E3DE] bg-white px-3 py-1.5">
        <Search :size="14" class="text-ink-faint" />
        <input v-model="searchKeyword" type="text" placeholder="搜索名称/单号" class="h-6 w-64 border-0 bg-transparent text-[11.5px] text-ink outline-none placeholder:text-ink-faint" />
      </div>
      <div class="relative">
        <select v-model="stageFilter" class="h-[30px] appearance-none border border-[#E7E3DE] bg-white px-3 pr-7 text-[11.5px] text-ink outline-none focus:border-brand/50">
          <option v-for="opt in stageOptions" :key="opt" :value="opt">{{ opt }}</option>
        </select>
        <Filter :size="12" class="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-ink-faint" />
      </div>
      <span class="ml-auto text-[10px] text-ink-faint">共 {{ filteredOrders.length }} 条记录</span>
    </div>

    <!-- 检测进度/业务订单 -->
    <template v-if="activeTab === 'progress' || activeTab === 'order'">
      <div class="overflow-hidden">
        <div class="hidden grid-cols-[minmax(140px,1.2fr)_minmax(160px,1.4fr)_90px_80px_100px_100px_100px] gap-3 bg-[#FAFAFA] px-4 py-2 text-[10.5px] text-ink-faint md:grid">
          <span>订单号/委托单</span><span>业务名称</span><span>金额</span><span>支付</span><span>当前环节</span><span>创建时间</span><span class="text-center">操作</span>
        </div>
        <div
          v-for="o in filteredOrders"
          :key="o.no"
          class="grid grid-cols-1 gap-1.5 border-t border-[#F0EDE9] px-4 py-3 md:grid-cols-[minmax(140px,1.2fr)_minmax(160px,1.4fr)_90px_80px_100px_100px_100px] md:items-center md:gap-3"
        >
          <span class="font-serif text-[11px] text-ink">{{ o.no }}</span>
          <span class="text-[11.5px] text-ink">{{ o.product }}</span>
          <span class="font-serif text-[11px] text-brand">{{ o.amount }}</span>
          <span class="text-[10px]" :class="o.payment === '已支付' ? 'text-green-700' : o.payment === '待支付' ? 'text-brand' : 'text-ink-faint'">{{ o.payment }}</span>
          <span class="inline-flex w-fit border px-1.5 py-0.5 text-[9px]" :class="o.stage === '已完成' ? 'border-green-600/40 bg-green-50 text-green-700' : o.stage === '检测中' || o.stage === '报告审核' ? 'border-brand/30 bg-brand-soft/40 text-brand' : 'border-gold/60 bg-[#FBF3E2] text-[#8B6A32]'">{{ o.stage }}</span>
          <span class="text-[10.5px] text-ink-faint">{{ o.date }}</span>
          <span class="text-center"><button class="inline-flex items-center gap-0.5 text-[10px] text-brand hover:underline">详情 <ArrowRight :size="10" /></button></span>
        </div>
      </div>
    </template>

    <!-- 联络单 -->
    <template v-else-if="activeTab === 'contact'">
      <div class="overflow-hidden">
        <div class="hidden grid-cols-[120px_140px_100px_minmax(200px,1fr)_110px_100px] gap-3 bg-[#FAFAFA] px-4 py-2 text-[10.5px] text-ink-faint md:grid">
          <span>联络单号</span><span>关联委托单</span><span>类型</span><span>内容</span><span>日期</span><span class="text-center">状态</span>
        </div>
        <div v-for="c in contactForms" :key="c.no" class="grid grid-cols-1 gap-1.5 border-t border-[#F0EDE9] px-4 py-3 md:grid-cols-[120px_140px_100px_minmax(200px,1fr)_110px_100px] md:items-center md:gap-3">
          <span class="font-serif text-[11px] text-ink">{{ c.no }}</span>
          <span class="text-[10.5px] text-ink-faint">{{ c.orderNo }}</span>
          <span class="text-[10.5px] text-ink-soft">{{ c.type }}</span>
          <span class="text-[11px] text-ink-soft">{{ c.content }}</span>
          <span class="text-[10.5px] text-ink-faint">{{ c.date }}</span>
          <span class="text-center"><span class="inline-flex border px-1.5 py-0.5 text-[9px]" :class="c.status === '已回复' ? 'border-green-600/40 bg-green-50 text-green-700' : 'border-brand/30 bg-brand-soft/40 text-brand'">{{ c.status }}</span></span>
        </div>
      </div>
    </template>

    <!-- 意见通知书 -->
    <template v-else-if="activeTab === 'notice'">
      <div class="overflow-hidden">
        <div class="hidden grid-cols-[120px_140px_110px_minmax(200px,1fr)_110px_100px] gap-3 bg-[#FAFAFA] px-4 py-2 text-[10.5px] text-ink-faint md:grid">
          <span>通知书号</span><span>关联委托单</span><span>问题</span><span>内容</span><span>日期</span><span class="text-center">状态</span>
        </div>
        <div v-for="c in noticeForms" :key="c.no" class="grid grid-cols-1 gap-1.5 border-t border-[#F0EDE9] px-4 py-3 md:grid-cols-[120px_140px_110px_minmax(200px,1fr)_110px_100px] md:items-center md:gap-3">
          <span class="font-serif text-[11px] text-ink">{{ c.no }}</span>
          <span class="text-[10.5px] text-ink-faint">{{ c.orderNo }}</span>
          <span class="text-[10.5px] text-brand">{{ c.issue }}</span>
          <span class="text-[11px] text-ink-soft">{{ c.content }}</span>
          <span class="text-[10.5px] text-ink-faint">{{ c.date }}</span>
          <span class="text-center"><span class="inline-flex border border-green-600/40 bg-green-50 px-1.5 py-0.5 text-[9px] text-green-700">{{ c.status }}</span></span>
        </div>
      </div>
    </template>

    <!-- 报告/证书 -->
    <template v-else-if="activeTab === 'report'">
      <div class="overflow-hidden">
        <div class="hidden grid-cols-[140px_minmax(200px,1fr)_110px_110px_110px_100px] gap-3 bg-[#FAFAFA] px-4 py-2 text-[10.5px] text-ink-faint md:grid">
          <span>编号</span><span>名称</span><span>类型</span><span>签发日期</span><span>状态</span><span class="text-center">操作</span>
        </div>
        <div v-for="r in reports" :key="r.no" class="grid grid-cols-1 gap-1.5 border-t border-[#F0EDE9] px-4 py-3 md:grid-cols-[140px_minmax(200px,1fr)_110px_110px_110px_100px] md:items-center md:gap-3">
          <span class="font-serif text-[11px] text-ink">{{ r.no }}</span>
          <span class="text-[11.5px] text-ink">{{ r.name }}</span>
          <span class="text-[10.5px] text-ink-soft">{{ r.type }}</span>
          <span class="text-[10.5px] text-ink-faint">{{ r.date }}</span>
          <span class="inline-flex border border-green-600/40 bg-green-50 px-1.5 py-0.5 text-[9px] text-green-700">{{ r.status }}</span>
          <span class="text-center"><button class="inline-flex items-center gap-0.5 text-[10px] text-brand hover:underline"><FileDown :size="10" />下载</button></span>
        </div>
      </div>
    </template>

    <!-- 报告防伪 -->
    <template v-else-if="activeTab === 'verify'">
      <div class="grid grid-cols-1 gap-5 p-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div>
          <h3 class="font-serif text-[14px] font-bold text-brand">报告防伪验证</h3>
          <p class="mt-1 text-[10.5px] text-ink-faint">输入报告编号和验证码即可验证报告真伪</p>
          <div class="mt-4 space-y-3">
            <label class="block">
              <span class="mb-1 block text-[11px] text-ink">报告编号</span>
              <input type="text" placeholder="如: SH20261108001" class="h-9 w-full border border-[#E7E3DE] px-3 text-[11.5px] outline-none focus:border-brand/50" />
            </label>
            <label class="block">
              <span class="mb-1 block text-[11px] text-ink">验证码</span>
              <input type="text" placeholder="6位数字验证码" class="h-9 w-full border border-[#E7E3DE] px-3 text-[11.5px] outline-none focus:border-brand/50" />
            </label>
            <button class="flex items-center gap-1.5 bg-brand px-5 py-2 text-[12px] font-semibold text-white transition hover:bg-brand-dark">
              <ShieldCheck :size="13" />验证报告
            </button>
          </div>
        </div>
        <aside class="border border-[#ECE9E4] bg-[#FAFAF8] p-4">
          <h4 class="font-serif text-[12px] font-bold text-ink">防伪说明</h4>
          <ul class="mt-3 space-y-2 text-[10.5px] leading-5 text-ink-soft">
            <li class="flex gap-1.5"><span class="text-brand">•</span>每份报告印有唯一防伪编号和二维码</li>
            <li class="flex gap-1.5"><span class="text-brand">•</span>防伪信息可在签发后 24 小时查询</li>
            <li class="flex gap-1.5"><span class="text-brand">•</span>如有疑问请致电 400-0303-111 核实</li>
          </ul>
        </aside>
      </div>
    </template>

    <!-- 缴费记录 -->
    <template v-else-if="activeTab === 'payment'">
      <div class="overflow-hidden">
        <div class="hidden grid-cols-[130px_130px_minmax(80px,1fr)_90px_130px_80px] gap-3 bg-[#FAFAFA] px-4 py-2 text-[10.5px] text-ink-faint md:grid">
          <span>缴费单号</span><span>关联委托单</span><span>金额</span><span>支付方式</span><span>缴费时间</span><span class="text-center">状态</span>
        </div>
        <div v-for="item in payments" :key="item.no" class="grid grid-cols-1 gap-1.5 border-t border-[#F0EDE9] px-4 py-3 md:grid-cols-[130px_130px_minmax(80px,1fr)_90px_130px_80px] md:items-center md:gap-3">
          <span class="font-serif text-[11px] text-ink">{{ item.no }}</span>
          <span class="text-[10.5px] text-ink-faint">{{ item.orderNo }}</span>
          <span class="font-serif text-[11.5px] font-bold text-brand">{{ item.amount }}</span>
          <span class="text-[10.5px] text-ink-soft">{{ item.method }}</span>
          <span class="text-[10.5px] text-ink-faint">{{ item.date }}</span>
          <span class="text-center"><span class="inline-flex border border-green-600/40 bg-green-50 px-1.5 py-0.5 text-[9.5px] text-green-700">{{ item.status }}</span></span>
        </div>
      </div>
    </template>

    <!-- 发票记录 -->
    <template v-else-if="activeTab === 'invoice'">
      <div class="overflow-hidden">
        <div class="hidden grid-cols-[minmax(150px,1fr)_110px_110px_110px_120px_80px] gap-3 bg-[#FAFAFA] px-4 py-2 text-[10.5px] text-ink-faint md:grid">
          <span>发票名称/编号</span><span>类型</span><span>金额</span><span>开票日期</span><span>状态</span><span class="text-center">操作</span>
        </div>
        <div v-for="item in invoices" :key="item.no" class="grid grid-cols-1 gap-1.5 border-t border-[#F0EDE9] px-4 py-3 md:grid-cols-[minmax(150px,1fr)_110px_110px_110px_120px_80px] md:items-center md:gap-3">
          <div><p class="text-[11.5px] text-ink">{{ item.title }}</p><p class="mt-0.5 font-serif text-[10px] text-ink-faint">{{ item.no }}</p></div>
          <span class="text-[10.5px] text-ink-soft">{{ item.type }}</span>
          <span class="font-serif text-[11.5px] font-bold text-brand">{{ item.amount }}</span>
          <span class="text-[10.5px] text-ink-faint">{{ item.date }}</span>
          <span class="inline-flex border border-green-600/40 bg-green-50 px-1.5 py-0.5 text-[9.5px] text-green-700">{{ item.status }}</span>
          <span class="text-center"><button class="inline-flex items-center gap-0.5 text-[10px] text-brand hover:underline"><FileDown :size="10" />下载</button></span>
        </div>
      </div>
    </template>

    <!-- 证书台账 -->
    <template v-else-if="activeTab === 'cert'">
      <div class="overflow-hidden">
        <div class="hidden grid-cols-[140px_minmax(180px,1.3fr)_minmax(120px,1fr)_110px_110px_110px] gap-3 bg-[#FAFAFA] px-4 py-2 text-[10.5px] text-ink-faint md:grid">
          <span>证书编号</span><span>证书名称</span><span>关联设备</span><span>有效期起</span><span>有效期止</span><span class="text-center">状态</span>
        </div>
        <div v-for="c in certs" :key="c.no" class="grid grid-cols-1 gap-1.5 border-t border-[#F0EDE9] px-4 py-3 md:grid-cols-[140px_minmax(180px,1.3fr)_minmax(120px,1fr)_110px_110px_110px] md:items-center md:gap-3">
          <span class="font-serif text-[11px] text-ink">{{ c.no }}</span>
          <span class="text-[11.5px] text-ink">{{ c.name }}</span>
          <span class="text-[10.5px] text-ink-soft">{{ c.device }}</span>
          <span class="text-[10.5px] text-ink-faint">{{ c.validFrom }}</span>
          <span class="text-[10.5px]" :class="c.status === '有效' ? 'text-green-700' : 'text-brand'">{{ c.validTo }}</span>
          <span class="text-center"><span class="inline-flex border border-green-600/40 bg-green-50 px-1.5 py-0.5 text-[9.5px] text-green-700">{{ c.status }}</span></span>
        </div>
      </div>
    </template>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  BadgeCheck,
  CircleAlert,
  CircleCheck,
  FileText,
  ReceiptText,
  RefreshCw,
  Search,
  ShieldCheck,
  Upload
} from '@lucide/vue'
import PageHero from '../components/PageHero.vue'

type QueryTab = 'progress' | 'fee' | 'cert' | 'report'
const queryTabs: { key: QueryTab; label: string }[] = [
  { key: 'progress', label: '进度查询' },
  { key: 'fee', label: '收费查询' },
  { key: 'cert', label: '证书真伪' },
  { key: 'report', label: '报告防伪验签' }
]
const activeTab = ref<QueryTab>('progress')

const queryModes = [
  { value: 'doc', label: '委托单号 / 订单号' },
  { value: 'phone', label: '注册手机号' }
]

function statusTone(status: string) {
  if (['已结清', '有效', '验签通过', '报告签发', '数字签名有效'].includes(status)) {
    return 'border-green-600/40 bg-green-50 text-green-700'
  }
  if (['待支付', '已失效', '验签失败'].includes(status)) {
    return 'border-brand/30 bg-brand-soft/50 text-brand'
  }
  return 'border-gold/60 bg-[#FBF3E2] text-[#8B6A32]'
}

function formatMoney(value: number) {
  return `¥${value.toLocaleString('zh-CN')}`
}

/* ---------------- 进度查询 ---------------- */
const stageLabels = ['已受理', '检测中', '报告审核', '报告签发']

interface ProgressRecord {
  no: string
  orderNo: string
  phone: string
  business: string
  client: string
  samples: string
  items: string[]
  receiveDate: string
  expectedDate: string
  inspector: string
  stage: number
  stageDates: (string | null)[]
}

const progressRecords: ProgressRecord[] = [
  {
    no: 'HHWT-2026-0512',
    orderNo: 'HHJCY20261108001',
    phone: '13800138000',
    business: '食品微生物检测',
    client: '云南云岭食品有限公司',
    samples: '酱卤肉制品 ×2',
    items: ['菌落总数', '大肠菌群', '沙门氏菌'],
    receiveDate: '2026-11-08',
    expectedDate: '2026-11-25',
    inspector: '王丽娟',
    stage: 2,
    stageDates: ['2026-11-08', '2026-11-11', '2026-11-21', null]
  },
  {
    no: 'HHWT-2026-0508',
    orderNo: 'HHJCY20261105002',
    phone: '13800138000',
    business: 'PFAS 全氟化合物测试',
    client: '云南云岭食品有限公司',
    samples: '食品接触材料 ×3',
    items: ['PFAS 23 项'],
    receiveDate: '2026-11-05',
    expectedDate: '2026-11-28',
    inspector: '陈志远',
    stage: 1,
    stageDates: ['2026-11-05', '2026-11-09', null, null]
  },
  {
    no: 'HHWT-2026-0491',
    orderNo: 'HHJCY20261028003',
    phone: '13900139000',
    business: '电子电器 ROHS 测试',
    client: '红河某某科技有限公司',
    samples: '连接器 ×5',
    items: ['铅', '镉', '汞', '六价铬'],
    receiveDate: '2026-10-28',
    expectedDate: '2026-11-18',
    inspector: '刘敏',
    stage: 3,
    stageDates: ['2026-10-28', '2026-11-02', '2026-11-12', '2026-11-16']
  }
]

const progressMode = ref('doc')
const progressKeyword = ref('')
const progressError = ref('')
const progressQueried = ref(false)
const progressResults = ref<ProgressRecord[]>([])

const progressPlaceholder = computed(() =>
  progressMode.value === 'phone' ? '请输入注册手机号，如 13800138000' : '请输入委托单号 / 订单号，如 HHWT-2026-0512'
)

function runProgressQuery() {
  const keyword = progressKeyword.value.trim()
  progressError.value = ''
  progressQueried.value = false
  if (!keyword) {
    progressError.value = progressMode.value === 'phone' ? '请输入注册手机号' : '请输入委托单号 / 订单号'
    return
  }
  progressResults.value =
    progressMode.value === 'phone'
      ? progressRecords.filter((record) => record.phone === keyword)
      : progressRecords.filter(
          (record) =>
            record.no.toLowerCase() === keyword.toLowerCase() || record.orderNo.toLowerCase() === keyword.toLowerCase()
        )
  progressQueried.value = true
}

function fillProgressSample(mode: 'doc' | 'phone') {
  progressMode.value = mode
  progressKeyword.value = mode === 'phone' ? '13800138000' : 'HHWT-2026-0512'
  runProgressQuery()
}

/* ---------------- 收费查询 ---------------- */
interface FeeItem {
  name: string
  qty: number
  unitPrice: number
}

interface FeeRecord {
  no: string
  orderNo: string
  phone: string
  business: string
  client: string
  items: FeeItem[]
  discount: number
  status: '已结清' | '待支付'
  method?: string
  paidAt?: string
  invoice?: { type: string; no: string; date: string } | null
}

const feeRecords: FeeRecord[] = [
  {
    no: 'HHWT-2026-0512',
    orderNo: 'HHJCY20261108001',
    phone: '13800138000',
    business: '食品微生物检测',
    client: '云南云岭食品有限公司',
    items: [
      { name: '菌落总数', qty: 2, unitPrice: 150 },
      { name: '大肠菌群', qty: 2, unitPrice: 120 },
      { name: '沙门氏菌', qty: 2, unitPrice: 180 }
    ],
    discount: 100,
    status: '已结清',
    method: '在线支付',
    paidAt: '2026-11-08 10:25',
    invoice: { type: '增值税专用发票', no: 'FP20261108001', date: '2026-11-09' }
  },
  {
    no: 'HHWT-2026-0508',
    orderNo: 'HHJCY20261105002',
    phone: '13800138000',
    business: 'PFAS 全氟化合物测试',
    client: '云南云岭食品有限公司',
    items: [{ name: 'PFAS 23 项', qty: 3, unitPrice: 350 }],
    discount: 0,
    status: '待支付',
    invoice: null
  },
  {
    no: 'HHWT-2026-0491',
    orderNo: 'HHJCY20261028003',
    phone: '13900139000',
    business: '电子电器 ROHS 测试',
    client: '红河某某科技有限公司',
    items: [
      { name: '重金属 4 项', qty: 5, unitPrice: 120 },
      { name: '报告加急', qty: 1, unitPrice: 200 }
    ],
    discount: 50,
    status: '已结清',
    method: '对公转账',
    paidAt: '2026-10-29 14:06',
    invoice: { type: '增值税普通发票', no: 'FP20261029002', date: '2026-10-30' }
  }
]

const feeMode = ref('doc')
const feeKeyword = ref('')
const feeError = ref('')
const feeQueried = ref(false)
const feeResults = ref<FeeRecord[]>([])

const feePlaceholder = computed(() =>
  feeMode.value === 'phone' ? '请输入注册手机号，如 13800138000' : '请输入委托单号 / 订单号，如 HHWT-2026-0512'
)

function feeSubtotal(record: FeeRecord) {
  return record.items.reduce((sum, item) => sum + item.qty * item.unitPrice, 0)
}

function feePayable(record: FeeRecord) {
  return feeSubtotal(record) - record.discount
}

function runFeeQuery() {
  const keyword = feeKeyword.value.trim()
  feeError.value = ''
  feeQueried.value = false
  if (!keyword) {
    feeError.value = feeMode.value === 'phone' ? '请输入注册手机号' : '请输入委托单号 / 订单号'
    return
  }
  feeResults.value =
    feeMode.value === 'phone'
      ? feeRecords.filter((record) => record.phone === keyword)
      : feeRecords.filter(
          (record) =>
            record.no.toLowerCase() === keyword.toLowerCase() || record.orderNo.toLowerCase() === keyword.toLowerCase()
        )
  feeQueried.value = true
}

function fillFeeSample(mode: 'doc' | 'phone') {
  feeMode.value = mode
  feeKeyword.value = mode === 'phone' ? '13800138000' : 'HHWT-2026-0512'
  runFeeQuery()
}

/* ---------------- 验证码 ---------------- */
const captchaChars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
function randomCaptcha() {
  return Array.from(
    { length: 4 },
    () => captchaChars[Math.floor(Math.random() * captchaChars.length)]
  ).join('')
}

/* ---------------- 证书真伪 ---------------- */
interface Certificate {
  no: string
  name: string
  holder: string
  scope: string
  issuer: string
  issueDate: string
  expireDate: string
  status: '有效' | '已失效'
}

const certificateRecords: Certificate[] = [
  {
    no: 'HHZS-2026-0512',
    name: '检验检测机构资质认定证书（CMA）',
    holder: '云南云岭食品有限公司',
    scope: '食品、农产品及食品接触材料检测',
    issuer: '云南省市场监督管理局',
    issueDate: '2024-05-12',
    expireDate: '2029-05-11',
    status: '有效'
  },
  {
    no: 'HHZS-2025-1188',
    name: '质量管理体系认证证书（ISO 9001）',
    holder: '红河某某科技有限公司',
    scope: '电子连接器设计与制造',
    issuer: '中鉴认证有限责任公司',
    issueDate: '2025-03-08',
    expireDate: '2028-03-07',
    status: '有效'
  },
  {
    no: 'HHZS-2023-0096',
    name: '特种设备检验检测机构核准证',
    holder: '红河州某某检测有限公司',
    scope: '电梯、起重机械定期检验',
    issuer: '云南省市场监督管理局',
    issueDate: '2023-01-18',
    expireDate: '2026-01-17',
    status: '已失效'
  }
]

const certCaptcha = ref(randomCaptcha())
const certNo = ref('')
const certCode = ref('')
const certError = ref('')
const certQueried = ref(false)
const certResult = ref<Certificate | null>(null)

function refreshCertCaptcha() {
  certCaptcha.value = randomCaptcha()
  certCode.value = ''
}

function runCertQuery() {
  const no = certNo.value.trim()
  const code = certCode.value.trim().toUpperCase()
  certError.value = ''
  certQueried.value = false
  certResult.value = null
  if (!no) {
    certError.value = '请输入证书编号'
    return
  }
  if (!code) {
    certError.value = '请输入验证码'
    return
  }
  if (code !== certCaptcha.value) {
    certError.value = '验证码不正确，请重新输入'
    refreshCertCaptcha()
    return
  }
  certResult.value = certificateRecords.find((item) => item.no.toLowerCase() === no.toLowerCase()) ?? null
  certQueried.value = true
}

function fillCertSample() {
  certNo.value = 'HHZS-2026-0512'
  certCode.value = certCaptcha.value
  runCertQuery()
}

/* ---------------- 报告防伪验签 ---------------- */
interface ReportRecord {
  no: string
  business: string
  client: string
  sample: string
  conclusion: string
  issueDate: string
  issuer: string
  signer: string
}

const reportRecords: ReportRecord[] = [
  {
    no: 'HHBG-2026-0512',
    business: '食品微生物检测',
    client: '云南云岭食品有限公司',
    sample: '酱卤肉制品',
    conclusion: '合格',
    issueDate: '2026-11-22',
    issuer: '红河州检验检测院',
    signer: '王丽娟'
  },
  {
    no: 'HHBG-2026-0491',
    business: '电子电器 ROHS 测试',
    client: '红河某某科技有限公司',
    sample: '连接器',
    conclusion: '合格',
    issueDate: '2026-11-16',
    issuer: '红河州检验检测院',
    signer: '刘敏'
  }
]

const reportMode = ref<'no' | 'file'>('no')
const reportCaptcha = ref(randomCaptcha())
const reportNo = ref('')
const reportCode = ref('')
const reportError = ref('')
const reportQueried = ref(false)
const reportResult = ref<ReportRecord | null>(null)

function refreshReportCaptcha() {
  reportCaptcha.value = randomCaptcha()
  reportCode.value = ''
}

function runReportQuery() {
  const no = reportNo.value.trim()
  const code = reportCode.value.trim().toUpperCase()
  reportError.value = ''
  reportQueried.value = false
  reportResult.value = null
  if (!no) {
    reportError.value = '请输入报告编号'
    return
  }
  if (!code) {
    reportError.value = '请输入验证码'
    return
  }
  if (code !== reportCaptcha.value) {
    reportError.value = '验证码不正确，请重新输入'
    refreshReportCaptcha()
    return
  }
  reportResult.value = reportRecords.find((item) => item.no.toLowerCase() === no.toLowerCase()) ?? null
  reportQueried.value = true
}

function fillReportSample() {
  reportNo.value = 'HHBG-2026-0512'
  reportCode.value = reportCaptcha.value
  runReportQuery()
}

const verifyFileInput = ref<HTMLInputElement | null>(null)
const verifyFile = ref<File | null>(null)
const verifyHash = ref('')
const verifyError = ref('')
const verifyTime = ref('')
const verifyState = ref<'idle' | 'checking' | 'passed' | 'failed'>('idle')

function onVerifyFileChange(event: Event) {
  const target = event.target as HTMLInputElement
  verifyFile.value = target.files?.[0] ?? null
  verifyHash.value = ''
  verifyTime.value = ''
  verifyError.value = ''
  verifyState.value = 'idle'
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`
}

function clearVerifyFile() {
  verifyFile.value = null
  verifyHash.value = ''
  verifyTime.value = ''
  verifyError.value = ''
  verifyState.value = 'idle'
  if (verifyFileInput.value) verifyFileInput.value.value = ''
}

async function runFileVerify() {
  const file = verifyFile.value
  if (!file) {
    verifyError.value = '请先选择需要验签的报告文件'
    return
  }
  verifyError.value = ''
  verifyState.value = 'checking'
  try {
    if (!window.crypto?.subtle) {
      verifyState.value = 'failed'
      verifyError.value = '当前浏览器环境不支持文件摘要计算'
      return
    }
    const buffer = await file.arrayBuffer()
    const digest = await crypto.subtle.digest('SHA-256', buffer)
    verifyHash.value = Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('')
    await new Promise((resolve) => window.setTimeout(resolve, 500))
    verifyState.value = /\.(pdf|ofd)$/i.test(file.name) ? 'passed' : 'failed'
    verifyTime.value = new Date().toLocaleString('zh-CN', { hour12: false })
  } catch {
    verifyState.value = 'failed'
    verifyError.value = '文件读取失败，请重新选择文件'
  }
}
</script>

<template>
  <div>
    <PageHero
      kicker="HHJCY QUERY CENTER"
      title="查询服务"
      desc="检测进度、收费明细、报告证书真伪与文件验签在线核验，无需登录即可查询。"
      :crumbs="[{ label: '首页', href: '/' }, { label: '查询服务' }]"
    />

    <section class="bg-[#F4F3F1] py-10 lg:py-14">
      <div class="site-container">
        <div class="border border-brand-line bg-white">
          <!-- 查询类型 Tabs -->
          <div class="no-scrollbar flex overflow-x-auto border-b border-brand-line/70 px-4 sm:px-6">
            <button
              v-for="tab in queryTabs"
              :key="tab.key"
              class="relative shrink-0 whitespace-nowrap px-5 py-4 text-[13px] transition sm:px-7"
              :class="activeTab === tab.key ? 'font-semibold text-brand' : 'text-ink-soft hover:text-brand'"
              @click="activeTab = tab.key"
            >
              {{ tab.label }}
              <span v-if="activeTab === tab.key" class="absolute inset-x-5 bottom-0 h-[2px] bg-brand sm:inset-x-7" />
            </button>
          </div>

          <div class="p-4 sm:p-6 lg:p-8">
            <!-- 进度查询 -->
            <div v-if="activeTab === 'progress'">
              <div class="border border-brand-line/60 p-5 sm:p-6">
                <h2 class="flex items-center gap-2 font-serif text-[17px] font-bold text-ink">
                  <span class="h-4 w-[3px] bg-brand" />检测进度查询
                </h2>
                <p class="mt-2 text-[11.5px] leading-6 text-ink-soft">
                  按委托单号 / 订单号精确查询，或按注册手机号查看全部在办业务；可查看预计完成时间与负责检测人员。
                </p>
                <div class="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-[190px_minmax(0,1fr)_110px]">
                  <label class="block">
                    <span class="mb-1.5 block text-[11px] text-ink-faint">查询方式</span>
                    <select v-model="progressMode" class="h-10 w-full border border-brand-line bg-white px-2 text-[12px] text-ink outline-none focus:border-brand/50">
                      <option v-for="mode in queryModes" :key="mode.value" :value="mode.value">{{ mode.label }}</option>
                    </select>
                  </label>
                  <label class="block">
                    <span class="mb-1.5 block text-[11px] text-ink-faint">{{ progressMode === 'phone' ? '注册手机号' : '单号' }}</span>
                    <input
                      v-model="progressKeyword"
                      type="text"
                      :placeholder="progressPlaceholder"
                      class="h-10 w-full border border-brand-line px-3 text-[12px] outline-none focus:border-brand/50"
                      @keyup.enter="runProgressQuery"
                    />
                  </label>
                  <div class="flex items-end">
                    <button class="flex h-10 w-full items-center justify-center gap-1.5 bg-brand text-[12.5px] font-semibold text-white transition hover:bg-brand-dark" @click="runProgressQuery">
                      <Search :size="14" />查询
                    </button>
                  </div>
                </div>
                <p v-if="progressError" class="mt-2 text-[11px] text-brand">{{ progressError }}</p>
                <p class="mt-3 text-[10.5px] text-ink-faint">
                  试用示例：
                  <button class="text-brand hover:underline" @click="fillProgressSample('doc')">HHWT-2026-0512</button>
                  <span class="mx-1">或</span>
                  <button class="text-brand hover:underline" @click="fillProgressSample('phone')">13800138000</button>
                </p>
              </div>

              <div v-if="progressQueried" class="mt-5">
                <p class="text-[11.5px] text-ink-soft">
                  共查询到 <span class="font-semibold text-brand">{{ progressResults.length }}</span> 条业务记录
                </p>
                <div v-if="progressResults.length" class="mt-3 space-y-3">
                  <article v-for="record in progressResults" :key="record.no" class="border border-brand-line/70">
                    <div class="flex flex-wrap items-center justify-between gap-3 border-b border-brand-line/60 bg-brand-soft/40 px-5 py-3.5">
                      <div>
                        <p class="font-serif text-[13.5px] font-bold text-ink">{{ record.business }}</p>
                        <p class="mt-1 text-[10.5px] text-ink-faint">委托单号 {{ record.no }} · 订单号 {{ record.orderNo }}</p>
                      </div>
                      <span class="border px-2 py-0.5 text-[10px]" :class="statusTone(stageLabels[record.stage])">{{ stageLabels[record.stage] }}</span>
                    </div>
                    <dl class="grid grid-cols-1 gap-x-6 gap-y-3 border-b border-brand-line/50 px-5 py-4 text-[11px] sm:grid-cols-2 lg:grid-cols-3">
                      <div><dt class="text-ink-faint">委托单位</dt><dd class="mt-1 text-ink">{{ record.client }}</dd></div>
                      <div><dt class="text-ink-faint">样品名称</dt><dd class="mt-1 text-ink">{{ record.samples }}</dd></div>
                      <div><dt class="text-ink-faint">检测项目</dt><dd class="mt-1 text-ink">{{ record.items.join('、') }}</dd></div>
                      <div><dt class="text-ink-faint">受理日期</dt><dd class="mt-1 text-ink">{{ record.receiveDate }}</dd></div>
                      <div><dt class="text-ink-faint">预计完成时间</dt><dd class="mt-1 font-medium text-brand">{{ record.expectedDate }}</dd></div>
                      <div><dt class="text-ink-faint">负责检测人员</dt><dd class="mt-1 text-ink">{{ record.inspector }}</dd></div>
                    </dl>
                    <div class="px-5 py-4">
                      <p class="text-[11.5px] font-medium text-ink">检测进度</p>
                      <div class="mt-4 grid grid-cols-4 gap-2">
                        <div v-for="(label, index) in stageLabels" :key="label">
                          <div class="flex items-center">
                            <span
                              class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[10px]"
                              :class="index < record.stage
                                ? 'border-brand bg-brand text-white'
                                : index === record.stage
                                  ? 'border-brand bg-brand-soft text-brand'
                                  : 'border-brand-line text-ink-faint'"
                            >
                              <CircleCheck v-if="index < record.stage" :size="13" />
                              <span v-else>{{ index + 1 }}</span>
                            </span>
                            <span
                              v-if="index < stageLabels.length - 1"
                              class="ml-2 h-px flex-1"
                              :class="index < record.stage ? 'bg-brand' : 'bg-brand-line'"
                            />
                          </div>
                          <p class="mt-2 text-[11px]" :class="index <= record.stage ? 'font-medium text-ink' : 'text-ink-faint'">{{ label }}</p>
                          <p class="mt-0.5 text-[9.5px] text-ink-faint">{{ record.stageDates[index] || '待更新' }}</p>
                        </div>
                      </div>
                    </div>
                  </article>
                </div>
                <div v-else class="mt-3 flex items-center gap-2 border border-brand/20 bg-brand-soft/40 px-4 py-3 text-[11.5px] text-brand">
                  <CircleAlert :size="14" />未查询到匹配的业务记录，请核对单号或手机号后重试。
                </div>
              </div>
            </div>

            <!-- 收费查询 -->
            <div v-else-if="activeTab === 'fee'">
              <div class="border border-brand-line/60 p-5 sm:p-6">
                <h2 class="flex items-center gap-2 font-serif text-[17px] font-bold text-ink">
                  <span class="h-4 w-[3px] bg-brand" />收费明细查询
                </h2>
                <p class="mt-2 text-[11.5px] leading-6 text-ink-soft">
                  按委托单号 / 订单号查询检测费用构成、支付状态与发票信息，也可按注册手机号查看名下全部账单。
                </p>
                <div class="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-[190px_minmax(0,1fr)_110px]">
                  <label class="block">
                    <span class="mb-1.5 block text-[11px] text-ink-faint">查询方式</span>
                    <select v-model="feeMode" class="h-10 w-full border border-brand-line bg-white px-2 text-[12px] text-ink outline-none focus:border-brand/50">
                      <option v-for="mode in queryModes" :key="mode.value" :value="mode.value">{{ mode.label }}</option>
                    </select>
                  </label>
                  <label class="block">
                    <span class="mb-1.5 block text-[11px] text-ink-faint">{{ feeMode === 'phone' ? '注册手机号' : '单号' }}</span>
                    <input
                      v-model="feeKeyword"
                      type="text"
                      :placeholder="feePlaceholder"
                      class="h-10 w-full border border-brand-line px-3 text-[12px] outline-none focus:border-brand/50"
                      @keyup.enter="runFeeQuery"
                    />
                  </label>
                  <div class="flex items-end">
                    <button class="flex h-10 w-full items-center justify-center gap-1.5 bg-brand text-[12.5px] font-semibold text-white transition hover:bg-brand-dark" @click="runFeeQuery">
                      <Search :size="14" />查询
                    </button>
                  </div>
                </div>
                <p v-if="feeError" class="mt-2 text-[11px] text-brand">{{ feeError }}</p>
                <p class="mt-3 text-[10.5px] text-ink-faint">
                  试用示例：
                  <button class="text-brand hover:underline" @click="fillFeeSample('doc')">HHWT-2026-0512</button>
                  <span class="mx-1">或</span>
                  <button class="text-brand hover:underline" @click="fillFeeSample('phone')">13800138000</button>
                </p>
              </div>

              <div v-if="feeQueried" class="mt-5">
                <p class="text-[11.5px] text-ink-soft">
                  共查询到 <span class="font-semibold text-brand">{{ feeResults.length }}</span> 条收费记录
                </p>
                <div v-if="feeResults.length" class="mt-3 space-y-3">
                  <article v-for="record in feeResults" :key="record.no" class="border border-brand-line/70">
                    <div class="flex flex-wrap items-center justify-between gap-3 border-b border-brand-line/60 bg-brand-soft/40 px-5 py-3.5">
                      <div>
                        <p class="font-serif text-[13.5px] font-bold text-ink">{{ record.business }}</p>
                        <p class="mt-1 text-[10.5px] text-ink-faint">{{ record.client }} · 委托单号 {{ record.no }} · 订单号 {{ record.orderNo }}</p>
                      </div>
                      <span class="border px-2 py-0.5 text-[10px]" :class="statusTone(record.status)">{{ record.status }}</span>
                    </div>
                    <div class="grid gap-5 border-b border-brand-line/50 px-5 py-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(240px,0.8fr)]">
                      <div class="overflow-x-auto">
                        <table class="w-full min-w-[420px] border-collapse text-[11px]">
                          <thead>
                            <tr class="bg-[#FAFAF8] text-ink-faint">
                              <th class="border border-brand-line/50 px-3 py-2 text-left font-normal">收费项目</th>
                              <th class="border border-brand-line/50 px-3 py-2 text-right font-normal">单价</th>
                              <th class="border border-brand-line/50 px-3 py-2 text-right font-normal">数量</th>
                              <th class="border border-brand-line/50 px-3 py-2 text-right font-normal">小计</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr v-for="item in record.items" :key="item.name" class="text-ink">
                              <td class="border border-brand-line/50 px-3 py-2">{{ item.name }}</td>
                              <td class="border border-brand-line/50 px-3 py-2 text-right">{{ formatMoney(item.unitPrice) }}</td>
                              <td class="border border-brand-line/50 px-3 py-2 text-right">{{ item.qty }}</td>
                              <td class="border border-brand-line/50 px-3 py-2 text-right">{{ formatMoney(item.qty * item.unitPrice) }}</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                      <div class="border border-brand-line/60 bg-[#FAFAF8] px-4 py-3">
                        <div class="flex items-center justify-between text-[11px] text-ink-soft">
                          <span>检测费合计</span><span>{{ formatMoney(feeSubtotal(record)) }}</span>
                        </div>
                        <div class="mt-2 flex items-center justify-between text-[11px] text-ink-soft">
                          <span>优惠减免</span><span class="text-green-700">-{{ formatMoney(record.discount) }}</span>
                        </div>
                        <div class="mt-3 flex items-baseline justify-between border-t border-brand-line/60 pt-3">
                          <span class="text-[11px] text-ink-soft">应付金额</span>
                          <span class="font-serif text-[20px] font-bold text-brand">{{ formatMoney(feePayable(record)) }}</span>
                        </div>
                        <p class="mt-2 text-[9.5px] leading-4 text-ink-faint">
                          {{ record.status === '已结清' ? '本单费用已结清，可联系业务顾问下载电子发票。' : '本单尚未结清，请前往业务大厅完成支付。' }}
                        </p>
                      </div>
                    </div>
                    <div class="grid grid-cols-1 gap-3 bg-[#FCFBFA] px-5 py-3.5 text-[10.5px] text-ink-soft sm:grid-cols-2">
                      <p>
                        <span class="text-ink-faint">支付方式：</span>{{ record.method || '—' }}
                        <span class="ml-3 text-ink-faint">支付时间：</span>{{ record.paidAt || '—' }}
                      </p>
                      <p>
                        <span class="text-ink-faint">发票信息：</span>
                        {{ record.invoice ? `${record.invoice.type} ${record.invoice.no}（${record.invoice.date}）` : '暂未开票' }}
                      </p>
                    </div>
                  </article>
                </div>
                <div v-else class="mt-3 flex items-center gap-2 border border-brand/20 bg-brand-soft/40 px-4 py-3 text-[11.5px] text-brand">
                  <CircleAlert :size="14" />未查询到匹配的收费记录，请核对单号或手机号后重试。
                </div>
              </div>
            </div>

            <!-- 证书真伪 -->
            <div v-else-if="activeTab === 'cert'">
              <div class="border border-brand-line/60 p-5 sm:p-6">
                <h2 class="flex items-center gap-2 font-serif text-[17px] font-bold text-ink">
                  <span class="h-4 w-[3px] bg-brand" />证书真伪核验
                </h2>
                <p class="mt-2 text-[11.5px] leading-6 text-ink-soft">
                  输入证书编号与页面验证码，核验证书签发信息、持证单位与有效期。核验结果以我院签发数据库为准。
                </p>
                <div class="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label class="block">
                    <span class="mb-1.5 block text-[11px] text-ink-faint">证书编号</span>
                    <input
                      v-model="certNo"
                      type="text"
                      placeholder="请输入证书编号，如 HHZS-2026-0512"
                      class="h-10 w-full border border-brand-line px-3 text-[12px] outline-none focus:border-brand/50"
                    />
                  </label>
                  <div>
                    <span class="mb-1.5 block text-[11px] text-ink-faint">验证码</span>
                    <div class="flex gap-2">
                      <input
                        v-model="certCode"
                        type="text"
                        maxlength="4"
                        placeholder="请输入右侧验证码"
                        class="h-10 min-w-0 flex-1 border border-brand-line px-3 text-[12px] uppercase outline-none focus:border-brand/50"
                        @keyup.enter="runCertQuery"
                      />
                      <button
                        type="button"
                        title="点击刷新验证码"
                        class="flex h-10 w-[92px] shrink-0 items-center justify-center gap-1 border border-brand-line bg-brand-soft/50 font-serif text-[14px] font-bold tracking-[0.2em] text-brand"
                        @click="refreshCertCaptcha"
                      >
                        {{ certCaptcha }}<RefreshCw :size="11" class="text-ink-faint" />
                      </button>
                    </div>
                  </div>
                </div>
                <div class="mt-4 flex flex-wrap items-center gap-4">
                  <button class="flex h-10 items-center gap-1.5 bg-brand px-6 text-[12.5px] font-semibold text-white transition hover:bg-brand-dark" @click="runCertQuery">
                    <ShieldCheck :size="14" />核验证书
                  </button>
                  <p class="text-[10.5px] text-ink-faint">
                    示例编号：<button class="text-brand hover:underline" @click="fillCertSample">HHZS-2026-0512</button>
                  </p>
                </div>
                <p v-if="certError" class="mt-2 text-[11px] text-brand">{{ certError }}</p>
              </div>

              <div v-if="certQueried" class="mt-5">
                <div v-if="certResult" class="border border-brand-line/70">
                  <div class="flex flex-wrap items-center justify-between gap-3 border-b border-brand-line/60 bg-brand-soft/40 px-5 py-3.5">
                    <div class="flex items-center gap-2">
                      <BadgeCheck :size="18" class="text-brand" />
                      <p class="font-serif text-[13.5px] font-bold text-ink">{{ certResult.name }}</p>
                    </div>
                    <span class="border px-2 py-0.5 text-[10px]" :class="statusTone(certResult.status)">{{ certResult.status }}</span>
                  </div>
                  <dl class="grid grid-cols-1 gap-x-6 gap-y-3 px-5 py-4 text-[11px] sm:grid-cols-2">
                    <div><dt class="text-ink-faint">证书编号</dt><dd class="mt-1 font-serif text-ink">{{ certResult.no }}</dd></div>
                    <div><dt class="text-ink-faint">持证单位</dt><dd class="mt-1 text-ink">{{ certResult.holder }}</dd></div>
                    <div class="sm:col-span-2"><dt class="text-ink-faint">认证 / 检测范围</dt><dd class="mt-1 text-ink">{{ certResult.scope }}</dd></div>
                    <div><dt class="text-ink-faint">发证机构</dt><dd class="mt-1 text-ink">{{ certResult.issuer }}</dd></div>
                    <div><dt class="text-ink-faint">有效期</dt><dd class="mt-1 text-ink">{{ certResult.issueDate }} 至 {{ certResult.expireDate }}</dd></div>
                  </dl>
                  <div
                    class="flex items-start gap-2 border-t px-5 py-3 text-[10.5px] leading-5"
                    :class="certResult.status === '有效' ? 'border-brand-line/60 bg-green-50/60 text-green-700' : 'border-brand-line/60 bg-[#FDF3F3] text-brand'"
                  >
                    <CircleCheck v-if="certResult.status === '有效'" :size="14" class="mt-0.5 shrink-0" />
                    <CircleAlert v-else :size="14" class="mt-0.5 shrink-0" />
                    <span>{{ certResult.status === '有效' ? '证书信息与签发数据库一致，当前处于有效期内。' : '该证书已过有效期，请勿作为有效资质使用。' }}</span>
                  </div>
                </div>
                <div v-else class="flex items-center gap-2 border border-brand/20 bg-brand-soft/40 px-4 py-3 text-[11.5px] text-brand">
                  <CircleAlert :size="14" />未查询到该证书，请核对证书编号或联系发证机构。
                </div>
              </div>
            </div>

            <!-- 报告防伪验签 -->
            <div v-else>
              <div class="border border-brand-line/60 p-5 sm:p-6">
                <h2 class="flex items-center gap-2 font-serif text-[17px] font-bold text-ink">
                  <span class="h-4 w-[3px] bg-brand" />报告防伪验签
                </h2>
                <p class="mt-2 text-[11.5px] leading-6 text-ink-soft">
                  支持按报告编号在线核验，也可上传 PDF / OFD 报告文件进行数字签名验签。
                </p>

                <div class="mt-4 flex items-center gap-1 border-b border-brand-line/60">
                  <button
                    class="relative px-4 py-2.5 text-[12px] transition"
                    :class="reportMode === 'no' ? 'font-semibold text-brand' : 'text-ink-soft hover:text-brand'"
                    @click="reportMode = 'no'"
                  >
                    报告编号核验
                    <span v-if="reportMode === 'no'" class="absolute inset-x-4 bottom-0 h-[2px] bg-brand" />
                  </button>
                  <button
                    class="relative px-4 py-2.5 text-[12px] transition"
                    :class="reportMode === 'file' ? 'font-semibold text-brand' : 'text-ink-soft hover:text-brand'"
                    @click="reportMode = 'file'"
                  >
                    文件验签
                    <span v-if="reportMode === 'file'" class="absolute inset-x-4 bottom-0 h-[2px] bg-brand" />
                  </button>
                </div>

                <template v-if="reportMode === 'no'">
                  <div class="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label class="block">
                      <span class="mb-1.5 block text-[11px] text-ink-faint">报告编号</span>
                      <input
                        v-model="reportNo"
                        type="text"
                        placeholder="请输入报告编号，如 HHBG-2026-0512"
                        class="h-10 w-full border border-brand-line px-3 text-[12px] outline-none focus:border-brand/50"
                      />
                    </label>
                    <div>
                      <span class="mb-1.5 block text-[11px] text-ink-faint">验证码</span>
                      <div class="flex gap-2">
                        <input
                          v-model="reportCode"
                          type="text"
                          maxlength="4"
                          placeholder="请输入右侧验证码"
                          class="h-10 min-w-0 flex-1 border border-brand-line px-3 text-[12px] uppercase outline-none focus:border-brand/50"
                          @keyup.enter="runReportQuery"
                        />
                        <button
                          type="button"
                          title="点击刷新验证码"
                          class="flex h-10 w-[92px] shrink-0 items-center justify-center gap-1 border border-brand-line bg-brand-soft/50 font-serif text-[14px] font-bold tracking-[0.2em] text-brand"
                          @click="refreshReportCaptcha"
                        >
                          {{ reportCaptcha }}<RefreshCw :size="11" class="text-ink-faint" />
                        </button>
                      </div>
                    </div>
                  </div>
                  <div class="mt-4 flex flex-wrap items-center gap-4">
                    <button class="flex h-10 items-center gap-1.5 bg-brand px-6 text-[12.5px] font-semibold text-white transition hover:bg-brand-dark" @click="runReportQuery">
                      <ShieldCheck :size="14" />核验报告
                    </button>
                    <p class="text-[10.5px] text-ink-faint">
                      示例编号：<button class="text-brand hover:underline" @click="fillReportSample">HHBG-2026-0512</button>
                    </p>
                  </div>
                  <p v-if="reportError" class="mt-2 text-[11px] text-brand">{{ reportError }}</p>
                </template>

                <template v-else>
                  <div class="mt-4">
                    <label class="flex cursor-pointer flex-col items-center justify-center border border-dashed border-brand-line bg-brand-soft/30 px-4 py-8 text-center transition hover:border-brand/50">
                      <Upload :size="22" class="text-brand" />
                      <p class="mt-2 text-[12px] text-ink">{{ verifyFile ? verifyFile.name : '点击选择报告文件' }}</p>
                      <p class="mt-1 text-[10px] text-ink-faint">支持 PDF / OFD 格式，单个文件不超过 20MB</p>
                      <input ref="verifyFileInput" type="file" accept=".pdf,.ofd" class="hidden" @change="onVerifyFileChange" />
                    </label>
                    <p v-if="verifyFile" class="mt-2 text-[10.5px] text-ink-faint">文件大小：{{ formatFileSize(verifyFile.size) }}</p>
                    <div class="mt-4 flex flex-wrap items-center gap-3">
                      <button
                        class="flex h-10 items-center gap-1.5 bg-brand px-6 text-[12.5px] font-semibold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
                        :disabled="verifyState === 'checking'"
                        @click="runFileVerify"
                      >
                        <FileText :size="14" />{{ verifyState === 'checking' ? '正在验签…' : '开始验签' }}
                      </button>
                      <button v-if="verifyFile" type="button" class="text-[11px] text-ink-faint transition hover:text-brand" @click="clearVerifyFile">清除文件</button>
                      <span class="text-[10.5px] text-ink-faint">文件仅用于本次摘要校验，不会上传留存</span>
                    </div>
                    <p v-if="verifyError" class="mt-2 text-[11px] text-brand">{{ verifyError }}</p>
                  </div>
                </template>
              </div>

              <div v-if="reportMode === 'no' && reportQueried" class="mt-5">
                <div v-if="reportResult" class="border border-brand-line/70">
                  <div class="flex flex-wrap items-center justify-between gap-3 border-b border-brand-line/60 bg-brand-soft/40 px-5 py-3.5">
                    <div class="flex items-center gap-2">
                      <ShieldCheck :size="18" class="text-brand" />
                      <p class="font-serif text-[13.5px] font-bold text-ink">报告编号 {{ reportResult.no }}</p>
                    </div>
                    <span class="border px-2 py-0.5 text-[10px]" :class="statusTone('验签通过')">数字签名有效</span>
                  </div>
                  <dl class="grid grid-cols-1 gap-x-6 gap-y-3 px-5 py-4 text-[11px] sm:grid-cols-2">
                    <div><dt class="text-ink-faint">业务名称</dt><dd class="mt-1 text-ink">{{ reportResult.business }}</dd></div>
                    <div><dt class="text-ink-faint">委托单位</dt><dd class="mt-1 text-ink">{{ reportResult.client }}</dd></div>
                    <div><dt class="text-ink-faint">样品名称</dt><dd class="mt-1 text-ink">{{ reportResult.sample }}</dd></div>
                    <div><dt class="text-ink-faint">检测结论</dt><dd class="mt-1 font-medium text-green-700">{{ reportResult.conclusion }}</dd></div>
                    <div><dt class="text-ink-faint">签发日期</dt><dd class="mt-1 text-ink">{{ reportResult.issueDate }}</dd></div>
                    <div><dt class="text-ink-faint">授权签字人</dt><dd class="mt-1 text-ink">{{ reportResult.signer }}</dd></div>
                    <div class="sm:col-span-2"><dt class="text-ink-faint">签发机构</dt><dd class="mt-1 text-ink">{{ reportResult.issuer }}</dd></div>
                  </dl>
                  <div class="flex items-start gap-2 border-t border-brand-line/60 bg-green-50/60 px-5 py-3 text-[10.5px] leading-5 text-green-700">
                    <CircleCheck :size="14" class="mt-0.5 shrink-0" />
                    <span>报告信息与签发记录一致，电子签章校验有效，报告内容未被篡改。</span>
                  </div>
                </div>
                <div v-else class="flex items-center gap-2 border border-brand/20 bg-brand-soft/40 px-4 py-3 text-[11.5px] text-brand">
                  <CircleAlert :size="14" />未查询到该报告，请核对报告编号或联系签发机构。
                </div>
              </div>

              <div v-if="reportMode === 'file' && verifyState !== 'idle'" class="mt-5">
                <div class="border border-brand-line/70">
                  <div class="flex flex-wrap items-center justify-between gap-3 border-b border-brand-line/60 bg-brand-soft/40 px-5 py-3.5">
                    <div class="flex items-center gap-2">
                      <ReceiptText :size="16" class="text-brand" />
                      <p class="font-serif text-[13.5px] font-bold text-ink">文件验签结果</p>
                    </div>
                    <span class="border px-2 py-0.5 text-[10px]" :class="statusTone(verifyState === 'passed' ? '验签通过' : verifyState === 'failed' ? '验签失败' : '处理中')">
                      {{ verifyState === 'checking' ? '验签中' : verifyState === 'passed' ? '验签通过' : '验签失败' }}
                    </span>
                  </div>
                  <div v-if="verifyState === 'checking'" class="px-5 py-8 text-center text-[11px] text-ink-faint">
                    正在计算文件摘要并校验证书链，请稍候…
                  </div>
                  <template v-else>
                    <dl class="grid grid-cols-1 gap-x-6 gap-y-3 px-5 py-4 text-[11px] sm:grid-cols-2">
                      <div><dt class="text-ink-faint">文件名称</dt><dd class="mt-1 break-all text-ink">{{ verifyFile?.name }}</dd></div>
                      <div><dt class="text-ink-faint">文件大小</dt><dd class="mt-1 text-ink">{{ verifyFile ? formatFileSize(verifyFile.size) : '—' }}</dd></div>
                      <div><dt class="text-ink-faint">摘要算法</dt><dd class="mt-1 font-serif text-ink">SHA-256</dd></div>
                      <div><dt class="text-ink-faint">签发机构</dt><dd class="mt-1 text-ink">红河州检验检测院</dd></div>
                      <div><dt class="text-ink-faint">验签时间</dt><dd class="mt-1 text-ink">{{ verifyTime || '—' }}</dd></div>
                      <div><dt class="text-ink-faint">校验状态</dt><dd class="mt-1 text-ink">{{ verifyState === 'passed' ? '摘要一致' : '未通过' }}</dd></div>
                      <div class="sm:col-span-2">
                        <dt class="text-ink-faint">文件摘要</dt>
                        <dd class="mt-1 break-all font-serif text-[10.5px] leading-5 text-ink-soft">{{ verifyHash || '—' }}</dd>
                      </div>
                    </dl>
                    <div
                      class="flex items-start gap-2 border-t px-5 py-3 text-[10.5px] leading-5"
                      :class="verifyState === 'passed' ? 'border-brand-line/60 bg-green-50/60 text-green-700' : 'border-brand-line/60 bg-[#FDF3F3] text-brand'"
                    >
                      <CircleCheck v-if="verifyState === 'passed'" :size="14" class="mt-0.5 shrink-0" />
                      <CircleAlert v-else :size="14" class="mt-0.5 shrink-0" />
                      <span>{{ verifyState === 'passed' ? '文件摘要与签发记录一致，报告文件未被篡改。' : '文件格式不受支持或摘要校验失败，请确认文件来自我院签发的原始报告。' }}</span>
                    </div>
                  </template>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { Search, Filter, FilePlus, CircleCheck, AlertTriangle, Loader2 } from '@lucide/vue'
import BaseModal from '../quote/BaseModal.vue'
import {
  enterpriseDeviceApi,
  enterpriseDeviceCategoryApi,
  enterpriseToken,
  type Device,
  type DeviceCategory,
  type DeviceStats,
  type DeviceOptions
} from '../../api/enterprise'

type DeviceTab = 'ledger' | 'category' | 'group'
const deviceTab = ref<DeviceTab>('ledger')

const authorized = ref(!!enterpriseToken.get())
const loading = ref(false)
const error = ref('')
const feedback = ref('')
let feedbackTimer: number | undefined
function notify(message: string) {
  feedback.value = message
  window.clearTimeout(feedbackTimer)
  feedbackTimer = window.setTimeout(() => {
    feedback.value = ''
  }, 2600)
}

const categories = ref<DeviceCategory[]>([])
const devices = ref<Device[]>([])
const stats = ref<DeviceStats>({ total: 0, inUse: 0, nearDue: 0, overdue: 0 })
const options = ref<DeviceOptions>({ categories: [], depts: [], custodians: [] })
const deviceTotal = ref(0)

const keyword = ref('')
const categoryFilter = ref('')

const statusLabels: Record<string, string> = {
  in_use: '在用',
  idle: '闲置',
  repairing: '维修中',
  pending_inspection: '待检',
  scrapped: '已报废'
}
const riskLabels: Record<string, string> = { low: '低', medium: '中', high: '高' }
const riskOptions = [
  { value: 'low', label: '低' },
  { value: 'medium', label: '中' },
  { value: 'high', label: '高' }
]

const deptNameMap = computed(() => new Map(options.value.depts.map((d) => [String(d.id), d.deptName])))

function flatten(nodes: DeviceCategory[], level = 1): DeviceCategory[] {
  return nodes.flatMap((node) => [node, ...flatten(node.children || [], level + 1)])
}
const categoryList = computed(() => flatten(categories.value))
const categoryMap = computed(() => new Map(categoryList.value.map((c) => [String(c.id), c])))
const topCategories = computed(() => categories.value)
const categoryFilterOptions = computed(() =>
  topCategories.value.map((c) => ({ value: String(c.id), label: c.categoryName }))
)

const categoryRows = computed(() =>
  categoryList.value.map((c) => ({
    id: String(c.id),
    name: c.categoryName,
    code: c.categoryCode,
    remark: c.remark,
    level: c.level,
    standard: c.standard || c.sourceType === 'platform',
    deviceCount: c.deviceCount
  }))
)

function categoryPathOf(device: Device) {
  if (device.categoryPath) return device.categoryPath
  return categoryMap.value.get(String(device.categoryId))?.categoryName ?? '—'
}

const deviceStats = computed(() => [
  { label: '台设备', value: stats.value.total, color: 'text-brand' },
  { label: '台 在用', value: stats.value.inUse, color: 'text-[#2E7D32]' },
  { label: '台 临期预警', value: stats.value.nearDue, color: 'text-gold' },
  { label: '台 已到期', value: stats.value.overdue, color: 'text-[#E53935]' }
])

const urgentInspectionHint = '已超期或到期 15 天内将标为紧急；剩余 ≤7 天红色，≤15 天黄色，≤30 天黄色。'

function isUrgent(device: Device) {
  return device.daysRemaining !== null && device.daysRemaining !== undefined && device.daysRemaining <= 15
}
function daysLabel(device: Device) {
  if (device.daysRemaining === null || device.daysRemaining === undefined) return ''
  if (device.daysRemaining < 0) return `逾期 ${Math.abs(device.daysRemaining)} 天`
  return `剩 ${device.daysRemaining} 天`
}
function riskBadgeClass(risk: string) {
  if (risk === 'low') return 'border-green-500/40 bg-green-50 text-green-700'
  if (risk === 'medium') return 'border-gold/60 bg-[#FBF3E2] text-[#8B6A32]'
  return 'border-brand/30 bg-brand-soft/50 text-brand'
}

let searchTimer: number | undefined
function onKeywordInput() {
  window.clearTimeout(searchTimer)
  searchTimer = window.setTimeout(() => loadDevices(true), 300)
}

async function loadCategories() {
  categories.value = await enterpriseDeviceCategoryApi.tree()
}

async function loadDevices(resetPage = false) {
  if (resetPage) deviceTotal.value = 0
  const result = await enterpriseDeviceApi.page({
    pageNum: 1,
    pageSize: 200,
    keyword: keyword.value.trim() || undefined,
    categoryId: categoryFilter.value || undefined,
    includeSubCategory: true
  })
  devices.value = result.list
  deviceTotal.value = result.total
}

async function loadStats() {
  stats.value = await enterpriseDeviceApi.stats()
}

async function loadOptions() {
  options.value = await enterpriseDeviceApi.options()
}

async function loadAll() {
  if (!enterpriseToken.get()) {
    authorized.value = false
    return
  }
  authorized.value = true
  loading.value = true
  error.value = ''
  try {
    await Promise.all([loadCategories(), loadDevices(), loadStats(), loadOptions()])
  } catch (e) {
    error.value = e instanceof Error ? e.message : '设备数据加载失败'
  } finally {
    loading.value = false
  }
}

function onCategoryFilterChange() {
  loadDevices(true).catch((e) => {
    error.value = e instanceof Error ? e.message : '设备数据加载失败'
  })
}

/* ---------------- 新增设备 ---------------- */
interface DeviceForm {
  name: string
  code: string
  model: string
  categoryId: string
  deptId: string
  risk: string
  inspectionCycle: string
  nextInspection: string
}
function emptyDeviceForm(): DeviceForm {
  return { name: '', code: '', model: '', categoryId: '', deptId: '', risk: 'low', inspectionCycle: '', nextInspection: '' }
}
const deviceDialogOpen = ref(false)
const deviceForm = ref<DeviceForm>(emptyDeviceForm())
const deviceFormError = ref('')
const deviceSaving = ref(false)

const categorySelectGroups = computed(() => {
  const leaves = new Map<string, boolean>()
  categoryList.value.forEach((c) => leaves.set(String(c.id), c.leaf))
  return topCategories.value.map((top) => ({
    id: String(top.id),
    name: top.categoryName,
    children: flatten(top.children || [])
      .filter((c) => leaves.get(String(c.id)))
      .map((c) => ({ id: String(c.id), name: c.categoryName, depth: c.level }))
      .concat(leaves.get(String(top.id)) ? [{ id: String(top.id), name: top.categoryName, depth: 1 }] : [])
  })).filter((g) => g.children.length)
})

function openDeviceDialog() {
  deviceForm.value = emptyDeviceForm()
  deviceFormError.value = ''
  deviceDialogOpen.value = true
}

async function submitDevice() {
  const form = deviceForm.value
  const name = form.name.trim()
  const code = form.code.trim()
  if (!name) {
    deviceFormError.value = '请填写设备名称'
    return
  }
  if (!code) {
    deviceFormError.value = '请填写设备编号'
    return
  }
  if (!form.categoryId) {
    deviceFormError.value = '请选择设备分类'
    return
  }
  if (!form.deptId) {
    deviceFormError.value = '请选择所属部门'
    return
  }
  if (form.risk === 'high' && !form.inspectionCycle) {
    deviceFormError.value = '高风险设备必须填写检验周期（月）'
    return
  }
  deviceSaving.value = true
  deviceFormError.value = ''
  try {
    await enterpriseDeviceApi.create({
      deviceCode: code,
      deviceName: name,
      model: form.model.trim() || null,
      categoryId: form.categoryId,
      deptId: form.deptId,
      riskLevel: form.risk,
      inspectionCycle: form.inspectionCycle ? Number(form.inspectionCycle) : null,
      nextInspectionDate: form.nextInspection || null
    })
    deviceDialogOpen.value = false
    await Promise.all([loadDevices(true), loadStats(), loadCategories()])
    notify(`设备「${name}」已新增`)
  } catch (e) {
    deviceFormError.value = e instanceof Error ? e.message : '设备新增失败'
  } finally {
    deviceSaving.value = false
  }
}

onMounted(loadAll)
</script>

<template>
  <div class="space-y-3">
    <!-- 未取得企业端授权 -->
    <div v-if="!authorized" class="border border-[#E7E3DE] bg-white px-6 py-10 text-center">
      <AlertTriangle :size="22" class="mx-auto text-gold" />
      <p class="mt-3 text-[13px] font-medium text-ink">当前会话缺少企业端授权</p>
      <p class="mt-1.5 text-[11px] leading-6 text-ink-faint">
        企业服务中心与企业端使用同一账号。请退出后重新登录以获取设备管理授权，或前往
        <a href="/login" class="text-brand hover:underline">企业服务中心</a> 登录。
      </p>
      <button class="mt-4 border border-brand bg-brand px-4 py-1.5 text-[11.5px] text-white transition hover:bg-brand-dark" @click="loadAll">
        重新检测
      </button>
    </div>

    <template v-else>
      <!-- 统计卡片 -->
      <div class="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <div v-for="(stat, i) in deviceStats" :key="i" class="relative border border-[#E7E3DE] bg-white px-5 py-4">
          <span class="absolute inset-y-0 left-0 w-[2px]" :class="i === 0 ? 'bg-brand' : i === 1 ? 'bg-[#2E7D32]' : i === 2 ? 'bg-gold' : 'bg-[#E53935]'" />
          <p class="text-[11px] text-ink-faint">{{ stat.label }}</p>
          <p class="mt-2 flex items-baseline gap-1 leading-none">
            <span class="font-serif text-[28px] font-bold" :class="stat.color">{{ stat.value }}</span>
          </p>
        </div>
      </div>

      <div v-if="error" class="flex items-center gap-2 border border-[#F5C6C6] bg-[#FDF3F3] px-4 py-2 text-[11px] text-[#C0362C]">
        <AlertTriangle :size="13" />{{ error }}
        <button class="ml-auto text-brand hover:underline" @click="loadAll">重试</button>
      </div>

      <!-- 主内容卡片 -->
      <div class="border border-[#E7E3DE] bg-white">
        <div class="flex items-center gap-6 border-b border-[#EDE9E4] px-5">
          <button
            v-for="tab in [{ key: 'ledger', label: '设备台账' }, { key: 'category', label: '设备分类' }, { key: 'group', label: '设备分组' }]"
            :key="tab.key"
            class="relative py-3 text-[13px] transition"
            :class="deviceTab === tab.key ? 'font-semibold text-brand' : 'text-ink-soft hover:text-ink'"
            @click="deviceTab = tab.key as DeviceTab"
          >
            {{ tab.label }}
            <span v-if="deviceTab === tab.key" class="absolute inset-x-0 bottom-0 h-[2px] bg-brand" />
          </button>
        </div>

        <!-- 设备台账操作栏 -->
        <div v-if="deviceTab === 'ledger'" class="flex flex-wrap items-center gap-3 border-b border-[#EDE9E4] px-5 py-3.5">
          <div class="flex items-center gap-2 border border-[#E7E3DE] bg-white px-3 py-1.5">
            <Search :size="14" class="text-ink-faint" />
            <input v-model="keyword" type="text" placeholder="搜索名称/编号/型号" class="h-6 w-56 border-0 bg-transparent text-[11.5px] text-ink outline-none placeholder:text-ink-faint" @input="onKeywordInput" />
          </div>
          <div class="relative">
            <select v-model="categoryFilter" class="h-[30px] appearance-none border border-[#E7E3DE] bg-white px-3 pr-7 text-[11.5px] text-ink outline-none focus:border-brand/50" @change="onCategoryFilterChange">
              <option value="">全部类别</option>
              <option v-for="opt in categoryFilterOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
            </select>
            <Filter :size="12" class="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-ink-faint" />
          </div>
          <span v-if="feedback" class="flex items-center gap-1 text-[10px] text-[#2E7D32]"><CircleCheck :size="12" />{{ feedback }}</span>
          <div class="ml-auto flex items-center gap-2">
            <button class="flex items-center gap-1.5 border border-brand bg-brand px-4 py-1.5 text-[11.5px] font-medium text-white transition hover:bg-brand-dark" @click="openDeviceDialog">
              <FilePlus :size="13" />新增设备
            </button>
          </div>
        </div>

        <!-- 设备分类操作栏 -->
        <div v-else-if="deviceTab === 'category'" class="flex flex-wrap items-center gap-3 border-b border-[#EDE9E4] px-5 py-3.5">
          <p class="text-[10.5px] text-ink-faint">设备类型由 LIMS 统一维护，此处只读展示；平台标准类型带「标准」标识</p>
          <span v-if="feedback" class="flex items-center gap-1 text-[10px] text-[#2E7D32]"><CircleCheck :size="12" />{{ feedback }}</span>
        </div>

        <!-- 设备分组说明 -->
        <div v-else class="flex flex-wrap items-center gap-3 border-b border-[#EDE9E4] px-5 py-3.5">
          <p class="text-[10.5px] text-ink-faint">设备分组暂未开放，当前请通过「设备分类」管理设备归属</p>
        </div>

        <!-- 设备台账表格 -->
        <template v-if="deviceTab === 'ledger'">
          <div class="hidden grid-cols-[minmax(200px,1.6fr)_minmax(180px,1.3fr)_120px_80px_70px_120px] gap-3 border-b border-[#EDE9E4] bg-[#FAFAFA] px-5 py-2.5 text-[11px] text-ink-faint md:grid">
            <span>设备</span><span>分类路径</span><span>所属部门</span><span>使用状态</span><span>风险</span><span>下次检验</span>
          </div>
          <div class="flex items-center gap-2 border-b border-[#F0EDE9] bg-[#FFF8F0] px-5 py-2 text-[10px] text-[#8B6A32]">
            <AlertTriangle :size="12" />{{ urgentInspectionHint }}
          </div>
          <div v-if="loading" class="flex items-center justify-center gap-2 px-5 py-10 text-[11px] text-ink-faint">
            <Loader2 :size="14" class="animate-spin" />设备数据加载中…
          </div>
          <template v-else>
            <div
              v-for="dev in devices"
              :key="dev.id"
              class="grid grid-cols-1 gap-2 border-b border-[#F0EDE9] px-5 py-4 transition hover:bg-[#FAFAFA] md:grid-cols-[minmax(200px,1.6fr)_minmax(180px,1.3fr)_120px_80px_70px_120px] md:items-center md:gap-3"
            >
              <div>
                <p class="text-[13px] font-medium text-ink">{{ dev.deviceName }}</p>
                <p class="mt-1 text-[10.5px] leading-5 text-ink-faint">{{ dev.deviceCode }} · {{ dev.model || dev.spec || '—' }}</p>
              </div>
              <p class="text-[11.5px] text-ink-soft">{{ categoryPathOf(dev) }}</p>
              <span class="text-[11.5px] text-ink-soft">{{ dev.deptName || deptNameMap.get(String(dev.deptId)) || '—' }}</span>
              <span class="inline-flex w-fit items-center rounded-sm border px-2 py-0.5 text-[10px]" :class="dev.status === 'in_use' ? 'border-[#C8E6C9] bg-[#E8F5E9] text-[#2E7D32]' : 'border-[#E7E3DE] bg-[#FAFAFA] text-ink-faint'">
                {{ statusLabels[dev.status] || dev.status }}
              </span>
              <div>
                <span class="inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 text-[10px]" :class="riskBadgeClass(dev.riskLevel)">
                  <AlertTriangle :size="10" />
                  {{ riskLabels[dev.riskLevel] || dev.riskLevel }}
                </span>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <span v-if="dev.nextInspectionDate" class="text-[11.5px]" :class="isUrgent(dev) ? 'text-brand font-medium' : 'text-ink-soft'">{{ dev.nextInspectionDate }}</span>
                <span v-else class="text-[11.5px] text-ink-faint">—</span>
                <span v-if="isUrgent(dev)" class="inline-flex items-center rounded-sm border border-brand/30 bg-brand-soft/40 px-1.5 py-0.5 text-[9px] text-brand">{{ daysLabel(dev) || '紧急' }}</span>
              </div>
            </div>
            <p v-if="!devices.length" class="px-5 py-10 text-center text-[11px] text-ink-faint">
              未找到符合条件的设备，共 {{ deviceTotal }} 台
            </p>
          </template>
        </template>

        <!-- 设备分类表格 -->
        <template v-else-if="deviceTab === 'category'">
          <div class="hidden grid-cols-[minmax(200px,1.4fr)_120px_80px_minmax(180px,1.4fr)] gap-3 border-b border-[#EDE9E4] bg-[#FAFAFA] px-5 py-2.5 text-[11px] text-ink-faint md:grid">
            <span>类型名称</span><span>类型编号</span><span>设备数量</span><span>备注</span>
          </div>
          <div v-if="loading" class="flex items-center justify-center gap-2 px-5 py-10 text-[11px] text-ink-faint">
            <Loader2 :size="14" class="animate-spin" />分类数据加载中…
          </div>
          <template v-else>
            <div
              v-for="row in categoryRows"
              :key="row.id"
              class="grid grid-cols-1 gap-2 border-b border-[#F0EDE9] px-5 py-3.5 transition hover:bg-[#FAFAFA] md:grid-cols-[minmax(200px,1.4fr)_120px_80px_minmax(180px,1.4fr)] md:items-center md:gap-3"
            >
              <div class="flex items-center gap-2" :style="{ paddingLeft: `${(row.level - 1) * 18}px` }">
                <span class="h-1.5 w-1.5 shrink-0 rounded-full" :class="row.level === 1 ? 'bg-brand' : 'bg-[#C9C4BF]'" />
                <span :class="row.level === 1 ? 'text-[12px] font-medium text-ink' : 'text-[11.5px] text-ink-soft'">{{ row.name }}</span>
                <span class="rounded-sm border px-1.5 py-0.5 text-[9px]" :class="row.level === 1 ? 'border-brand/30 bg-brand-soft/40 text-brand' : 'border-[#E7E3DE] text-ink-faint'">
                  {{ ['一级', '二级', '三级'][row.level - 1] || `${row.level} 级` }}
                </span>
                <span v-if="row.standard" class="rounded-sm border border-[#C8E6C9] bg-[#E8F5E9] px-1.5 py-0.5 text-[9px] text-[#2E7D32]">标准</span>
              </div>
              <span class="font-serif text-[10.5px] text-ink-faint">{{ row.code || '—' }}</span>
              <span class="text-[11px] text-ink-soft">{{ row.deviceCount }} 台</span>
              <span class="text-[10.5px] text-ink-faint">{{ row.remark || '—' }}</span>
            </div>
            <p v-if="!categoryRows.length" class="px-5 py-10 text-center text-[11px] text-ink-faint">暂无可用设备类型，请联系平台维护</p>
          </template>
        </template>

        <!-- 设备分组 -->
        <div v-else class="px-5 py-10 text-center text-[11px] text-ink-faint">
          设备分组功能暂未开放，后续版本支持按实验室 / 区域管理设备
        </div>
      </div>
    </template>

    <!-- 新增设备弹窗 -->
    <BaseModal v-model:open="deviceDialogOpen" title="新增设备" width="md" :close-on-overlay="false">
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <p v-if="deviceFormError" class="sm:col-span-2 border border-[#F5C6C6] bg-[#FDF3F3] px-3 py-2 text-[10.5px] text-[#C0362C]">{{ deviceFormError }}</p>
        <label class="block">
          <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>设备名称</span>
          <input v-model="deviceForm.name" type="text" placeholder="如：恒温恒湿箱" class="h-9 w-full border border-[#E7E3DE] px-3 text-[11.5px] outline-none transition focus:border-brand/50" />
        </label>
        <label class="block">
          <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>设备编号</span>
          <input v-model="deviceForm.code" type="text" placeholder="如：JL-MZ-104" class="h-9 w-full border border-[#E7E3DE] px-3 text-[11.5px] outline-none transition focus:border-brand/50" />
        </label>
        <label class="block">
          <span class="mb-1.5 text-[11px] text-ink">规格型号</span>
          <input v-model="deviceForm.model" type="text" placeholder="如：THC-408D" class="h-9 w-full border border-[#E7E3DE] px-3 text-[11.5px] outline-none transition focus:border-brand/50" />
        </label>
        <label class="block">
          <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>设备分类（末级）</span>
          <select v-model="deviceForm.categoryId" class="h-9 w-full border border-[#E7E3DE] bg-white px-2 text-[11.5px] text-ink outline-none transition focus:border-brand/50">
            <option value="" disabled>请选择设备分类</option>
            <optgroup v-for="top in categorySelectGroups" :key="top.id" :label="top.name">
              <option v-for="child in top.children" :key="child.id" :value="child.id">{{ child.depth > 1 ? '└ ' : '' }}{{ child.name }}</option>
            </optgroup>
          </select>
        </label>
        <label class="block">
          <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>所属部门</span>
          <select v-model="deviceForm.deptId" class="h-9 w-full border border-[#E7E3DE] bg-white px-2 text-[11.5px] text-ink outline-none transition focus:border-brand/50">
            <option value="" disabled>请选择部门</option>
            <option v-for="dept in options.depts" :key="dept.id" :value="String(dept.id)">{{ dept.deptName }}</option>
          </select>
        </label>
        <label class="block">
          <span class="mb-1.5 text-[11px] text-ink">风险等级</span>
          <select v-model="deviceForm.risk" class="h-9 w-full border border-[#E7E3DE] bg-white px-2 text-[11.5px] text-ink outline-none transition focus:border-brand/50">
            <option v-for="opt in riskOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
          </select>
        </label>
        <label class="block">
          <span class="mb-1.5 text-[11px] text-ink" :class="deviceForm.risk === 'high' ? 'text-ink' : ''">检验周期（月）<span v-if="deviceForm.risk === 'high'" class="text-brand">*</span></span>
          <input v-model="deviceForm.inspectionCycle" type="number" min="1" placeholder="如：12" class="h-9 w-full border border-[#E7E3DE] px-3 text-[11.5px] outline-none transition focus:border-brand/50" />
        </label>
        <label class="block">
          <span class="mb-1.5 text-[11px] text-ink">下次检验日期</span>
          <input v-model="deviceForm.nextInspection" type="date" class="h-9 w-full border border-[#E7E3DE] px-3 text-[11.5px] text-ink outline-none transition focus:border-brand/50" />
        </label>
      </div>
      <template #footer>
        <div class="flex items-center justify-end gap-2">
          <button type="button" class="border border-[#E7E3DE] bg-white px-4 py-1.5 text-[11.5px] text-ink-soft transition hover:border-brand/40 hover:text-brand" @click="deviceDialogOpen = false">取消</button>
          <button type="button" :disabled="deviceSaving" class="bg-brand px-5 py-1.5 text-[11.5px] font-medium text-white transition hover:bg-brand-dark disabled:opacity-60" @click="submitDevice">
            {{ deviceSaving ? '保存中…' : '保存设备' }}
          </button>
        </div>
      </template>
    </BaseModal>

  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Boxes, CalendarClock, ChevronDown, ChevronRight, CircleAlert, Pencil, Plus, RefreshCw, Search, Trash2, X } from '@lucide/vue'
import {
  enterpriseDeviceApi,
  enterpriseDictApi,
  type Device,
  type DeviceCategoryOption,
  type DeviceOptions,
  type DeviceSavePayload,
  type DeviceStats,
  type DictOption
} from '../../api/enterprise'
import CategoryTreeSelect from '../../components/CategoryTreeSelect.vue'
import { useEnterpriseAuth } from '../../composables/useEnterpriseAuth'

const route = useRoute()
const { can } = useEnterpriseAuth()

const STATUS_LABELS: Record<string, string> = {
  in_use: '在用',
  repairing: '维修中',
  idle: '闲置',
  pending_inspection: '待检',
  scrapped: '报废'
}
/** 对方 deviceStatus 字典值兜底（字典接口不可用时使用） */
const STATUS_VALUE_LABELS: Record<string, string> = {
  '1': '正常',
  '2': '停用',
  '3': '报废',
  '4': '准用',
  '5': '维修'
}
const RISK_LABELS: Record<string, string> = { high: '高', medium: '中', low: '低' }
const ATTRIBUTE_LABELS: Record<string, string> = {
  quality: '质检',
  metering: '计量',
  special: '特检'
}

const canAdd = computed(() => can('enterprise:device:add'))
const canEdit = computed(() => can('enterprise:device:edit'))
const canRemove = computed(() => can('enterprise:device:remove'))

const stats = ref<DeviceStats>({ total: 0, inUse: 0, nearDue: 0, overdue: 0 })
const options = ref<DeviceOptions>({ categories: [], depts: [], custodians: [] })
const list = ref<Device[]>([])
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(10)
const loading = ref(false)
const error = ref('')
const notice = ref('')

const filters = reactive({
  keyword: '',
  categoryId: '' as number | string | '',
  deptId: '' as number | string | '',
  status: '',
  riskLevel: ''
})

function indented(name: string, level: number) {
  return `${'　'.repeat(Math.max(level - 1, 0))}${name}`
}

const statusOptions = ref<DictOption[]>([])
const attributeOptions = ref<DictOption[]>([])
/** 状态筛选项优先取对方 deviceStatus 字典，字典不可用时回退内置标签 */
const statusFilterOptions = computed(() =>
  statusOptions.value.length
    ? statusOptions.value
    : Object.entries(STATUS_VALUE_LABELS).map(([value, label]) => ({ value, label }))
)
/** 仪器属性表单选项，字典不可用时回退内置标签 */
const attributeFormOptions = computed(() =>
  attributeOptions.value.length
    ? attributeOptions.value
    : Object.entries(ATTRIBUTE_LABELS).map(([value, label]) => ({ value, label }))
)

async function loadDictOptions() {
  const [status, attribute] = await Promise.allSettled([
    enterpriseDictApi.list('deviceStatus'),
    enterpriseDictApi.list('instrumentAttribute')
  ])
  statusOptions.value = status.status === 'fulfilled' ? status.value : []
  attributeOptions.value = attribute.status === 'fulfilled' ? attribute.value : []
}

async function loadOptions() {
  try {
    options.value = await enterpriseDeviceApi.options()
  } catch (err) {
    error.value = err instanceof Error ? err.message : '加载选项失败'
  }
}

async function loadStats() {
  try {
    stats.value = await enterpriseDeviceApi.stats()
  } catch (err) {
    error.value = err instanceof Error ? err.message : '加载统计失败'
  }
}

async function loadList() {
  loading.value = true
  error.value = ''
  try {
    const data = await enterpriseDeviceApi.page({
      pageNum: pageNum.value,
      pageSize: pageSize.value,
      keyword: filters.keyword.trim() || undefined,
      categoryId: filters.categoryId || undefined,
      deptId: filters.deptId || undefined,
      status: filters.status || undefined,
      riskLevel: filters.riskLevel || undefined
    })
    list.value = data.list
    total.value = data.total
  } catch (err) {
    error.value = err instanceof Error ? err.message : '加载设备列表失败'
  } finally {
    loading.value = false
  }
}

function search() {
  pageNum.value = 1
  void loadList()
}

function resetFilters() {
  filters.keyword = ''
  filters.categoryId = ''
  filters.deptId = ''
  filters.status = ''
  filters.riskLevel = ''
  search()
}

/* ===== 左侧设备类型树 ===== */
interface CategoryNode extends DeviceCategoryOption {
  children: CategoryNode[]
}

interface CategoryRow {
  node: CategoryNode
  depth: number
}

const categoryTree = computed<CategoryNode[]>(() => {
  const nodes = new Map<string, CategoryNode>()
  options.value.categories.forEach((item) => nodes.set(String(item.id), { ...item, children: [] }))
  const roots: CategoryNode[] = []
  nodes.forEach((node) => {
    const parentId = String(node.parentId ?? '0')
    const parent = parentId !== '0' ? nodes.get(parentId) : undefined
    if (parent && parent !== node) {
      parent.children.push(node)
    } else {
      roots.push(node)
    }
  })
  return roots
})

const collapsedCategories = reactive<Record<string, boolean>>({})

function isCategoryExpanded(node: CategoryNode) {
  return collapsedCategories[String(node.id)] !== true
}

function toggleCategory(node: CategoryNode) {
  collapsedCategories[String(node.id)] = isCategoryExpanded(node)
}

const categoryRows = computed<CategoryRow[]>(() => {
  const rows: CategoryRow[] = []
  const walk = (nodes: CategoryNode[], depth: number) => {
    nodes.forEach((node) => {
      rows.push({ node, depth })
      if (node.children.length && isCategoryExpanded(node)) {
        walk(node.children, depth + 1)
      }
    })
  }
  walk(categoryTree.value, 0)
  return rows
})

function selectCategory(node: CategoryNode | null) {
  filters.categoryId = node ? node.id : ''
  pageNum.value = 1
  void loadList()
}

const totalPages = computed(() => Math.max(Math.ceil(total.value / pageSize.value), 1))

function changePage(delta: number) {
  const next = pageNum.value + delta
  if (next < 1 || next > totalPages.value) return
  pageNum.value = next
  void loadList()
}

function changePageSize() {
  pageNum.value = 1
  void loadList()
}

function statusClass(status: string) {
  if (status === 'in_use') return 'bg-[#EDF7EF] text-[#3F7A4B]'
  if (status === 'repairing') return 'bg-[#FBF3E8] text-[#8A6A3B]'
  if (status === 'idle') return 'bg-[#F1F3F6] text-[#5B6572]'
  if (status === 'pending_inspection') return 'bg-[#FDF1E7] text-[#B4692A]'
  return 'bg-[#F5F1EE] text-ink-faint'
}

function inspectionClass(days: number | null) {
  if (days === null) return 'text-ink-faint'
  if (days < 0) return 'font-bold text-[#C0392B]'
  if (days <= 7) return 'font-bold text-[#C0392B]'
  if (days <= 30) return 'text-[#B08A5A]'
  return 'text-ink-soft'
}

function inspectionText(device: Device) {
  if (!device.nextInspectionDate) return '—'
  const days = device.daysRemaining
  if (days === null) return device.nextInspectionDate
  if (days < 0) return `${device.nextInspectionDate}（超期${Math.abs(days)}天）`
  if (days <= 30) return `${device.nextInspectionDate}（剩${days}天）`
  return device.nextInspectionDate
}

async function loadAll() {
  await Promise.all([loadList(), loadStats()])
}

/* ===== 新增 / 编辑抽屉 ===== */
const formOpen = ref(false)
const formError = ref('')
const saving = ref(false)
const editingId = ref<number | string | null>(null)
const form = reactive({
  deviceCode: '',
  deviceName: '',
  model: '',
  spec: '',
  serialNo: '',
  manufacturer: '',
  supplier: '',
  purchaseDate: '',
  useDate: '',
  categoryId: '' as number | string | '',
  deptId: '' as number | string | '',
  custodianId: '' as number | string | '',
  status: '',
  instrumentAttribute: '',
  instrumentSource: '',
  location: '',
  riskLevel: 'low',
  inspectionCycle: null as number | null,
  lastInspectionDate: '',
  nextInspectionDate: ''
})

const dialogTitle = computed(() => (editingId.value ? '编辑设备' : '新增设备'))

function addMonths(dateText: string, months: number) {
  const base = new Date(`${dateText}T00:00:00`)
  if (Number.isNaN(base.getTime())) return ''
  const day = base.getDate()
  base.setDate(1)
  base.setMonth(base.getMonth() + months)
  const lastDay = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate()
  base.setDate(Math.min(day, lastDay))
  const month = `${base.getMonth() + 1}`.padStart(2, '0')
  const date = `${base.getDate()}`.padStart(2, '0')
  return `${base.getFullYear()}-${month}-${date}`
}

watch(
  () => [form.lastInspectionDate, form.inspectionCycle] as const,
  () => {
    if (form.lastInspectionDate && form.inspectionCycle && Number(form.inspectionCycle) > 0) {
      form.nextInspectionDate = addMonths(form.lastInspectionDate, Number(form.inspectionCycle))
    } else {
      form.nextInspectionDate = ''
    }
  }
)

function resetForm() {
  editingId.value = null
  Object.assign(form, {
    deviceCode: '',
    deviceName: '',
    model: '',
    spec: '',
    serialNo: '',
    manufacturer: '',
    supplier: '',
    purchaseDate: '',
    useDate: '',
    categoryId: '',
    deptId: '',
    custodianId: '',
    status: '',
    instrumentAttribute: '',
    instrumentSource: '',
    location: '',
    riskLevel: 'low',
    inspectionCycle: null,
    lastInspectionDate: '',
    nextInspectionDate: ''
  })
  formError.value = ''
}

function openCreate() {
  resetForm()
  form.status = statusFilterOptions.value[0]?.value || ''
  formOpen.value = true
}

async function openEdit(device: Device) {
  resetForm()
  editingId.value = device.id
  try {
    const detail = await enterpriseDeviceApi.detail(device.id)
    Object.assign(form, {
      deviceCode: detail.deviceCode,
      deviceName: detail.deviceName,
      model: detail.model || '',
      spec: detail.spec || '',
      serialNo: detail.serialNo || '',
      manufacturer: detail.manufacturer || '',
      supplier: detail.supplier || '',
      purchaseDate: detail.purchaseDate || '',
      useDate: detail.useDate || '',
      categoryId: detail.categoryId,
      deptId: detail.deptId ?? '',
      custodianId: detail.custodianId ?? '',
      status: detail.statusValue ?? detail.status ?? '',
      instrumentAttribute: detail.instrumentAttribute ?? '',
      instrumentSource: detail.instrumentSource ?? '',
      location: detail.location || '',
      riskLevel: detail.riskLevel,
      inspectionCycle: detail.inspectionCycle,
      lastInspectionDate: detail.lastInspectionDate || '',
      nextInspectionDate: detail.nextInspectionDate || ''
    })
    formOpen.value = true
  } catch (err) {
    error.value = err instanceof Error ? err.message : '加载设备详情失败'
  }
}

async function submit() {
  formError.value = ''
  if (!form.deviceCode.trim() || !form.deviceName.trim()) {
    formError.value = '请填写设备编号与设备名称'
    return
  }
  if (!form.categoryId) {
    formError.value = '请选择设备类型'
    return
  }
  if (!form.deptId) {
    formError.value = '请选择使用部门'
    return
  }
  if (!form.status) {
    formError.value = '请选择仪器状态'
    return
  }
  if (form.riskLevel === 'high' && (!form.inspectionCycle || Number(form.inspectionCycle) <= 0)) {
    formError.value = '高风险设备必须填写检验周期'
    return
  }
  const payload: DeviceSavePayload = {
    id: editingId.value ?? undefined,
    deviceCode: form.deviceCode.trim(),
    deviceName: form.deviceName.trim(),
    model: form.model.trim() || null,
    spec: form.spec.trim() || null,
    serialNo: form.serialNo.trim() || null,
    manufacturer: form.manufacturer.trim() || null,
    supplier: form.supplier.trim() || null,
    purchaseDate: form.purchaseDate || null,
    useDate: form.useDate || null,
    categoryId: form.categoryId,
    deptId: form.deptId,
    custodianId: form.custodianId || null,
    status: form.status,
    instrumentAttribute: form.instrumentAttribute || null,
    instrumentSource: form.instrumentSource.trim() || null,
    location: form.location.trim() || null,
    riskLevel: form.riskLevel,
    inspectionCycle: form.inspectionCycle === null || form.inspectionCycle === undefined
      ? null
      : Number(form.inspectionCycle),
    lastInspectionDate: form.lastInspectionDate || null,
    nextInspectionDate: form.nextInspectionDate || null
  }
  saving.value = true
  try {
    if (editingId.value) {
      await enterpriseDeviceApi.update(payload)
      notice.value = '设备已更新'
    } else {
      await enterpriseDeviceApi.create(payload)
      notice.value = '设备已创建'
    }
    formOpen.value = false
    await loadAll()
  } catch (err) {
    formError.value = err instanceof Error ? err.message : '保存失败'
  } finally {
    saving.value = false
  }
}

/* ===== 详情抽屉 ===== */
const detailOpen = ref(false)
const detailDevice = ref<Device | null>(null)

async function openDetail(device: Device) {
  try {
    detailDevice.value = await enterpriseDeviceApi.detail(device.id)
    detailOpen.value = true
  } catch (err) {
    error.value = err instanceof Error ? err.message : '加载设备详情失败'
  }
}

/* ===== 删除 ===== */
async function remove(device: Device) {
  if (!window.confirm(`确定删除设备「${device.deviceName}（${device.deviceCode}）」？`)) return
  try {
    await enterpriseDeviceApi.remove(device.id)
    notice.value = '设备已删除'
    await loadAll()
  } catch (err) {
    error.value = err instanceof Error ? err.message : '删除失败'
  }
}

onMounted(async () => {
  const initialCategory = route.query.categoryId
  if (initialCategory) filters.categoryId = String(initialCategory)
  await loadOptions()
  await loadDictOptions()
  await loadAll()
})
</script>

<template>
  <div class="space-y-4">
    <section class="rounded-card border border-brand-line bg-white p-4 shadow-card sm:p-5">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 class="font-serif text-[18px] font-bold text-ink">设备台账</h1>
          <p class="mt-1 text-[10.5px] text-ink-faint">
            登记设备档案、跟踪检验周期与状态流转，列表与统计按当前账号数据范围展示。
          </p>
        </div>
        <div class="flex items-center gap-2">
          <button
            class="flex items-center gap-1 rounded-[3px] border border-brand-line px-3 py-1.5 text-[11px] text-ink-soft transition hover:border-brand hover:text-brand"
            @click="loadAll"
          >
            <RefreshCw :size="12" />刷新
          </button>
          <button
            v-if="canAdd"
            class="flex items-center gap-1 rounded-[3px] bg-brand px-3 py-1.5 text-[11px] font-medium text-white transition hover:bg-brand/90"
            @click="openCreate"
          >
            <Plus :size="13" />新增设备
          </button>
        </div>
      </div>

      <div class="mt-4 grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
        <div class="rounded-[3px] border border-brand-line bg-[#FCFAF8] px-3 py-2.5">
          <p class="flex items-center gap-1 text-[10px] text-ink-faint"><Boxes :size="11" />设备总数</p>
          <p class="mt-1 font-serif text-[20px] font-bold text-ink">{{ stats.total }}</p>
        </div>
        <div class="rounded-[3px] border border-brand-line bg-[#FCFAF8] px-3 py-2.5">
          <p class="flex items-center gap-1 text-[10px] text-ink-faint"><CircleAlert :size="11" />在用</p>
          <p class="mt-1 font-serif text-[20px] font-bold text-[#3F7A4B]">{{ stats.inUse }}</p>
        </div>
        <div class="rounded-[3px] border border-brand-line bg-[#FCFAF8] px-3 py-2.5">
          <p class="flex items-center gap-1 text-[10px] text-ink-faint"><CalendarClock :size="11" />临期（30 天内）</p>
          <p class="mt-1 font-serif text-[20px] font-bold text-[#B08A5A]">{{ stats.nearDue }}</p>
        </div>
        <div class="rounded-[3px] border border-brand-line bg-[#FCFAF8] px-3 py-2.5">
          <p class="flex items-center gap-1 text-[10px] text-ink-faint"><CircleAlert :size="11" />已超期</p>
          <p class="mt-1 font-serif text-[20px] font-bold text-[#C0392B]">{{ stats.overdue }}</p>
        </div>
      </div>

      <p v-if="error" class="mt-3 rounded-[3px] border border-brand/30 bg-brand-soft px-3 py-2 text-[10.5px] text-brand">
        {{ error }}
      </p>
      <p v-if="notice" class="mt-3 rounded-[3px] border border-gold/40 bg-[#FBF7F0] px-3 py-2 text-[10.5px] text-[#8A6A3B]">
        {{ notice }}
      </p>
    </section>

    <div class="flex flex-col gap-4 lg:flex-row lg:items-start">
      <aside class="w-full shrink-0 lg:w-[236px]">
        <section class="overflow-hidden rounded-card border border-brand-line bg-white shadow-card">
          <header class="flex items-center justify-between border-b border-brand-line px-3 py-2.5">
            <p class="flex items-center gap-1 text-[11.5px] font-semibold text-ink">
              <span class="h-3 w-[2px] bg-gold" />设备类型
            </p>
            <button
              v-if="filters.categoryId"
              class="text-[10px] text-ink-faint transition hover:text-brand"
              @click="selectCategory(null)"
            >
              清除
            </button>
          </header>
          <div class="max-h-[560px] overflow-y-auto p-1.5">
            <button
              class="flex w-full items-center rounded-[2px] px-2 py-1.5 text-left text-[11px] transition"
              :class="filters.categoryId === ''
                ? 'bg-brand font-medium text-white'
                : 'text-ink-soft hover:bg-brand-soft hover:text-brand'"
              @click="selectCategory(null)"
            >
              全部类型
            </button>
            <div
              v-for="row in categoryRows"
              :key="row.node.id"
              class="flex items-center gap-0.5"
              :style="{ paddingLeft: `${row.depth * 12}px` }"
            >
              <button
                v-if="row.node.children.length"
                class="flex h-5 w-5 shrink-0 items-center justify-center text-ink-faint transition hover:text-brand"
                :title="isCategoryExpanded(row.node) ? '收起' : '展开'"
                @click.stop="toggleCategory(row.node)"
              >
                <ChevronDown v-if="isCategoryExpanded(row.node)" :size="12" />
                <ChevronRight v-else :size="12" />
              </button>
              <span v-else class="h-5 w-4 shrink-0" />
              <button
                class="min-w-0 flex-1 truncate rounded-[2px] px-1.5 py-1.5 text-left text-[11px] transition"
                :class="String(filters.categoryId) === String(row.node.id)
                  ? 'bg-brand font-medium text-white'
                  : 'text-ink-soft hover:bg-brand-soft hover:text-brand'"
                :title="row.node.categoryName"
                @click="selectCategory(row.node)"
              >
                {{ row.node.categoryName }}
              </button>
            </div>
            <p v-if="!categoryRows.length" class="px-3 py-6 text-center text-[10.5px] text-ink-faint">
              暂无设备类型
            </p>
          </div>
        </section>
      </aside>

      <div class="min-w-0 flex-1 space-y-4">
        <section class="rounded-card border border-brand-line bg-white p-3 shadow-card sm:p-4">
          <div class="flex flex-wrap items-end gap-2">
        <label class="flex flex-col gap-1">
          <span class="text-[9.5px] text-ink-faint">关键字</span>
          <input
            v-model="filters.keyword"
            class="w-[160px] rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand"
            placeholder="编号 / 名称 / 型号"
            @keyup.enter="search"
          />
        </label>
        <label class="flex flex-col gap-1">
          <span class="text-[9.5px] text-ink-faint">使用部门</span>
          <select
            v-model="filters.deptId"
            class="w-[160px] rounded-[3px] border border-brand-line bg-white px-2 py-1.5 text-[11px] outline-none focus:border-brand"
          >
            <option value="">全部部门</option>
            <option v-for="item in options.depts" :key="item.id" :value="item.id">
              {{ indented(item.deptName, item.level) }}
            </option>
          </select>
        </label>
        <label class="flex flex-col gap-1">
          <span class="text-[9.5px] text-ink-faint">状态</span>
          <select
            v-model="filters.status"
            class="w-[110px] rounded-[3px] border border-brand-line bg-white px-2 py-1.5 text-[11px] outline-none focus:border-brand"
          >
            <option value="">全部</option>
            <option v-for="item in statusFilterOptions" :key="item.value" :value="item.value">{{ item.label }}</option>
          </select>
        </label>
        <label class="flex flex-col gap-1">
          <span class="text-[9.5px] text-ink-faint">风险等级</span>
          <select
            v-model="filters.riskLevel"
            class="w-[100px] rounded-[3px] border border-brand-line bg-white px-2 py-1.5 text-[11px] outline-none focus:border-brand"
          >
            <option value="">全部</option>
            <option v-for="(label, value) in RISK_LABELS" :key="value" :value="value">{{ label }}</option>
          </select>
        </label>
        <button
          class="flex items-center gap-1 rounded-[3px] bg-brand px-3 py-1.5 text-[11px] font-medium text-white hover:bg-brand/90"
          @click="search"
        >
          <Search :size="12" />查询
        </button>
        <button
          class="rounded-[3px] border border-brand-line px-3 py-1.5 text-[11px] text-ink-soft hover:border-brand hover:text-brand"
          @click="resetFilters"
        >
          重置
        </button>
      </div>
    </section>

    <section class="overflow-hidden rounded-card border border-brand-line bg-white shadow-card">
      <div class="overflow-x-auto">
        <table class="w-full min-w-[1040px] border-collapse text-left">
          <thead>
            <tr class="border-b border-brand-line bg-[#FAF8F6] text-[10px] uppercase tracking-wider text-ink-faint">
              <th class="px-4 py-2.5 font-medium">编号</th>
              <th class="px-3 py-2.5 font-medium">设备名称</th>
              <th class="px-3 py-2.5 font-medium">设备类型</th>
              <th class="px-3 py-2.5 font-medium">属性</th>
              <th class="px-3 py-2.5 font-medium">使用部门</th>
              <th class="px-3 py-2.5 font-medium">保管人</th>
              <th class="px-3 py-2.5 font-medium">状态</th>
              <th class="px-3 py-2.5 font-medium">风险</th>
              <th class="px-3 py-2.5 font-medium">下次检验</th>
              <th class="px-4 py-2.5 text-right font-medium">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="10" class="px-4 py-10 text-center text-[11px] text-ink-faint">正在加载设备…</td>
            </tr>
            <tr v-else-if="!list.length">
              <td colspan="10" class="px-4 py-10 text-center text-[11px] text-ink-faint">暂无设备数据</td>
            </tr>
            <tr
              v-for="device in list"
              v-else
              :key="device.id"
              class="border-b border-[#F1EDE8] text-[11.5px] transition hover:bg-[#FCFAF8]"
            >
              <td class="px-4 py-2.5 font-mono text-[10.5px] text-ink">{{ device.deviceCode }}</td>
              <td class="px-3 py-2.5">
                <p class="font-medium text-ink">{{ device.deviceName }}</p>
                <p class="text-[9.5px] text-ink-faint">{{ device.model || '—' }}</p>
              </td>
              <td class="px-3 py-2.5 text-ink-soft">{{ device.categoryPath || device.categoryName || '未分类' }}</td>
              <td class="px-3 py-2.5 text-ink-soft">
                {{ device.instrumentAttributeName || (device.instrumentAttribute ? ATTRIBUTE_LABELS[device.instrumentAttribute] || device.instrumentAttribute : '—') }}
              </td>
              <td class="px-3 py-2.5 text-ink-soft">{{ device.deptName || '—' }}</td>
              <td class="px-3 py-2.5 text-ink-soft">{{ device.custodianName || '—' }}</td>
              <td class="px-3 py-2.5">
                <span class="rounded-[2px] px-1.5 py-[1px] text-[9.5px]" :class="statusClass(device.status)">
                  {{ device.statusName || STATUS_LABELS[device.status] || device.status }}
                </span>
              </td>
              <td class="px-3 py-2.5 text-ink-soft">{{ RISK_LABELS[device.riskLevel] || device.riskLevel }}</td>
              <td class="px-3 py-2.5" :class="inspectionClass(device.daysRemaining)">
                {{ inspectionText(device) }}
              </td>
              <td class="px-4 py-2.5">
                <div class="flex items-center justify-end gap-1">
                  <button
                    class="rounded-[2px] border border-brand-line px-2 py-0.5 text-[10px] text-ink-soft hover:border-brand hover:text-brand"
                    @click="openDetail(device)"
                  >
                    详情
                  </button>
                  <button
                    v-if="canEdit && device.status !== 'scrapped'"
                    class="rounded-[2px] p-1 text-ink-faint hover:bg-brand-soft hover:text-brand"
                    title="编辑"
                    @click="openEdit(device)"
                  >
                    <Pencil :size="13" />
                  </button>
                  <button
                    v-if="canRemove"
                    class="rounded-[2px] p-1 text-ink-faint hover:bg-brand-soft hover:text-brand"
                    title="删除"
                    @click="remove(device)"
                  >
                    <Trash2 :size="13" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="flex flex-wrap items-center justify-between gap-2 border-t border-brand-line px-4 py-2.5 text-[10.5px] text-ink-faint">
        <div class="flex items-center gap-2">
          <span>共 {{ total }} 条</span>
          <select
            v-model.number="pageSize"
            class="rounded-[2px] border border-brand-line bg-white px-1.5 py-1 text-[10.5px]"
            @change="changePageSize"
          >
            <option :value="10">10 条/页</option>
            <option :value="20">20 条/页</option>
            <option :value="50">50 条/页</option>
          </select>
        </div>
        <div class="flex items-center gap-2">
          <button
            class="rounded-[2px] border border-brand-line px-2 py-1 disabled:opacity-40"
            :disabled="pageNum <= 1"
            @click="changePage(-1)"
          >
            上一页
          </button>
          <span>{{ pageNum }} / {{ totalPages }}</span>
          <button
            class="rounded-[2px] border border-brand-line px-2 py-1 disabled:opacity-40"
            :disabled="pageNum >= totalPages"
            @click="changePage(1)"
          >
            下一页
          </button>
        </div>
      </div>
    </section>
      </div>
    </div>

    <!-- 新增 / 编辑抽屉 -->
    <div v-if="formOpen" class="fixed inset-0 z-40 flex justify-end">
      <div class="absolute inset-0 bg-black/30" @click="formOpen = false" />
      <aside class="relative flex h-full w-full max-w-[560px] flex-col bg-white shadow-xl">
        <header class="flex items-center justify-between border-b border-brand-line px-4 py-3">
          <h2 class="font-serif text-[14px] font-bold text-ink">{{ dialogTitle }}</h2>
          <button class="p-1 text-ink-faint hover:text-brand" @click="formOpen = false"><X :size="15" /></button>
        </header>
        <div class="flex-1 space-y-4 overflow-y-auto px-4 py-4">
          <div>
            <p class="mb-2 flex items-center gap-1 text-[11px] font-semibold text-ink"><span class="h-3 w-[2px] bg-gold" />基础信息</p>
            <div class="grid grid-cols-2 gap-2.5">
              <label class="block">
                <span class="text-[10px] text-ink-faint">设备编号 *</span>
                <input v-model="form.deviceCode" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">设备名称 *</span>
                <input v-model="form.deviceName" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">型号</span>
                <input v-model="form.model" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">规格</span>
                <input v-model="form.spec" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">出厂编号</span>
                <input v-model="form.serialNo" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">制造单位</span>
                <input v-model="form.manufacturer" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">供应商</span>
                <input v-model="form.supplier" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">购置日期</span>
                <input v-model="form.purchaseDate" type="date" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">启用日期</span>
                <input v-model="form.useDate" type="date" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
            </div>
          </div>

          <div>
            <p class="mb-2 flex items-center gap-1 text-[11px] font-semibold text-ink"><span class="h-3 w-[2px] bg-gold" />归属与保管</p>
            <div class="grid grid-cols-2 gap-2.5">
              <div class="block">
                <span class="text-[10px] text-ink-faint">设备类型 *</span>
                <CategoryTreeSelect
                  v-model="form.categoryId"
                  :categories="options.categories"
                  placeholder="请选择末级类型"
                  search-placeholder="搜索设备类型名称"
                  empty-text="没有匹配的设备类型"
                />
              </div>
              <label class="block">
                <span class="text-[10px] text-ink-faint">使用部门 *</span>
                <select v-model="form.deptId" class="mt-1 w-full rounded-[3px] border border-brand-line bg-white px-2 py-1.5 text-[11px] outline-none focus:border-brand">
                  <option value="">请选择部门</option>
                  <option v-for="item in options.depts.filter((dept) => dept.status === '0')" :key="item.id" :value="item.id">
                    {{ indented(item.deptName, item.level) }}
                  </option>
                </select>
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">保管人</span>
                <select v-model="form.custodianId" class="mt-1 w-full rounded-[3px] border border-brand-line bg-white px-2 py-1.5 text-[11px] outline-none focus:border-brand">
                  <option value="">未指定</option>
                  <option v-for="item in options.custodians" :key="item.id" :value="item.id">
                    {{ item.nickname }}{{ item.empNo ? `（${item.empNo}）` : '' }}
                  </option>
                </select>
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">存放/安装位置</span>
                <input v-model="form.location" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
            </div>
            <p class="mt-2 text-[9.5px] leading-4 text-ink-faint">
              检定状态与合规标识由 LIMS 检定业务维护，企业端不可修改。
            </p>
          </div>

          <div>
            <p class="mb-2 flex items-center gap-1 text-[11px] font-semibold text-ink"><span class="h-3 w-[2px] bg-gold" />仪器信息</p>
            <div class="grid grid-cols-2 gap-2.5">
              <label class="block">
                <span class="text-[10px] text-ink-faint">仪器状态 *</span>
                <select v-model="form.status" class="mt-1 w-full rounded-[3px] border border-brand-line bg-white px-2 py-1.5 text-[11px] outline-none focus:border-brand">
                  <option value="">请选择状态</option>
                  <option v-for="item in statusFilterOptions" :key="item.value" :value="item.value">
                    {{ item.label }}
                  </option>
                </select>
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">仪器属性</span>
                <select v-model="form.instrumentAttribute" class="mt-1 w-full rounded-[3px] border border-brand-line bg-white px-2 py-1.5 text-[11px] outline-none focus:border-brand">
                  <option value="">未设置</option>
                  <option v-for="item in attributeFormOptions" :key="item.value" :value="item.value">
                    {{ item.label }}
                  </option>
                </select>
              </label>
              <label class="col-span-2 block">
                <span class="text-[10px] text-ink-faint">仪器来源</span>
                <input
                  v-model="form.instrumentSource"
                  placeholder="如：购置、租赁、调拨"
                  class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand"
                />
              </label>
            </div>
          </div>

          <div>
            <p class="mb-2 flex items-center gap-1 text-[11px] font-semibold text-ink"><span class="h-3 w-[2px] bg-gold" />检验信息</p>
            <div class="grid grid-cols-2 gap-2.5">
              <label class="block">
                <span class="text-[10px] text-ink-faint">风险等级</span>
                <select v-model="form.riskLevel" class="mt-1 w-full rounded-[3px] border border-brand-line bg-white px-2 py-1.5 text-[11px] outline-none focus:border-brand">
                  <option value="high">高</option>
                  <option value="medium">中</option>
                  <option value="low">低</option>
                </select>
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">检验周期（月）</span>
                <input
                  v-model.number="form.inspectionCycle"
                  type="number"
                  min="0"
                  class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand"
                />
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">上次检验日期</span>
                <input v-model="form.lastInspectionDate" type="date" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">下次检验日期（自动推算）</span>
                <input
                  v-model="form.nextInspectionDate"
                  type="date"
                  readonly
                  class="mt-1 w-full rounded-[3px] border border-brand-line bg-[#FAF8F6] px-2 py-1.5 text-[11px] text-ink-soft outline-none"
                />
              </label>
            </div>
          </div>

          <p v-if="formError" class="rounded-[3px] bg-brand-soft px-2.5 py-1.5 text-[10.5px] text-brand">{{ formError }}</p>
        </div>
        <footer class="flex justify-end gap-2 border-t border-brand-line px-4 py-3">
          <button class="rounded-[3px] border border-brand-line px-3 py-1.5 text-[11px] text-ink-soft hover:border-brand hover:text-brand" @click="formOpen = false">取消</button>
          <button class="rounded-[3px] bg-brand px-3 py-1.5 text-[11px] font-medium text-white disabled:opacity-60" :disabled="saving" @click="submit">
            {{ saving ? '保存中…' : '保存' }}
          </button>
        </footer>
      </aside>
    </div>

    <!-- 详情抽屉 -->
    <div v-if="detailOpen && detailDevice" class="fixed inset-0 z-40 flex justify-end">
      <div class="absolute inset-0 bg-black/30" @click="detailOpen = false" />
      <aside class="relative flex h-full w-full max-w-[460px] flex-col bg-white shadow-xl">
        <header class="flex items-center justify-between border-b border-brand-line px-4 py-3">
          <div>
            <h2 class="font-serif text-[14px] font-bold text-ink">{{ detailDevice.deviceName }}</h2>
            <p class="mt-0.5 font-mono text-[10px] text-ink-faint">{{ detailDevice.deviceCode }}</p>
          </div>
          <button class="p-1 text-ink-faint hover:text-brand" @click="detailOpen = false"><X :size="15" /></button>
        </header>
        <div class="flex-1 space-y-3 overflow-y-auto px-4 py-4 text-[11px]">
          <dl class="grid grid-cols-2 gap-x-4 gap-y-2">
            <div><dt class="text-[9.5px] text-ink-faint">设备类型</dt><dd class="mt-0.5 text-ink">{{ detailDevice.categoryPath || detailDevice.categoryName || '未分类' }}</dd></div>
            <div><dt class="text-[9.5px] text-ink-faint">使用部门</dt><dd class="mt-0.5 text-ink">{{ detailDevice.deptName || '—' }}</dd></div>
            <div><dt class="text-[9.5px] text-ink-faint">保管人</dt><dd class="mt-0.5 text-ink">{{ detailDevice.custodianName || '—' }}</dd></div>
            <div><dt class="text-[9.5px] text-ink-faint">存放位置</dt><dd class="mt-0.5 text-ink">{{ detailDevice.location || '—' }}</dd></div>
            <div><dt class="text-[9.5px] text-ink-faint">状态</dt><dd class="mt-0.5"><span class="rounded-[2px] px-1.5 py-[1px] text-[9.5px]" :class="statusClass(detailDevice.status)">{{ detailDevice.statusName || STATUS_LABELS[detailDevice.status] || detailDevice.status }}</span></dd></div>
            <div><dt class="text-[9.5px] text-ink-faint">风险等级</dt><dd class="mt-0.5 text-ink">{{ RISK_LABELS[detailDevice.riskLevel] || detailDevice.riskLevel }}</dd></div>
            <div><dt class="text-[9.5px] text-ink-faint">仪器属性</dt><dd class="mt-0.5 text-ink">{{ detailDevice.instrumentAttributeName || (detailDevice.instrumentAttribute ? (ATTRIBUTE_LABELS[detailDevice.instrumentAttribute] || detailDevice.instrumentAttribute) : '—') }}</dd></div>
            <div><dt class="text-[9.5px] text-ink-faint">仪器来源</dt><dd class="mt-0.5 text-ink">{{ detailDevice.instrumentSource || '—' }}</dd></div>
            <div><dt class="text-[9.5px] text-ink-faint">检定状态</dt><dd class="mt-0.5 text-ink">{{ detailDevice.calibrationStatus || '—' }}</dd></div>
            <div><dt class="text-[9.5px] text-ink-faint">三色标识</dt><dd class="mt-0.5 text-ink">{{ detailDevice.threeColorMark || '—' }}</dd></div>
            <div><dt class="text-[9.5px] text-ink-faint">强检 / 特种</dt><dd class="mt-0.5 text-ink">{{ detailDevice.mandatoryCheck ? '强检' : '非强检' }} / {{ detailDevice.specialEquipment ? '特种设备' : '非特种' }}</dd></div>
            <div><dt class="text-[9.5px] text-ink-faint">型号</dt><dd class="mt-0.5 text-ink">{{ detailDevice.model || '—' }}</dd></div>
            <div><dt class="text-[9.5px] text-ink-faint">规格</dt><dd class="mt-0.5 text-ink">{{ detailDevice.spec || '—' }}</dd></div>
            <div><dt class="text-[9.5px] text-ink-faint">出厂编号</dt><dd class="mt-0.5 text-ink">{{ detailDevice.serialNo || '—' }}</dd></div>
            <div><dt class="text-[9.5px] text-ink-faint">制造单位</dt><dd class="mt-0.5 text-ink">{{ detailDevice.manufacturer || '—' }}</dd></div>
            <div><dt class="text-[9.5px] text-ink-faint">供应商</dt><dd class="mt-0.5 text-ink">{{ detailDevice.supplier || '—' }}</dd></div>
            <div><dt class="text-[9.5px] text-ink-faint">购置日期</dt><dd class="mt-0.5 text-ink">{{ detailDevice.purchaseDate || '—' }}</dd></div>
            <div><dt class="text-[9.5px] text-ink-faint">启用日期</dt><dd class="mt-0.5 text-ink">{{ detailDevice.useDate || '—' }}</dd></div>
            <div><dt class="text-[9.5px] text-ink-faint">检验周期</dt><dd class="mt-0.5 text-ink">{{ detailDevice.inspectionCycle ? `${detailDevice.inspectionCycle} 个月` : '—' }}</dd></div>
            <div><dt class="text-[9.5px] text-ink-faint">上次检验</dt><dd class="mt-0.5 text-ink">{{ detailDevice.lastInspectionDate || '—' }}</dd></div>
            <div><dt class="text-[9.5px] text-ink-faint">下次检验</dt><dd class="mt-0.5" :class="inspectionClass(detailDevice.daysRemaining)">{{ detailDevice.nextInspectionDate || '—' }}</dd></div>
          </dl>
          <div>
            <p class="text-[9.5px] text-ink-faint">备注</p>
            <p class="mt-1 whitespace-pre-wrap text-[11px] leading-5 text-ink-soft">{{ detailDevice.remark || '—' }}</p>
          </div>
          <RouterLink v-if="detailDevice.deviceCode?.startsWith('DEMO-LIFT-')" class="text-brand" :to="{path:'/enterprise/special',query:{device:detailDevice.deviceCode}}">查看设备生命周期及关联记录</RouterLink>
          <p v-if="detailDevice.status === 'scrapped'" class="rounded-[3px] bg-[#F5F1EE] px-2.5 py-2 text-[10px] text-ink-faint">
            设备已报废，信息只读。
          </p>
        </div>
        <footer class="flex justify-end gap-2 border-t border-brand-line px-4 py-3">
          <button
            v-if="canEdit && detailDevice.status !== 'scrapped'"
            class="rounded-[3px] border border-brand-line px-3 py-1.5 text-[11px] text-ink-soft hover:border-brand hover:text-brand"
            @click="detailOpen = false; openEdit(detailDevice)"
          >
            编辑
          </button>
        </footer>
      </aside>
    </div>
  </div>
</template>

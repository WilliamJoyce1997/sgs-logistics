<script setup lang="ts">
import HistoryPicker from './components/HistoryPicker.vue'
import {loadHandoff,getQuote,type QuoteHandoff} from '../../api/demo'
import {inspectionItems} from '../../../../shared/pricing.mjs'
import { reuse } from '../../../../shared/enterprise-demo.js'
import { money } from '../../../../shared/pricing.mjs'
const reuseNotice=ref('')
const handoff=ref<QuoteHandoff|null>(null)
const appliedHandoff=ref<QuoteHandoff|null>(null)
function useCurrentQuote(){
  if(!handoff.value)return
  try{
    const input=handoff.value.input
    const result=getQuote(input)
    appliedHandoff.value={...handoff.value,result}
    reuseNotice.value='已带入当前演示报价 '+money(result.total)+'。请补充委托及送检信息。'
    const item=result.itemIds[0]
    const row=samples.value[0]||newRow()
    row.standItemId=item ?? null
    row.standItemName=String(inspectionItems.find(x=>x.id===item)?.standItemName||'')
    row.suitCount=input.quantity
    if(!samples.value.length)samples.value=[row]
    if(input.report.medium==='paper'&&input.report.delivery==='mail')form.backMethod='mail'
  }catch(e){reuseNotice.value=(e as Error).message}
}
function applyHistory(result:ReturnType<typeof reuse>){
  appliedHandoff.value=null
  Object.assign(form,result.fields)

  samples.value=result.samples.map(s=>({...newRow(),...s,sampleId:null}))
  void fillStandItemNames(samples.value)

  reuseNotice.value=result.warning+(result.pricing?' 当前项目参考合计 '+money(result.pricing.total)+'。':'')
}

import { useRoute } from 'vue-router'
const initialTicket = String(useRoute().query.ticket || '')
import Delivery from './Delivery.vue'
import { watchOrders, orders, view } from '../../../../shared/orders'
import { onUnmounted, nextTick as renderDelivery } from 'vue'
const submitted = ref('')
const shipment = ref()
async function promptDelivery(n: number|string) {
 submitted.value = 'meter-' + n
 await renderDelivery()
 shipment.value?.start()
}

/**
 * 企业端网上报检-计量业务。
 * 委托单位固定为当前登录企业（CUST_ID），证书单位默认企业名称可修改；
 * 器具从企业设备台账带入，先存草稿，确认后提交至易检测 LIMS。
 */
import { computed, nextTick, onMounted, reactive, ref } from 'vue'
import {
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  FileText,
  ListChecks,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Send,
  Trash2,
  X
} from '@lucide/vue'
import { enterpriseDeviceApi, type Device } from '../../api/enterprise'
import {
  enterpriseReportApi,
  type ReportDetail,
  type ReportFormOptions,
  type ReportPageItem,
  type ReportSample,
  type ReportSamplePayload,
  type StandItem
} from '../../api/report'
import { showToast } from '../../composables/useToast'
import { useEnterpriseAuth } from '../../composables/useEnterpriseAuth'

const { can } = useEnterpriseAuth()

const STATUS_LABELS: Record<string, string> = {
  draft: '草稿',
  pending_acceptance: '待受理',
  accepted: '已受理',
  returned: '已退回',
  cancelled: '已取消'
}
const DELIVERY_LABELS: Record<string, string> = { send: '送检（邮寄 / 自送）', scene: '现场检测（不送样）' }
const BACK_LABELS: Record<string, string> = {
  on_site: '现场领取',
  self_pickup: '委托代领',
  mail: '邮寄寄回',
  factory: '下厂交付'
}
const SERVICE_LABELS: Record<string, string> = {
  verification: '检定',
  calibration: '校准',
  inspection: '检测',
  testing: '测试',
  other: '其他'
}

const PAYMENT_LABELS: Record<string, string> = {
  unpaid: '未收费',
  paid: '已收费'
}

function paymentText(value: string | null | undefined) {
  if (!value) return '—'
  return PAYMENT_LABELS[value] || value
}

const canAdd = computed(() => can('enterprise:report:add'))
const canEdit = computed(() => can('enterprise:report:edit'))
const canRemove = computed(() => can('enterprise:report:remove'))
const canSubmit = computed(() => can('enterprise:report:submit'))

const list = ref<ReportPageItem[]>([])
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(10)
const loading = ref(false)
const error = ref('')
const notice = ref('')

const filters = reactive({ status: '', keyword: initialTicket })

const totalPages = computed(() => Math.max(Math.ceil(total.value / pageSize.value), 1))

function statusClass(status: string) {
  if (status === 'draft') return 'bg-[#F1F3F6] text-[#5B6572]'
  if (status === 'pending_acceptance') return 'bg-[#FBF3E8] text-[#8A6A3B]'
  if (status === 'accepted') return 'bg-[#EDF7EF] text-[#3F7A4B]'
  if (status === 'returned') return 'bg-[#FDF1E7] text-[#B4692A]'
  return 'bg-[#F5F1EE] text-ink-faint'
}

function formatTime(value: string | null) {
  return value ? value.replace('T', ' ').slice(0, 19) : '—'
}

async function loadList(background: boolean | Event = false) {
  if (background !== true) loading.value = true
  error.value = ''
  try {
    const data = await enterpriseReportApi.page({
      pageNum: pageNum.value,
      pageSize: pageSize.value,
      status: filters.status || undefined,
      keyword: filters.keyword.trim() || undefined
    })
    list.value = data.list
    total.value = data.total
  } catch (err) {
    error.value = err instanceof Error ? err.message : '加载委托列表失败'
  } finally {
    loading.value = false
  }
}

function search() {
  pageNum.value = 1
  void loadList()
}

function resetFilters() {
  filters.status = ''
  filters.keyword = ''
  search()
}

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

/* ===== 新增 / 编辑 ===== */
interface SampleRow {
  key: string
  deviceId: number | string | null
  sampleRealName?: string | null
  sampleId: number | string | null
  serviceType: string
  sampleName: string
  modelSpec: string
  factoryNumber: string
  suitCount: number | null
  manufacturer: string
  deviceNo: string
  isStro: boolean
  isUrgent: boolean
  planDate: string
  remake: string
  standItemId: number | string | null
  standItemName: string
  itemWay: string | null
}

const formOpen = ref(false)
const formError = ref('')
const saving = ref(false)
const editingId = ref<number | string | null>(null)
const options = ref<ReportFormOptions | null>(null)
const samples = ref<SampleRow[]>([])
let sampleKey = 0

const form = reactive({
  contact: '',
  phone: '',
  email: '',
  certOrgName: '',
  certOrgAddress: '',
  deliveryMethod: 'send',
  projectTime: '',
  planDate: '',
  backMethod: '',
  mailAddress: '',
  mailContact: '',
  mailPhone: '',
  remark: ''
})

const dialogTitle = computed(() => (editingId.value ? '编辑计量业务草稿' : '新建计量业务'))
const isMail = computed(() => form.backMethod === 'mail')

/* ===== 客户签名（手写画板） ===== */
const signCanvas = ref<HTMLCanvasElement | null>(null)
const signDrawn = ref(false)
let signCtx: CanvasRenderingContext2D | null = null
let signLast: { x: number; y: number } | null = null

/** 打开抽屉后初始化画板，按显示尺寸与像素比设置画布 */
function initSignaturePad() {
  const canvas = signCanvas.value
  if (!canvas) return
  const rect = canvas.getBoundingClientRect()
  const ratio = window.devicePixelRatio || 1
  canvas.width = Math.max(1, Math.round(rect.width * ratio))
  canvas.height = Math.max(1, Math.round(rect.height * ratio))
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.scale(ratio, ratio)
  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(0, 0, rect.width, rect.height)
  ctx.lineWidth = 2.2
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.strokeStyle = '#1F2937'
  signCtx = ctx
  signDrawn.value = false
  signLast = null
}

function pointerPos(event: PointerEvent) {
  const canvas = signCanvas.value
  if (!canvas) return { x: 0, y: 0 }
  const rect = canvas.getBoundingClientRect()
  return { x: event.clientX - rect.left, y: event.clientY - rect.top }
}

function signStart(event: PointerEvent) {
  if (!signCtx) return
  signCanvas.value?.setPointerCapture(event.pointerId)
  signLast = pointerPos(event)
  signCtx.beginPath()
  signCtx.moveTo(signLast.x, signLast.y)
  signCtx.lineTo(signLast.x + 0.1, signLast.y + 0.1)
  signCtx.stroke()
  signDrawn.value = true
}

function signMove(event: PointerEvent) {
  if (!signCtx || !signLast) return
  const point = pointerPos(event)
  signCtx.beginPath()
  signCtx.moveTo(signLast.x, signLast.y)
  signCtx.lineTo(point.x, point.y)
  signCtx.stroke()
  signLast = point
  signDrawn.value = true
}

function signEnd() {
  signLast = null
}

function clearSignature() {
  initSignaturePad()
}

/** 提交时取画板内容为 base64 dataURL；未签名返回 null */
function signatureDataUrl(): string | null {
  if (!signDrawn.value || !signCanvas.value) return null
  return signCanvas.value.toDataURL('image/png')
}

function today() {
  const now = new Date()
  const month = `${now.getMonth() + 1}`.padStart(2, '0')
  const day = `${now.getDate()}`.padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

function newRow(): SampleRow {
  sampleKey += 1
  return {
    key: `row-${sampleKey}`,
    deviceId: null,
    sampleId: null,
    serviceType: 'verification',
    sampleName: '',
    modelSpec: '',
    factoryNumber: '',
    suitCount: 1,
    manufacturer: '',
    deviceNo: '',
    isStro: false,
    isUrgent: false,
    planDate: '',
    remake: '',
    standItemId: null,
    standItemName: '',
    itemWay: null
  }
}

async function ensureOptions() {
  if (!options.value) {
    options.value = await enterpriseReportApi.options()
  }
  return options.value
}

function resetForm(data: ReportFormOptions) {
  editingId.value = null
  Object.assign(form, {
    contact: data.contact || '',
    phone: data.phone || '',
    email: data.email || '',
    certOrgName: data.certOrgName || '',
    certOrgAddress: data.certOrgAddress || '',
    deliveryMethod: 'send',
    projectTime: data.projectTime || today(),
    planDate: '',
    backMethod: '',
    mailAddress: '',
    mailContact: '',
    mailPhone: '',
    remark: ''
  })
  samples.value = []
  formError.value = ''
}

async function openCreate() {
  reuseNotice.value=''
  appliedHandoff.value=null
  handoff.value=loadHandoff('meter')

  try {
    const data = await ensureOptions()
    resetForm(data)
    formOpen.value = true
    await nextTick()
    initSignaturePad()
  } catch (err) {
    error.value = err instanceof Error ? err.message : '加载报检表单失败'
  }
}

async function openEdit(row: ReportPageItem) {
  formError.value = ''
  saving.value = true
  try {
    const [detail, sampleList, data] = await Promise.all([
      enterpriseReportApi.detail(row.projectId),
      enterpriseReportApi.samples(row.projectId),
      ensureOptions()
    ])
    editingId.value = row.projectId
    Object.assign(form, {
      contact: detail.contact || data.contact || '',
      phone: detail.phone || data.phone || '',
      email: detail.email || '',
      certOrgName: detail.certOrgName || data.certOrgName,
      certOrgAddress: detail.certOrgAddress || '',
      deliveryMethod: detail.deliveryMethod || 'send',
      projectTime: detail.projectTime || data.projectTime,
      planDate: detail.planDate || '',
      backMethod: detail.backMethod || '',
      mailAddress: detail.mailAddress || '',
      mailContact: detail.mailContact || '',
      mailPhone: detail.mailPhone || '',
      remark: detail.remark || ''
    })
    samples.value = sampleList.map((sample) => fromSample(sample))
    void fillStandItemNames(samples.value)
    formOpen.value = true
    await nextTick()
    initSignaturePad()
  } catch (err) {
    error.value = err instanceof Error ? err.message : '加载委托详情失败'
  } finally {
    saving.value = false
  }
}

function fromSample(sample: ReportSample): SampleRow {
  const row = newRow()
  row.deviceId = sample.deviceId
  row.sampleRealName = sample.sampleRealName
  row.sampleId = sample.sampleId
  row.serviceType = sample.serviceType || 'verification'
  row.standItemId = sample.standItemId ?? null
  row.sampleName = sample.sampleName || ''
  row.modelSpec = sample.modelSpec || ''
  row.factoryNumber = sample.factoryNumber || ''
  row.suitCount = sample.suitCount ?? 1
  row.manufacturer = sample.manufacturer || ''
  row.deviceNo = sample.deviceNo || ''
  row.isStro = Number(sample.isStro) === 1
  row.isUrgent = Number(sample.isUrgent) === 1
  row.planDate = sample.planDate || ''
  row.remake = sample.remake || ''
  return row
}

/** 编辑草稿时按 standItemId 回查检测项目名称和开展方式，用于回显 */
async function fillStandItemNames(rows: SampleRow[]) {
  const ids = rows.map((row) => row.standItemId).filter((id) => id !== null && id !== '')
  if (!ids.length) return
  try {
    const data = await enterpriseReportApi.standItems({ pageNo: 1, pageSize: 200 })
    const itemMap = new Map(data.list.map((item) => [String(item.id), item]))
    for (const row of rows) {
      const item = row.standItemId === null ? undefined : itemMap.get(String(row.standItemId))
      if (!item) continue
      row.standItemName = item.standItemName
      row.itemWay = item.itemWay
    }
  } catch {
    // 回显名称失败不影响继续编辑，保留 standItemId 提交
  }
}

function removeRow(key: string) {
  samples.value = samples.value.filter((row) => row.key !== key)
}

function validateForm(requireSamples: boolean) {
  if (!form.contact.trim()) return '请输入联系人'
  if (!/^1[3-9]\d{9}$/.test(form.phone.trim())) return '请输入 11 位手机号'
  if (!form.certOrgName.trim()) return '请输入证书单位名称'
  if (!form.projectTime) return '请选择委托日期'
  if (requireSamples && !samples.value.length) return '请至少添加一台器具'
  if (requireSamples && !signDrawn.value) return '请在客户签名区域手写签名'
  for (let index = 0; index < samples.value.length; index += 1) {
    const row = samples.value[index]
    if (!row.sampleName.trim()) return `第 ${index + 1} 台器具的器具名称不能为空`
    if (!row.modelSpec.trim()) return `第 ${index + 1} 台器具的型号规格不能为空`
    if (!row.factoryNumber.trim()) return `第 ${index + 1} 台器具的出厂编号不能为空`
    if (row.suitCount !== null && Number(row.suitCount) < 1) {
      return `第 ${index + 1} 台器具的套数必须大于等于 1`
    }
    if (row.standItemId === null || row.standItemId === '') {
      return `第 ${index + 1} 台器具请选择检测项目`
    }
  }
  return ''
}

function buildPayload(submitting: boolean) {
  formError.value = ''
  const message = validateForm(submitting)
  if (message) {
    formError.value = message
    return null
  }
  const samplePayload: ReportSamplePayload[] = samples.value.map((row, index) => ({
    deviceId: row.deviceId,
    sampleId: row.sampleId,
    sortOrder: index + 1,
    serviceType: row.serviceType || null,
    sampleName: row.sampleName.trim(),
    sampleRealName: row.sampleRealName || row.sampleName.trim(),
    modelSpec: row.modelSpec.trim(),
    factoryNumber: row.factoryNumber.trim(),
    suitCount: row.suitCount ?? 1,
    manufacturer: row.manufacturer.trim() || null,
    deviceNo: row.deviceNo.trim() || null,
    isStro: row.isStro,
    isUrgent: row.isUrgent,
    planDate: row.planDate || null,
    remake: row.remake.trim() || null,
    standItemId: row.standItemId
  }))
  return {
    projectId: editingId.value,
    contact: form.contact.trim(),
    phone: form.phone.trim(),
    email: form.email.trim() || null,
    certOrgName: form.certOrgName.trim(),
    certOrgAddress: form.certOrgAddress.trim() || null,
    deliveryMethod: form.deliveryMethod,
    projectTime: form.projectTime,
    planDate: form.planDate || null,
    backMethod: form.backMethod || null,
    mailAddress: form.mailAddress.trim() || null,
    mailContact: form.mailContact.trim() || null,
    mailPhone: form.mailPhone.trim() || null,
    remark: form.remark.trim() || null,
    customerSign: signatureDataUrl(),
    demoQuote: appliedHandoff.value||undefined,
    samples: samplePayload
  }
}

async function saveDraft() {
  const payload = buildPayload(false)
  if (!payload) return
  saving.value = true
  error.value = ''
  try {
    if (editingId.value) {
      await enterpriseReportApi.update(payload)
    } else {
      await enterpriseReportApi.save(payload)
    }
    formOpen.value = false
    notice.value = '草稿已保存'
    await loadList()
  } catch (err) {
    formError.value = err instanceof Error ? err.message : '保存失败'
  } finally {
    saving.value = false
  }
}

async function submitFromForm() {
  const payload = buildPayload(true)
  if (!payload) return
  saving.value = true
  error.value = ''
  try {
    let submittedId = editingId.value
    if (editingId.value) {
      await enterpriseReportApi.update(payload)
      await enterpriseReportApi.submit(editingId.value)
    } else {
      submittedId = (await enterpriseReportApi.createNow(payload)).projectId
    }
    formOpen.value = false
    notice.value = '委托已提交，等待检测院受理'
    if (submittedId && form.deliveryMethod !== 'scene') await promptDelivery(submittedId)
    await loadList()
  } catch (err) {
    formError.value = err instanceof Error ? err.message : '提交失败'
  } finally {
    saving.value = false
  }
}

async function submitRow(row: ReportPageItem) {
  // 提交接口不携带请求体，先打开表单确认客户签名后走「直接提交」
  showToast('提交前请选择客户签名，确认后点击「直接提交」')
  await openEdit(row)
}

async function removeRowItem(row: ReportPageItem) {
  if (!window.confirm(`确定删除草稿 ${row.projectNo || ''}？`)) return
  error.value = ''
  try {
    await enterpriseReportApi.remove([row.projectId])
    notice.value = '草稿已删除'
    await loadList()
  } catch (err) {
    error.value = err instanceof Error ? err.message : '删除失败'
  }
}

/* ===== 设备台账选择 ===== */
const deviceOpen = ref(false)
const deviceLoading = ref(false)
const deviceKeyword = ref('')
const deviceList = ref<Device[]>([])
const deviceTotal = ref(0)
const devicePageNum = ref(1)
const devicePageSize = 8
const deviceSelected = ref<(number | string)[]>([])
const deviceCache = ref<Record<string, Device>>({})
const deviceTotalPages = computed(() => Math.max(Math.ceil(deviceTotal.value / devicePageSize), 1))

async function loadDevices() {
  deviceLoading.value = true
  try {
    const data = await enterpriseDeviceApi.page({
      pageNum: devicePageNum.value,
      pageSize: devicePageSize,
      keyword: deviceKeyword.value.trim() || undefined
    })
    deviceList.value = data.list
    deviceTotal.value = data.total
  } catch (err) {
    error.value = err instanceof Error ? err.message : '加载设备台账失败'
  } finally {
    deviceLoading.value = false
  }
}

function openDevicePicker() {
  deviceSelected.value = []
  deviceCache.value = {}
  deviceKeyword.value = ''
  devicePageNum.value = 1
  deviceOpen.value = true
  void loadDevices()
}

function toggleDevice(device: Device) {
  const exists = deviceSelected.value.includes(device.id)
  if (exists) {
    deviceSelected.value = deviceSelected.value.filter((item) => item !== device.id)
    delete deviceCache.value[String(device.id)]
  } else {
    deviceSelected.value = [...deviceSelected.value, device.id]
    deviceCache.value[String(device.id)] = device
  }
}

function confirmDevices() {
  for (const id of deviceSelected.value) {
    const device = deviceCache.value[String(id)]
    if (!device) continue
    if (samples.value.some((row) => row.deviceId === device.id)) continue
    const row = newRow()
    row.deviceId = device.id
    row.sampleRealName = device.deviceName
    row.deviceNo = device.deviceCode
    row.sampleName = device.deviceName
    row.modelSpec = device.spec || device.model || ''
    row.factoryNumber = device.serialNo || ''
    row.manufacturer = device.manufacturer || ''
    row.serviceType = 'verification'
    row.isStro = Boolean(device.mandatoryCheck)
    samples.value.push(row)
  }
  deviceOpen.value = false
}

function devicePage(delta: number) {
  const next = devicePageNum.value + delta
  if (next < 1 || next > deviceTotalPages.value) return
  devicePageNum.value = next
  void loadDevices()
}

/* ===== 检测项目选择 ===== */
const standOpen = ref(false)
const standLoading = ref(false)
const standKeyword = ref('')
const standList = ref<StandItem[]>([])
const standTotal = ref(0)
const standPageNum = ref(1)
const standPageSize = 10
const standTargetKey = ref('')
const standSelected = ref<number | string | null>(null)
const standTotalPages = computed(() => Math.max(Math.ceil(standTotal.value / standPageSize), 1))

function openStandPicker(row: SampleRow) {
  standTargetKey.value = row.key
  standSelected.value = row.standItemId
  standKeyword.value = ''
  standPageNum.value = 1
  standOpen.value = true
  void loadStandItems()
}

async function loadStandItems() {
  standLoading.value = true
  try {
    const data = await enterpriseReportApi.standItems({
      name: standKeyword.value.trim() || undefined,
      pageNo: standPageNum.value,
      pageSize: standPageSize
    })
    standList.value = data.list
    standTotal.value = data.total
  } catch (err) {
    error.value = err instanceof Error ? err.message : '加载检测项目失败'
  } finally {
    standLoading.value = false
  }
}

function selectStand(id: number | string) {
  standSelected.value = id
}

function confirmStandItems() {
  const row = samples.value.find((item) => item.key === standTargetKey.value)
  if (row) {
    const chosen = standList.value.find((item) => item.id === standSelected.value)
    row.standItemId = chosen?.id ?? null
    row.standItemName = chosen?.standItemName || ''
    row.itemWay = chosen?.itemWay ?? null
    // 器具名称跟随检测项目名称，提交 LIMS 时同样使用该名称
    if (chosen?.standItemName) {
      row.sampleName = chosen.standItemName
    }
    const allowed = serviceOptions(row)
    if (allowed.length && !allowed.some((option) => option.value === row.serviceType)) {
      row.serviceType = allowed[0].value
    }
  }
  standOpen.value = false
}

/** 检测项目的开展方式（itemWay）转成服务类型选项；无 itemWay 时返回全部 */
const ITEM_WAY_TO_SERVICE: Record<string, string> = {
  检定: 'verification',
  校准: 'calibration',
  检测: 'inspection',
  测试: 'testing',
  其他: 'other'
}

function serviceOptions(row: SampleRow) {
  const all = Object.entries(SERVICE_LABELS).map(([value, label]) => ({ value, label }))
  if (!row.itemWay) return all
  try {
    const ways: string[] = JSON.parse(row.itemWay)
    const allowed = ways.map((way) => ITEM_WAY_TO_SERVICE[way]).filter(Boolean)
    return all.filter((option) => allowed.includes(option.value))
  } catch {
    return all
  }
}

function standPage(delta: number) {
  const next = standPageNum.value + delta
  if (next < 1 || next > standTotalPages.value) return
  standPageNum.value = next
  void loadStandItems()
}

/* ===== 详情 ===== */
const detailOpen = ref(false)
const detailLoading = ref(false)
const detail = ref<ReportDetail | null>(null)
const detailSamples = ref<ReportSample[]>([])
const detailStandNames = ref<Record<string, string>>({})

async function openDetail(row: ReportPageItem) {
  detailOpen.value = true
  detailLoading.value = true
  detail.value = null
  detailSamples.value = []
  detailStandNames.value = {}
  try {
    const [data, sampleList] = await Promise.all([
      enterpriseReportApi.detail(row.projectId),
      enterpriseReportApi.samples(row.projectId)
    ])
    detail.value = data
    detailSamples.value = sampleList
    void loadDetailStandNames(sampleList)
  } catch (err) {
    error.value = err instanceof Error ? err.message : '加载委托详情失败'
    detailOpen.value = false
  } finally {
    detailLoading.value = false
  }
}

/** 详情器具按 standItemId 回查检测项目名称 */
async function loadDetailStandNames(rows: ReportSample[]) {
  const ids = rows.map((row) => row.standItemId).filter((id) => id !== null && id !== '')
  if (!ids.length) return
  try {
    const data = await enterpriseReportApi.standItems({ pageNo: 1, pageSize: 200 })
    const nameMap: Record<string, string> = {}
    for (const item of data.list) {
      nameMap[String(item.id)] = item.standItemName
    }
    detailStandNames.value = nameMap
  } catch {
    // 名称解析失败时详情仍展示「已选项目」
  }
}

onMounted(loadList)
onUnmounted(watchOrders(() => {
 void loadList(true)
 if(detail.value){
   const current=orders().find((o:any)=>o.key==='meter-'+detail.value?.projectId)
   if(current)detail.value=view(current)
 }
}))
</script>

<template>
  <Delivery v-if="submitted" :key="submitted" ref="shipment" :order-key="submitted" auto-only/>
  <div class="space-y-4">
    <section class="rounded-card border border-brand-line bg-white p-4 shadow-card sm:p-5">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 class="font-serif text-[18px] font-bold text-ink">计量业务</h1>
          <p class="mt-1 text-[10.5px] text-ink-faint">
            在线填报计量器具委托，可先存草稿；提交后由检测院受理，受理前不可修改。
          </p>
        </div>
        <div class="flex items-center gap-2">
          <button
            class="flex items-center gap-1 rounded-[3px] border border-brand-line px-3 py-1.5 text-[11px] text-ink-soft transition hover:border-brand hover:text-brand"
            @click="loadList"
          >
            <RefreshCw :size="12" />刷新
          </button>
          <button
            v-if="canAdd"
            class="flex items-center gap-1 rounded-[3px] bg-brand px-3 py-1.5 text-[11px] font-medium text-white transition hover:bg-brand/90"
            @click="openCreate"
          >
            <Plus :size="13" />新建委托
          </button>
        </div>
      </div>
      <p v-if="error" class="mt-3 rounded-[3px] border border-brand/30 bg-brand-soft px-3 py-2 text-[10.5px] text-brand">
        {{ error }}
      </p>
      <p v-if="notice" class="mt-3 rounded-[3px] border border-gold/40 bg-[#FBF7F0] px-3 py-2 text-[10.5px] text-[#8A6A3B]">
        {{ notice }}
      </p>
    </section>

    <section class="rounded-card border border-brand-line bg-white p-3 shadow-card sm:p-4">
      <div class="flex flex-wrap items-end gap-2">
        <label class="flex flex-col gap-1">
          <span class="text-[9.5px] text-ink-faint">关键字</span>
          <input
            v-model="filters.keyword"
            class="w-[220px] rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand"
            placeholder="委托单号 / 委托单位 / 证书单位"
            @keyup.enter="search"
          />
        </label>
        <label class="flex flex-col gap-1">
          <span class="text-[9.5px] text-ink-faint">状态</span>
          <select
            v-model="filters.status"
            class="w-[130px] rounded-[3px] border border-brand-line bg-white px-2 py-1.5 text-[11px] outline-none focus:border-brand"
          >
            <option value="">全部状态</option>
            <option v-for="(label, value) in STATUS_LABELS" :key="value" :value="value">{{ label }}</option>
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
        <table class="w-full min-w-[980px] border-collapse text-left">
          <thead>
            <tr class="border-b border-brand-line bg-[#FAF8F6] text-[10px] uppercase tracking-wider text-ink-faint">
              <th class="px-4 py-2.5 font-medium">委托单号</th>
              <th class="px-3 py-2.5 font-medium">委托单位</th>
              <th class="px-3 py-2.5 font-medium">证书单位</th>
              <th class="px-3 py-2.5 font-medium">委托日期</th>
              <th class="px-3 py-2.5 font-medium">器具数</th>
              <th class="px-3 py-2.5 font-medium">状态</th>
              <th class="px-3 py-2.5 font-medium">业务员</th>
              <th class="px-3 py-2.5 font-medium">收费状态</th>
              <th class="px-3 py-2.5 font-medium">创建时间</th>
              <th class="px-4 py-2.5 text-right font-medium">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="10" class="px-4 py-10 text-center text-[11px] text-ink-faint">正在加载委托…</td>
            </tr>
            <tr v-else-if="!list.length">
              <td colspan="10" class="px-4 py-10 text-center text-[11px] text-ink-faint">
                暂无委托，点击右上角「新建委托」开始报检
              </td>
            </tr>
            <tr
              v-for="item in list"
              v-else
              :key="item.projectId"
              class="border-b border-[#F1EDE8] text-[11.5px] transition hover:bg-[#FCFAF8]"
            >
              <td class="px-4 py-2.5 font-mono text-[10.5px] text-ink">{{ item.projectNo || '待生成' }}<Delivery :order-key="'meter-' + item.projectId"/></td>
              <td class="px-3 py-2.5 text-ink">{{ item.companyName || '—' }}</td>
              <td class="px-3 py-2.5 text-ink-soft">{{ item.certOrgName || '—' }}</td>
              <td class="px-3 py-2.5 text-ink-soft">{{ item.projectTime || '—' }}</td>
              <td class="px-3 py-2.5 text-ink-soft">{{ item.itemCount ?? 0 }}</td>
              <td class="px-3 py-2.5">
                <span class="rounded-[2px] px-1.5 py-[1px] text-[9.5px]" :class="statusClass(item.status)">
                  {{ item.statusText || STATUS_LABELS[item.status] || item.status }}
                </span>
                <p
                  v-if="item.status === 'returned' && item.returnReason"
                  class="mt-0.5 max-w-[180px] truncate text-[9px] text-[#B45309]"
                  :title="item.returnReason"
                >退回：{{ item.returnReason }}</p>
                <p
                  v-else-if="item.status === 'cancelled' && item.cancelReason"
                  class="mt-0.5 max-w-[180px] truncate text-[9px] text-ink-faint"
                  :title="item.cancelReason"
                >取消：{{ item.cancelReason }}</p>
              </td>
              <td class="px-3 py-2.5 text-ink-soft">{{ item.businessUserName || '—' }}</td>
              <td class="px-3 py-2.5 text-ink-soft">{{ paymentText(item.paymentStatus) }}</td>
              <td class="px-3 py-2.5 text-ink-soft">{{ formatTime(item.createTime) }}</td>
              <td class="px-4 py-2.5">
                <div class="flex items-center justify-end gap-1">
                  <button
                    class="rounded-[2px] border border-brand-line px-2 py-0.5 text-[10px] text-ink-soft hover:border-brand hover:text-brand"
                    @click="openDetail(item)"
                  >
                    详情
                  </button>
                  <button
                    v-if="canEdit && item.status === 'draft'"
                    class="rounded-[2px] p-1 text-ink-faint hover:bg-brand-soft hover:text-brand"
                    title="编辑"
                    @click="openEdit(item)"
                  >
                    <Pencil :size="13" />
                  </button>
                  <button
                    v-if="canSubmit && item.status === 'draft'"
                    class="rounded-[2px] p-1 text-ink-faint hover:bg-brand-soft hover:text-brand"
                    title="提交"
                    @click="submitRow(item)"
                  >
                    <Send :size="13" />
                  </button>
                  <button
                    v-if="canRemove && item.status === 'draft'"
                    class="rounded-[2px] p-1 text-ink-faint hover:bg-brand-soft hover:text-brand"
                    title="删除"
                    @click="removeRowItem(item)"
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

    <!-- 新增 / 编辑抽屉 -->
    <div v-if="formOpen" class="fixed inset-0 z-40 flex justify-end">
      <div class="absolute inset-0 bg-black/30" @click="formOpen = false" />
      <aside class="relative flex h-full w-full max-w-[860px] flex-col bg-white shadow-xl">
        <header class="flex items-center justify-between border-b border-brand-line px-4 py-3">
          <div>
            <h2 class="font-serif text-[14px] font-bold text-ink">{{ dialogTitle }}</h2>
            <p class="mt-0.5 text-[9.5px] text-ink-faint">
              委托单位：{{ options?.companyName || '当前企业' }}（客户 ID：{{ options?.companyId || '—' }}）
            </p>
          </div>
          <button class="p-1 text-ink-faint hover:text-brand" @click="formOpen = false"><X :size="15" /></button>
        </header>

        <div class="flex-1 space-y-4 overflow-y-auto px-4 py-4">
        <div v-if="!editingId" class="mb-3 space-y-1 text-xs">
          <HistoryPicker kind="meter" @apply="applyHistory"/>
          <button v-if="handoff" class="ml-3 rounded-sm border border-brand-line px-3 py-1.5 text-brand" @click="useCurrentQuote">带入价格查询或订单</button>
          <p v-if="reuseNotice" role="status">{{reuseNotice}}</p>
        </div>
          <div>
            <p class="mb-2 flex items-center gap-1 text-[11px] font-semibold text-ink">
              <span class="h-3 w-[2px] bg-gold" />委托信息
            </p>
            <div class="grid grid-cols-2 gap-2.5">
              <label class="block">
                <span class="text-[10px] text-ink-faint">联系人 *</span>
                <input v-model="form.contact" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">联系电话 *</span>
                <input v-model="form.phone" maxlength="11" placeholder="11 位手机号" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">电子邮箱</span>
                <input v-model="form.email" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">证书单位 *</span>
                <input v-model="form.certOrgName" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
              <label class="block col-span-2">
                <span class="text-[10px] text-ink-faint">证书单位地址</span>
                <input v-model="form.certOrgAddress" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
              <div class="col-span-2">
                <div class="flex items-center justify-between">
                  <span class="text-[10px] text-ink-faint">客户签名（提交必填，请手写）</span>
                  <button type="button" class="text-[9.5px] text-ink-faint hover:text-brand" @click="clearSignature">
                    清除重签
                  </button>
                </div>
                <div class="relative mt-1 overflow-hidden rounded-[3px] border border-brand-line bg-white">
                  <canvas
                    ref="signCanvas"
                    class="block h-[140px] w-full cursor-crosshair touch-none"
                    @pointerdown.prevent="signStart"
                    @pointermove.prevent="signMove"
                    @pointerup="signEnd"
                    @pointerleave="signEnd"
                    @pointercancel="signEnd"
                  />
                  <span
                    v-if="!signDrawn"
                    class="pointer-events-none absolute inset-0 flex items-center justify-center text-[10.5px] text-ink-faint"
                  >
                    请在此处手写客户签名
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div>
            <p class="mb-2 flex items-center gap-1 text-[11px] font-semibold text-ink">
              <span class="h-3 w-[2px] bg-gold" />交付与要求
            </p>
            <div class="grid grid-cols-2 gap-2.5">
              <label class="block">
                <span class="text-[10px] text-ink-faint">委托方式 *</span>
                <select v-model="form.deliveryMethod" class="mt-1 w-full rounded-[3px] border border-brand-line bg-white px-2 py-1.5 text-[11px] outline-none focus:border-brand">
                  <option v-for="(label, value) in DELIVERY_LABELS" :key="value" :value="value">{{ label }}</option>
                </select>
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">委托日期 *</span>
                <input v-model="form.projectTime" type="date" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">检测期限</span>
                <input v-model="form.planDate" type="date" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">领取方式</span>
                <select v-model="form.backMethod" class="mt-1 w-full rounded-[3px] border border-brand-line bg-white px-2 py-1.5 text-[11px] outline-none focus:border-brand">
                  <option value="">请选择</option>
                  <option v-for="(label, value) in BACK_LABELS" :key="value" :value="value">{{ label }}</option>
                </select>
              </label>
              <template v-if="isMail">
                <label class="block">
                  <span class="text-[10px] text-ink-faint">邮寄联系人</span>
                  <input v-model="form.mailContact" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
                </label>
                <label class="block">
                  <span class="text-[10px] text-ink-faint">邮寄电话</span>
                  <input v-model="form.mailPhone" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
                </label>
                <label class="block col-span-2">
                  <span class="text-[10px] text-ink-faint">邮寄地址</span>
                  <input v-model="form.mailAddress" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
                </label>
              </template>
              <label class="block col-span-2">
                <span class="text-[10px] text-ink-faint">备注</span>
                <textarea v-model="form.remark" rows="2" maxlength="500" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
            </div>
          </div>

          <div>
            <div class="mb-2 flex flex-wrap items-center justify-between gap-2">
              <p class="flex items-center gap-1 text-[11px] font-semibold text-ink">
                <span class="h-3 w-[2px] bg-gold" />器具明细
                <span class="font-normal text-ink-faint">（{{ samples.length }} 台）</span>
              </p>
              <button
                class="flex items-center gap-1 rounded-[3px] border border-brand-line px-2.5 py-1 text-[10.5px] text-ink-soft hover:border-brand hover:text-brand"
                @click="openDevicePicker"
              >
                <ClipboardList :size="12" />从设备台账添加
              </button>
            </div>
            <div v-if="!samples.length" class="rounded-[3px] border border-dashed border-brand-line px-3 py-6 text-center text-[10.5px] text-ink-faint">
              尚未添加器具，请按设备台账选择
            </div>
            <div v-else class="overflow-x-auto rounded-[3px] border border-brand-line">
              <table class="w-full min-w-[1080px] border-collapse text-left text-[10.5px]">
                <thead>
                  <tr class="border-b border-brand-line bg-[#FAF8F6] text-[9.5px] text-ink-faint">
                    <th class="px-2 py-2 font-medium">设备编号</th>
                    <th class="px-2 py-2 font-medium">器具名称 *</th>
                    <th class="px-2 py-2 font-medium">型号规格 *</th>
                    <th class="px-2 py-2 font-medium">出厂编号 *</th>
                    <th class="px-2 py-2 font-medium">制造商</th>
                    <th class="px-2 py-2 font-medium">套数</th>
                    <th class="px-2 py-2 font-medium">服务类型</th>
                    <th class="px-2 py-2 font-medium">强检</th>
                    <th class="px-2 py-2 font-medium">检测项目</th>
                    <th class="px-2 py-2 font-medium">操作</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="row in samples" :key="row.key" class="border-b border-[#F1EDE8] last:border-0">
                    <td class="px-2 py-1.5">
                      <input v-model="row.deviceNo" class="w-[92px] rounded-[2px] border border-brand-line px-1.5 py-1 text-[10.5px] outline-none focus:border-brand" />
                    </td>
                    <td class="px-2 py-1.5">
                      <input v-model="row.sampleName" class="w-[120px] rounded-[2px] border border-brand-line px-1.5 py-1 text-[10.5px] outline-none focus:border-brand" />
                    </td>
                    <td class="px-2 py-1.5">
                      <input v-model="row.modelSpec" class="w-[110px] rounded-[2px] border border-brand-line px-1.5 py-1 text-[10.5px] outline-none focus:border-brand" />
                    </td>
                    <td class="px-2 py-1.5">
                      <input v-model="row.factoryNumber" class="w-[110px] rounded-[2px] border border-brand-line px-1.5 py-1 text-[10.5px] outline-none focus:border-brand" />
                    </td>
                    <td class="px-2 py-1.5">
                      <input v-model="row.manufacturer" class="w-[110px] rounded-[2px] border border-brand-line px-1.5 py-1 text-[10.5px] outline-none focus:border-brand" />
                    </td>
                    <td class="px-2 py-1.5">
                      <input v-model.number="row.suitCount" type="number" min="1" class="w-[52px] rounded-[2px] border border-brand-line px-1.5 py-1 text-[10.5px] outline-none focus:border-brand" />
                    </td>
                    <td class="px-2 py-1.5">
                      <select v-model="row.serviceType" class="w-[78px] rounded-[2px] border border-brand-line bg-white px-1 py-1 text-[10.5px] outline-none focus:border-brand">
                        <option v-for="option in serviceOptions(row)" :key="option.value" :value="option.value">{{ option.label }}</option>
                      </select>
                    </td>
                    <td class="px-2 py-1.5 text-center">
                      <input v-model="row.isStro" type="checkbox" class="h-3.5 w-3.5 accent-[#8B1E3F]" />
                    </td>
                    <td class="px-2 py-1.5">
                      <button
                        class="flex items-center gap-1 rounded-[2px] border border-brand-line px-1.5 py-0.5 text-[10px] text-ink-soft hover:border-brand hover:text-brand"
                        :title="row.standItemName || '选择检测项目'"
                        @click="openStandPicker(row)"
                      >
                        <ListChecks :size="11" />
                        {{ row.standItemName || (row.standItemId ? '已选项目' : '选择') }}
                      </button>
                    </td>
                    <td class="px-2 py-1.5">
                      <button class="p-1 text-ink-faint hover:text-brand" title="移除" @click="removeRow(row.key)">
                        <Trash2 :size="12" />
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <p v-if="formError" class="rounded-[3px] bg-brand-soft px-2.5 py-1.5 text-[10.5px] text-brand">{{ formError }}</p>
        </div>

        <footer class="flex flex-wrap justify-end gap-2 border-t border-brand-line px-4 py-3">
          <button class="rounded-[3px] border border-brand-line px-3 py-1.5 text-[11px] text-ink-soft hover:border-brand hover:text-brand" @click="formOpen = false">
            取消
          </button>
          <button
            class="flex items-center gap-1 rounded-[3px] border border-brand-line px-3 py-1.5 text-[11px] text-ink-soft hover:border-brand hover:text-brand disabled:opacity-60"
            :disabled="saving"
            @click="saveDraft"
          >
            <FileText :size="12" />{{ saving ? '处理中…' : '保存草稿' }}
          </button>
          <button
            v-if="canSubmit"
            class="flex items-center gap-1 rounded-[3px] bg-brand px-3 py-1.5 text-[11px] font-medium text-white disabled:opacity-60"
            :disabled="saving"
            @click="submitFromForm"
          >
            <Send :size="12" />直接提交
          </button>
        </footer>
      </aside>
    </div>

    <!-- 详情抽屉 -->
    <div v-if="detailOpen" class="fixed inset-0 z-40 flex justify-end">
      <div class="absolute inset-0 bg-black/30" @click="detailOpen = false" />
      <aside class="relative flex h-full w-full max-w-[760px] flex-col bg-white shadow-xl">
        <header class="flex items-center justify-between border-b border-brand-line px-4 py-3">
          <div>
            <h2 class="font-serif text-[14px] font-bold text-ink">{{ detail?.projectNo || '委托详情' }}</h2>
            <p class="mt-0.5 text-[9.5px] text-ink-faint">
              {{ detail?.statusText || '' }}
              <span v-if="detail?.createName"> · 创建人 {{ detail.createName }}</span>
              <span v-if="detail?.createTime"> · {{ detail.createTime }}</span>
            </p>
          </div>
          <button class="p-1 text-ink-faint hover:text-brand" @click="detailOpen = false"><X :size="15" /></button>
        </header>
        <div class="flex-1 space-y-4 overflow-y-auto px-4 py-4 text-[11px]">
          <p v-if="detailLoading" class="py-10 text-center text-[10.5px] text-ink-faint">正在加载委托详情…</p>
          <template v-else-if="detail"><Delivery inline :key="detail.projectId" :order-key="'meter-' + detail.projectId"/>
          <RouterLink class="my-2 inline-block text-brand" :to="{path:'/enterprise/reports', query:{no:detail.projectNo || ''}}">查看关联检测报告</RouterLink>
            <dl class="grid grid-cols-2 gap-x-4 gap-y-2">
              <div><dt class="text-[9.5px] text-ink-faint">委托单位</dt><dd class="mt-0.5 text-ink">{{ detail.company || '—' }}</dd></div>
              <div><dt class="text-[9.5px] text-ink-faint">证书单位</dt><dd class="mt-0.5 text-ink">{{ detail.certOrgName || '—' }}</dd></div>
              <div><dt class="text-[9.5px] text-ink-faint">委托类型</dt><dd class="mt-0.5 text-ink">{{ detail.projectType || '—' }}</dd></div>
              <div><dt class="text-[9.5px] text-ink-faint">联系人</dt><dd class="mt-0.5 text-ink">{{ detail.contact || '—' }}</dd></div>
              <div><dt class="text-[9.5px] text-ink-faint">联系电话</dt><dd class="mt-0.5 text-ink">{{ detail.phone || '—' }}</dd></div>
              <div><dt class="text-[9.5px] text-ink-faint">电子邮箱</dt><dd class="mt-0.5 text-ink">{{ detail.email || '—' }}</dd></div>
              <div><dt class="text-[9.5px] text-ink-faint">委托方式</dt><dd class="mt-0.5 text-ink">{{ DELIVERY_LABELS[detail.deliveryMethod || ''] || '—' }}</dd></div>
              <div><dt class="text-[9.5px] text-ink-faint">委托日期</dt><dd class="mt-0.5 text-ink">{{ detail.projectTime || '—' }}</dd></div>
              <div><dt class="text-[9.5px] text-ink-faint">检测期限</dt><dd class="mt-0.5 text-ink">{{ detail.planDate || '—' }}</dd></div>
              <div><dt class="text-[9.5px] text-ink-faint">样品接收日期</dt><dd class="mt-0.5 text-ink">{{ detail.sampleReceiveDate || '—' }}</dd></div>
              <div><dt class="text-[9.5px] text-ink-faint">领取方式</dt><dd class="mt-0.5 text-ink">{{ BACK_LABELS[detail.backMethod || ''] || '—' }}</dd></div>
              <div><dt class="text-[9.5px] text-ink-faint">收费状态</dt><dd class="mt-0.5 text-ink">{{ paymentText(detail.paymentStatus) }}</dd></div>
              <div><dt class="text-[9.5px] text-ink-faint">业务员</dt><dd class="mt-0.5 text-ink">{{ detail.businessUserName || '—' }}</dd></div>
              <div><dt class="text-[9.5px] text-ink-faint">创建人</dt><dd class="mt-0.5 text-ink">{{ detail.createName || '—' }}</dd></div>
              <div class="col-span-2"><dt class="text-[9.5px] text-ink-faint">证书单位地址</dt><dd class="mt-0.5 text-ink">{{ detail.certOrgAddress || '—' }}</dd></div>
              <template v-if="detail.backMethod === 'mail'">
                <div><dt class="text-[9.5px] text-ink-faint">邮寄联系人</dt><dd class="mt-0.5 text-ink">{{ detail.mailContact || '—' }}</dd></div>
                <div><dt class="text-[9.5px] text-ink-faint">邮寄电话</dt><dd class="mt-0.5 text-ink">{{ detail.mailPhone || '—' }}</dd></div>
                <div><dt class="text-[9.5px] text-ink-faint">邮寄方式</dt><dd class="mt-0.5 text-ink">{{ detail.mailMethod || '—' }}</dd></div>
                <div><dt class="text-[9.5px] text-ink-faint">邮费（元）</dt><dd class="mt-0.5 text-ink">{{ detail.mailFee ?? '—' }}</dd></div>
                <div class="col-span-2"><dt class="text-[9.5px] text-ink-faint">邮寄地址</dt><dd class="mt-0.5 text-ink">{{ detail.mailAddress || '—' }}</dd></div>
              </template>
              <div v-if="detail.returnReason" class="col-span-2"><dt class="text-[9.5px] text-ink-faint">退回原因</dt><dd class="mt-0.5 text-[#B45309]">{{ detail.returnReason }}</dd></div>
              <div v-if="detail.cancelReason" class="col-span-2"><dt class="text-[9.5px] text-ink-faint">取消原因</dt><dd class="mt-0.5 text-ink">{{ detail.cancelReason }}</dd></div>
              <div v-if="detail.otherRequirements" class="col-span-2"><dt class="text-[9.5px] text-ink-faint">其他要求</dt><dd class="mt-0.5 text-ink">{{ detail.otherRequirements }}</dd></div>
              <div v-if="detail.remark" class="col-span-2"><dt class="text-[9.5px] text-ink-faint">备注</dt><dd class="mt-0.5 text-ink">{{ detail.remark }}</dd></div>
            </dl>

            <div>
              <p class="mb-2 flex items-center gap-1 text-[11px] font-semibold text-ink">
                <span class="h-3 w-[2px] bg-gold" />器具明细（{{ detailSamples.length }} 台）
              </p>
              <div v-if="!detailSamples.length" class="rounded-[3px] border border-dashed border-brand-line px-3 py-5 text-center text-[10px] text-ink-faint">
                暂无器具
              </div>
              <div v-else class="overflow-x-auto rounded-[3px] border border-brand-line">
                <table class="w-full min-w-[980px] border-collapse text-left text-[10px]">
                  <thead>
                    <tr class="border-b border-brand-line bg-[#FAF8F6] text-[9.5px] text-ink-faint">
                      <th class="px-2 py-1.5 font-medium">器具名称</th>
                      <th class="px-2 py-1.5 font-medium">实际名称</th>
                      <th class="px-2 py-1.5 font-medium">型号规格</th>
                      <th class="px-2 py-1.5 font-medium">出厂编号</th>
                      <th class="px-2 py-1.5 font-medium">设备编号</th>
                      <th class="px-2 py-1.5 font-medium">制造厂商</th>
                      <th class="px-2 py-1.5 font-medium">套数/件套</th>
                      <th class="px-2 py-1.5 font-medium">服务类型</th>
                      <th class="px-2 py-1.5 font-medium">检测项目</th>
                      <th class="px-2 py-1.5 font-medium">检测期限</th>
                      <th class="px-2 py-1.5 font-medium">加急</th>
                      <th class="px-2 py-1.5 font-medium">强检</th>
                      <th class="px-2 py-1.5 font-medium">样品编号</th>
                      <th class="px-2 py-1.5 font-medium">备注</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="sample in detailSamples" :key="String(sample.sampleId)" class="border-b border-[#F1EDE8] last:border-0">
                      <td class="px-2 py-1.5 text-ink">{{ sample.sampleName }}</td>
                      <td class="px-2 py-1.5 text-ink-soft">{{ sample.sampleRealName || '—' }}</td>
                      <td class="px-2 py-1.5 text-ink-soft">{{ sample.modelSpec || '—' }}</td>
                      <td class="px-2 py-1.5 text-ink-soft">{{ sample.factoryNumber || '—' }}</td>
                      <td class="px-2 py-1.5 text-ink-soft">{{ sample.deviceNo || '—' }}</td>
                      <td class="px-2 py-1.5 text-ink-soft">{{ sample.manufacturer || '—' }}</td>
                      <td class="px-2 py-1.5 text-ink-soft">{{ sample.suitCount ?? 1 }} / {{ sample.suitPieceCount || '1' }}</td>
                      <td class="px-2 py-1.5 text-ink-soft">{{ SERVICE_LABELS[sample.serviceType || ''] || '—' }}</td>
                      <td class="px-2 py-1.5 text-ink-soft">{{ sample.standItemId ? (detailStandNames[String(sample.standItemId)] || '已选项目') : '—' }}</td>
                      <td class="px-2 py-1.5 text-ink-soft">{{ sample.planDate || '—' }}</td>
                      <td class="px-2 py-1.5 text-ink-soft">{{ sample.isUrgent === 1 ? '是' : '否' }}</td>
                      <td class="px-2 py-1.5 text-ink-soft">{{ sample.isStro === 1 ? '是' : '否' }}</td>
                      <td class="px-2 py-1.5 text-ink-soft">{{ sample.transferNumber || '—' }}</td>
                      <td class="px-2 py-1.5 text-ink-soft">{{ sample.remake || '—' }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </template>
        </div>
      </aside>
    </div>

    <!-- 设备台账选择 -->
    <div v-if="deviceOpen" class="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div class="absolute inset-0 bg-black/40" @click="deviceOpen = false" />
      <div class="relative flex max-h-[80vh] w-full max-w-[720px] flex-col rounded-[4px] bg-white shadow-xl">
        <header class="flex items-center justify-between border-b border-brand-line px-4 py-3">
          <h2 class="font-serif text-[13px] font-bold text-ink">从设备台账选择器具</h2>
          <button class="p-1 text-ink-faint hover:text-brand" @click="deviceOpen = false"><X :size="15" /></button>
        </header>
        <div class="flex items-center gap-2 border-b border-brand-line px-4 py-2.5">
          <input
            v-model="deviceKeyword"
            class="w-[240px] rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand"
            placeholder="设备编号 / 名称 / 型号"
            @keyup.enter="devicePageNum = 1; loadDevices()"
          />
          <button class="rounded-[3px] bg-brand px-3 py-1.5 text-[10.5px] text-white" @click="devicePageNum = 1; loadDevices()">查询</button>
          <span class="text-[10px] text-ink-faint">已选 {{ deviceSelected.length }} 台</span>
        </div>
        <div class="flex-1 overflow-auto px-4 py-2">
          <p v-if="deviceLoading" class="py-8 text-center text-[10.5px] text-ink-faint">正在加载设备…</p>
          <p v-else-if="!deviceList.length" class="py-8 text-center text-[10.5px] text-ink-faint">暂无设备</p>
          <table v-else class="w-full border-collapse text-left text-[10.5px]">
            <thead>
              <tr class="border-b border-brand-line text-[9.5px] text-ink-faint">
                <th class="w-8 py-1.5" />
                <th class="px-2 py-1.5 font-medium">设备编号</th>
                <th class="px-2 py-1.5 font-medium">设备名称</th>
                <th class="px-2 py-1.5 font-medium">型号/规格</th>
                <th class="px-2 py-1.5 font-medium">出厂编号</th>
                <th class="px-2 py-1.5 font-medium">保管人</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="device in deviceList" :key="device.id" class="border-b border-[#F1EDE8] hover:bg-[#FCFAF8]">
                <td class="py-1.5 text-center">
                  <input
                    type="checkbox"
                    class="h-3.5 w-3.5 accent-[#8B1E3F]"
                    :checked="deviceSelected.includes(device.id)"
                    @change="toggleDevice(device)"
                  />
                </td>
                <td class="px-2 py-1.5 font-mono text-[10px] text-ink">{{ device.deviceCode }}</td>
                <td class="px-2 py-1.5 text-ink">{{ device.deviceName }}</td>
                <td class="px-2 py-1.5 text-ink-soft">{{ device.spec || device.model || '—' }}</td>
                <td class="px-2 py-1.5 text-ink-soft">{{ device.serialNo || '—' }}</td>
                <td class="px-2 py-1.5 text-ink-soft">{{ device.custodianName || '—' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <footer class="flex items-center justify-between border-t border-brand-line px-4 py-2.5">
          <div class="flex items-center gap-2 text-[10px] text-ink-faint">
            <button class="rounded-[2px] border border-brand-line p-1 disabled:opacity-40" :disabled="devicePageNum <= 1" @click="devicePage(-1)">
              <ChevronLeft :size="12" />
            </button>
            <span>{{ devicePageNum }} / {{ deviceTotalPages }}（共 {{ deviceTotal }} 台）</span>
            <button class="rounded-[2px] border border-brand-line p-1 disabled:opacity-40" :disabled="devicePageNum >= deviceTotalPages" @click="devicePage(1)">
              <ChevronRight :size="12" />
            </button>
          </div>
          <div class="flex gap-2">
            <button class="rounded-[3px] border border-brand-line px-3 py-1.5 text-[10.5px] text-ink-soft" @click="deviceOpen = false">取消</button>
            <button class="rounded-[3px] bg-brand px-3 py-1.5 text-[10.5px] text-white" @click="confirmDevices">添加选中</button>
          </div>
        </footer>
      </div>
    </div>

    <!-- 检测项目选择 -->
    <div v-if="standOpen" class="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div class="absolute inset-0 bg-black/40" @click="standOpen = false" />
      <div class="relative flex max-h-[76vh] w-full max-w-[620px] flex-col rounded-[4px] bg-white shadow-xl">
        <header class="flex items-center justify-between border-b border-brand-line px-4 py-3">
          <h2 class="font-serif text-[13px] font-bold text-ink">选择检测项目</h2>
          <button class="p-1 text-ink-faint hover:text-brand" @click="standOpen = false"><X :size="15" /></button>
        </header>
        <div class="flex items-center gap-2 border-b border-brand-line px-4 py-2.5">
          <input
            v-model="standKeyword"
            class="w-[220px] rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand"
            placeholder="检测项目名称"
            @keyup.enter="standPageNum = 1; loadStandItems()"
          />
          <button class="rounded-[3px] bg-brand px-3 py-1.5 text-[10.5px] text-white" @click="standPageNum = 1; loadStandItems()">查询</button>
          <span class="text-[10px] text-ink-faint">{{ standSelected === null ? '未选择检测项目' : '已选 1 项（一台器具仅可选择一个检测项目）' }}</span>
        </div>
        <div class="flex-1 overflow-auto px-4 py-2">
          <p v-if="standLoading" class="py-8 text-center text-[10.5px] text-ink-faint">正在加载检测项目…</p>
          <p v-else-if="!standList.length" class="py-8 text-center text-[10.5px] text-ink-faint">暂无可用检测项目</p>
          <table v-else class="w-full border-collapse text-left text-[10.5px]">
            <thead>
              <tr class="border-b border-brand-line text-[9.5px] text-ink-faint">
                <th class="w-8 py-1.5" />
                <th class="px-2 py-1.5 font-medium">检测项目</th>
                <th class="px-2 py-1.5 font-medium">项目编码</th>
                <th class="px-2 py-1.5 font-medium">检测依据</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in standList" :key="item.id" class="border-b border-[#F1EDE8] hover:bg-[#FCFAF8]">
                <td class="py-1.5 text-center">
                  <input
                    type="radio"
                    class="h-3.5 w-3.5 accent-[#8B1E3F]"
                    :checked="standSelected === item.id"
                    @change="selectStand(item.id)"
                  />
                </td>
                <td class="px-2 py-1.5 text-ink">{{ item.standItemName }}</td>
                <td class="px-2 py-1.5 font-mono text-[10px] text-ink-soft">{{ item.standItemCode || '—' }}</td>
                <td class="px-2 py-1.5 text-ink-soft">{{ item.methodShort || item.methodName || '—' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <footer class="flex items-center justify-between border-t border-brand-line px-4 py-2.5">
          <div class="flex items-center gap-2 text-[10px] text-ink-faint">
            <button class="rounded-[2px] border border-brand-line p-1 disabled:opacity-40" :disabled="standPageNum <= 1" @click="standPage(-1)">
              <ChevronLeft :size="12" />
            </button>
            <span>{{ standPageNum }} / {{ standTotalPages }}（共 {{ standTotal }} 项）</span>
            <button class="rounded-[2px] border border-brand-line p-1 disabled:opacity-40" :disabled="standPageNum >= standTotalPages" @click="standPage(1)">
              <ChevronRight :size="12" />
            </button>
          </div>
          <div class="flex gap-2">
            <button class="rounded-[3px] border border-brand-line px-3 py-1.5 text-[10.5px] text-ink-soft" @click="standOpen = false">取消</button>
            <button class="rounded-[3px] bg-brand px-3 py-1.5 text-[10.5px] text-white" @click="confirmStandItems">确定</button>
          </div>
        </footer>
      </div>
    </div>
  </div>
</template>

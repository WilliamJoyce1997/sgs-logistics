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
    groups.value=[newGroup('',result.itemIds.map(id=>({...newItem(),itemId:id,itemName:String(inspectionItems.find(x=>x.id===id)?.standItemName||'')})))]
    form.reportLan=reportLanOptions.value.find(x=>x.label===(input.report.language==='en'?'英文':'中文'))?.value||form.reportLan
    const delivery=input.report.medium==='digital'?'电子版':input.report.delivery==='mail'?'纸质邮寄':'现场领取'
    form.reportGet=reportGetOptions.value.find(x=>x.label===delivery)?.value||form.reportGet
    form.sampleRegistAmount=input.quantity
  }catch(e){reuseNotice.value=(e as Error).message}
}
function applyHistory(result:ReturnType<typeof reuse>){
  appliedHandoff.value=null
  Object.assign(form,result.fields)

  clearProduct()
  groups.value=[newGroup('',result.tests.map(t=>({...newItem(),itemId:String(t.itemId),itemName:t.itemName||'',methodShort:t.methodShort||'',limitText:t.limitText||''})))]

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
 submitted.value = 'quality-' + n
 await renderDelivery()
 shipment.value?.start()
}

/**
 * 企业端网上报检-质检业务。
 * 登记 LIMS 主样品后，按子样品逐条登记检测项目；项目通过 LIMS 检测项目库按名称查询选择。
 */
import { computed, onMounted, reactive, ref } from 'vue'
import {
  FlaskConical,
  ListChecks,
  PackageSearch,
  Plus,
  RefreshCw,
  Search,
  Send,
  Trash2,
  X
} from '@lucide/vue'
import { enterpriseDictApi, type DictOption } from '../../api/enterprise'
import {
  enterpriseQualityApi,
  type QualityBusiOption,
  type QualityCatalogItem,
  type QualityChild,
  type QualityDetail,
  type QualityFormOptions,
  type QualityPageItem,
  type QualityProduct,
  type QualitySubmitPayload,
  type QualityTest
} from '../../api/quality'
import RegionCascader from '../../components/quote/RegionCascader.vue'
import { useEnterpriseAuth } from '../../composables/useEnterpriseAuth'
import { showToast } from '../../composables/useToast'
import { loadRegions, type RegionNode } from '../../data/region'

const { can } = useEnterpriseAuth()

const canAdd = computed(() => can('enterprise:quality:add'))
const canSubmit = computed(() => can('enterprise:quality:submit'))
const canEdit = computed(() => can('enterprise:quality:edit'))
const canQuery = computed(() => can('enterprise:quality:query'))

const list = ref<QualityPageItem[]>([])
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(10)
const loading = ref(false)
const filters = reactive({ sampleNo: initialTicket, sampleName: '' })

const totalPages = computed(() => Math.max(Math.ceil(total.value / pageSize.value), 1))

async function loadList(background: boolean | Event = false) {
  if (background !== true) loading.value = true
  try {
    const data = await enterpriseQualityApi.page({
      pageNum: pageNum.value,
      pageSize: pageSize.value,
      sampleNo: filters.sampleNo.trim() || undefined,
      sampleName: filters.sampleName.trim() || undefined
    })
    list.value = data.list
    total.value = data.total
  } catch (err) {
    showToast(err instanceof Error ? err.message : '加载质检业务失败')
  } finally {
    loading.value = false
  }
}

function search() {
  pageNum.value = 1
  void loadList()
}

function resetFilters() {
  filters.sampleNo = ''
  filters.sampleName = ''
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

function moneyText(value: number | string | null) {
  if (value === null || value === undefined || value === '') return '—'
  const number = Number(value)
  return Number.isFinite(number) ? `¥${number.toFixed(2)}` : String(value)
}

function statusClass(status: string | null) {
  if (!status) return 'bg-[#F1F3F6] text-[#5B6572]'
  if (status === '0') return 'bg-[#FBF3E8] text-[#8A6A3B]'
  if (status === '-1' || status === '-3') return 'bg-[#FDF1E7] text-[#B4692A]'
  return 'bg-[#EDF7EF] text-[#3F7A4B]'
}

function today() {
  const now = new Date()
  const month = `${now.getMonth() + 1}`.padStart(2, '0')
  const day = `${now.getDate()}`.padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

/* ===== 新建委托 ===== */
interface ItemRow {
  key: string
  itemId: string
  itemName: string
  methodShort: string
  limitText: string
}
interface GroupRow {
  key: string
  scName: string
  scRemark: string
  items: ItemRow[]
}

const formOpen = ref(false)
const saving = ref(false)
const options = ref<QualityFormOptions | null>(null)
const busiOptions = ref<QualityBusiOption[]>([])
const regionOptions = ref<RegionNode[]>([])
const sampleShapeOptions = ref<DictOption[]>([])
const packTypeOptions = ref<DictOption[]>([])
const saveWayOptions = ref<DictOption[]>([])
const urgentOptions = ref<DictOption[]>([])
const reportLanOptions = ref<DictOption[]>([])
const reportGetOptions = ref<DictOption[]>([])
const groups = ref<GroupRow[]>([])
let rowKey = 0

const selectedProductName = ref('')

const form = reactive({
  entrustName: '',
  entrustEmail: '',
  projectName: '',
  busiId: null as number | string | null,
  signDate: '',
  entrustLinkName: '',
  entrustLinkPhone: '',
  entrustStreet: '',
  entrustProvince: '',
  entrustCity: '',
  entrustRegion: '',
  entrustPostcode: '',
  reportLan: '',
  reportGet: '',
  mailAddress: '',
  mailProvince: '',
  mailCity: '',
  mailRegion: '',
  mailContact: '',
  mailPhone: '',
  remark: '',
  sampleName: '',
  spotPackType: '',
  sampleSpeci: '',
  sampleRegistAmount: 1 as number | null,
  sampleAmountUnit: '',
  sampleShape: '',
  sampleSaveWay: '',
  cate1: '',
  cate2: '',
  cate3: '',
  cate4: '',
  presampleAmount: null as number | null,
  qualityGrade: '',
  productLinker: '',
  productPhone: '',
  productBusiNum: '',
  productComProvince: '',
  productComCity: '',
  productComRegion: '',
  productComAddress: '',
  productPostcode: '',
  productDate: '',
  productDeal: '',
  sampleUrgent: 1 as number | null,
  sampleBatchNo: '',
  productComName: '',
  sampleRemark: '',
  productId: null as number | string | null
})

function uniqueOptions(items: DictOption[]): DictOption[] {
  return [...new Map(items.map((item) => [item.value, item])).values()]
}

function defaultUrgentValue() {
  const normal = urgentOptions.value.find((item) => String(item.value) === '1')
  return Number((normal ?? urgentOptions.value[0])?.value ?? 1)
}

/** RegionCascader 使用「省/市/区」路径，提交时拆成三个字段。 */
const regionPath = computed<string[]>({
  get() {
    const province = form.entrustProvince
    if (!province) return []
    const path = [province]
    if (form.entrustCity) path.push(`${province}/${form.entrustCity}`)
    if (form.entrustCity && form.entrustRegion) path.push(`${province}/${form.entrustCity}/${form.entrustRegion}`)
    return path
  },
  set(path) {
    form.entrustProvince = path[0]?.split('/').pop() ?? ''
    form.entrustCity = path[1]?.split('/').pop() ?? ''
    form.entrustRegion = path[2]?.split('/').pop() ?? ''
  }
})

/** 取报告方式为「纸质邮寄」时，需补充邮寄信息。 */
const isMailReport = computed(() => {
  const current = reportGetOptions.value.find((item) => item.value === form.reportGet)
  return current?.label === '纸质邮寄'
})

/** 邮寄地址省/市/区，提交时拆成三个字段。 */
const mailRegionPath = computed<string[]>({
  get() {
    const province = form.mailProvince
    if (!province) return []
    const path = [province]
    if (form.mailCity) path.push(`${province}/${form.mailCity}`)
    if (form.mailCity && form.mailRegion) path.push(`${province}/${form.mailCity}/${form.mailRegion}`)
    return path
  },
  set(path) {
    form.mailProvince = path[0]?.split('/').pop() ?? ''
    form.mailCity = path[1]?.split('/').pop() ?? ''
    form.mailRegion = path[2]?.split('/').pop() ?? ''
  }
})

/** 生产企业所在省/市/区，选中产品后自动带出，可再调整。 */
const productRegionPath = computed<string[]>({
  get() {
    const province = form.productComProvince
    if (!province) return []
    const path = [province]
    if (form.productComCity) path.push(`${province}/${form.productComCity}`)
    if (form.productComCity && form.productComRegion) {
      path.push(`${province}/${form.productComCity}/${form.productComRegion}`)
    }
    return path
  },
  set(path) {
    form.productComProvince = path[0]?.split('/').pop() ?? ''
    form.productComCity = path[1]?.split('/').pop() ?? ''
    form.productComRegion = path[2]?.split('/').pop() ?? ''
  }
})

/** 产品分类路径展示（CATE1-4）。 */
const productCateText = computed(() =>
  [form.cate1, form.cate2, form.cate3, form.cate4].filter(Boolean).join(' / ')
)

function newItem(): ItemRow {
  rowKey += 1
  return { key: `item-${rowKey}`, itemId: '', itemName: '', methodShort: '', limitText: '' }
}

function newGroup(scName = '', items: ItemRow[] = [newItem()]): GroupRow {
  rowKey += 1
  return { key: `group-${rowKey}`, scName, scRemark: '', items }
}

function resetForm() {
  const data = options.value
  Object.assign(form, {
    entrustName: data?.companyName || '',
    entrustEmail: data?.entrustEmail || '/',
    projectName: '',
    busiId: busiOptions.value.length ? busiOptions.value[0].busiId : null,
    signDate: data?.signDate || today(),
    entrustLinkName: data?.entrustLinkName || '',
    entrustLinkPhone: data?.entrustLinkPhone || '',
    entrustStreet: data?.entrustStreet || '',
    entrustProvince: data?.entrustProvince || '',
    entrustCity: data?.entrustCity || '',
    entrustRegion: data?.entrustRegion || '',
    entrustPostcode: data?.entrustPostcode || '',
    reportLan: reportLanOptions.value[0]?.value || '',
    reportGet: reportGetOptions.value[0]?.value || '',
    mailAddress: '',
    mailProvince: '',
    mailCity: '',
    mailRegion: '',
    mailContact: '',
    mailPhone: '',
    remark: '',
    sampleName: '',
    spotPackType: packTypeOptions.value[0]?.value || '',
    sampleSpeci: '',
    sampleRegistAmount: 1,
    sampleAmountUnit: '份',
    sampleShape: sampleShapeOptions.value[0]?.value || '',
    sampleSaveWay: saveWayOptions.value[0]?.value || '',
    cate1: '',
    cate2: '',
    cate3: '',
    cate4: '',
    presampleAmount: null,
    qualityGrade: '',
    productLinker: '',
    productPhone: '',
    productBusiNum: '',
    productComProvince: '',
    productComCity: '',
    productComRegion: '',
    productComAddress: '',
    productPostcode: '',
    productDate: '',
    productDeal: data?.productDeals[0]?.value || '检测机构处理',
    sampleUrgent: defaultUrgentValue(),
    sampleBatchNo: '',
    productComName: '',
    sampleRemark: '',
    productId: null
  })
  selectedProductName.value = ''
  // 新增时不预置检测项目，由用户按需从项目库添加
  groups.value = [newGroup('/', [])]
}

async function openCreate() {
  reuseNotice.value=''
  appliedHandoff.value=null
  handoff.value=loadHandoff('quality')

  try {
    const [data, busi, regions, shapes, packs, saveWays, urgents, reportLans, reportGets] = await Promise.all([
      enterpriseQualityApi.options(),
      enterpriseQualityApi.busiOptions(),
      loadRegions(),
      enterpriseDictApi.list('sampleShape'),
      enterpriseDictApi.list('societySamplePackType'),
      enterpriseDictApi.list('sampleSaveWay'),
      enterpriseDictApi.list('sampleUrgent'),
      enterpriseDictApi.list('reportLan'),
      enterpriseDictApi.list('reportGet')
    ])
    options.value = data
    busiOptions.value = busi
    regionOptions.value = regions
    sampleShapeOptions.value = uniqueOptions(shapes)
    packTypeOptions.value = uniqueOptions(packs)
    saveWayOptions.value = uniqueOptions(saveWays)
    urgentOptions.value = uniqueOptions(urgents)
    reportLanOptions.value = uniqueOptions(reportLans)
    reportGetOptions.value = uniqueOptions(reportGets)
    resetForm()
    formOpen.value = true
  } catch (err) {
    showToast(err instanceof Error ? err.message : '加载质检业务表单失败')
  }
}

function addGroup() {
  groups.value.push(newGroup(''))
}

function removeGroup(key: string) {
  groups.value = groups.value.filter((group) => group.key !== key)
}

function addItem(group: GroupRow) {
  group.items.push(newItem())
}

function removeItem(group: GroupRow, key: string) {
  group.items = group.items.filter((item) => item.key !== key)
}

function validateForm() {
  if (!form.entrustName.trim()) return '请输入委托单位名称'
  if (!form.entrustEmail.trim()) return '请输入委托方邮箱，无邮箱时可填 /'
  if (!form.projectName.trim()) return '请输入委托任务名称'
  if (form.busiId === null || form.busiId === '') return '请选择业务类型'
  if (!form.signDate) return '请选择签单日期'
  if (!form.reportLan) return '请选择报告语言'
  if (!form.reportGet) return '请选择取报告方式'
  if (isMailReport.value) {
    if (!form.mailProvince || !form.mailCity || !form.mailRegion) return '请选择邮寄地址的省 / 市 / 区'
    if (!form.mailAddress.trim()) return '请输入邮寄收件地址'
    if (!form.mailContact.trim()) return '请输入收件人'
    if (!form.mailPhone.trim()) return '请输入收件电话'
  }
  if (!form.sampleName.trim()) return '请输入样品名称'
  if (!form.spotPackType) return '请选择包装分类'
  if (!form.sampleSpeci.trim()) return '请输入规格型号'
  if (form.sampleRegistAmount === null || Number(form.sampleRegistAmount) <= 0) {
    return '样品数量必须大于 0'
  }
  if (!form.sampleAmountUnit.trim()) return '请输入数量单位'
  if (!form.sampleShape) return '请选择样品形态'
  if (!form.sampleSaveWay) return '请选择储存条件'
  return ''
}

function buildPayload(): QualitySubmitPayload | null {
  const message = validateForm()
  if (message) {
    showToast(message)
    return null
  }
  const payloadGroups: QualitySubmitPayload['groups'] = []
  for (const group of groups.value) {
    const itemIds = group.items
      .map((item) => item.itemId.trim())
      .filter((itemId) => itemId.length > 0)
    if (!itemIds.length) continue
    payloadGroups.push({
      scName: group.scName === '/' ? null : group.scName.trim() || null,
      scRemark: group.scRemark.trim() || null,
      itemIds
    })
  }
  return {
    project: {
      entrustName: form.entrustName.trim(),
      entrustEmail: form.entrustEmail.trim(),
      projectName: form.projectName.trim(),
      busiId: form.busiId as number | string,
      signDate: form.signDate,
      entrustLinkName: form.entrustLinkName.trim() || null,
      entrustLinkPhone: form.entrustLinkPhone.trim() || null,
      entrustStreet: form.entrustStreet.trim() || null,
      entrustProvince: form.entrustProvince.trim() || null,
      entrustCity: form.entrustCity.trim() || null,
      entrustRegion: form.entrustRegion.trim() || null,
      entrustPostcode: form.entrustPostcode.trim() || null,
      reportLan: form.reportLan || null,
      reportGet: form.reportGet || null,
      mailAddress: isMailReport.value ? form.mailAddress.trim() || null : null,
      mailProvince: isMailReport.value ? form.mailProvince || null : null,
      mailCity: isMailReport.value ? form.mailCity || null : null,
      mailRegion: isMailReport.value ? form.mailRegion || null : null,
      mailContact: isMailReport.value ? form.mailContact.trim() || null : null,
      mailPhone: isMailReport.value ? form.mailPhone.trim() || null : null,
      remark: form.remark.trim() || null
    },
    sample: {
      sampleName: form.sampleName.trim(),
      spotPackType: form.spotPackType,
      sampleSpeci: form.sampleSpeci.trim(),
      sampleRegistAmount: form.sampleRegistAmount,
      sampleAmountUnit: form.sampleAmountUnit.trim(),
      sampleShape: form.sampleShape,
      sampleSaveWay: form.sampleSaveWay,
      cate1: form.cate1 || null,
      cate2: form.cate2 || null,
      cate3: form.cate3 || null,
      cate4: form.cate4 || null,
      presampleAmount: form.presampleAmount,
      qualityGrade: form.qualityGrade.trim() || null,
      productLinker: form.productLinker.trim() || null,
      productPhone: form.productPhone.trim() || null,
      productBusiNum: form.productBusiNum.trim() || null,
      productComProvince: form.productComProvince || null,
      productComCity: form.productComCity || null,
      productComRegion: form.productComRegion || null,
      productComAddress: form.productComAddress.trim() || null,
      productPostcode: form.productPostcode.trim() || null,
      productDate: form.productDate || null,
      productDeal: form.productDeal || null,
      sampleUrgent: form.sampleUrgent,
      sampleBatchNo: form.sampleBatchNo.trim() || null,
      productComName: form.productComName.trim() || null,
      remark: form.sampleRemark.trim() || null
    },
    productId: form.productId,
    demoQuote: appliedHandoff.value||undefined,
    groups: payloadGroups
  }
}

async function submitForm() {
  const payload = buildPayload()
  if (!payload) return
  saving.value = true
  try {
    const result = await enterpriseQualityApi.submit(payload)
    formOpen.value = false
    await promptDelivery(result.sampleId)
    const warnings = result.warnings?.length ? `；${result.warnings.join('；')}` : ''
    showToast(`样品 ${result.sampleNo || ''} 已登记${warnings}`)
    await loadList()
  } catch (err) {
    showToast(err instanceof Error ? err.message : '登记失败')
  } finally {
    saving.value = false
  }
}

/* ===== 产品选择 ===== */
const productOpen = ref(false)
const productLoading = ref(false)
const productKeyword = ref('')
const productList = ref<QualityProduct[]>([])

async function loadProducts() {
  productLoading.value = true
  try {
    productList.value = await enterpriseQualityApi.products(productKeyword.value.trim() || undefined)
  } catch (err) {
    showToast(err instanceof Error ? err.message : '加载产品信息失败')
  } finally {
    productLoading.value = false
  }
}

function openProductPicker() {
  productKeyword.value = ''
  productList.value = []
  productOpen.value = true
  void loadProducts()
}

function applyProduct(product: QualityProduct) {
  form.productId = product.productId
  form.sampleName = product.productName
  if (product.sampleSpeci) {
    form.sampleSpeci = product.sampleSpeci
  }
  if (product.productComName) {
    form.productComName = product.productComName
  }
  if (product.sampleAmountUnit) {
    form.sampleAmountUnit = product.sampleAmountUnit
  }
  if (product.spotPackType) {
    form.spotPackType = product.spotPackType
  }
  if (product.sampleShape) {
    form.sampleShape = product.sampleShape
  }
  if (product.sampleSaveWay) {
    form.sampleSaveWay = product.sampleSaveWay
  }
  form.qualityGrade = product.qualityGrade || ''
  form.cate1 = product.cate1 || ''
  form.cate2 = product.cate2 || ''
  form.cate3 = product.cate3 || ''
  form.cate4 = product.cate4 || ''
  form.productLinker = product.productLinker || ''
  form.productPhone = product.productPhone || ''
  form.productBusiNum = product.productBusiNum || ''
  form.productComProvince = product.productComProvince || ''
  form.productComCity = product.productComCity || ''
  form.productComRegion = product.productComRegion || ''
  form.productComAddress = product.productComAddress || ''
  form.productPostcode = product.productPostcode || ''
  form.productDate = product.productDate || ''
  selectedProductName.value = product.productName
  productOpen.value = false
}

function clearProduct() {
  form.productId = null
  form.sampleBatchNo = ''
  selectedProductName.value = ''
}

/* ===== 详情 ===== */
const detailOpen = ref(false)
const detailLoading = ref(false)
const detail = ref<QualityDetail | null>(null)
const detailTests = ref<QualityTest[]>([])

async function openDetail(row: QualityPageItem) {
  detailOpen.value = true
  detailLoading.value = true
  detail.value = null
  detailTests.value = []
  try {
    const [detailResult, testsResult] = await Promise.allSettled([
      enterpriseQualityApi.detail(row.sampleId),
      enterpriseQualityApi.tests(row.sampleId)
    ])
    if (detailResult.status === 'rejected') {
      throw detailResult.reason
    }
    detail.value = detailResult.value
    detailTests.value = testsResult.status === 'fulfilled' ? testsResult.value : []
  } catch (err) {
    showToast(err instanceof Error ? err.message : '加载样品详情失败')
    detailOpen.value = false
  } finally {
    detailLoading.value = false
  }
}

/* ===== 子样品与检测项目 ===== */
interface TestGroupView {
  key: string
  scUid: string | null
  scName: string
  scNo: string
  tests: QualityTest[]
}

const testsOpen = ref(false)
const testsLoading = ref(false)
const testsSample = ref<QualityPageItem | null>(null)
const tests = ref<QualityTest[]>([])
const extraChildren = ref<QualityChild[]>([])
const newItemId = ref('')
const newItemGroup = ref('')
const selectedCatalogItem = ref<QualityCatalogItem | null>(null)
const childName = ref('')
const childRemark = ref('')

const testGroups = computed<TestGroupView[]>(() => groupTests(tests.value, extraChildren.value))
const detailGroups = computed<TestGroupView[]>(() =>
  groupTests(detailTests.value).filter((group) => group.tests.length > 0)
)

function groupTests(list: QualityTest[], extras: QualityChild[] = []): TestGroupView[] {
  const groupsMap = new Map<string, TestGroupView>()
  groupsMap.set('default', {
    key: 'default',
    scUid: null,
    scName: '默认子样品 /',
    scNo: '',
    tests: []
  })
  for (const test of list) {
    const key = test.scUid || 'default'
    let group = groupsMap.get(key)
    if (!group) {
      group = {
        key,
        scUid: test.scUid,
        scName: test.scName || test.scUid || '子样品',
        scNo: test.scNo || '',
        tests: []
      }
      groupsMap.set(key, group)
    }
    group.tests.push(test)
  }
  for (const child of extras) {
    if (!groupsMap.has(child.scUid)) {
      groupsMap.set(child.scUid, {
        key: child.scUid,
        scUid: child.scUid,
        scName: child.scName || child.scUid,
        scNo: child.scNo || '',
        tests: []
      })
    }
  }
  return [...groupsMap.values()]
}

/* ===== 检测项目库（LIMS tests/catalog） ===== */
type CatalogTarget = { kind: 'create'; groupKey: string; itemKey: string } | { kind: 'detail' }
const catalogOpen = ref(false)
const catalogTarget = ref<CatalogTarget | null>(null)
const catalogKeyword = ref('')
const catalogLoading = ref(false)
const catalogList = ref<QualityCatalogItem[]>([])
const catalogTotal = ref(0)
const catalogPageNo = ref(1)
const catalogPageSize = 10
const catalogLimitTypes = ref<DictOption[]>([])
/** 新建委托时项目库支持多选：按 itemId 去重，翻页/搜索不清空已选。 */
const catalogSelected = ref<Map<string, QualityCatalogItem>>(new Map())
const catalogMultiSelect = computed(() => catalogTarget.value?.kind === 'create')

const catalogTotalPages = computed(() =>
  Math.max(Math.ceil(catalogTotal.value / catalogPageSize), 1)
)

function limitTypeLabel(value: string | null) {
  if (!value) return '—'
  return catalogLimitTypes.value.find((item) => item.value === value)?.label || value
}

function openCreateCatalog(group: GroupRow, item: ItemRow) {
  void openCatalog({ kind: 'create', groupKey: group.key, itemKey: item.key })
}

function openDetailCatalog() {
  void openCatalog({ kind: 'detail' })
}

async function openCatalog(target: CatalogTarget) {
  catalogTarget.value = target
  catalogOpen.value = true
  catalogKeyword.value = ''
  catalogSelected.value = new Map()
  catalogList.value = []
  catalogTotal.value = 0
  catalogPageNo.value = 1
  if (!catalogLimitTypes.value.length) {
    enterpriseDictApi
      .list('limitType')
      .then((items) => {
        catalogLimitTypes.value = uniqueOptions(items)
      })
      .catch(() => {
        /* 限值类别字典未配置时直接显示原值 */
      })
  }
  await loadCatalog(1)
}

async function loadCatalog(pageNo: number) {
  catalogLoading.value = true
  try {
    const data = await enterpriseQualityApi.catalog({
      // LIMS 项目库按业务类型区分：test 质检、medicine 药品、special 特检
      busiType: 'test',
      itemName: catalogKeyword.value.trim() || undefined,
      pageNo,
      pageSize: catalogPageSize
    })
    catalogList.value = data.list
    catalogTotal.value = data.total
    catalogPageNo.value = pageNo
  } catch (err) {
    showToast(err instanceof Error ? err.message : '加载检测项目库失败')
  } finally {
    catalogLoading.value = false
  }
}

function searchCatalog() {
  void loadCatalog(1)
}

function changeCatalogPage(delta: number) {
  const next = catalogPageNo.value + delta
  if (next < 1 || next > catalogTotalPages.value) return
  void loadCatalog(next)
}

function pickCatalogItem(item: QualityCatalogItem) {
  newItemId.value = String(item.itemId)
  selectedCatalogItem.value = item
  catalogOpen.value = false
}

function isCatalogSelected(item: QualityCatalogItem) {
  return catalogSelected.value.has(String(item.itemId))
}

function toggleCatalogItem(item: QualityCatalogItem) {
  const key = String(item.itemId)
  if (catalogSelected.value.has(key)) {
    catalogSelected.value.delete(key)
  } else {
    catalogSelected.value.set(key, item)
  }
}

function fillItemRow(row: ItemRow, item: QualityCatalogItem) {
  row.itemId = String(item.itemId)
  row.itemName = item.itemName || ''
  row.methodShort = item.methodShort || ''
  row.limitText = [item.limit, item.unit].filter(Boolean).join(' ')
}

/** 多选确认：第一项填入当前项目行，其余追加到同一子样品，已存在的项目跳过。 */
function applyCatalogSelection() {
  const target = catalogTarget.value
  const group = target && target.kind === 'create'
    ? groups.value.find((row) => row.key === target.groupKey)
    : undefined
  if (!group) {
    catalogOpen.value = false
    return
  }
  const existing = new Set(group.items.map((item) => item.itemId).filter(Boolean))
  let anchorKey: string | null = target && target.kind === 'create' ? target.itemKey : null
  for (const item of catalogSelected.value.values()) {
    const itemId = String(item.itemId)
    if (existing.has(itemId)) continue
    existing.add(itemId)
    const anchor = anchorKey ? group.items.find((row) => row.key === anchorKey) : undefined
    if (anchor) {
      fillItemRow(anchor, item)
      anchorKey = null
      continue
    }
    const row = newItem()
    fillItemRow(row, item)
    group.items.push(row)
  }
  catalogOpen.value = false
}

async function loadTests(sampleId: number | string) {
  testsLoading.value = true
  try {
    tests.value = await enterpriseQualityApi.tests(sampleId)
  } catch (err) {
    showToast(err instanceof Error ? err.message : '加载检测项目失败')
  } finally {
    testsLoading.value = false
  }
}

async function openTests(row: QualityPageItem) {
  testsOpen.value = true
  testsSample.value = row
  tests.value = []
  extraChildren.value = []
  newItemId.value = ''
  selectedCatalogItem.value = null
  newItemGroup.value = ''
  childName.value = ''
  childRemark.value = ''
  await loadTests(row.sampleId)
}

async function addTest() {
  if (!testsSample.value) return
  const itemId = newItemId.value.trim()
  if (!itemId) {
    showToast('请从检测项目库选择项目')
    return
  }
  const group = testGroups.value.find((item) => item.key === newItemGroup.value)
  try {
    tests.value = await enterpriseQualityApi.createTest(testsSample.value.sampleId, {
      itemId,
      scUid: group?.scUid || null
    })
    newItemId.value = ''
    selectedCatalogItem.value = null
  } catch (err) {
    showToast(err instanceof Error ? err.message : '新增检测项目失败')
  }
}

async function removeTest(test: QualityTest) {
  if (!testsSample.value) return
  if (!window.confirm(`确定删除检测项目「${test.itemName || test.itemId}」？`)) return
  try {
    tests.value = await enterpriseQualityApi.deleteTest(testsSample.value.sampleId, test.testId)
  } catch (err) {
    showToast(err instanceof Error ? err.message : '删除检测项目失败')
  }
}

async function addChild() {
  if (!testsSample.value) return
  const name = childName.value.trim()
  if (!name || name === '/') {
    showToast('子样品名称不能为空且不能为 /')
    return
  }
  try {
    const child = await enterpriseQualityApi.createChild(testsSample.value.sampleId, {
      scName: name,
      scRemark: childRemark.value.trim() || null
    })
    extraChildren.value = [...extraChildren.value, child]
    childName.value = ''
    childRemark.value = ''
  } catch (err) {
    showToast(err instanceof Error ? err.message : '新增子样品失败')
  }
}

async function removeChild(group: TestGroupView) {
  if (!testsSample.value || !group.scUid) return
  if (!window.confirm(`确定删除子样品「${group.scName}」及其检测项目？`)) return
  try {
    await enterpriseQualityApi.deleteChild(testsSample.value.sampleId, group.scUid)
    extraChildren.value = extraChildren.value.filter((child) => child.scUid !== group.scUid)
    await loadTests(testsSample.value.sampleId)
  } catch (err) {
    showToast(err instanceof Error ? err.message : '删除子样品失败')
  }
}

onMounted(loadList)
onUnmounted(watchOrders(() => {
 void loadList(true)
 if(detail.value){
   const current=orders().find((o:any)=>o.key==='quality-'+detail.value?.sampleId)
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
          <h1 class="font-serif text-[18px] font-bold text-ink">质检业务</h1>
          <p class="mt-1 text-[10.5px] text-ink-faint">
            在线登记质检业务样品，可按子样品逐条登记检测项目；提交后由检测院收样检测。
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
    </section>

    <section class="rounded-card border border-brand-line bg-white p-3 shadow-card sm:p-4">
      <div class="flex flex-wrap items-end gap-2">
        <label class="flex flex-col gap-1">
          <span class="text-[9.5px] text-ink-faint">样品编号</span>
          <input
            v-model="filters.sampleNo"
            class="w-[180px] rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand"
            placeholder="按样品编号查询"
            @keyup.enter="search"
          />
        </label>
        <label class="flex flex-col gap-1">
          <span class="text-[9.5px] text-ink-faint">样品名称</span>
          <input
            v-model="filters.sampleName"
            class="w-[200px] rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand"
            placeholder="按样品名称查询"
            @keyup.enter="search"
          />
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
        <table class="w-full min-w-[1180px] border-collapse text-left">
          <thead>
            <tr class="border-b border-brand-line bg-[#FAF8F6] text-[10px] uppercase tracking-wider text-ink-faint">
              <th class="px-4 py-2.5 font-medium">样品编号</th>
              <th class="px-3 py-2.5 font-medium">样品名称</th>
              <th class="px-3 py-2.5 font-medium">委托项目编号</th>
              <th class="px-3 py-2.5 font-medium">委托单位</th>
              <th class="px-3 py-2.5 font-medium">样品状态</th>
              <th class="px-3 py-2.5 font-medium">收样日期</th>
              <th class="px-3 py-2.5 font-medium">报告编号</th>
              <th class="px-3 py-2.5 font-medium">检测费用</th>
              <th class="px-3 py-2.5 font-medium">关联产品</th>
              <th class="px-3 py-2.5 font-medium">检测项目</th>
              <th class="px-4 py-2.5 text-right font-medium">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="11" class="px-4 py-10 text-center text-[11px] text-ink-faint">正在加载样品…</td>
            </tr>
            <tr v-else-if="!list.length">
              <td colspan="11" class="px-4 py-10 text-center text-[11px] text-ink-faint">
                暂无质检业务样品，点击右上角「新建委托」开始登记
              </td>
            </tr>
            <tr
              v-for="item in list"
              v-else
              :key="item.sampleId"
              class="border-b border-[#F1EDE8] text-[11.5px] transition hover:bg-[#FCFAF8]"
            >
              <td class="px-4 py-2.5 font-mono text-[10.5px] text-ink">{{ item.sampleNo || '—' }}<Delivery :order-key="'quality-' + item.sampleId"/></td>
              <td class="px-3 py-2.5 text-ink">{{ item.sampleName || '—' }}</td>
              <td class="px-3 py-2.5 font-mono text-[10.5px] text-ink-soft">{{ item.projectNo || '—' }}</td>
              <td class="px-3 py-2.5 text-ink-soft">{{ item.entrustName || '—' }}</td>
              <td class="px-3 py-2.5">
                <span class="rounded-[2px] px-1.5 py-[1px] text-[9.5px]" :class="statusClass(item.sampleStatus)">
                  {{ item.sampleStatusText || item.sampleStatus || '—' }}
                </span>
              </td>
              <td class="px-3 py-2.5 text-ink-soft">{{ item.receiveDate || '—' }}</td>
              <td class="px-3 py-2.5 font-mono text-[10.5px] text-ink-soft">{{ item.reportNo || '—' }}</td>
              <td class="px-3 py-2.5 text-ink-soft">{{ moneyText(item.testMoney) }}</td>
              <td class="px-3 py-2.5 text-ink-soft">{{ item.productName || '—' }}</td>
              <td class="px-3 py-2.5 text-ink-soft">{{ item.testCount ?? 0 }}</td>
              <td class="px-4 py-2.5">
                <div class="flex items-center justify-end gap-1">
                  <button
                    v-if="canQuery"
                    class="rounded-[2px] border border-brand-line px-2 py-0.5 text-[10px] text-ink-soft hover:border-brand hover:text-brand"
                    @click="openDetail(item)"
                  >
                    详情
                  </button>
                  <button
                    v-if="canEdit"
                    class="flex items-center gap-1 rounded-[2px] border border-brand-line px-2 py-0.5 text-[10px] text-ink-soft hover:border-brand hover:text-brand"
                    @click="openTests(item)"
                  >
                    <ListChecks :size="11" />检测项目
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
          <button class="rounded-[2px] border border-brand-line px-2 py-1 disabled:opacity-40" :disabled="pageNum <= 1" @click="changePage(-1)">
            上一页
          </button>
          <span>{{ pageNum }} / {{ totalPages }}</span>
          <button class="rounded-[2px] border border-brand-line px-2 py-1 disabled:opacity-40" :disabled="pageNum >= totalPages" @click="changePage(1)">
            下一页
          </button>
        </div>
      </div>
    </section>

    <!-- 新建抽屉 -->
    <div v-if="formOpen" class="fixed inset-0 z-40 flex justify-end">
      <div class="absolute inset-0 bg-black/30" @click="formOpen = false" />
      <aside class="relative flex h-full w-full max-w-[900px] flex-col bg-white shadow-xl">
        <header class="flex items-center justify-between border-b border-brand-line px-4 py-3">
          <div>
            <h2 class="font-serif text-[14px] font-bold text-ink">新建质检业务</h2>
            <p class="mt-0.5 text-[9.5px] text-ink-faint">
              委托单位：{{ options?.companyName || '当前企业' }}；请选择当前业务的检测项目
            </p>
          </div>
          <button class="p-1 text-ink-faint hover:text-brand" @click="formOpen = false"><X :size="15" /></button>
        </header>

        <div class="flex-1 space-y-4 overflow-y-auto px-4 py-4">
        <div  class="mb-3 space-y-1 text-xs">
          <HistoryPicker kind="quality" @apply="applyHistory"/>
          <button v-if="handoff" class="ml-3 rounded-sm border border-brand-line px-3 py-1.5 text-brand" @click="useCurrentQuote">带入价格查询或订单</button>
          <p v-if="reuseNotice" role="status">{{reuseNotice}}</p>
        </div>
          <div>
            <p class="mb-2 flex items-center gap-1 text-[11px] font-semibold text-ink">
              <span class="h-3 w-[2px] bg-gold" />委托信息
            </p>
            <div class="grid grid-cols-2 gap-2.5">
              <label class="block">
                <span class="text-[10px] text-ink-faint">委托单位 *</span>
                <input v-model="form.entrustName" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">委托方邮箱 *（无邮箱填 /）</span>
                <input v-model="form.entrustEmail" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">委托任务名称 *</span>
                <input v-model="form.projectName" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" placeholder="如：食品委托检验" />
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">业务类型 *</span>
                <select v-model="form.busiId" class="mt-1 w-full rounded-[3px] border border-brand-line bg-white px-2 py-1.5 text-[11px] outline-none focus:border-brand">
                  <option :value="null" disabled>请选择</option>
                  <option v-for="busi in busiOptions" :key="busi.busiId" :value="busi.busiId">
                    {{ busi.busiName || `业务类型 ${busi.busiId}` }}
                  </option>
                </select>
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">报告语言 *</span>
                <select v-model="form.reportLan" class="mt-1 w-full rounded-[3px] border border-brand-line bg-white px-2 py-1.5 text-[11px] outline-none focus:border-brand">
                  <option value="">请选择</option>
                  <option v-for="item in reportLanOptions" :key="item.value" :value="item.value">{{ item.label }}</option>
                </select>
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">取报告方式 *</span>
                <select v-model="form.reportGet" class="mt-1 w-full rounded-[3px] border border-brand-line bg-white px-2 py-1.5 text-[11px] outline-none focus:border-brand">
                  <option value="">请选择</option>
                  <option v-for="item in reportGetOptions" :key="item.value" :value="item.value">{{ item.label }}</option>
                </select>
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">签单日期 *</span>
                <input v-model="form.signDate" type="date" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">委托联系人</span>
                <input v-model="form.entrustLinkName" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">委托联系电话</span>
                <input v-model="form.entrustLinkPhone" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
              <label class="block col-span-2">
                <span class="text-[10px] text-ink-faint">委托方地址</span>
                <input v-model="form.entrustStreet" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
              <div class="block col-span-2">
                <span class="text-[10px] text-ink-faint">省 / 市 / 区</span>
                <RegionCascader v-model="regionPath" :options="regionOptions" placeholder="请选择省 / 市 / 区" class="mt-1" />
              </div>
              <label class="block">
                <span class="text-[10px] text-ink-faint">邮编</span>
                <input v-model="form.entrustPostcode" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
              <label class="block col-span-2">
                <span class="text-[10px] text-ink-faint">委托描述</span>
                <textarea v-model="form.remark" rows="2" maxlength="500" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
              <div v-if="isMailReport" class="col-span-2 rounded-[3px] border border-dashed border-brand-line bg-[#FCFAF8] px-2.5 py-2">
                <p class="mb-2 text-[10px] font-medium text-ink-soft">纸质邮寄信息</p>
                <div class="grid grid-cols-2 gap-2.5">
                  <div class="col-span-2 block">
                    <span class="text-[10px] text-ink-faint">邮寄地址 省 / 市 / 区 *</span>
                    <RegionCascader v-model="mailRegionPath" :options="regionOptions" placeholder="请选择省 / 市 / 区" class="mt-1" />
                  </div>
                  <label class="block col-span-2">
                    <span class="text-[10px] text-ink-faint">邮寄收件地址 *</span>
                    <input v-model="form.mailAddress" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" placeholder="详细地址，如：XX 路 XX 号" />
                  </label>
                  <label class="block">
                    <span class="text-[10px] text-ink-faint">收件人 *</span>
                    <input v-model="form.mailContact" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
                  </label>
                  <label class="block">
                    <span class="text-[10px] text-ink-faint">收件电话 *</span>
                    <input v-model="form.mailPhone" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div>
            <p class="mb-2 flex items-center gap-1 text-[11px] font-semibold text-ink">
              <span class="h-3 w-[2px] bg-gold" />样品信息
            </p>
            <div class="grid grid-cols-2 gap-2.5">
              <div class="col-span-2 flex flex-wrap items-center gap-2 rounded-[3px] border border-dashed border-brand-line bg-[#FCFAF8] px-2.5 py-2">
                <PackageSearch :size="13" class="text-gold" />
                <span class="text-[10px] text-ink-faint">关联产品</span>
                <span v-if="selectedProductName" class="text-[10.5px] font-medium text-ink">{{ selectedProductName }}</span>
                <span v-else class="text-[10.5px] text-ink-faint">
                  从产品信息选择，可带入样品名称、规格型号、生产企业、包装、形态与储存条件
                </span>
                <p v-if="selectedProductName && productCateText" class="w-full text-[10px] text-ink-faint">
                  食品分类：{{ productCateText }}
                </p>
                <button
                  class="ml-auto flex items-center gap-1 rounded-[3px] border border-brand-line bg-white px-2.5 py-1 text-[10.5px] text-ink-soft hover:border-brand hover:text-brand"
                  @click="openProductPicker"
                >
                  {{ selectedProductName ? '重新选择' : '从产品信息选择' }}
                </button>
                <button
                  v-if="selectedProductName"
                  class="rounded-[3px] px-1.5 py-1 text-[10.5px] text-ink-faint hover:text-brand"
                  @click="clearProduct"
                >
                  清除
                </button>
              </div>
              <label class="block">
                <span class="text-[10px] text-ink-faint">样品名称 *</span>
                <input v-model="form.sampleName" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">包装分类 *</span>
                <select v-model="form.spotPackType" class="mt-1 w-full rounded-[3px] border border-brand-line bg-white px-2 py-1.5 text-[11px] outline-none focus:border-brand">
                  <option value="">请选择</option>
                  <option v-for="item in packTypeOptions" :key="item.value" :value="item.value">{{ item.label }}</option>
                </select>
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">规格型号 *</span>
                <input v-model="form.sampleSpeci" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" placeholder="如：250 g/袋" />
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">样品数量 *</span>
                <input v-model.number="form.sampleRegistAmount" type="number" min="0.0001" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">数量单位 *</span>
                <input v-model="form.sampleAmountUnit" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" placeholder="如：袋" />
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">备样数量</span>
                <input v-model.number="form.presampleAmount" type="number" min="0" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">样品形态 *</span>
                <select v-model="form.sampleShape" class="mt-1 w-full rounded-[3px] border border-brand-line bg-white px-2 py-1.5 text-[11px] outline-none focus:border-brand">
                  <option value="">请选择</option>
                  <option v-for="item in sampleShapeOptions" :key="item.value" :value="item.value">{{ item.label }}</option>
                </select>
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">储存条件 *</span>
                <select v-model="form.sampleSaveWay" class="mt-1 w-full rounded-[3px] border border-brand-line bg-white px-2 py-1.5 text-[11px] outline-none focus:border-brand">
                  <option value="">请选择</option>
                  <option v-for="item in saveWayOptions" :key="item.value" :value="item.value">{{ item.label }}</option>
                </select>
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">备样处理</span>
                <select v-model="form.productDeal" class="mt-1 w-full rounded-[3px] border border-brand-line bg-white px-2 py-1.5 text-[11px] outline-none focus:border-brand">
                  <option v-for="item in options?.productDeals || []" :key="item.value" :value="item.value">{{ item.label }}</option>
                </select>
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">是否加急</span>
                <select v-model.number="form.sampleUrgent" class="mt-1 w-full rounded-[3px] border border-brand-line bg-white px-2 py-1.5 text-[11px] outline-none focus:border-brand">
                  <option v-for="item in urgentOptions" :key="item.value" :value="Number(item.value)">{{ item.label }}</option>
                  <option v-if="!urgentOptions.length" :value="1">正常</option>
                </select>
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">生产批号</span>
                <input v-model="form.sampleBatchNo" placeholder="请输入生产批号" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">生产企业名称</span>
                <input v-model="form.productComName" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">质量等级</span>
                <input v-model="form.qualityGrade" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">生产企业联系人</span>
                <input v-model="form.productLinker" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">生产企业电话</span>
                <input v-model="form.productPhone" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">生产许可证号</span>
                <input v-model="form.productBusiNum" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">企业邮编</span>
                <input v-model="form.productPostcode" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
              <div class="col-span-2 block">
                <span class="text-[10px] text-ink-faint">生产企业所在省 / 市 / 区</span>
                <RegionCascader v-model="productRegionPath" :options="regionOptions" placeholder="请选择省 / 市 / 区" class="mt-1" />
              </div>
              <label class="block col-span-2">
                <span class="text-[10px] text-ink-faint">生产企业地址</span>
                <input v-model="form.productComAddress" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">生产日期</span>
                <input v-model="form.productDate" type="date" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
              <label class="block col-span-2">
                <span class="text-[10px] text-ink-faint">样品备注</span>
                <textarea v-model="form.sampleRemark" rows="2" maxlength="500" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
            </div>
          </div>

          <div>
            <div class="mb-2 flex flex-wrap items-center justify-between gap-2">
              <p class="flex items-center gap-1 text-[11px] font-semibold text-ink">
                <span class="h-3 w-[2px] bg-gold" />子样品与检测项目
                <span class="font-normal text-ink-faint">（从项目库选择）</span>
              </p>
              <button class="flex items-center gap-1 rounded-[3px] border border-brand-line px-2.5 py-1 text-[10.5px] text-ink-soft hover:border-brand hover:text-brand" @click="addGroup">
                <Plus :size="12" />新增子样品
              </button>
            </div>
            <div class="space-y-2">
              <div v-for="group in groups" :key="group.key" class="rounded-[3px] border border-brand-line px-3 py-2">
                <div class="flex flex-wrap items-center gap-2">
                  <span v-if="group.scName === '/'" class="text-[10.5px] font-medium text-ink">默认子样品 /</span>
                  <template v-else>
                    <input v-model="group.scName" placeholder="子样品名称，如 A" class="w-[160px] rounded-[2px] border border-brand-line px-2 py-1 text-[10.5px] outline-none focus:border-brand" />
                    <input v-model="group.scRemark" placeholder="子样品备注" class="w-[200px] rounded-[2px] border border-brand-line px-2 py-1 text-[10.5px] outline-none focus:border-brand" />
                  </template>
                  <button v-if="group.scName !== '/'" class="ml-auto p-1 text-ink-faint hover:text-brand" title="移除子样品" @click="removeGroup(group.key)">
                    <Trash2 :size="12" />
                  </button>
                </div>
                <div class="mt-2 space-y-1.5">
                  <div v-for="item in group.items" :key="item.key" class="flex items-start gap-2">
                    <FlaskConical :size="12" class="mt-1.5 shrink-0 text-ink-faint" />
                    <button
                      class="min-w-0 flex-1 rounded-[2px] border border-brand-line px-2 py-1 text-left transition hover:border-brand"
                      @click="openCreateCatalog(group, item)"
                    >
                      <span v-if="item.itemName" class="block truncate text-[10.5px] text-ink">{{ item.itemName }}</span>
                      <span v-else class="block text-[10.5px] text-ink-faint">从检测项目库选择</span>
                      <span v-if="item.itemName" class="mt-0.5 block truncate text-[9px] text-ink-faint">
                        {{ item.methodShort || '未提供方法' }}<template v-if="item.limitText"> · 限值 {{ item.limitText }}</template>
                      </span>
                    </button>
                    <button class="p-1 text-ink-faint hover:text-brand" title="移除项目" @click="removeItem(group, item.key)">
                      <Trash2 :size="12" />
                    </button>
                  </div>
                  <button class="flex items-center gap-1 text-[10px] text-brand hover:underline" @click="addItem(group)">
                    <Plus :size="10" />新增检测项目
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <footer class="flex flex-wrap justify-end gap-2 border-t border-brand-line px-4 py-3">
          <button class="rounded-[3px] border border-brand-line px-3 py-1.5 text-[11px] text-ink-soft hover:border-brand hover:text-brand" @click="formOpen = false">
            取消
          </button>
          <button
            v-if="canSubmit"
            class="flex items-center gap-1 rounded-[3px] bg-brand px-3 py-1.5 text-[11px] font-medium text-white disabled:opacity-60"
            :disabled="saving"
            @click="submitForm"
          >
            <Send :size="12" />{{ saving ? '登记中…' : '登记委托' }}
          </button>
        </footer>
      </aside>
    </div>

    <!-- 检测项目库选择 -->
    <div v-if="catalogOpen" class="fixed inset-0 z-[60] flex items-center justify-center px-4">
      <div class="absolute inset-0 bg-black/40" @click="catalogOpen = false" />
      <div class="relative flex max-h-[78vh] w-full max-w-[900px] flex-col rounded-[4px] bg-white shadow-xl">
        <header class="flex items-center justify-between border-b border-brand-line px-4 py-3">
          <div>
            <h2 class="font-serif text-[13px] font-bold text-ink">检测项目库</h2>
            <p class="mt-0.5 text-[9.5px] text-ink-faint">
              {{ catalogMultiSelect
                ? '支持多选，确定后批量加入当前子样品；同名项目请结合方法和限值区分'
                : '按名称搜索；同名项目请结合方法和限值区分，选择后使用该项目 itemId' }}
            </p>
          </div>
          <button class="p-1 text-ink-faint hover:text-brand" @click="catalogOpen = false"><X :size="15" /></button>
        </header>
        <div class="flex items-center gap-2 border-b border-brand-line px-3 py-2.5">
          <input
            v-model="catalogKeyword"
            class="w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand"
            placeholder="项目名称，如：钙"
            @keyup.enter="searchCatalog"
          />
          <button class="shrink-0 rounded-[3px] bg-brand px-3 py-1.5 text-[10.5px] text-white" @click="searchCatalog">查询</button>
        </div>
        <div class="min-h-[280px] flex-1 overflow-auto px-3 py-2">
          <p v-if="catalogLoading" class="py-10 text-center text-[10.5px] text-ink-faint">正在查询检测项目…</p>
          <p v-else-if="!catalogList.length" class="py-10 text-center text-[10.5px] text-ink-faint">未查询到可报告项目</p>
          <table v-else class="w-full border-collapse text-left text-[10.5px]">
            <thead>
              <tr class="border-b border-brand-line text-[9.5px] text-ink-faint">
                <th v-if="catalogMultiSelect" class="w-[36px] px-2 py-1.5 font-medium">选择</th>
                <th class="px-2 py-1.5 font-medium">项目名称</th>
                <th class="px-2 py-1.5 font-medium">方法</th>
                <th class="px-2 py-1.5 font-medium">限值类别</th>
                <th class="px-2 py-1.5 font-medium">限值</th>
                <th class="px-2 py-1.5 font-medium">单位</th>
                <th v-if="!catalogMultiSelect" class="px-2 py-1.5 text-right font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="item in catalogList"
                :key="item.itemId"
                class="border-b border-[#F1EDE8]"
                :class="catalogMultiSelect ? 'cursor-pointer transition hover:bg-[#FCFAF8]' : ''"
                @click="catalogMultiSelect && toggleCatalogItem(item)"
              >
                <td v-if="catalogMultiSelect" class="px-2 py-2">
                  <input
                    type="checkbox"
                    class="h-3 w-3"
                    :checked="isCatalogSelected(item)"
                    @click.stop
                    @change="toggleCatalogItem(item)"
                  />
                </td>
                <td class="px-2 py-2">
                  <p class="text-ink">{{ item.itemName || '—' }}</p>
                  <p class="mt-0.5 font-mono text-[9px] text-ink-faint">ID {{ item.itemId }}</p>
                </td>
                <td class="px-2 py-2 text-ink-soft">{{ item.methodShort || '—' }}</td>
                <td class="px-2 py-2 text-ink-soft">{{ limitTypeLabel(item.limitType) }}</td>
                <td class="px-2 py-2 text-ink-soft">{{ item.limit || '—' }}</td>
                <td class="px-2 py-2 text-ink-soft">{{ item.unit || '—' }}</td>
                <td v-if="!catalogMultiSelect" class="px-2 py-2 text-right">
                  <button class="rounded-[3px] border border-brand-line px-2.5 py-1 text-[10px] text-brand hover:border-brand" @click="pickCatalogItem(item)">
                    选择
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <footer class="flex items-center justify-end gap-2 border-t border-brand-line px-4 py-2.5 text-[10px] text-ink-faint">
          <span class="mr-auto">共 {{ catalogTotal }} 项</span>
          <button class="rounded-[3px] border border-brand-line px-2 py-1 text-ink-soft disabled:opacity-40" :disabled="catalogPageNo <= 1" @click="changeCatalogPage(-1)">上一页</button>
          <span>{{ catalogPageNo }} / {{ catalogTotalPages }}</span>
          <button class="rounded-[3px] border border-brand-line px-2 py-1 text-ink-soft disabled:opacity-40" :disabled="catalogPageNo >= catalogTotalPages" @click="changeCatalogPage(1)">下一页</button>
          <template v-if="catalogMultiSelect">
            <span class="ml-2 text-ink-soft">已选 {{ catalogSelected.size }} 项</span>
            <button
              class="rounded-[3px] bg-brand px-3 py-1 text-[10.5px] text-white disabled:opacity-40"
              :disabled="!catalogSelected.size"
              @click="applyCatalogSelection"
            >
              确定添加
            </button>
          </template>
        </footer>
      </div>
    </div>

    <!-- 产品选择 -->
    <div v-if="productOpen" class="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div class="absolute inset-0 bg-black/40" @click="productOpen = false" />
      <div class="relative flex max-h-[78vh] w-full max-w-[820px] flex-col rounded-[4px] bg-white shadow-xl">
        <header class="flex items-center justify-between border-b border-brand-line px-4 py-3">
          <div>
            <h2 class="font-serif text-[13px] font-bold text-ink">选择产品</h2>
            <p class="mt-0.5 text-[9.5px] text-ink-faint">选中产品后自动带入样品名称、规格型号、生产企业、包装、形态与储存条件</p>
          </div>
          <button class="p-1 text-ink-faint hover:text-brand" @click="productOpen = false"><X :size="15" /></button>
        </header>
        <div class="flex items-center gap-2 border-b border-brand-line px-3 py-2.5">
          <input
            v-model="productKeyword"
            class="w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand"
            placeholder="产品名称 / 规格型号 / 生产企业 / 许可证"
            @keyup.enter="loadProducts"
          />
          <button class="shrink-0 rounded-[3px] bg-brand px-3 py-1.5 text-[10.5px] text-white" @click="loadProducts">查询</button>
        </div>
        <div class="min-h-[380px] flex-1 overflow-auto px-3 py-2">
          <p v-if="productLoading" class="py-8 text-center text-[10.5px] text-ink-faint">正在加载产品…</p>
          <p v-else-if="!productList.length" class="py-8 text-center text-[10.5px] text-ink-faint">
            暂无产品，请先到【产品信息】维护
          </p>
          <table v-else class="w-full border-collapse text-left text-[10.5px]">
            <thead>
              <tr class="border-b border-brand-line text-[9.5px] text-ink-faint">
                <th class="px-2 py-1.5 font-medium">产品名称</th>
                <th class="px-2 py-1.5 font-medium">规格型号</th>
                <th class="px-2 py-1.5 font-medium">生产企业</th>
                <th class="px-2 py-1.5 font-medium">包装 / 形态</th>
                <th class="px-2 py-1.5 font-medium">储存条件</th>
                <th class="px-2 py-1.5 font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="product in productList"
                :key="product.productId"
                class="cursor-pointer border-b border-[#F1EDE8] transition hover:bg-[#FCFAF8]"
                @click="applyProduct(product)"
              >
                <td class="px-2 py-2 text-ink">{{ product.productName }}</td>
                <td class="px-2 py-2 text-ink-soft">{{ product.sampleSpeci || '—' }}</td>
                <td class="px-2 py-2 text-ink-soft">{{ product.productComName || '—' }}</td>
                <td class="px-2 py-2 text-ink-soft">
                  {{ [product.spotPackType, product.sampleShape].filter(Boolean).join(' / ') || '—' }}
                </td>
                <td class="px-2 py-2 text-ink-soft">{{ product.sampleSaveWay || '—' }}</td>
                <td class="px-2 py-2">
                  <button
                    class="rounded-[2px] border border-brand-line px-2 py-0.5 text-[10px] text-ink-soft hover:border-brand hover:text-brand"
                    @click.stop="applyProduct(product)"
                  >
                    选择
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <footer class="flex justify-end border-t border-brand-line px-3 py-2.5">
          <button class="rounded-[3px] border border-brand-line px-3 py-1.5 text-[10.5px] text-ink-soft" @click="productOpen = false">
            取消
          </button>
        </footer>
      </div>
    </div>

    <!-- 详情抽屉 -->
    <div v-if="detailOpen" class="fixed inset-0 z-40 flex justify-end">
      <div class="absolute inset-0 bg-black/30" @click="detailOpen = false" />
      <aside class="relative flex h-full w-full max-w-[680px] flex-col bg-white shadow-xl">
        <header class="flex items-center justify-between border-b border-brand-line px-4 py-3">
          <div>
            <h2 class="font-serif text-[14px] font-bold text-ink">{{ detail?.sampleNo || '样品详情' }}</h2>
            <p class="mt-0.5 text-[9.5px] text-ink-faint">{{ detail?.sampleStatusText || '' }}</p>
          </div>
          <button class="p-1 text-ink-faint hover:text-brand" @click="detailOpen = false"><X :size="15" /></button>
        </header>
        <div class="flex-1 space-y-4 overflow-y-auto px-4 py-4 text-[11px]">
          <p v-if="detailLoading" class="py-10 text-center text-[10.5px] text-ink-faint">正在加载样品详情…</p>
          <template v-else-if="detail"><Delivery inline :key="detail.sampleId" :order-key="'quality-' + detail.sampleId"/>
          <RouterLink class="my-2 inline-block text-brand" :to="{path:'/enterprise/reports', query:{no:detail.projectNo || ''}}">查看关联检测报告</RouterLink>
            <dl class="grid grid-cols-2 gap-x-4 gap-y-2">
              <div><dt class="text-[9.5px] text-ink-faint">样品名称</dt><dd class="mt-0.5 text-ink">{{ detail.sampleName || '—' }}</dd></div>
              <div><dt class="text-[9.5px] text-ink-faint">委托项目编号</dt><dd class="mt-0.5 text-ink">{{ detail.projectNo || '—' }}</dd></div>
              <div><dt class="text-[9.5px] text-ink-faint">委托单位</dt><dd class="mt-0.5 text-ink">{{ detail.entrustName || '—' }}</dd></div>
              <div><dt class="text-[9.5px] text-ink-faint">样品状态</dt><dd class="mt-0.5 text-ink">{{ detail.sampleStatusText || detail.sampleStatus || '—' }}</dd></div>
              <div><dt class="text-[9.5px] text-ink-faint">收样日期</dt><dd class="mt-0.5 text-ink">{{ detail.receiveDate || '—' }}</dd></div>
              <div><dt class="text-[9.5px] text-ink-faint">报告编号</dt><dd class="mt-0.5 text-ink">{{ detail.reportNo || '—' }}</dd></div>
              <div><dt class="text-[9.5px] text-ink-faint">检测费用</dt><dd class="mt-0.5 text-ink">{{ moneyText(detail.testMoney) }}</dd></div>
              <div><dt class="text-[9.5px] text-ink-faint">关联产品</dt><dd class="mt-0.5 text-ink">{{ detail.productName || '—' }}</dd></div>
              <div><dt class="text-[9.5px] text-ink-faint">生产批号</dt><dd class="mt-0.5 text-ink">{{ detail.sampleBatchNo || '—' }}</dd></div>
              <div><dt class="text-[9.5px] text-ink-faint">检测项目数</dt><dd class="mt-0.5 text-ink">{{ detail.testCount ?? 0 }}</dd></div>
            </dl>

            <div>
              <p class="mb-1.5 text-[10.5px] font-semibold text-ink">样品信息</p>
              <dl class="grid grid-cols-2 gap-x-4 gap-y-2">
                <div><dt class="text-[9.5px] text-ink-faint">规格型号</dt><dd class="mt-0.5 text-ink">{{ detail.sampleSpeci || '—' }}</dd></div>
                <div><dt class="text-[9.5px] text-ink-faint">包装分类</dt><dd class="mt-0.5 text-ink">{{ detail.spotPackTypeText || detail.spotPackType || '—' }}</dd></div>
                <div><dt class="text-[9.5px] text-ink-faint">样品形态</dt><dd class="mt-0.5 text-ink">{{ detail.sampleShapeText || detail.sampleShape || '—' }}</dd></div>
                <div><dt class="text-[9.5px] text-ink-faint">储存条件</dt><dd class="mt-0.5 text-ink">{{ detail.sampleSaveWayText || detail.sampleSaveWay || '—' }}</dd></div>
                <div>
                  <dt class="text-[9.5px] text-ink-faint">样品数量</dt>
                  <dd class="mt-0.5 text-ink">{{ detail.sampleRegistAmount ? `${detail.sampleRegistAmount}${detail.sampleAmountUnit || ''}` : '—' }}</dd>
                </div>
                <div><dt class="text-[9.5px] text-ink-faint">备样数量</dt><dd class="mt-0.5 text-ink">{{ detail.presampleAmount || '—' }}</dd></div>
                <div><dt class="text-[9.5px] text-ink-faint">质量等级</dt><dd class="mt-0.5 text-ink">{{ detail.qualityGrade || '—' }}</dd></div>
                <div><dt class="text-[9.5px] text-ink-faint">生产日期</dt><dd class="mt-0.5 text-ink">{{ detail.productDate || '—' }}</dd></div>
                <div><dt class="text-[9.5px] text-ink-faint">备样处理</dt><dd class="mt-0.5 text-ink">{{ detail.productDealText || detail.productDeal || '—' }}</dd></div>
                <div><dt class="text-[9.5px] text-ink-faint">是否加急</dt><dd class="mt-0.5 text-ink">{{ detail.sampleUrgentText || detail.sampleUrgent || '—' }}</dd></div>
                <div class="col-span-2">
                  <dt class="text-[9.5px] text-ink-faint">食品分类</dt>
                  <dd class="mt-0.5 text-ink">{{ [detail.cate1, detail.cate2, detail.cate3, detail.cate4].filter(Boolean).join(' / ') || '—' }}</dd>
                </div>
              </dl>
            </div>

            <div>
              <p class="mb-1.5 text-[10.5px] font-semibold text-ink">生产企业信息</p>
              <dl class="grid grid-cols-2 gap-x-4 gap-y-2">
                <div><dt class="text-[9.5px] text-ink-faint">生产企业名称</dt><dd class="mt-0.5 text-ink">{{ detail.productComName || '—' }}</dd></div>
                <div><dt class="text-[9.5px] text-ink-faint">生产企业联系人</dt><dd class="mt-0.5 text-ink">{{ detail.productLinker || '—' }}</dd></div>
                <div><dt class="text-[9.5px] text-ink-faint">生产企业电话</dt><dd class="mt-0.5 text-ink">{{ detail.productPhone || '—' }}</dd></div>
                <div><dt class="text-[9.5px] text-ink-faint">生产许可证号</dt><dd class="mt-0.5 text-ink">{{ detail.productBusiNum || '—' }}</dd></div>
                <div class="col-span-2">
                  <dt class="text-[9.5px] text-ink-faint">生产企业所在省 / 市 / 区</dt>
                  <dd class="mt-0.5 text-ink">{{ [detail.productComProvince, detail.productComCity, detail.productComRegion].filter(Boolean).join(' / ') || '—' }}</dd>
                </div>
                <div class="col-span-2"><dt class="text-[9.5px] text-ink-faint">生产企业地址</dt><dd class="mt-0.5 text-ink">{{ detail.productComAddress || '—' }}</dd></div>
                <div><dt class="text-[9.5px] text-ink-faint">企业邮编</dt><dd class="mt-0.5 text-ink">{{ detail.productPostcode || '—' }}</dd></div>
              </dl>
            </div>

            <div>
              <div class="mb-1.5 flex items-center justify-between">
                <p class="text-[10.5px] font-semibold text-ink">子样品与检测项目</p>
                <button class="flex items-center gap-1 rounded-[3px] border border-brand-line px-2.5 py-1 text-[10px] text-ink-soft hover:border-brand hover:text-brand" @click="openTests(detail)">
                  <ListChecks :size="11" />管理
                </button>
              </div>
              <p v-if="!detailGroups.length" class="rounded-[3px] border border-brand-line px-3 py-3 text-[10px] text-ink-faint">暂无检测项目</p>
              <div v-else class="space-y-3">
                <div v-for="group in detailGroups" :key="group.key" class="rounded-[3px] border border-brand-line">
                  <div class="border-b border-brand-line bg-[#FAF8F6] px-3 py-1.5 text-[10.5px] font-semibold text-ink">
                    {{ group.scName }}
                    <span v-if="group.scNo" class="ml-1 font-normal text-ink-faint">{{ group.scNo }}</span>
                    <span class="ml-2 font-normal text-ink-faint">{{ group.tests.length }} 项</span>
                  </div>
                  <table class="w-full border-collapse text-left text-[10.5px]">
                    <thead>
                      <tr class="border-b border-[#F1EDE8] text-[9.5px] text-ink-faint">
                        <th class="px-3 py-1.5 font-medium">项目名称</th>
                        <th class="px-3 py-1.5 font-medium">检验依据</th>
                        <th class="px-3 py-1.5 font-medium">结果单位</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="test in group.tests" :key="test.testId" class="border-b border-[#F7F3EE] last:border-b-0">
                        <td class="px-3 py-1.5 text-ink">{{ test.itemName || test.itemId }}</td>
                        <td class="px-3 py-1.5 text-ink-soft">{{ test.testRule || '—' }}</td>
                        <td class="px-3 py-1.5 text-ink-soft">{{ test.testValueUnit || '—' }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </template>
        </div>
      </aside>
    </div>

    <!-- 检测项目抽屉 -->
    <div v-if="testsOpen" class="fixed inset-0 z-40 flex justify-end">
      <div class="absolute inset-0 bg-black/30" @click="testsOpen = false" />
      <aside class="relative flex h-full w-full max-w-[760px] flex-col bg-white shadow-xl">
        <header class="flex items-center justify-between border-b border-brand-line px-4 py-3">
          <div>
            <h2 class="font-serif text-[14px] font-bold text-ink">检测项目</h2>
            <p class="mt-0.5 text-[9.5px] text-ink-faint">
              样品 {{ testsSample?.sampleNo || '' }} · {{ testsSample?.sampleName || '' }}
            </p>
          </div>
          <button class="p-1 text-ink-faint hover:text-brand" @click="testsOpen = false"><X :size="15" /></button>
        </header>

        <div class="flex-1 space-y-4 overflow-y-auto px-4 py-4">
          <div class="rounded-[3px] border border-brand-line px-3 py-2">
            <p class="mb-2 text-[10.5px] font-semibold text-ink">新增子样品</p>
            <div class="flex flex-wrap items-center gap-2">
              <input v-model="childName" placeholder="子样品名称，如 A" class="w-[180px] rounded-[2px] border border-brand-line px-2 py-1 text-[10.5px] outline-none focus:border-brand" />
              <input v-model="childRemark" placeholder="备注（可选）" class="w-[200px] rounded-[2px] border border-brand-line px-2 py-1 text-[10.5px] outline-none focus:border-brand" />
              <button class="flex items-center gap-1 rounded-[3px] border border-brand-line px-2.5 py-1 text-[10.5px] text-ink-soft hover:border-brand hover:text-brand" @click="addChild">
                <Plus :size="11" />新增
              </button>
            </div>
          </div>

          <div class="rounded-[3px] border border-brand-line px-3 py-2">
            <p class="mb-2 text-[10.5px] font-semibold text-ink">新增检测项目</p>
            <div class="flex flex-wrap items-center gap-2">
              <button
                class="min-w-[220px] rounded-[2px] border border-brand-line px-2 py-1 text-left text-[10.5px] text-ink-faint transition hover:border-brand"
                @click="openDetailCatalog"
              >
                <span v-if="selectedCatalogItem" class="block truncate text-ink">{{ selectedCatalogItem.itemName }}</span>
                <span v-else class="block">从检测项目库选择</span>
              </button>
              <span v-if="selectedCatalogItem" class="text-[9.5px] text-ink-faint">
                {{ selectedCatalogItem.methodShort || '未提供方法' }}
                <template v-if="selectedCatalogItem.limit">
                  · 限值 {{ selectedCatalogItem.limit }}{{ selectedCatalogItem.unit || '' }}
                </template>
              </span>
              <select v-model="newItemGroup" class="w-[180px] rounded-[2px] border border-brand-line bg-white px-2 py-1 text-[10.5px] outline-none focus:border-brand">
                <option value="">默认子样品 /</option>
                <option v-for="group in testGroups.filter((item) => item.scUid)" :key="group.key" :value="group.key">
                  {{ group.scName }}
                </option>
              </select>
              <button class="flex items-center gap-1 rounded-[3px] bg-brand px-3 py-1 text-[10.5px] text-white disabled:opacity-60" :disabled="!newItemId" @click="addTest">
                <Plus :size="11" />新增项目
              </button>
            </div>
          </div>

          <p v-if="testsLoading" class="py-8 text-center text-[10.5px] text-ink-faint">正在加载检测项目…</p>
          <div v-else class="space-y-3">
            <div v-for="group in testGroups" :key="group.key" class="rounded-[3px] border border-brand-line">
              <div class="flex items-center justify-between border-b border-brand-line bg-[#FAF8F6] px-3 py-1.5">
                <div class="text-[10.5px] font-semibold text-ink">
                  {{ group.scName }}
                  <span v-if="group.scNo" class="ml-1 font-normal text-ink-faint">{{ group.scNo }}</span>
                  <span class="ml-2 font-normal text-ink-faint">{{ group.tests.length }} 项</span>
                </div>
                <button
                  v-if="group.scUid"
                  class="flex items-center gap-1 rounded-[2px] border border-brand-line px-1.5 py-0.5 text-[10px] text-ink-soft hover:border-brand hover:text-brand"
                  @click="removeChild(group)"
                >
                  <Trash2 :size="10" />删除子样品
                </button>
              </div>
              <div v-if="!group.tests.length" class="px-3 py-3 text-[10px] text-ink-faint">暂无检测项目</div>
              <table v-else class="w-full border-collapse text-left text-[10.5px]">
                <thead>
                  <tr class="border-b border-[#F1EDE8] text-[9.5px] text-ink-faint">
                    <th class="px-3 py-1.5 font-medium">itemId</th>
                    <th class="px-3 py-1.5 font-medium">项目名称</th>
                    <th class="px-3 py-1.5 font-medium">检验依据</th>
                    <th class="px-3 py-1.5 font-medium">结果单位</th>
                    <th class="px-3 py-1.5 font-medium">操作</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="test in group.tests" :key="String(test.testId)" class="border-b border-[#F1EDE8] last:border-0">
                    <td class="px-3 py-1.5 font-mono text-[10px] text-ink">{{ test.itemId || '—' }}</td>
                    <td class="px-3 py-1.5 text-ink">{{ test.itemName || '—' }}</td>
                    <td class="px-3 py-1.5 text-ink-soft">{{ test.testRule || '—' }}</td>
                    <td class="px-3 py-1.5 text-ink-soft">{{ test.testValueUnit || '—' }}</td>
                    <td class="px-3 py-1.5">
                      <button class="p-1 text-ink-faint hover:text-brand" title="删除项目" @click="removeTest(test)">
                        <Trash2 :size="12" />
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>

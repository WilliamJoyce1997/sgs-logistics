<script setup lang="ts">
import {enterpriseClient} from '../../api/enterprise'
const matchOpen=ref(useRoute().query.match==='1'), matchKeyword=ref(''), matchError=ref('')
type MatchedProduct={id:number;productName:string;sampleSpeci:string;linked:boolean}
const matches=ref<MatchedProduct[]>([])
async function loadMatches(){
 matchError.value=''
 try { matches.value=await enterpriseClient.request<MatchedProduct[]>('/enterprise/product/match?keyword='+encodeURIComponent(matchKeyword.value)) }
 catch(e){matchError.value=(e as Error).message}
}
async function linkProduct(row:MatchedProduct){
 try{
  await enterpriseClient.request('/enterprise/product/link',{method:'POST',body:JSON.stringify({id:row.id})})
  notice.value='已关联院方演示产品'
  matchOpen.value=false
  await loadAll()
 }catch(e){matchError.value=(e as Error).message}
}

import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  Eye,
  Package,
  Paperclip,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2
} from '@lucide/vue'
import BaseModal from '../../components/quote/BaseModal.vue'
import CategoryTreeSelect from '../../components/CategoryTreeSelect.vue'
import ProductAttachmentPanel from './components/ProductAttachmentPanel.vue'
import RegionCascader from '../../components/quote/RegionCascader.vue'
import { loadRegions, type RegionNode } from '../../data/region'
import {
  enterpriseDictApi,
  enterpriseProductApi,
  enterpriseProductCategoryApi,
  type DictOption,
  type Product,
  type ProductCategory,
  type ProductCategoryOption,
  type ProductOptions,
  type ProductSavePayload,
  type ProductStats
} from '../../api/enterprise'
import { useEnterpriseAuth } from '../../composables/useEnterpriseAuth'

const route = useRoute()
const router = useRouter()
const { can } = useEnterpriseAuth()

const canAdd = computed(() => can('enterprise:product:add'))
const canEdit = computed(() => can('enterprise:product:edit'))
const canRemove = computed(() => can('enterprise:product:remove'))
const canAttachmentList = computed(() => can('enterprise:productAttachment:list'))
const canAttachmentUpload = computed(() => can('enterprise:productAttachment:upload'))
const canAttachmentRemove = computed(() => can('enterprise:productAttachment:remove'))

const stats = ref<ProductStats>({ total: 0, categorized: 0, withManufacturer: 0, attachmentTotal: 0 })
const list = ref<Product[]>([])
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(10)
const loading = ref(false)
const error = ref('')
const notice = ref('')
const filters = reactive({
  keyword: '',
  categoryId: '' as number | string | ''
})

const options = ref<ProductOptions>({ categories: [], orgName: null })
const categoryTree = ref<ProductCategory[]>([])
const packTypeOptions = ref<DictOption[]>([])
const shapeOptions = ref<DictOption[]>([])
const saveWayOptions = ref<DictOption[]>([])
const sampleTypeOptions = ref<DictOption[]>([])
const regionOptions = ref<RegionNode[]>([])

const categoryRows = computed<ProductCategoryOption[]>(() => options.value.categories)

interface ProductCategorySelectItem {
  id: number | string
  parentId: number | string
  categoryName: string
  level: number
  status: string
  leaf: boolean
}

/** 新增/编辑产品的类别选择：仅末级可选 */
const productCategoryFlat = computed<ProductCategorySelectItem[]>(() => {
  const result: ProductCategorySelectItem[] = []
  const walk = (nodes: ProductCategory[]) => {
    for (const node of nodes) {
      result.push({
        id: node.id,
        parentId: node.parentId ?? 0,
        categoryName: node.categoryName,
        level: node.level ?? 1,
        status: '0',
        leaf: node.leaf || !node.children?.length
      })
      if (node.children?.length) walk(node.children)
    }
  }
  walk(categoryTree.value)
  return result
})

const hasLeafCategory = computed(() => productCategoryFlat.value.some((item) => item.leaf))
const totalPages = computed(() => Math.max(Math.ceil(total.value / pageSize.value), 1))

function indent(name: string, level: number) {
  return `${'　'.repeat(Math.max(level - 1, 0))}${name}`
}

function uniqueOptions(items: DictOption[]): DictOption[] {
  return [...new Map(items.map((item) => [item.value, item])).values()]
}

async function loadStats() {
  try {
    stats.value = await enterpriseProductApi.stats()
  } catch (err) {
    error.value = err instanceof Error ? err.message : '加载产品统计失败'
  }
}

async function loadList() {
  loading.value = true
  error.value = ''
  try {
    const data = await enterpriseProductApi.page({
      pageNum: pageNum.value,
      pageSize: pageSize.value,
      keyword: filters.keyword.trim() || undefined,
      categoryId: filters.categoryId || undefined,
      includeSubCategory: true
    })
    list.value = data.list
    total.value = data.total
  } catch (err) {
    error.value = err instanceof Error ? err.message : '加载产品列表失败'
  } finally {
    loading.value = false
  }
}

async function loadDictOptions() {
  const [packs, shapes, saveWays, sampleTypes] = await Promise.allSettled([
    enterpriseDictApi.list('societySamplePackType'),
    enterpriseDictApi.list('sampleShape'),
    enterpriseDictApi.list('sampleSaveWay'),
    enterpriseDictApi.list('sampleType')
  ])
  if (packs.status === 'fulfilled') {
    packTypeOptions.value = uniqueOptions(packs.value)
  }
  if (shapes.status === 'fulfilled') {
    shapeOptions.value = uniqueOptions(shapes.value)
  }
  if (saveWays.status === 'fulfilled') {
    saveWayOptions.value = uniqueOptions(saveWays.value)
  }
  if (sampleTypes.status === 'fulfilled') {
    sampleTypeOptions.value = uniqueOptions(sampleTypes.value)
  }
}

async function loadMeta() {
  // 字典与地区数据独立加载，避免产品类别/选项接口异常时下拉框一起为空
  void loadDictOptions()
  void loadRegions()
    .then((regions) => {
      regionOptions.value = regions
    })
    .catch((err) => {
      error.value = err instanceof Error ? err.message : '加载地区数据失败'
    })
  try {
    const [productOptions, tree] = await Promise.all([
      enterpriseProductApi.options(),
      enterpriseProductCategoryApi.tree()
    ])
    options.value = productOptions
    categoryTree.value = tree
  } catch (err) {
    error.value = err instanceof Error ? err.message : '加载产品选项失败'
  }
}

async function loadAll() {
  await Promise.all([loadList(), loadStats()])
}

function search() {
  pageNum.value = 1
  void loadList()
}

function resetFilters() {
  filters.keyword = ''
  filters.categoryId = ''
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

function gotoCategory() {
  void router.push('/enterprise/product-category')
}

/* ---------------- 产品新增/编辑 ---------------- */

const formOpen = ref(false)
const formError = ref('')
const saving = ref(false)
const editingId = ref<number | string | null>(null)
const form = reactive({
  sampleName: '',
  categoryId: '' as number | string | '',
  qualityGrade: '',
  spotPackType: '',
  sampleSpeci: '',
  sampleAmountUnit: '',
  sampleShape: '',
  sampleSaveWay: '',
  sampleType: '',
  sampleSource: '',
  needAptitude: '',
  productComName: '',
  productLinker: '',
  productPhone: '',
  productBusiNum: '',
  productComProvince: '',
  productComCity: '',
  productComRegion: '',
  productComAddress: '',
  productPostcode: '',
  spotedComTown: '',
  customerName: ''
})

const dialogTitle = computed(() => (editingId.value ? '编辑产品' : '新增产品'))

/** RegionCascader 使用「省/市/区」路径，提交时仍拆成三个字段。 */
const regionPath = computed<string[]>({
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

function resetForm() {
  editingId.value = null
  form.sampleName = ''
  form.categoryId = ''
  form.qualityGrade = ''
  form.spotPackType = packTypeOptions.value[0]?.value || ''
  form.sampleSpeci = ''
  form.sampleAmountUnit = '份'
  form.sampleShape = shapeOptions.value[0]?.value || ''
  form.sampleSaveWay = saveWayOptions.value[0]?.value || ''
  form.sampleType = ''
  form.sampleSource = ''
  form.needAptitude = ''
  form.productComName = options.value.orgName || ''
  form.productLinker = ''
  form.productPhone = ''
  form.productBusiNum = ''
  form.productComProvince = ''
  form.productComCity = ''
  form.productComRegion = ''
  form.productComAddress = ''
  form.productPostcode = ''
  form.spotedComTown = ''
  form.customerName = ''
  formError.value = ''
}

function openCreate() {
  resetForm()
  formOpen.value = true
}

function openEdit(product: Product) {
  resetForm()
  editingId.value = product.id
  form.sampleName = product.sampleName
  form.categoryId = product.categoryId ?? ''
  form.qualityGrade = product.qualityGrade || ''
  form.spotPackType = product.spotPackType || ''
  form.sampleSpeci = product.sampleSpeci || ''
  form.sampleAmountUnit = product.sampleAmountUnit || ''
  form.sampleShape = product.sampleShape || ''
  form.sampleSaveWay = product.sampleSaveWay || ''
  form.sampleType = product.sampleType || ''
  form.sampleSource = product.sampleSource || ''
  form.needAptitude = product.needAptitude || ''
  form.productComName = product.productComName || ''
  form.productLinker = product.productLinker || ''
  form.productPhone = product.productPhone || ''
  form.productBusiNum = product.productBusiNum || ''
  form.productComProvince = product.productComProvince || ''
  form.productComCity = product.productComCity || ''
  form.productComRegion = product.productComRegion || ''
  form.productComAddress = product.productComAddress || ''
  form.productPostcode = product.productPostcode || ''
  form.spotedComTown = product.spotedComTown || ''
  form.customerName = product.customerName || ''
  formOpen.value = true
}

async function submit() {
  formError.value = ''
  if (!form.sampleName.trim()) {
    formError.value = '请填写产品名称'
    return
  }
  const payload: ProductSavePayload = {
    id: editingId.value ?? undefined,
    sampleName: form.sampleName.trim(),
    categoryId: form.categoryId || null,
    qualityGrade: form.qualityGrade.trim() || null,
    spotPackType: form.spotPackType || null,
    sampleSpeci: form.sampleSpeci.trim() || null,
    sampleAmountUnit: form.sampleAmountUnit.trim() || null,
    sampleShape: form.sampleShape || null,
    sampleSaveWay: form.sampleSaveWay || null,
    sampleType: form.sampleType.trim() || null,
    sampleSource: form.sampleSource.trim() || null,
    needAptitude: form.needAptitude.trim() || null,
    productComName: form.productComName.trim() || null,
    productLinker: form.productLinker.trim() || null,
    productPhone: form.productPhone.trim() || null,
    productBusiNum: form.productBusiNum.trim() || null,
    productComProvince: form.productComProvince.trim() || null,
    productComCity: form.productComCity.trim() || null,
    productComRegion: form.productComRegion.trim() || null,
    productComAddress: form.productComAddress.trim() || null,
    productPostcode: form.productPostcode.trim() || null,
    spotedComTown: form.spotedComTown.trim() || null,
    customerName: form.customerName.trim() || null
  }
  saving.value = true
  try {
    if (editingId.value) {
      await enterpriseProductApi.update(payload)
      notice.value = '产品已更新'
    } else {
      await enterpriseProductApi.create(payload)
      notice.value = '产品已创建'
    }
    formOpen.value = false
    await loadAll()
  } catch (err) {
    formError.value = err instanceof Error ? err.message : '保存失败'
  } finally {
    saving.value = false
  }
}

async function remove(product: Product) {
  if (!window.confirm(`确定删除产品「${product.sampleName}」？`)) return
  try {
    await enterpriseProductApi.remove(product.id)
    notice.value = '产品已删除'
    if (detailProduct.value && String(detailProduct.value.id) === String(product.id)) {
      closeDetail()
    }
    await loadAll()
  } catch (err) {
    error.value = err instanceof Error ? err.message : '删除失败'
  }
}

/* ---------------- 产品详情 ---------------- */

type DetailTab = 'base' | 'attachment'

const detailOpen = ref(false)
const detailProduct = ref<Product | null>(null)
const detailLoading = ref(false)
const activeTab = ref<DetailTab>('base')

async function openDetail(product: Product, tab: DetailTab = 'base') {
  detailProduct.value = product
  activeTab.value = tab
  detailOpen.value = true
  await reloadDetail()
}

async function reloadDetail() {
  if (!detailProduct.value) return
  detailLoading.value = true
  try {
    detailProduct.value = await enterpriseProductApi.detail(detailProduct.value.id)
  } catch (err) {
    error.value = err instanceof Error ? err.message : '加载产品详情失败'
  } finally {
    detailLoading.value = false
  }
}

function closeDetail() {
  detailOpen.value = false
  detailProduct.value = null
  activeTab.value = 'base'
}

async function onChildChanged() {
  await Promise.all([reloadDetail(), loadList(), loadStats()])
}

onMounted(async () => {
  const initialCategory = route.query.categoryId
  if (initialCategory) {
    filters.categoryId = String(initialCategory)
  }
  await Promise.all([loadMeta(), loadAll()])
})
</script>

<template>
  <div class="space-y-4">
    <section class="rounded-card border border-brand-line bg-white p-4 shadow-card sm:p-5">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 class="font-serif text-[18px] font-bold text-ink">产品信息</h1>
          <p class="mt-1 text-[10.5px] text-ink-faint">
            维护企业产品档案，字段与 LIMS 产品信息一致；附件在产品详情中维护。
          </p>
        </div>
        <div class="flex items-center gap-2">
          <button
            class="flex items-center gap-1 rounded-[3px] border border-brand-line px-3 py-1.5 text-[11px] text-ink-soft transition hover:border-brand hover:text-brand"
            :disabled="loading"
            @click="loadAll"
          >
            <RefreshCw :size="12" />刷新
          </button>
          <button
            v-if="canAdd"
            class="flex items-center gap-1 rounded-[3px] bg-brand px-3 py-1.5 text-[11px] font-medium text-white transition hover:bg-brand/90 disabled:opacity-50"
            :disabled="!hasLeafCategory"
            :title="hasLeafCategory ? '' : '请先维护产品类别'"
            @click="openCreate"
          >
            <Plus :size="13" />新增产品
          </button>
          <button class="rounded-sm border border-brand-line px-3 py-1 text-xs text-brand" @click="matchOpen=true;loadMatches()">匹配院方产品</button>
          <BaseModal :open="matchOpen" title="匹配院方产品" @close="matchOpen=false">
            <div class="space-y-2 p-3 text-xs">
             <input v-model="matchKeyword" placeholder="产品名称或规格" class="border border-brand-line p-2" @keyup.enter="loadMatches">
             <button class="ml-2 text-brand" @click="loadMatches">查询</button>
             <p v-if="matchError" role="alert">{{matchError}}</p>
             <p v-if="!matches.length">暂无匹配产品</p>
             <div v-for="row in matches" :key="row.id" class="flex justify-between border-b border-brand-line p-2">
               <span>{{row.productName}} · {{row.sampleSpeci}}</span>
               <button :disabled="row.linked" class="text-brand" @click="linkProduct(row)">{{row.linked?'已关联':'关联产品'}}</button>
             </div>
             <button class="bg-brand px-3 py-2 text-white" @click="matchOpen=false;openCreate()">新增送检产品</button>
            </div>
          </BaseModal>
        </div>
      </div>

      <div class="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div class="rounded-[3px] border border-brand-line bg-[#FCFAF8] px-3 py-2.5">
          <p class="text-[9.5px] text-ink-faint">产品总数</p>
          <p class="mt-0.5 font-serif text-[19px] font-bold text-ink">{{ stats.total }}</p>
        </div>
        <div class="rounded-[3px] border border-brand-line bg-[#FCFAF8] px-3 py-2.5">
          <p class="text-[9.5px] text-ink-faint">已分类</p>
          <p class="mt-0.5 font-serif text-[19px] font-bold text-[#3F7A4B]">{{ stats.categorized }}</p>
        </div>
        <div class="rounded-[3px] border border-brand-line bg-[#FCFAF8] px-3 py-2.5">
          <p class="text-[9.5px] text-ink-faint">已填生产企业</p>
          <p class="mt-0.5 font-serif text-[19px] font-bold text-ink-soft">{{ stats.withManufacturer }}</p>
        </div>
        <div class="rounded-[3px] border border-brand-line bg-[#FCFAF8] px-3 py-2.5">
          <p class="text-[9.5px] text-ink-faint">附件数</p>
          <p class="mt-0.5 font-serif text-[19px] font-bold text-brand">{{ stats.attachmentTotal }}</p>
        </div>
      </div>

      <p
        v-if="!hasLeafCategory"
        class="mt-3 rounded-[3px] border border-gold/40 bg-[#FBF7F0] px-3 py-2 text-[10.5px] text-[#8A6A3B]"
      >
        还没有可用的末级产品类别，请到
        <button class="font-medium text-brand underline" @click="gotoCategory">产品类别</button>
        页查看；如需调整分类，请联系平台维护人员在 LIMS 中处理。
      </p>
      <p v-if="error" class="mt-3 rounded-[3px] border border-brand/30 bg-brand-soft px-3 py-2 text-[10.5px] text-brand">{{ error }}</p>
      <p v-if="notice" class="mt-3 rounded-[3px] border border-gold/40 bg-[#FBF7F0] px-3 py-2 text-[10.5px] text-[#8A6A3B]">{{ notice }}</p>
    </section>

    <section class="overflow-hidden rounded-card border border-brand-line bg-white shadow-card">
      <div class="flex flex-wrap items-end gap-2 border-b border-brand-line px-4 py-3">
        <label class="flex flex-col gap-1">
          <span class="text-[9.5px] text-ink-faint">关键字</span>
          <div class="flex items-center gap-1 rounded-[3px] border border-brand-line px-2 py-1.5">
            <Search :size="12" class="text-ink-faint" />
            <input
              v-model="filters.keyword"
              class="w-[200px] bg-transparent text-[11px] outline-none"
              placeholder="名称 / 规格 / 生产企业 / 许可证"
              @keyup.enter="search"
            />
          </div>
        </label>
        <label class="flex flex-col gap-1">
          <span class="text-[9.5px] text-ink-faint">产品类别</span>
          <select
            v-model="filters.categoryId"
            class="w-[200px] rounded-[3px] border border-brand-line bg-white px-2 py-1.5 text-[11px] outline-none focus:border-brand"
          >
            <option value="">全部类别</option>
            <option v-for="row in categoryRows" :key="row.id" :value="row.id">
              {{ indent(row.categoryName, row.level) }}
            </option>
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

      <div class="overflow-x-auto">
        <table class="w-full min-w-[1080px] border-collapse text-left">
          <thead>
            <tr class="border-b border-brand-line bg-[#FAF8F6] text-[10px] uppercase tracking-wider text-ink-faint">
              <th class="px-4 py-2.5 font-medium">产品名称</th>
              <th class="px-3 py-2.5 font-medium">类别</th>
              <th class="px-3 py-2.5 font-medium">规格型号</th>
              <th class="px-3 py-2.5 font-medium">质量等级</th>
              <th class="px-3 py-2.5 font-medium">包装 / 形态</th>
              <th class="px-3 py-2.5 font-medium">储存条件</th>
              <th class="px-3 py-2.5 font-medium">生产企业</th>
              <th class="px-3 py-2.5 font-medium">附件</th>
              <th class="px-3 py-2.5 font-medium">更新时间</th>
              <th class="px-4 py-2.5 text-right font-medium">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="10" class="px-4 py-10 text-center text-[11px] text-ink-faint">正在加载产品…</td>
            </tr>
            <tr v-else-if="!list.length">
              <td colspan="10" class="px-4 py-10 text-center text-[11px] text-ink-faint">
                {{ filters.keyword || filters.categoryId ? '没有匹配的产品' : '暂无产品，点击新增产品' }}
              </td>
            </tr>
            <tr
              v-for="product in list"
              v-else
              :key="product.id"
              class="border-b border-[#F1EDE8] text-[11.5px] transition hover:bg-[#FCFAF8]"
            >
              <td class="px-4 py-2.5 font-medium text-ink">{{ product.sampleName }}</td>
              <td class="px-3 py-2.5 text-ink-soft">{{ product.categoryPath || '未分类' }}</td>
              <td class="px-3 py-2.5 text-ink-soft">{{ product.sampleSpeci || '—' }}</td>
              <td class="px-3 py-2.5 text-ink-soft">{{ product.qualityGrade || '—' }}</td>
              <td class="px-3 py-2.5 text-ink-soft">
                {{ [product.spotPackType, product.sampleShape].filter(Boolean).join(' / ') || '—' }}
              </td>
              <td class="px-3 py-2.5 text-ink-soft">{{ product.sampleSaveWay || '—' }}</td>
              <td class="px-3 py-2.5 text-ink-soft">{{ product.productComName || '—' }}</td>
              <td class="px-3 py-2.5">
                <button
                  class="inline-flex items-center gap-1 text-brand hover:underline disabled:text-ink-faint"
                  :disabled="!canAttachmentList"
                  @click="openDetail(product, canAttachmentList ? 'attachment' : 'base')"
                >
                  <Paperclip :size="12" />{{ product.attachmentCount }}
                </button>
              </td>
              <td class="px-3 py-2.5 text-ink-soft">{{ product.updateTime || '—' }}</td>
              <td class="px-4 py-2.5">
                <div class="flex items-center justify-end gap-1">
                  <button
                    class="rounded-[2px] p-1 text-ink-faint hover:bg-brand-soft hover:text-brand"
                    title="详情"
                    @click="openDetail(product)"
                  >
                    <Eye :size="13" />
                  </button>
                  <button
                    v-if="canEdit"
                    class="rounded-[2px] p-1 text-ink-faint hover:bg-brand-soft hover:text-brand"
                    title="编辑"
                    @click="openEdit(product)"
                  >
                    <Pencil :size="13" />
                  </button>
                  <button
                    v-if="canRemove"
                    class="rounded-[2px] p-1 text-ink-faint hover:bg-brand-soft hover:text-brand"
                    title="删除"
                    @click="remove(product)"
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

    <BaseModal v-model:open="formOpen" :title="dialogTitle" width="lg">
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label class="block">
          <span class="text-[10px] text-ink-faint">产品名称 *</span>
          <input
            v-model="form.sampleName"
            class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand"
          />
        </label>
        <label class="block">
          <span class="text-[10px] text-ink-faint">产品类别</span>
          <CategoryTreeSelect
            v-model="form.categoryId"
            :categories="productCategoryFlat"
            placeholder="请选择末级类别"
            search-placeholder="搜索产品类别名称"
            empty-text="没有匹配的产品类别"
          />
        </label>
        <label class="block">
          <span class="text-[10px] text-ink-faint">质量等级</span>
          <input
            v-model="form.qualityGrade"
            class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand"
          />
        </label>
        <label class="block">
          <span class="text-[10px] text-ink-faint">包装分类</span>
          <select v-model="form.spotPackType" class="mt-1 w-full rounded-[3px] border border-brand-line bg-white px-2 py-1.5 text-[11px]">
            <option value="">请选择</option>
            <option v-for="item in packTypeOptions" :key="item.value" :value="item.value">{{ item.label }}</option>
          </select>
        </label>
        <label class="block">
          <span class="text-[10px] text-ink-faint">规格型号</span>
          <input
            v-model="form.sampleSpeci"
            class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand"
          />
        </label>
        <label class="block">
          <span class="text-[10px] text-ink-faint">数量单位</span>
          <input
            v-model="form.sampleAmountUnit"
            class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand"
          />
        </label>
        <label class="block">
          <span class="text-[10px] text-ink-faint">样品形态</span>
          <select v-model="form.sampleShape" class="mt-1 w-full rounded-[3px] border border-brand-line bg-white px-2 py-1.5 text-[11px]">
            <option value="">请选择</option>
            <option v-for="item in shapeOptions" :key="item.value" :value="item.value">{{ item.label }}</option>
          </select>
        </label>
        <label class="block">
          <span class="text-[10px] text-ink-faint">储存条件</span>
          <select v-model="form.sampleSaveWay" class="mt-1 w-full rounded-[3px] border border-brand-line bg-white px-2 py-1.5 text-[11px]">
            <option value="">请选择</option>
            <option v-for="item in saveWayOptions" :key="item.value" :value="item.value">{{ item.label }}</option>
          </select>
        </label>

        <div class="col-span-full mt-1 border-t border-brand-line pt-3 text-[10px] font-medium uppercase tracking-wider text-ink-faint">
          样品属性
        </div>
        <label class="block">
          <span class="text-[10px] text-ink-faint">样品类型</span>
          <select v-model="form.sampleType" class="mt-1 w-full rounded-[3px] border border-brand-line bg-white px-2 py-1.5 text-[11px]">
            <option value="">请选择</option>
            <option v-for="item in sampleTypeOptions" :key="item.value" :value="item.value">{{ item.label }}</option>
          </select>
        </label>
        <label class="block">
          <span class="text-[10px] text-ink-faint">样品来源</span>
          <input
            v-model="form.sampleSource"
            class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand"
          />
        </label>
        <label class="block">
          <span class="text-[10px] text-ink-faint">所需资质</span>
          <input
            v-model="form.needAptitude"
            class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand"
          />
        </label>
        <label class="block">
          <span class="text-[10px] text-ink-faint">客户名称</span>
          <input
            v-model="form.customerName"
            class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand"
          />
        </label>

        <div class="col-span-full mt-1 border-t border-brand-line pt-3 text-[10px] font-medium uppercase tracking-wider text-ink-faint">
          生产企业
        </div>
        <label class="block">
          <span class="text-[10px] text-ink-faint">生产企业名称</span>
          <input
            v-model="form.productComName"
            class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand"
          />
        </label>
        <label class="block">
          <span class="text-[10px] text-ink-faint">联系人</span>
          <input
            v-model="form.productLinker"
            class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand"
          />
        </label>
        <label class="block">
          <span class="text-[10px] text-ink-faint">联系电话</span>
          <input
            v-model="form.productPhone"
            class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand"
          />
        </label>
        <label class="block">
          <span class="text-[10px] text-ink-faint">许可证编号</span>
          <input
            v-model="form.productBusiNum"
            class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand"
          />
        </label>
        <div class="col-span-full block">
          <span class="text-[10px] text-ink-faint">所在省 / 市 / 区</span>
          <RegionCascader
            v-model="regionPath"
            :options="regionOptions"
            placeholder="请选择省 / 市 / 区"
            class="mt-1"
          />
        </div>
        <label class="block">
          <span class="text-[10px] text-ink-faint">所在乡镇</span>
          <input
            v-model="form.spotedComTown"
            class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand"
          />
        </label>
        <label class="col-span-full block">
          <span class="text-[10px] text-ink-faint">生产企业地址</span>
          <input
            v-model="form.productComAddress"
            class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand"
          />
        </label>
        <label class="block">
          <span class="text-[10px] text-ink-faint">邮编</span>
          <input
            v-model="form.productPostcode"
            class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand"
          />
        </label>
        <p v-if="formError" class="col-span-full rounded-[3px] bg-brand-soft px-2.5 py-1.5 text-[10.5px] text-brand">
          {{ formError }}
        </p>
      </div>
      <template #footer>
        <div class="flex justify-end gap-2">
          <button
            class="rounded-[3px] border border-brand-line px-3 py-1.5 text-[11px] text-ink-soft hover:border-brand hover:text-brand"
            @click="formOpen = false"
          >
            取消
          </button>
          <button
            class="rounded-[3px] bg-brand px-3 py-1.5 text-[11px] font-medium text-white disabled:opacity-60"
            :disabled="saving"
            @click="submit"
          >
            {{ saving ? '保存中…' : '保存' }}
          </button>
        </div>
      </template>
    </BaseModal>

    <div v-if="detailOpen" class="fixed inset-0 z-50 flex justify-end">
      <div class="absolute inset-0 bg-black/30" @click="closeDetail" />
      <aside class="relative flex h-full w-full max-w-[880px] flex-col bg-white shadow-2xl">
        <header class="flex items-start justify-between gap-3 border-b border-brand-line px-5 py-4">
          <div>
            <div class="flex items-center gap-2">
              <Package :size="15" class="text-brand" />
              <h2 class="font-serif text-[16px] font-bold text-ink">
                {{ detailProduct?.sampleName || '产品详情' }}
              </h2>
            </div>
            <p v-if="detailProduct" class="mt-1 text-[10.5px] text-ink-faint">
              {{ detailProduct.categoryPath || '未分类' }} · {{ detailProduct.sampleSpeci || '未填规格' }}
            </p>
          </div>
          <button class="text-[11px] text-ink-faint hover:text-brand" @click="closeDetail">关闭</button>
        </header>

        <div class="flex items-center gap-1 border-b border-brand-line px-4 py-2">
          <button
            class="rounded-[3px] px-3 py-1.5 text-[11px]"
            :class="activeTab === 'base' ? 'bg-brand-soft font-medium text-brand' : 'text-ink-soft hover:text-brand'"
            @click="activeTab = 'base'"
          >
            基本信息
          </button>
          <button
            v-if="canAttachmentList"
            class="flex items-center gap-1 rounded-[3px] px-3 py-1.5 text-[11px]"
            :class="activeTab === 'attachment' ? 'bg-brand-soft font-medium text-brand' : 'text-ink-soft hover:text-brand'"
            @click="activeTab = 'attachment'"
          >
            <Paperclip :size="12" />附件（{{ detailProduct?.attachmentCount ?? 0 }}）
          </button>
        </div>

        <div class="flex-1 overflow-y-auto px-5 py-4">
          <p v-if="detailLoading" class="py-8 text-center text-[11px] text-ink-faint">正在加载详情…</p>

          <div v-else-if="detailProduct && activeTab === 'base'" class="space-y-4">
            <section>
              <h3 class="mb-2 text-[10px] font-medium uppercase tracking-wider text-ink-faint">产品信息</h3>
              <dl class="grid grid-cols-1 gap-x-4 gap-y-2 text-[11.5px] sm:grid-cols-2">
                <div><dt class="text-[9.5px] text-ink-faint">产品名称</dt><dd class="mt-0.5 text-ink">{{ detailProduct.sampleName }}</dd></div>
                <div><dt class="text-[9.5px] text-ink-faint">产品类别</dt><dd class="mt-0.5 text-ink">{{ detailProduct.categoryPath || '未分类' }}</dd></div>
                <div><dt class="text-[9.5px] text-ink-faint">质量等级</dt><dd class="mt-0.5 text-ink">{{ detailProduct.qualityGrade || '—' }}</dd></div>
                <div><dt class="text-[9.5px] text-ink-faint">包装分类</dt><dd class="mt-0.5 text-ink">{{ detailProduct.spotPackType || '—' }}</dd></div>
                <div><dt class="text-[9.5px] text-ink-faint">规格型号</dt><dd class="mt-0.5 text-ink">{{ detailProduct.sampleSpeci || '—' }}</dd></div>
                <div><dt class="text-[9.5px] text-ink-faint">数量单位</dt><dd class="mt-0.5 text-ink">{{ detailProduct.sampleAmountUnit || '—' }}</dd></div>
                <div><dt class="text-[9.5px] text-ink-faint">样品形态</dt><dd class="mt-0.5 text-ink">{{ detailProduct.sampleShape || '—' }}</dd></div>
                <div><dt class="text-[9.5px] text-ink-faint">储存条件</dt><dd class="mt-0.5 text-ink">{{ detailProduct.sampleSaveWay || '—' }}</dd></div>
              </dl>
            </section>
            <section>
              <h3 class="mb-2 text-[10px] font-medium uppercase tracking-wider text-ink-faint">样品属性</h3>
              <dl class="grid grid-cols-1 gap-x-4 gap-y-2 text-[11.5px] sm:grid-cols-2">
                <div><dt class="text-[9.5px] text-ink-faint">样品类型</dt><dd class="mt-0.5 text-ink">{{ detailProduct.sampleType || '—' }}</dd></div>
                <div><dt class="text-[9.5px] text-ink-faint">样品来源</dt><dd class="mt-0.5 text-ink">{{ detailProduct.sampleSource || '—' }}</dd></div>
                <div><dt class="text-[9.5px] text-ink-faint">所需资质</dt><dd class="mt-0.5 text-ink">{{ detailProduct.needAptitude || '—' }}</dd></div>
                <div><dt class="text-[9.5px] text-ink-faint">客户名称</dt><dd class="mt-0.5 text-ink">{{ detailProduct.customerName || '—' }}</dd></div>
              </dl>
            </section>
            <section>
              <h3 class="mb-2 text-[10px] font-medium uppercase tracking-wider text-ink-faint">生产企业</h3>
              <dl class="grid grid-cols-1 gap-x-4 gap-y-2 text-[11.5px] sm:grid-cols-2">
                <div><dt class="text-[9.5px] text-ink-faint">企业名称</dt><dd class="mt-0.5 text-ink">{{ detailProduct.productComName || '—' }}</dd></div>
                <div><dt class="text-[9.5px] text-ink-faint">联系人</dt><dd class="mt-0.5 text-ink">{{ detailProduct.productLinker || '—' }}</dd></div>
                <div><dt class="text-[9.5px] text-ink-faint">联系电话</dt><dd class="mt-0.5 text-ink">{{ detailProduct.productPhone || '—' }}</dd></div>
                <div><dt class="text-[9.5px] text-ink-faint">许可证编号</dt><dd class="mt-0.5 text-ink">{{ detailProduct.productBusiNum || '—' }}</dd></div>
                <div><dt class="text-[9.5px] text-ink-faint">省 / 市 / 区县</dt><dd class="mt-0.5 text-ink">{{ [detailProduct.productComProvince, detailProduct.productComCity, detailProduct.productComRegion].filter(Boolean).join(' / ') || '—' }}</dd></div>
                <div><dt class="text-[9.5px] text-ink-faint">乡镇</dt><dd class="mt-0.5 text-ink">{{ detailProduct.spotedComTown || '—' }}</dd></div>
                <div class="sm:col-span-2"><dt class="text-[9.5px] text-ink-faint">地址</dt><dd class="mt-0.5 text-ink">{{ detailProduct.productComAddress || '—' }}</dd></div>
                <div><dt class="text-[9.5px] text-ink-faint">邮编</dt><dd class="mt-0.5 text-ink">{{ detailProduct.productPostcode || '—' }}</dd></div>
                <div><dt class="text-[9.5px] text-ink-faint">更新时间</dt><dd class="mt-0.5 text-ink">{{ detailProduct.updateTime || '—' }}</dd></div>
              </dl>
            </section>
          </div>

          <ProductAttachmentPanel
            v-else-if="detailProduct && activeTab === 'attachment' && canAttachmentList"
            :key="`attachment-${detailProduct.id}`"
            :product-id="detailProduct.id"
            :can-upload="canAttachmentUpload"
            :can-remove="canAttachmentRemove"
            @changed="onChildChanged"
          />
        </div>
      </aside>
    </div>
  </div>
</template>

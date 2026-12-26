<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ChevronRight,
  ChevronDown,
  ShoppingCart,
  MessageCircle,
  Search,
  ArrowRight,
  FileText,
  FlaskConical,
  CheckCircle2
} from '@lucide/vue'
import AppLink from '../components/AppLink.vue'
import CtaBand from '../components/CtaBand.vue'
import { contentApi } from '../api/content'
import type { ApiProduct } from '../api/content'
import { mallProducts, productProfiles } from '../data/catalog'
import type { MallProduct } from '../data/catalog'
import testingLab from '../assets/img/testing-lab.jpg'
import InspectionQuote from '../components/InspectionQuote.vue'
import type { QuoteInput, Quote } from '../api/demo'
import { useCart } from '../composables/useCart'

const route = useRoute()
const router = useRouter()
const { addItem } = useCart()
const productId = computed(() => Number(route.params.id))
const apiProduct = ref<ApiProduct | null>(null)

function mapProduct(row: ApiProduct): MallProduct {
  return {
    id: row.id,
    name: row.productName || '',
    desc: row.description || '',
    price: Number(row.price ?? 0),
    unit: row.unit || '样',
    sales: row.salesText || '',
    tag: row.categoryName || '检测服务',
    badge: row.badge || undefined,
    image: row.cover || testingLab,
    category: row.categoryName || '检测服务',
    cycle: '3-5 个工作日',
    standard: 'GB / ISO / EN'
  }
}

/** 接口详情优先，未命中或失败时回退静态索引 */
const product = computed<MallProduct | null>(() => {
  if (apiProduct.value) return mapProduct(apiProduct.value)
  const fallback: MallProduct | undefined = mallProducts[productId.value]
  return fallback ?? null
})
const profile = computed(() => productProfiles[product.value?.category || ''] ?? productProfiles['化学环保'])
const detailHtml = computed(() => (apiProduct.value?.detailHtml || '').trim())

// 购买份数
const thumbs = ref(
  [product.value?.image, product.value?.image, product.value?.image].filter(Boolean) as string[]
)
const currentImage = ref(product.value?.image)

// 规格分组中文名 → 页面字段
async function loadProduct() {
  const id = productId.value
  apiProduct.value = null
  if (!Number.isFinite(id)) return
  try {
    const data = await contentApi.productDetail(id)
    if (data && data.id != null) {
      apiProduct.value = data
      const mapped = mapProduct(data)
      if (mapped.image) {
        currentImage.value = mapped.image
        thumbs.value = [mapped.image, mapped.image, mapped.image]
      }
    }
  } catch {
    apiProduct.value = null
  }
}

onMounted(loadProduct)
watch(productId, loadProduct)

const currentQuote=ref<Quote|null>(null)
const quoteInput=ref<QuoteInput>()
const cartFeedback=ref('')
function updateQuote(input:QuoteInput,result:Quote|null){
  quoteInput.value=input
  currentQuote.value=result
}
function addToCart(redirect=false){
  if(!product.value||!quoteInput.value||!currentQuote.value)return
  addItem(product.value,quoteInput.value.quantity,[],undefined,quoteInput.value)
  if(redirect) void router.push('/cart')
  else cartFeedback.value='已加入购物车'
}
// Tab
const activeTab = ref<'service' | 'info'>('service')

// FAQ
const faqs = computed(() => [
  {
    q: '如何确认我的产品需要哪些检测项目？',
    a: `可以先根据产品类别与目标市场初步选择。${product.value?.name ?? '该服务'}通常依据 ${product.value?.standard ?? '相关标准'} 执行，我院顾问会结合用途与客户要求进一步确认项目清单。`
  },
  {
    q: '服务周期与报告形式如何？',
    a: `常规周期为 ${product.value?.cycle ?? '3-5 个工作日'}，遇到复杂项目或需复测时会提前沟通。报告默认为中英文版本，可用于平台审核与贸易使用。`
  },
  {
    q: '是否支持加急与定制？',
    a: '支持。可在提交需求时说明期望周期与样品情况，我院将评估加急可行性并给出对应方案与费用。'
  }
])
const activeFaq = ref(-1)

// 相关推荐
const relatedProducts = computed(() =>
  mallProducts.filter(p => p.id !== product.value?.id && p.category === product.value?.category).slice(0, 4)
)
</script>

<template>
  <div v-if="product">
    <!-- 面包屑 -->
    <div class="border-b border-[#EDE9E4] bg-white">
      <div class="site-container flex items-center gap-1.5 py-3 text-[10.5px] text-ink-faint">
        <AppLink href="/" class="hover:text-brand">首页</AppLink>
        <ChevronRight :size="11" />
        <AppLink href="/mall" class="hover:text-brand">检测超市</AppLink>
        <ChevronRight :size="11" />
        <span class="text-ink">{{ product.name }}</span>
      </div>
    </div>

    <!-- 商品主信息区 -->
    <section class="bg-white py-6 lg:py-8">
      <div class="site-container">
        <div class="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:gap-10">
          <!-- 左侧：商品图 -->
          <div>
            <div class="relative overflow-hidden border border-[#ECE9E4] bg-white">
              <img :src="currentImage || product.image" :alt="product.name" class="h-[380px] w-full object-cover lg:h-[440px]" />
              <!-- 橙色标题条 -->
              <div class="absolute bottom-0 left-0 right-0 bg-gradient-to-r from-brand to-brand-dark px-4 py-3">
                <p class="text-[13px] font-medium text-white">{{ product.name }}</p>
              </div>
              <!-- 标签角标 -->
              <span v-if="product.badge" class="absolute left-3 top-3 rounded-sm bg-gold px-2 py-0.5 text-[10px] font-medium text-white">
                {{ product.badge }}
              </span>
            </div>
            <!-- 缩略图 -->
            <div class="mt-3 flex gap-2">
              <button
                v-for="(thumb, i) in thumbs"
                :key="i"
                class="h-16 w-20 overflow-hidden border transition"
                :class="currentImage === thumb ? 'border-brand' : 'border-[#ECE9E4] hover:border-brand/40'"
                @click="currentImage = thumb"
              >
                <img :src="thumb" :alt="''" class="h-full w-full object-cover" />
              </button>
            </div>
          </div>

          <!-- 右侧：商品信息 -->
          <div class="min-w-0">
            <!-- 标题 -->
            <h1 class="font-serif text-[22px] font-bold leading-snug text-ink">{{ product.name }}</h1>
            <p class="mt-1 text-[11.5px] leading-6 text-ink-soft">{{ product.desc }}</p>

            <InspectionQuote v-if="apiProduct" :key="productId" class="mt-4"
              :business="apiProduct.businessType || 'quality'" :product-id="productId"
              :recommended="apiProduct.packages" :item-filter="apiProduct.inspectionIds" @change="updateQuote"/>
            <!-- 操作按钮 -->
            <div class="mt-5 flex flex-wrap items-center gap-3">
              <button class="flex items-center gap-2 bg-brand px-8 py-3 text-[13px] font-semibold text-white transition hover:bg-brand-dark" :disabled="!currentQuote" @click="addToCart(true)">
                立即下单
                <ArrowRight :size="14" />
              </button>
              <button class="flex items-center gap-2 border border-brand bg-white px-6 py-3 text-[12.5px] text-brand transition hover:bg-brand-soft" :disabled="!currentQuote" @click="addToCart()">
                <ShoppingCart :size="14" />加入购物车
              </button>
              <AppLink href="/quote" class="flex items-center gap-2 border border-[#E7E3DE] px-5 py-3 text-[12px] text-ink-soft transition hover:border-brand/40 hover:text-brand">
                <MessageCircle :size="14" />价格查询
              </AppLink>
              <span v-if="cartFeedback" class="flex items-center gap-1 text-[10.5px] text-green-700">
                <CheckCircle2 :size="12" />{{ cartFeedback }}
                <AppLink href="/cart" class="text-brand hover:underline">去购物车</AppLink>
              </span>
              
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Tab 内容区 -->
    <section class="bg-[#F4F3F1] pb-16">
      <div class="site-container">
        <!-- Tab 切换 -->
        <div class="mb-0 border-b border-[#EDE9E4] bg-white">
          <div class="flex items-center gap-1 px-6">
            <button
              class="relative px-5 py-3.5 text-[13px] transition"
              :class="activeTab === 'service' ? 'font-semibold text-brand' : 'text-ink-soft hover:text-ink'"
              @click="activeTab = 'service'"
            >
              服务介绍
              <span v-if="activeTab === 'service'" class="absolute inset-x-3 bottom-0 h-[2px] bg-brand" />
            </button>
            <button
              class="relative px-5 py-3.5 text-[13px] transition"
              :class="activeTab === 'info' ? 'font-semibold text-brand' : 'text-ink-soft hover:text-ink'"
              @click="activeTab = 'info'"
            >
              产品信息
              <span v-if="activeTab === 'info'" class="absolute inset-x-3 bottom-0 h-[2px] bg-brand" />
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 gap-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start">
          <!-- 左侧边栏 -->
          <aside class="lg:sticky lg:top-[100px]">
            <!-- 服务搜索 -->
            <div class="border border-[#ECE9E4] bg-white p-4">
              <p class="mb-3 text-[12px] font-medium text-ink">服务搜索</p>
              <div class="flex items-center gap-2 border border-[#E7E3DE] px-3 py-1.5">
                <Search :size="13" class="text-ink-faint" />
                <input type="text" placeholder="搜索检测服务" class="h-6 w-full border-0 bg-transparent text-[11px] outline-none" />
              </div>
            </div>

            <!-- 服务类别 -->
            <div class="mt-3 border border-[#ECE9E4] bg-white p-4">
              <p class="mb-3 text-[12px] font-medium text-ink">服务类别</p>
              <ul class="space-y-2">
                <li v-for="cat in ['检测服务', '培训服务', '认证审核', '咨询服务']" :key="cat">
                  <button
                    class="flex w-full items-center justify-between text-[11.5px] text-ink-soft transition hover:text-brand"
                    :class="cat === product.category ? 'text-brand font-medium' : ''"
                  >
                    <span>{{ cat }}</span>
                    <ChevronRight :size="11" />
                  </button>
                </li>
              </ul>
            </div>

            <!-- 热门推荐 -->
            <div class="mt-3 border border-[#ECE9E4] bg-white p-4">
              <p class="mb-3 text-[12px] font-medium text-ink">热门推荐</p>
              <div class="space-y-3">
                <AppLink
                  v-for="item in mallProducts.filter(p => p.sales.includes('9999')).slice(0, 4)"
                  :key="item.id"
                  :href="`/product/${item.id}`"
                  class="group flex items-center gap-2 border-b border-[#F0EDE9] pb-3 last:border-b-0 last:pb-0"
                >
                  <img :src="item.image" :alt="item.name" class="h-10 w-12 shrink-0 object-cover" />
                  <div class="min-w-0 flex-1">
                    <p class="truncate text-[10.5px] text-ink group-hover:text-brand">{{ item.name }}</p>
                    <p class="mt-0.5 text-[10px] text-brand">¥{{ item.price }} 起</p>
                  </div>
                </AppLink>
              </div>
            </div>
          </aside>

          <!-- 主内容 -->
          <div class="border border-[#ECE9E4] bg-white p-6 lg:p-8">
            <!-- 服务介绍 Tab -->
            <template v-if="activeTab === 'service'">
              <!-- 线上特惠图 -->
              <div class="relative mb-6 overflow-hidden border border-[#ECE9E4]">
                <img :src="product.image" :alt="product.name" class="h-56 w-full object-cover lg:h-64" />
                <span class="absolute left-4 top-4 rounded-sm bg-brand px-3 py-1 text-[11px] font-medium text-white">线上特惠</span>
                <div class="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                  <p class="text-[14px] font-bold text-white">{{ product.name }}</p>
                  <p class="mt-1 text-[11px] text-white/80">{{ product.desc }}</p>
                </div>
              </div>

              <!-- 接口富文本详情 -->
              <div v-if="detailHtml" class="mb-8 text-[12px] leading-7 text-ink-soft [&>p+p]:mt-3 [&_img]:my-3 [&_img]:w-full [&_h2]:mt-5 [&_h2]:font-serif [&_h2]:text-[16px] [&_h2]:font-bold [&_h2]:text-ink [&_h3]:mt-4 [&_h3]:font-serif [&_h3]:text-[14px] [&_h3]:font-bold [&_h3]:text-ink [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-5">
                <div v-html="detailHtml" />
              </div>

              <!-- 服务概览 -->
              <div class="mb-8">
                <h3 class="mb-3 flex items-center gap-2 font-serif text-[16px] font-bold text-ink">
                  <span class="h-4 w-[3px] bg-brand" />服务概览
                </h3>
                <p class="text-[12px] leading-7 text-ink-soft">{{ profile.overview }}</p>
              </div>

              <!-- 适用标准 + 服务周期 -->
              <div class="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div class="rounded-card border border-brand-line bg-brand-soft/40 p-4">
                  <p class="text-[9.5px] tracking-wider text-ink-faint">适用标准</p>
                  <p class="mt-1.5 text-[11px] font-medium text-ink">{{ product.standard }}</p>
                </div>
                <div class="rounded-card border border-brand-line bg-brand-soft/40 p-4">
                  <p class="text-[9.5px] tracking-wider text-ink-faint">服务周期</p>
                  <p class="mt-1.5 text-[11px] font-medium text-ink">{{ product.cycle }}</p>
                </div>
                <div class="rounded-card border border-brand-line bg-brand-soft/40 p-4">
                  <p class="text-[9.5px] tracking-wider text-ink-faint">报告语言</p>
                  <p class="mt-1.5 text-[11px] font-medium text-ink">中文 / 英文 / 双语</p>
                </div>
              </div>

              <!-- 适用产品 + 检测项目 -->
              <div class="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div class="rounded-card border border-brand-line p-5">
                  <p class="font-serif text-[14px] font-bold text-ink">适用产品范围</p>
                  <ul class="mt-3 space-y-2">
                    <li v-for="scope in profile.scope" :key="scope" class="flex items-center gap-2 text-[11.5px] text-ink-soft">
                      <span class="h-[3px] w-[3px] bg-brand/50" />{{ scope }}
                    </li>
                  </ul>
                </div>
                <div class="rounded-card border border-brand-line p-5">
                  <p class="font-serif text-[14px] font-bold text-ink">核心检测项目</p>
                  <div class="mt-3 space-y-2">
                    <div v-for="item in profile.items" :key="item" class="flex items-start gap-2 text-[11px] leading-5 text-ink-soft">
                      <CheckCircle2 :size="12" class="mt-0.5 shrink-0 text-brand/60" />{{ item }}
                    </div>
                  </div>
                </div>
              </div>

              <!-- 服务流程 -->
              <div class="mb-8">
                <h3 class="mb-4 flex items-center gap-2 font-serif text-[16px] font-bold text-ink">
                  <span class="h-4 w-[3px] bg-brand" />服务流程
                </h3>
                <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div v-for="(step, i) in [
                    { title: '提交需求', desc: '填写产品信息、样品数量与目标市场。' },
                    { title: '确认方案与报价', desc: '顾问确认项目、周期与费用并安排样品。' },
                    { title: '执行检测', desc: '实验室按标准测试，异常项目及时沟通。' },
                    { title: '报告交付', desc: '出具报告，提供结果解读与后续建议。' }
                  ]" :key="step.title" class="flex gap-3 rounded-card border border-brand-line p-4">
                    <span class="font-serif text-[22px] font-bold leading-none text-brand/20">{{ String(i + 1).padStart(2, '0') }}</span>
                    <div>
                      <p class="font-serif text-[12.5px] font-bold text-ink">{{ step.title }}</p>
                      <p class="mt-1 text-[10.5px] leading-5 text-ink-soft">{{ step.desc }}</p>
                    </div>
                  </div>
                </div>
              </div>

              <!-- FAQ -->
              <div>
                <h3 class="mb-4 flex items-center gap-2 font-serif text-[16px] font-bold text-ink">
                  <span class="h-4 w-[3px] bg-brand" />常见问题
                </h3>
                <div class="space-y-2.5">
                  <div v-for="(faq, i) in faqs" :key="faq.q" class="overflow-hidden rounded-card border border-brand-line">
                    <button class="flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left" @click="activeFaq = activeFaq === i ? -1 : i">
                      <span class="flex items-center gap-2 font-serif text-[12px] font-semibold text-ink">
                        <span class="font-serif text-brand/60">Q{{ i + 1 }}.</span>{{ faq.q }}
                      </span>
                      <ChevronDown :size="15" class="shrink-0 text-brand/50 transition-transform" :class="activeFaq === i ? 'rotate-180' : ''" />
                    </button>
                    <div class="grid transition-all duration-300" :class="activeFaq === i ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'">
                      <div class="overflow-hidden">
                        <p class="border-t border-brand-line/60 bg-[#FAFAFA] px-5 py-3 text-[11px] leading-6 text-ink-soft">{{ faq.a }}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </template>

            <!-- 产品信息 Tab -->
            <template v-else>
              <div class="grid grid-cols-1 gap-6">
                <div class="flex items-start gap-4 border border-[#ECE9E4] p-5">
                  <FlaskConical :size="24" class="shrink-0 text-brand" />
                  <div>
                    <p class="font-serif text-[14px] font-bold text-ink">检测标准</p>
                    <p class="mt-2 text-[11.5px] leading-6 text-ink-soft">{{ product.standard }}</p>
                  </div>
                </div>
                <div class="flex items-start gap-4 border border-[#ECE9E4] p-5">
                  <FileText :size="24" class="shrink-0 text-brand" />
                  <div>
                    <p class="font-serif text-[14px] font-bold text-ink">服务周期</p>
                    <p class="mt-2 text-[11.5px] leading-6 text-ink-soft">{{ product.cycle }}，遇复杂项目提前沟通。加急服务需额外评估。</p>
                  </div>
                </div>
                <div class="flex items-start gap-4 border border-[#ECE9E4] p-5">
                  <CheckCircle2 :size="24" class="shrink-0 text-brand" />
                  <div>
                    <p class="font-serif text-[14px] font-bold text-ink">报告形式</p>
                    <p class="mt-2 text-[11.5px] leading-6 text-ink-soft">电子版（PDF）默认交付；纸质报告可另行申请寄送，快递费到付。</p>
                  </div>
                </div>
              </div>
            </template>
          </div>
        </div>

        <!-- 相关服务 -->
        <section class="mt-10">
          <div class="flex items-end justify-between gap-4">
            <div>
              <p class="flex items-center gap-2.5 eyebrow"><span class="h-[2px] w-6 bg-brand" />YOU MAY ALSO NEED</p>
              <h2 class="mt-2 font-serif text-[22px] font-bold text-ink">相关服务</h2>
            </div>
            <AppLink href="/mall" class="flex items-center gap-1.5 text-[11px] text-ink-soft hover:text-brand">全部服务 <ArrowRight :size="12" /></AppLink>
          </div>
          <div class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <AppLink
              v-for="item in relatedProducts"
              :key="item.id"
              :href="`/product/${item.id}`"
              class="group border border-[#ECE9E4] bg-white transition hover:border-brand/25 hover:shadow-card"
            >
              <div class="h-32 overflow-hidden">
                <img :src="item.image" :alt="item.name" loading="lazy" class="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
              </div>
              <div class="p-3">
                <p class="truncate text-[12px] font-medium text-ink group-hover:text-brand">{{ item.name }}</p>
                <div class="mt-1.5 flex items-center justify-between">
                  <p class="font-serif text-[13px] font-bold text-brand">¥{{ item.price }}<span class="text-[10px] text-ink-faint">起</span></p>
                  <span class="text-[9.5px] text-ink-faint">{{ item.sales }}</span>
                </div>
              </div>
            </AppLink>
          </div>
        </section>
      </div>
    </section>

    <CtaBand title="需要调整检测项目？" desc="不同市场与平台要求可能不同，告诉我们产品用途，我院将为您确认更精准的项目清单。" primary-label="定制检测方案" secondary-label="返回检测超市" secondary-href="/mall" />

  </div>

  <!-- 未找到商品 -->
  <section v-else class="bg-white py-24">
    <div class="site-container flex flex-col items-center text-center">
      <p class="font-serif text-[28px] font-bold text-ink">未找到该检测服务</p>
      <p class="mt-2 text-[12px] text-ink-soft">该服务可能已调整，请返回检测超市查看最新服务。</p>
      <AppLink href="/mall" class="mt-5 inline-flex items-center gap-2 rounded-[3px] bg-brand px-5 py-2.5 text-[12px] text-white">返回检测超市 <ArrowRight :size="14" /></AppLink>
    </div>
  </section>
</template>

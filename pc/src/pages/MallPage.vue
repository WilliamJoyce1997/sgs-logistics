<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { ArrowRight, ChevronRight, Search, ShoppingBag, SlidersHorizontal } from '@lucide/vue'
import AppLink from '../components/AppLink.vue'
import PageHero from '../components/PageHero.vue'
import CtaBand from '../components/CtaBand.vue'
import { contentApi } from '../api/content'
import type { ApiProduct } from '../api/content'
import type { MallProduct } from '../data/catalog'
import testingLab from '../assets/img/testing-lab.jpg'

const search = ref('')
const activeCategory = ref('全部')
const categories = ref<string[]>(['全部'])
const sort = ref('推荐排序')

/** 接口数据优先，失败或为空时保留静态商品 */
const productList = ref<MallProduct[]>([])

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

async function loadCategories() {
  try {
    const rows = await contentApi.categories('product')
    const names = (rows || []).map((item) => item.categoryName).filter(Boolean)
    categories.value = ['全部', ...names]
  } catch {
    categories.value = ['全部']
  }
}

async function loadProducts() {
  const category = activeCategory.value === '全部' ? undefined : activeCategory.value
  try {
    const data = await contentApi.products({ pageNum: 1, pageSize: 100, category })
    const list = (data?.list || []).filter((row) => row && row.productName).map(mapProduct)
    productList.value = list
  } catch {
    productList.value = []
  }
}

watch(activeCategory, loadProducts)
onMounted(() => {
  loadCategories()
  loadProducts()
})

const filtered = computed(() => {
  let list = productList.value
  if (search.value.trim()) {
    const keyword = search.value.trim().toLowerCase()
    list = list.filter((product) => `${product.name}${product.desc}`.toLowerCase().includes(keyword))
  }
  if (sort.value === '价格从低到高') list = [...list].sort((a, b) => a.price - b.price)
  if (sort.value === '价格从高到低') list = [...list].sort((a, b) => b.price - a.price)
  return list
})
</script>

<template>
  <div>
    <PageHero
      kicker="ONLINE INSPECTION MARKET"
      title="检测超市"
      desc="官方自营检测、检验与校准服务，价格透明、在线下单、快速受理。全国实验室网络就近安排，订单与报告全程可追踪。"
      :image="testingLab"
      badge="官方自营 · 价格透明"
      :stats="[
        { value: '12+', label: '标准化服务' },
        { value: '3-5', label: '常见出证工作日' },
        { value: '9999+', label: '累计服务订单' }
      ]"
      :actions="[
        { label: '咨询服务顾问', href: '/quote' },
        { label: '查看服务总览', href: '/services' }
      ]"
      :crumbs="[{ label: '首页', href: '/' }, { label: '检测超市' }]"
    />

    <section class="bg-white py-12 lg:py-16">
      <div class="site-container">
        <div class="flex flex-col gap-4 border-b border-brand-line/70 pb-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p class="flex items-center gap-2.5 eyebrow"><span class="h-[2px] w-6 bg-brand" />SELECT A SERVICE</p>
            <h2 class="mt-2 font-serif text-[26px] font-bold text-ink">在线选购标准化服务</h2>
            <AppLink href="/enterprise/product?match=1" class="mt-2 inline-block text-xs text-brand">找不到所需送检产品？</AppLink>
            <p class="mt-1.5 text-[11.5px] text-ink-soft">支持按类别筛选与关键词搜索，复杂需求可转顾问定制。</p>
          </div>

          <div class="flex w-full flex-col gap-2 sm:flex-row sm:items-center lg:w-auto">
            <div class="relative min-w-[240px] flex-1">
              <Search :size="15" class="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
              <input
                v-model="search"
                type="search"
                placeholder="搜索检测项目，如 RoHS、PFAS"
                class="h-10 w-full rounded-[3px] border border-brand-line bg-white pl-9 pr-3 text-[12px] outline-none transition focus:border-brand/50"
              />
            </div>
            <div class="relative">
              <SlidersHorizontal :size="14" class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
              <select
                v-model="sort"
                class="h-10 w-full appearance-none rounded-[3px] border border-brand-line bg-white pl-9 pr-8 text-[12px] text-ink-soft outline-none sm:w-[150px]"
              >
                <option>推荐排序</option>
                <option>价格从低到高</option>
                <option>价格从高到低</option>
              </select>
            </div>
          </div>
        </div>

        <div class="mt-4 flex items-center gap-1 overflow-x-auto pb-1 no-scrollbar">
          <button
            v-for="category in categories"
            :key="category"
            class="tab-pill shrink-0"
            :class="activeCategory === category ? 'tab-pill-active' : ''"
            @click="activeCategory = category"
          >
            {{ category }}
          </button>
          <span class="ml-auto hidden shrink-0 text-[10.5px] text-ink-faint sm:block">共 {{ filtered.length }} 项服务</span>
        </div>

        <div v-if="filtered.length" class="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <AppLink
            v-for="product in filtered"
            :key="product.id"
            :href="`/product/${product.id}`"
            class="card group flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:border-brand/25 hover:shadow-lift"
          >
            <div class="relative aspect-[4/3] overflow-hidden bg-brand-mist">
              <img :src="product.image" :alt="product.name" loading="lazy" class="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
              <div class="absolute inset-0 bg-gradient-to-t from-brand-deep/30 via-transparent to-transparent" />
              <span class="absolute left-3 top-3 rounded-[2px] bg-brand-dark/85 px-2 py-1 text-[9px] text-white">{{ product.category }}</span>
              <span v-if="product.badge" class="absolute right-3 top-3 rounded-[2px] bg-gold-light px-2 py-1 text-[9px] font-semibold text-brand-deep">{{ product.badge }}</span>
              <span class="absolute bottom-3 right-3 flex h-8 w-8 translate-y-2 items-center justify-center rounded-full bg-white/95 text-brand opacity-0 shadow transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                <ShoppingBag :size="14" />
              </span>
            </div>
            <div class="flex flex-1 flex-col p-4">
              <h3 class="line-clamp-1 font-serif text-[15px] font-bold text-ink transition group-hover:text-brand">{{ product.name }}</h3>
              <p class="mt-1.5 line-clamp-2 min-h-[34px] text-[10.5px] leading-[17px] text-ink-soft">{{ product.desc }}</p>
              <div class="mt-2 flex flex-wrap gap-1.5">
                <span class="rounded-[2px] bg-brand-soft px-1.5 py-0.5 text-[8.5px] text-ink-faint">{{ product.cycle }}</span>
                <span class="max-w-full truncate rounded-[2px] bg-brand-soft px-1.5 py-0.5 text-[8.5px] text-ink-faint">{{ product.standard }}</span>
              </div>
              <div class="mt-3 flex items-end justify-between border-t border-brand-line/60 pt-3">
                <p class="flex items-baseline gap-0.5">
                  <span class="text-[9px] text-brand">¥</span>
                  <span class="font-serif text-[21px] font-bold leading-none text-brand">{{ product.price }}</span>
                  <span class="text-[9px] text-ink-faint">起 / {{ product.unit }}</span>
                </p>
                <span class="text-[9px] text-ink-faint">{{ product.sales }}</span>
              </div>
            </div>
          </AppLink>
        </div>

        <div v-else class="mt-12 flex flex-col items-center rounded-card border border-dashed border-brand-line py-16 text-center">
          <Search :size="30" class="text-brand/30" />
          <p class="mt-3 font-serif text-[16px] font-bold text-ink">未找到匹配的服务</p>
          <p class="mt-1 text-[11px] text-ink-soft">请尝试更换关键词或类别，也可以直接提交需求由顾问匹配。</p>
          <AppLink href="/quote" class="mt-4 inline-flex items-center gap-1 rounded-[3px] bg-brand px-4 py-2 text-[11px] text-white">提交定制需求 <ArrowRight :size="12" /></AppLink>
        </div>

        <div class="mt-8 flex items-center justify-center gap-2">
          <span class="flex h-8 w-8 items-center justify-center rounded-[3px] bg-brand text-[11px] text-white">1</span>
          <button class="flex h-8 w-8 items-center justify-center rounded-[3px] border border-brand-line text-[11px] text-ink-soft hover:border-brand hover:text-brand">2</button>
          <button class="flex h-8 w-8 items-center justify-center rounded-[3px] border border-brand-line text-[11px] text-ink-soft hover:border-brand hover:text-brand"><ChevronRight :size="13" /></button>
        </div>
      </div>
    </section>

    <section class="border-y border-brand-line/60 bg-brand-soft py-14">
      <div class="site-container grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div v-for="item in [
          { title: '官方自营', desc: '我院直接受理与交付，无中间环节。' },
          { title: '价格透明', desc: '标准化服务明码标价，在线支付。' },
          { title: '全国服务', desc: '主要城市实验室就近安排。' },
          { title: '进度可查', desc: '订单、样品与报告状态实时追踪。' }
        ]" :key="item.title" class="flex items-start gap-3">
          <span class="mt-1 h-2 w-2 shrink-0 bg-brand" />
          <div>
            <p class="font-serif text-[13.5px] font-bold text-ink">{{ item.title }}</p>
            <p class="mt-1 text-[10.5px] leading-5 text-ink-soft">{{ item.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <CtaBand title="需要定制检测方案？" desc="标准化服务之外，我们可针对产品、市场与标准要求定制测试项目与周期。" primary-label="提交定制需求" secondary-label="查看分析测试" secondary-href="/testing" />
  </div>
</template>

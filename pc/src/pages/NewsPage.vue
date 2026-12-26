<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { ArrowRight, CalendarDays, Mail, Search } from '@lucide/vue'
import AppLink from '../components/AppLink.vue'
import PageHero from '../components/PageHero.vue'
import CtaBand from '../components/CtaBand.vue'
import { contentApi } from '../api/content'
import type { ApiArticle } from '../api/content'
import { allNews } from '../data/catalog'
import type { NewsItem } from '../data/catalog'
import newsHeroImage from '../assets/img/corporate-hq.jpg'

const search = ref('')
const activeCategory = ref('全部')
const categories = ref<string[]>(['全部'])

/** 接口数据优先，失败或为空时保留静态数据 */
const newsList = ref<NewsItem[]>([...allNews])

function formatDate(value?: string | null) {
  if (!value) return ''
  const date = value.slice(0, 10).replace(/-/g, ' / ')
  return date
}

function mapNews(row: ApiArticle): NewsItem {
  const summary = row.summary || ''
  return {
    id: row.id,
    category: row.categoryName || '行业动态',
    date: formatDate(row.publishTime),
    title: row.title || '',
    desc: summary || row.title || '',
    content: summary ? [summary] : []
  }
}

async function loadCategories() {
  try {
    const rows = await contentApi.categories('news')
    const names = (rows || []).map((item) => item.categoryName).filter(Boolean)
    categories.value = ['全部', ...names]
  } catch {
    categories.value = ['全部']
  }
}

async function loadNews() {
  const category = activeCategory.value === '全部' ? undefined : activeCategory.value
  try {
    const data = await contentApi.newsPage({ pageNum: 1, pageSize: 50, category })
    const list = (data?.list || []).filter((row) => row && row.title).map(mapNews)
    newsList.value = list.length || category ? list : [...allNews]
  } catch {
    newsList.value = [...allNews]
  }
}

watch(activeCategory, loadNews)
onMounted(() => {
  loadCategories()
  loadNews()
})

const filtered = computed(() => {
  let list = newsList.value
  if (search.value.trim()) {
    const keyword = search.value.trim().toLowerCase()
    list = list.filter((item) => `${item.title}${item.desc}`.toLowerCase().includes(keyword))
  }
  return list
})

const featured = computed(() => filtered.value[0])
const rest = computed(() => filtered.value.slice(1))
</script>

<template>
  <div>
    <PageHero
      kicker="NEWS & INSIGHTS"
      title="新闻中心"
      desc="关注我院全球动态、标准更新与行业实践，以专业视角读懂质量、合规与可持续发展的下一步。"
      :image="newsHeroImage"
      badge="我院新闻与洞察"
      :stats="[
        { value: `${newsList.length}+`, label: '近期资讯与洞察' },
        { value: '4', label: '内容栏目' },
        { value: '周更', label: '标准与行业动态' }
      ]"
      :actions="[
        { label: '订阅资讯', href: '#subscribe' },
        { label: '联系我院', href: '/quote' }
      ]"
      :crumbs="[{ label: '首页', href: '/' }, { label: '新闻中心' }]"
    />

    <section class="bg-white py-12 lg:py-16">
      <div class="site-container">
        <div class="flex flex-col gap-4 border-b border-brand-line/70 pb-5 lg:flex-row lg:items-end lg:justify-between">
          <div class="flex items-center gap-1 overflow-x-auto pb-1 no-scrollbar">
            <button
              v-for="category in categories"
              :key="category"
              class="tab-pill shrink-0"
              :class="activeCategory === category ? 'tab-pill-active' : ''"
              @click="activeCategory = category"
            >
              {{ category }}
            </button>
          </div>
          <div class="flex w-full items-center gap-3 lg:w-auto">
            <div class="relative w-full sm:w-[280px]">
              <Search :size="15" class="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
              <input
                v-model="search"
                type="search"
                placeholder="搜索资讯关键词"
                class="h-10 w-full rounded-[3px] border border-brand-line bg-white pl-9 pr-3 text-[12px] outline-none focus:border-brand/50"
              />
            </div>
            <span class="hidden shrink-0 text-[10px] text-ink-faint md:block">共 {{ filtered.length }} 篇</span>
          </div>
        </div>

        <div v-if="featured" class="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-[1.3fr_1fr]">
          <article class="group overflow-hidden rounded-card border border-brand-line bg-white transition hover:border-brand/25 hover:shadow-card">
            <AppLink :href="`/news/${featured.id}`" class="block">
              <div class="relative aspect-[16/9] overflow-hidden">
                <img :src="newsHeroImage" alt="我院新闻" loading="lazy" class="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                <div class="absolute inset-0 bg-gradient-to-t from-brand-deep/55 via-transparent to-transparent" />
                <span class="absolute left-4 top-4 rounded-[2px] bg-white/92 px-2.5 py-1 text-[10px] font-medium text-brand">{{ featured.category }}</span>
              </div>
              <div class="p-5 sm:p-6">
                <p class="font-serif text-[10px] tracking-[0.18em] text-ink-faint">{{ featured.date }}</p>
                <h2 class="mt-2.5 font-serif text-[22px] font-bold leading-snug text-ink transition group-hover:text-brand sm:text-[26px]">{{ featured.title }}</h2>
                <p class="mt-3 line-clamp-2 text-[12px] leading-6 text-ink-soft">{{ featured.desc }}</p>
                <span class="mt-4 inline-flex items-center gap-2 text-[12px] font-medium text-brand transition group-hover:gap-3">阅读全文 <ArrowRight :size="14" /></span>
              </div>
            </AppLink>
          </article>

          <aside class="flex flex-col gap-4">
            <div class="rounded-card border border-brand-line bg-brand-soft/50 p-5">
              <div class="flex items-center justify-between">
                <p class="flex items-center gap-1.5 font-serif text-[14px] font-bold text-ink">
                  <span class="h-3 w-[3px] bg-brand" />热门资讯
                </p>
                <CalendarDays :size="14" class="text-brand/50" />
              </div>
              <ul class="mt-4 divide-y divide-brand-line/60">
                <li v-for="item in newsList.slice(0, 4)" :key="item.id">
                  <AppLink :href="`/news/${item.id}`" class="group flex items-start gap-3 py-3">
                    <span class="font-serif text-[10px] text-brand/50">{{ item.date.slice(5) }}</span>
                    <span class="min-w-0 flex-1">
                      <span class="line-clamp-2 block text-[11.5px] leading-5 text-ink-soft transition group-hover:text-brand">{{ item.title }}</span>
                      <span class="mt-1 block text-[9px] text-ink-faint">{{ item.category }}</span>
                    </span>
                    <ArrowRight :size="12" class="mt-1 shrink-0 text-brand/25 transition group-hover:text-brand" />
                  </AppLink>
                </li>
              </ul>
            </div>

            <div id="subscribe" class="rounded-card border border-brand-line bg-brand-deep p-5 text-white">
              <p class="flex items-center gap-2 font-serif text-[14px] font-bold"><Mail :size="15" class="text-gold-light" />订阅我院洞察</p>
              <p class="mt-2 text-[10.5px] leading-5 text-white/55">每周精选标准更新、行业动态与培训资讯，发送至您的邮箱。</p>
              <div class="mt-3 flex gap-2">
                <input type="email" placeholder="工作邮箱" class="h-9 min-w-0 flex-1 rounded-[2px] border border-white/20 bg-white/10 px-3 text-[11px] text-white outline-none placeholder:text-white/40 focus:border-gold-light/60" />
                <button class="shrink-0 rounded-[2px] bg-gold-light px-3 text-[10.5px] font-semibold text-brand-deep transition hover:bg-white">订阅</button>
              </div>
            </div>

            <AppLink href="/quote" class="flex items-center justify-between rounded-card border border-brand-line bg-white px-5 py-4 transition hover:border-brand/30">
              <div>
                <p class="font-serif text-[13px] font-bold text-ink">需要标准解读支持？</p>
                <p class="mt-1 text-[10px] text-ink-faint">联系我院顾问获取定制解读</p>
              </div>
              <ArrowRight :size="15" class="text-brand/50" />
            </AppLink>
          </aside>
        </div>

        <div class="mt-10 border-t border-brand-line/70 pt-8">
          <div class="flex items-center justify-between">
            <h2 class="font-serif text-[20px] font-bold text-ink">更多资讯</h2>
            <span class="text-[10px] text-ink-faint">按发布时间排序</span>
          </div>
          <div v-if="rest.length" class="mt-5 grid grid-cols-1 gap-x-8 gap-y-0 md:grid-cols-2">
            <AppLink
              v-for="item in rest"
              :key="item.id"
              :href="`/news/${item.id}`"
              class="group flex items-start gap-4 border-b border-brand-line/60 py-4 transition hover:bg-brand-soft/40 md:px-2"
            >
              <div class="w-11 shrink-0 text-center">
                <p class="font-serif text-[18px] font-bold leading-none text-brand/60">{{ item.date.slice(5) }}</p>
                <p class="mt-1 text-[8px] text-ink-faint">{{ item.date.slice(0, 4) }}</p>
              </div>
              <div class="min-w-0 flex-1">
                <div class="flex items-center gap-2 text-[9.5px]">
                  <span class="text-brand/70">{{ item.category }}</span>
                  <span class="h-px w-3 bg-brand-line" />
                  <span class="text-ink-faint">{{ item.date }}</span>
                </div>
                <h3 class="mt-1.5 line-clamp-2 font-serif text-[14px] font-semibold leading-6 text-ink transition group-hover:text-brand">{{ item.title }}</h3>
                <p class="mt-1 line-clamp-1 text-[10px] text-ink-soft">{{ item.desc }}</p>
              </div>
              <ArrowRight :size="14" class="mt-1 shrink-0 text-brand/25 transition group-hover:translate-x-1 group-hover:text-brand" />
            </AppLink>
          </div>

          <div v-else class="mt-8 rounded-card border border-dashed border-brand-line py-12 text-center">
            <Search :size="26" class="mx-auto text-brand/30" />
            <p class="mt-3 font-serif text-[15px] font-bold text-ink">暂无匹配资讯</p>
            <p class="mt-1 text-[11px] text-ink-soft">请尝试更换关键词或栏目。</p>
          </div>

          <div v-if="rest.length" class="mt-8 flex items-center justify-center gap-2">
            <span class="flex h-8 w-8 items-center justify-center rounded-[3px] bg-brand text-[11px] text-white">1</span>
            <button class="flex h-8 w-8 items-center justify-center rounded-[3px] border border-brand-line text-[11px] text-ink-soft hover:border-brand hover:text-brand">2</button>
            <button class="flex h-8 w-8 items-center justify-center rounded-[3px] border border-brand-line text-ink-soft hover:border-brand hover:text-brand"><ArrowRight :size="12" /></button>
          </div>
        </div>
      </div>
    </section>

    <CtaBand title="想了解更多标准动态？" desc="订阅我院资讯或联系顾问，获取与您行业相关的标准解读、培训与合规支持。" primary-label="联系我院顾问" secondary-label="查看在线讲堂" secondary-href="/courses" />
  </div>
</template>

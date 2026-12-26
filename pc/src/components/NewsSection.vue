<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { ArrowRight, CalendarDays, Newspaper } from '@lucide/vue'
import AppLink from './AppLink.vue'
import SectionHeading from './SectionHeading.vue'
import { newsHeroImage, newsTabs } from '../data/site'
import {contentApi} from '../api/content'
import {onDemoChange} from '../api/demo'

const activeTab = ref(0)

const newsImage = newsHeroImage

type Article = { id: number; category: string; date: string; title: string; desc: string }

const articles=ref<Article[]>([])
async function loadNews(){
 try{
  const data=await contentApi.newsPage({pageNum:1,pageSize:50})
  articles.value=data.list.map(row=>({id:row.id,category:row.categoryName||'新闻',date:row.publishTime?.slice(0,10)||'',title:row.title||'',desc:row.summary||''}))
 }catch{articles.value=[]}
}
let stop:(()=>void)|undefined
onMounted(()=>{void loadNews();stop=onDemoChange(()=>void loadNews())})
onUnmounted(()=>stop?.())
const currentArticles=computed(()=>{
 const filtered=articles.value.filter(row=>row.category===newsTabs[activeTab.value])
 return (filtered.length?filtered:articles.value).slice(0,6)
})
const featured = computed(() => currentArticles.value[0])
const rest = computed(() => currentArticles.value.slice(1))
</script>

<template>
  <section id="news" class="border-t border-brand-line/60 bg-white py-16 lg:py-20">
    <div class="site-container">
      <SectionHeading
        kicker="NEWS & INSIGHTS"
        title="新闻与行业洞察"
        desc="关注我院全球动态、标准变化与行业实践，以专业视角读懂质量与可持续发展的下一步。"
        more-label="进入新闻中心"
        more-href="/news"
      />

      <div class="mt-7 flex flex-wrap items-center gap-1 border-b border-brand-line/70 pb-2">
        <button
          v-for="(tab, i) in newsTabs"
          :key="tab"
          class="tab-pill"
          :class="activeTab === i ? 'tab-pill-active' : ''"
          @click="activeTab = i"
        >
          {{ tab }}
        </button>
        <span class="ml-auto hidden items-center gap-1.5 text-[10.5px] text-ink-faint md:flex">
          <CalendarDays :size="12" />{{ featured?.date || '' }}
        </span>
      </div>

      <div v-if="featured" class="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[1.25fr_1fr]">
        <!-- Featured -->
        <article class="group">
          <AppLink :href="`/news/${featured.id}`" class="block overflow-hidden rounded-card border border-brand-line bg-brand-soft/40 transition hover:border-brand/25 hover:shadow-card">
            <div class="relative aspect-[16/9] overflow-hidden">
              <img
                :src="newsImage"
                alt="我院新闻"
                loading="lazy"
                class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-brand-deep/50 via-transparent to-transparent" />
              <span class="absolute left-4 top-4 rounded-[2px] bg-white/92 px-2.5 py-1 text-[10px] font-medium text-brand backdrop-blur">
                {{ featured.category }}
              </span>
            </div>
            <div class="p-5 sm:p-6">
              <p class="font-serif text-[10px] tracking-[0.18em] text-ink-faint">{{ featured.date }}</p>
              <h3 class="mt-2.5 font-serif text-[21px] font-bold leading-snug text-ink transition group-hover:text-brand sm:text-[24px]">
                {{ featured.title }}
              </h3>
              <p class="mt-3 line-clamp-2 text-[12px] leading-6 text-ink-soft">{{ featured.desc }}</p>
              <span class="mt-4 inline-flex items-center gap-2 text-[12px] font-medium text-brand transition group-hover:gap-3">
                阅读全文 <ArrowRight :size="14" />
              </span>
            </div>
          </AppLink>
        </article>

        <!-- List -->
        <div class="flex flex-col">
          <ul class="flex-1 divide-y divide-brand-line/60">
            <li v-for="(article, i) in rest" :key="article.title">
              <AppLink :href="`/news/${article.id}`" class="group flex gap-4 py-4 transition hover:bg-brand-soft/40 sm:px-3">
                <span class="font-serif text-[22px] font-bold leading-none text-brand/20 transition group-hover:text-brand/50">
                  {{ String(i + 2).padStart(2, '0') }}
                </span>
                <span class="min-w-0 flex-1">
                  <span class="flex items-center gap-2 text-[10px] text-ink-faint">
                    <span class="text-brand/70">{{ article.category }}</span>
                    <span class="h-px w-3 bg-brand-line" />
                    {{ article.date }}
                  </span>
                  <span class="mt-1.5 line-clamp-2 block font-serif text-[14px] font-semibold leading-6 text-ink transition group-hover:text-brand">
                    {{ article.title }}
                  </span>
                </span>
                <ArrowRight :size="15" class="mt-1 shrink-0 text-brand/25 transition group-hover:translate-x-1 group-hover:text-brand" />
              </AppLink>
            </li>
          </ul>

          <div class="mt-4 flex items-center justify-between rounded-card border border-brand-line bg-brand-soft/60 px-5 py-4">
            <div>
              <p class="flex items-center gap-1.5 font-serif text-[13px] font-bold text-ink">
                <Newspaper :size="14" class="text-brand" />我院合作伙伴
              </p>
              <p class="mt-1 text-[10.5px] text-ink-faint">携手合作伙伴，共建透明可持续的供应链</p>
            </div>
            <AppLink href="/about" class="flex items-center gap-1 text-[11px] font-medium text-brand transition hover:gap-2">
              加入我们 <ArrowRight :size="12" />
            </AppLink>
          </div>
        </div>
      </div>

      <!-- Hot headlines ticker -->
      <div class="mt-10 flex items-center gap-4 overflow-hidden border-y border-brand-line/60 py-3">
        <span class="flex shrink-0 items-center gap-1.5 rounded-[2px] bg-brand px-2.5 py-1 text-[10px] font-semibold tracking-wide text-white">
          <span class="h-1.5 w-1.5 animate-pulse rounded-full bg-gold-light" />热点资讯
        </span>
        <div class="no-scrollbar flex flex-1 items-center gap-6 overflow-x-auto">
          <AppLink
            v-for="item in articles.slice(0, 4)"
            :key="item.title"
            :href="`/news/${item.id}`"
            class="flex shrink-0 items-center gap-2 text-[11.5px] text-ink-soft transition hover:text-brand"
          >
            <span class="text-brand/50">[{{ item.category }}]</span>
            <span class="max-w-[280px] truncate">{{ item.title }}</span>
            <span class="font-serif text-[10px] text-ink-faint">{{ item.date }}</span>
          </AppLink>
        </div>
        <AppLink href="/news" class="hidden shrink-0 items-center gap-1 text-[10.5px] text-ink-faint hover:text-brand sm:flex">
          更多 <ArrowRight :size="12" />
        </AppLink>
      </div>
    </div>
  </section>
</template>

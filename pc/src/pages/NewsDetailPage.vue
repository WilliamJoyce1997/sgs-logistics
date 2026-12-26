<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ArrowRight, CalendarDays, Mail, Share2, Tag } from '@lucide/vue'
import AppLink from '../components/AppLink.vue'
import PageHero from '../components/PageHero.vue'
import CtaBand from '../components/CtaBand.vue'
import {downloadDemo} from '../../../shared/enterprise-demo.js'
import { contentApi } from '../api/content'
import type { ApiArticle } from '../api/content'
import { allNews } from '../data/catalog'
import type { NewsItem } from '../data/catalog'
import newsHeroImage from '../assets/img/corporate-hq.jpg'

const route = useRoute()
const articleId = computed(() => Number(route.params.id))
const apiArticle = ref<ApiArticle | null>(null)
const authRequired = ref(false)

function formatDate(value?: string | null) {
  if (!value) return ''
  return value.slice(0, 10).replace(/-/g, ' / ')
}

/** 接口详情优先，未命中或失败时回退到静态索引，旧链接保持可访问 */
const item = computed<NewsItem | null>(() => {
  const detail = apiArticle.value
  if (detail) {
    const summary = detail.summary || ''
    return {
      id: detail.id,
      category: detail.categoryName || '行业动态',
      date: formatDate(detail.publishTime),
      title: detail.title || '',
      desc: summary,
      content: summary ? [summary] : []
    }
  }
  const fallback: NewsItem | undefined = allNews[articleId.value]
  return fallback ?? null
})

/** 接口正文 HTML，仅接口返回时渲染 */
const htmlContent = computed(() => (apiArticle.value?.content || '').trim())

const related = computed(() => allNews.filter((news) => news.id !== item.value?.id).slice(0, 4))

async function loadDetail() {
  const id = articleId.value
  apiArticle.value = null
  authRequired.value = false
  if (!Number.isFinite(id)) return
  try {
    const data = await contentApi.newsDetail(id)
    if (data && data.id != null) apiArticle.value = data
  } catch (e: any) {
    apiArticle.value = null
    authRequired.value = e?.code === 401
  }
}

onMounted(loadDetail)
watch(articleId, loadDetail)
</script>

<template>
  <div v-if="item">
    <PageHero
      :kicker="`NEWS / ${item.category}`"
      :title="item.title"
      :desc="item.desc"
      :image="newsHeroImage"
      :badge="item.category"
      :stats="[
        { value: item.date, label: '发布日期' },
        { value: item.category, label: '内容栏目' },
        { value: '5 分钟', label: '预计阅读' }
      ]"
      :actions="[{ label: '返回新闻中心', href: '/news' }]"
      :crumbs="[
        { label: '首页', href: '/' },
        { label: '新闻中心', href: '/news' },
        { label: item.category }
      ]"
    />

    <section v-if="apiArticle?.attachments?.length" class="site-container py-4">
      <h2 class="font-bold">证书及文章附件</h2>
      <p class="my-1 text-xs">发布来源 {{apiArticle.publicationSource || '平台'}}</p>
      <button v-for="file in apiArticle.attachments" :key="file.id" class="mr-3 text-xs text-brand" @click="downloadDemo(file.name,file.body)">下载 {{file.name}}</button>
    </section>
    <section class="bg-white py-12 lg:py-16">
      <div class="site-container grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <article class="min-w-0">
          <div class="mb-6 flex flex-wrap items-center gap-4 border-b border-brand-line/60 pb-4 text-[10.5px] text-ink-faint">
            <span class="flex items-center gap-1.5"><CalendarDays :size="12" />{{ item.date }}</span>
            <span class="flex items-center gap-1.5"><Tag :size="12" />{{ item.category }}</span>
            <span class="flex items-center gap-1.5"><Share2 :size="12" />我院新闻中心</span>
          </div>

          <div
            v-if="htmlContent"
            class="text-[13px] leading-8 text-ink-soft [&>p+p]:mt-4 [&_h2]:mt-6 [&_h2]:font-serif [&_h2]:text-[18px] [&_h2]:font-bold [&_h2]:text-ink [&_h3]:mt-5 [&_h3]:font-serif [&_h3]:text-[16px] [&_h3]:font-bold [&_h3]:text-ink [&_img]:my-4 [&_img]:w-full [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-5"
            v-html="htmlContent"
          />
          <div v-else class="space-y-5 text-[13px] leading-8 text-ink-soft">
            <p v-for="(paragraph, i) in item.content" :key="i" :class="i === 0 ? 'text-[14px] leading-8 text-ink' : ''">
              {{ paragraph }}
            </p>
          </div>

          <blockquote class="my-7 border-l-2 border-brand bg-brand-soft/60 px-5 py-4">
            <p class="font-serif text-[15px] font-semibold leading-7 text-brand-deep">
              “{{ item.desc }}”
            </p>
            <p class="mt-2 text-[10px] text-ink-faint">——我院专业观点</p>
          </blockquote>

          <div class="rounded-card border border-brand-line bg-brand-soft/40 p-5">
            <p class="font-serif text-[15px] font-bold text-ink">关键要点</p>
            <ul class="mt-3 space-y-2.5">
              <li v-for="point in [
                '关注标准更新与目标市场法规变化，及时评估对产品与供应链的影响。',
                '结合产品类别与用途，提前准备测试报告、符合性文件与标签资料。',
                '通过专业审核、检测或培训建立可执行的管理机制，而不仅是文件合规。'
              ]" :key="point" class="flex items-start gap-2.5 text-[11.5px] leading-6 text-ink-soft">
                <span class="mt-2 h-1.5 w-1.5 shrink-0 bg-brand" />{{ point }}
              </li>
            </ul>
          </div>

          <div class="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-brand-line/60 pt-5">
            <AppLink href="/news" class="flex items-center gap-1.5 text-[11.5px] text-ink-soft hover:text-brand">
              <ArrowRight :size="13" class="rotate-180" />返回新闻中心
            </AppLink>
            <div class="flex gap-2">
              <AppLink href="/quote" class="rounded-[3px] bg-brand px-4 py-2 text-[11px] font-medium text-white transition hover:bg-brand-dark">咨询相关服务</AppLink>
              <AppLink href="/courses" class="rounded-[3px] border border-brand-line px-4 py-2 text-[11px] text-ink-soft transition hover:border-brand hover:text-brand">查看课程</AppLink>
            </div>
          </div>
        </article>

        <aside class="lg:sticky lg:top-[210px]">
          <div class="rounded-card border border-brand-line bg-white p-5">
            <p class="flex items-center gap-1.5 font-serif text-[14px] font-bold text-ink">
              <span class="h-3 w-[3px] bg-brand" />相关资讯
            </p>
            <ul class="mt-3 divide-y divide-brand-line/60">
              <li v-for="news in related" :key="news.id">
                <AppLink :href="`/news/${news.id}`" class="group flex items-start gap-2 py-3">
                  <span class="min-w-0 flex-1">
                    <span class="line-clamp-2 block text-[11px] leading-5 text-ink-soft transition group-hover:text-brand">{{ news.title }}</span>
                    <span class="mt-1 block text-[9px] text-ink-faint">{{ news.date }} · {{ news.category }}</span>
                  </span>
                  <ArrowRight :size="12" class="mt-1 shrink-0 text-brand/25 transition group-hover:text-brand" />
                </AppLink>
              </li>
            </ul>
          </div>

          <div class="mt-4 rounded-card border border-brand-line bg-brand-deep p-5 text-white">
            <p class="flex items-center gap-2 font-serif text-[14px] font-bold"><Mail :size="14" class="text-gold-light" />订阅资讯</p>
            <p class="mt-2 text-[10.5px] leading-5 text-white/55">获取标准更新、行业洞察与培训资讯。</p>
            <input type="email" placeholder="工作邮箱" class="mt-3 h-9 w-full rounded-[2px] border border-white/20 bg-white/10 px-3 text-[11px] text-white outline-none placeholder:text-white/40 focus:border-gold-light/60" />
            <button class="mt-2 w-full rounded-[2px] bg-gold-light py-2 text-[10.5px] font-semibold text-brand-deep transition hover:bg-white">立即订阅</button>
          </div>
        </aside>
      </div>
    </section>

    <CtaBand title="需要针对您行业的解读？" desc="我院顾问可结合产品、目标市场与法规要求，提供标准解读、测试方案与合规建议。" primary-label="联系我院" secondary-label="查看更多资讯" secondary-href="/news" />
  </div>

  <section v-else-if="authRequired" class="bg-white py-24">
    <div class="site-container flex flex-col items-center text-center">
      <p class="font-serif text-[28px] font-bold text-ink">该内容需登录后查看</p>
      <p class="mt-2 text-[12px] text-ink-soft">请先登录会员账号，登录后即可阅读完整内容。</p>
      <div class="mt-5 flex gap-3">
        <AppLink href="/login" class="inline-flex items-center gap-2 rounded-[3px] bg-brand px-5 py-2.5 text-[12px] text-white">登录查看 <ArrowRight :size="14" /></AppLink>
        <AppLink href="/register" class="inline-flex items-center gap-2 rounded-[3px] border border-brand-line px-5 py-2.5 text-[12px] text-ink-soft hover:border-brand hover:text-brand">注册会员</AppLink>
      </div>
    </div>
  </section>

  <section v-else class="bg-white py-24">
    <div class="site-container flex flex-col items-center text-center">
      <p class="font-serif text-[28px] font-bold text-ink">资讯不存在或已下线</p>
      <p class="mt-2 text-[12px] text-ink-soft">请返回新闻中心查看最新内容。</p>
      <AppLink href="/news" class="mt-5 inline-flex items-center gap-2 rounded-[3px] bg-brand px-5 py-2.5 text-[12px] text-white">返回新闻中心 <ArrowRight :size="14" /></AppLink>
    </div>
  </section>
</template>

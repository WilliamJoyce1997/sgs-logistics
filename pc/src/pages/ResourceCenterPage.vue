<script setup lang="ts">
import {downloadDemo} from '../../../shared/enterprise-demo.js'

import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CircleCheck,
  Clock3,
  Download,
  ExternalLink,
  FileText,
  FlaskConical,
  GraduationCap,
  Leaf,
  MapPin,
  Play,
  Recycle,
  Search,
  ShieldCheck,
  Users
} from '@lucide/vue'
import AppLink from '../components/AppLink.vue'
import PageHero from '../components/PageHero.vue'
import CtaBand from '../components/CtaBand.vue'
import BaseModal from '../components/quote/BaseModal.vue'
import { contentApi } from '../api/content'
import type { ApiArticle, ApiDownload, ApiResourceItem } from '../api/content'
import { allCourses, allNews, courseCategories } from '../data/catalog'
import {
  chemicalRules as staticChemicalRules,
  eventTypes,
  resourceArticles as staticArticles,
  resourceDownloads as staticDownloads,
  resourceEvents as staticEvents,
  resourceTools as staticTools,
  resourceVideos as staticVideos,
  standardUpdates as staticStandards,
  type ResourceArticle,
  type ResourceDownload,
  type ResourceEvent,
  type ResourceTool,
  type ResourceVideo
} from '../data/resources'
import newsImage from '../assets/img/corporate-hq.jpg'

type ChemicalRule = (typeof staticChemicalRules)[number]
type StandardUpdate = (typeof staticStandards)[number]

type ResourceTab = 'articles' | 'downloads' | 'tools' | 'news' | 'events' | 'courses' | 'videos'

const resourceTabs: { key: ResourceTab; label: string }[] = [
  { key: 'articles', label: '技术文章' },
  { key: 'downloads', label: '资料下载' },
  { key: 'tools', label: '免费工具' },
  { key: 'news', label: '新闻中心' },
  { key: 'events', label: '展会及研讨会' },
  { key: 'courses', label: '在线讲堂' },
  { key: 'videos', label: '视频' }
]

const route = useRoute()
const router = useRouter()

function resolveTab(value: unknown): ResourceTab {
  return typeof value === 'string' && resourceTabs.some((tab) => tab.key === value)
    ? (value as ResourceTab)
    : 'articles'
}

const activeTab = ref<ResourceTab>(resolveTab(route.query.tab))

/* ---------------- 接口数据（失败或为空时保留静态数组） ---------------- */
const resourceArticles = ref<ResourceArticle[]>([...staticArticles])
const resourceDownloads = ref<ResourceDownload[]>([...staticDownloads])
const resourceTools = ref<ResourceTool[]>([...staticTools])
const chemicalRules = ref<ChemicalRule[]>([...staticChemicalRules])
const standardUpdates = ref<StandardUpdate[]>([...staticStandards])
const resourceEvents = ref<ResourceEvent[]>([...staticEvents])
const resourceVideos = ref<ResourceVideo[]>([...staticVideos])
/** 来自接口的技术文章 id，用于点击时按需拉取正文 */
const apiArticleIds = new Set<number>()

const articleIndustries = computed(() =>
  Array.from(new Set(resourceArticles.value.map((item) => item.industry).filter(Boolean)))
)
const downloadCategories = computed(() =>
  Array.from(new Set(resourceDownloads.value.map((item) => item.category).filter(Boolean)))
)

function formatDate(value?: string | null) {
  return value ? value.slice(0, 10) : ''
}

function timeLabel(value?: string | null) {
  return value && value.length >= 16 ? value.slice(11, 16) : ''
}

function splitTags(value?: string | null) {
  if (!value) return []
  return value
    .split(/[,，;；|]/)
    .map((tag) => tag.trim())
    .filter(Boolean)
}

function htmlToParagraphs(html?: string | null) {
  if (!html) return []
  const doc = new DOMParser().parseFromString(html, 'text/html')
  doc.body.querySelectorAll('br').forEach((el) => el.replaceWith('\n'))
  doc.body
    .querySelectorAll('p, div, li, h1, h2, h3, h4, h5, h6, tr')
    .forEach((el) => el.append('\n'))
  return (doc.body.textContent || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
}

function mapArticle(row: ApiArticle): ResourceArticle {
  const summary = row.summary || ''
  return {
    id: row.id,
    title: row.title || '',
    industry: row.categoryName || '行业洞察',
    date: formatDate(row.publishTime),
    readTime: row.readMinutes ? `${row.readMinutes} 分钟` : '5 分钟',
    summary,
    image: row.cover || newsImage,
    tags: splitTags(row.tags),
    content: summary ? [summary] : []
  }
}

function mapDownload(row: ApiDownload): ResourceDownload {
  return {
    id: row.id,
    title: row.title || '',
    category: row.categoryName || '其他资料',
    format: row.fileFormat || 'PDF',
    size: row.fileSize || '-',
    updated: row.versionNo || '-',
    desc: row.description || ''
  }
}

function mapTool(row: ApiResourceItem): ResourceTool {
  return {
    key: `tool-${row.id}`,
    title: row.title || '',
    desc: row.description || '',
    mode: row.linkUrl ? 'link' : 'dialog',
    href: row.linkUrl || undefined,
    tag: row.tagText || undefined
  }
}

function mapRegulation(row: ApiResourceItem): ChemicalRule {
  return {
    substance: row.title || '',
    cas: '-',
    regulation: row.tagText || '法规要求',
    limit: '-',
    scope: row.description || ''
  }
}

function mapStandard(row: ApiResourceItem): StandardUpdate {
  return {
    code: row.title || '',
    name: row.description || '',
    status: row.tagText || '现行有效',
    date: formatDate(row.startTime) || '-',
    category: '标准'
  }
}

function eventStatus(row: ApiResourceItem): ResourceEvent['status'] {
  const end = row.endTime || row.startTime
  if (end) {
    const time = new Date(end.replace(' ', 'T')).getTime()
    if (!Number.isNaN(time)) return time < Date.now() ? '已结束' : '报名中'
  }
  return '报名中'
}

function mapEvent(row: ApiResourceItem): ResourceEvent {
  const status = eventStatus(row)
  return {
    id: row.id,
    title: row.title || '',
    type: row.tagText || '活动',
    startDate: formatDate(row.startTime) || '待定',
    endDate: formatDate(row.endTime) || undefined,
    time: timeLabel(row.startTime),
    city: row.city || '线上',
    venue: '待定',
    status,
    seats: status === '已结束' ? 0 : 60,
    desc: row.description || ''
  }
}

function mapVideo(row: ApiResourceItem): ResourceVideo {
  return {
    id: row.id,
    title: row.title || '',
    category: row.tagText || '视频',
    duration: '',
    image: row.cover || newsImage,
    desc: row.description || '',
    chapters: []
  }
}

function eachRows<T extends { title?: string }>(data: T[] | null | undefined) {
  return (data || []).filter((row): row is T => Boolean(row && row.title))
}

async function loadArticles() {
  try {
    const data = await contentApi.articlePage({ pageNum: 1, pageSize: 50 })
    const rows = eachRows(data?.list)
    if (!rows.length) return
    resourceArticles.value = rows.map(mapArticle)
    apiArticleIds.clear()
    rows.forEach((row) => apiArticleIds.add(row.id))
  } catch {
    /* 保留静态数据 */
  }
}

async function loadDownloads() {
  try {
    const rows = eachRows(await contentApi.downloads())
    if (rows.length) resourceDownloads.value = rows.map(mapDownload)
  } catch {
    /* 保留静态数据 */
  }
}

async function loadResourceItems(type: string) {
  return eachRows(await contentApi.resources(type))
}

async function loadTools() {
  try {
    const rows = await loadResourceItems('tool')
    if (rows.length) resourceTools.value = rows.map(mapTool)
  } catch {
    /* 保留静态数据 */
  }
}

async function loadRegulations() {
  try {
    const rows = await loadResourceItems('regulation')
    if (rows.length) chemicalRules.value = rows.map(mapRegulation)
  } catch {
    /* 保留静态数据 */
  }
}

async function loadStandards() {
  try {
    const rows = await loadResourceItems('standard')
    if (rows.length) standardUpdates.value = rows.map(mapStandard)
  } catch {
    /* 保留静态数据 */
  }
}

async function loadEvents() {
  try {
    const rows = await loadResourceItems('event')
    if (rows.length) resourceEvents.value = rows.map(mapEvent)
  } catch {
    /* 保留静态数据 */
  }
}

async function loadVideos() {
  try {
    const rows = await loadResourceItems('video')
    if (rows.length) resourceVideos.value = rows.map(mapVideo)
  } catch {
    /* 保留静态数据 */
  }
}

function loadResourceCenter() {
  return Promise.allSettled([
    loadArticles(),
    loadDownloads(),
    loadTools(),
    loadRegulations(),
    loadStandards(),
    loadEvents(),
    loadVideos()
  ])
}

/* ---------------- 技术文章 ---------------- */
const articleIndustry = ref('全部')
const articleSearch = ref('')
const activeArticle = ref<ResourceArticle | null>(null)
const articleFiles=ref<{id:string;name:string;body:string}[]>([])

/** 打开文章：接口条目按 id 拉取正文并转为段落 */
async function openArticle(article: ResourceArticle) {
  activeArticle.value = article
  articleFiles.value=[]
  if (!apiArticleIds.has(article.id)) return
  try {
    const detail = await contentApi.articleDetail(article.id)
    if (!detail || activeArticle.value?.id !== article.id) return
    articleFiles.value=detail.attachments||[]
    const content = htmlToParagraphs(detail.content)
    if (content.length) {
      activeArticle.value = { ...article, summary: detail.summary || article.summary, content }
    }
  } catch {
    /* 保留列表摘要 */
  }
}

const filteredArticles = computed(() =>
  resourceArticles.value.filter((article) => {
    const matchIndustry = articleIndustry.value === '全部' || article.industry === articleIndustry.value
    const keyword = articleSearch.value.trim().toLowerCase()
    const matchSearch =
      !keyword || `${article.title}${article.summary}${article.tags.join('')}`.toLowerCase().includes(keyword)
    return matchIndustry && matchSearch
  })
)

/* ---------------- 资料下载 ---------------- */
const downloadCategory = ref('全部')
const downloadSearch = ref('')
const downloadNotice = ref('')
let downloadTimer: number | undefined

const filteredDownloads = computed(() =>
  resourceDownloads.value.filter((item) => {
    const matchCategory = downloadCategory.value === '全部' || item.category === downloadCategory.value
    const keyword = downloadSearch.value.trim().toLowerCase()
    const matchSearch = !keyword || `${item.title}${item.desc}`.toLowerCase().includes(keyword)
    return matchCategory && matchSearch
  })
)

function downloadResource(item: ResourceDownload) {
  const content = [
    '红河州检验检测院一体化服务平台 · 资源中心',
    '',
    item.title,
    `资料类型：${item.category}`,
    `原文件格式：${item.format}（演示环境以文本文件代替）`,
    `更新时间：${item.updated}`,
    '',
    item.desc,
    '',
    '如需获取正式版文件，请联系我院业务顾问：400 0303 111'
  ].join('\n')
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${item.title}.txt`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
  downloadNotice.value = `已生成「${item.title}」演示文件`
  window.clearTimeout(downloadTimer)
  downloadTimer = window.setTimeout(() => {
    downloadNotice.value = ''
  }, 2800)
}

/* ---------------- 免费工具 ---------------- */
const toolIcons: Record<string, any> = {
  carbon: Leaf,
  chemical: FlaskConical,
  standards: BookOpen,
  green: Recycle,
  learning: GraduationCap,
  supplier: Users,
  hazard: ShieldCheck
}

const carbonOpen = ref(false)
const chemicalOpen = ref(false)
const standardsOpen = ref(false)

function openTool(tool: ResourceTool) {
  if (tool.key === 'carbon') {
    carbonOpen.value = true
    return
  }
  if (tool.key === 'chemical') {
    chemicalOpen.value = true
    return
  }
  if (tool.key === 'standards') {
    standardsOpen.value = true
    return
  }
  router.push(tool.href || '/quote')
}

type CarbonRow = { label: string; unit: string; factor: number; amount: number; co2: number }
const carbonForm = ref({ electricity: '', gas: '', diesel: '' })
const carbonError = ref('')
const carbonResult = ref<{ total: number; rows: CarbonRow[] } | null>(null)

function calculateCarbon() {
  const electricity = Number(carbonForm.value.electricity) || 0
  const gas = Number(carbonForm.value.gas) || 0
  const diesel = Number(carbonForm.value.diesel) || 0
  if (electricity <= 0 && gas <= 0 && diesel <= 0) {
    carbonError.value = '请至少填写一项大于 0 的消耗数据'
    carbonResult.value = null
    return
  }
  carbonError.value = ''
  const rows: CarbonRow[] = [
    { label: '电力消耗', unit: 'kWh', factor: 0.5703, amount: electricity, co2: electricity * 0.5703 },
    { label: '天然气', unit: 'm³', factor: 2.162, amount: gas, co2: gas * 2.162 },
    { label: '柴油', unit: 'L', factor: 2.63, amount: diesel, co2: diesel * 2.63 }
  ]
  carbonResult.value = {
    total: rows.reduce((sum, row) => sum + row.co2, 0) / 1000,
    rows
  }
}

function resetCarbon() {
  carbonForm.value = { electricity: '', gas: '', diesel: '' }
  carbonError.value = ''
  carbonResult.value = null
}

const chemicalKeyword = ref('')
const filteredChemicalRules = computed(() => {
  const keyword = chemicalKeyword.value.trim().toLowerCase()
  if (!keyword) return chemicalRules.value
  return chemicalRules.value.filter((item) =>
    `${item.substance}${item.cas}${item.regulation}${item.scope}`.toLowerCase().includes(keyword)
  )
})

const standardKeyword = ref('')
const filteredStandards = computed(() => {
  const keyword = standardKeyword.value.trim().toLowerCase()
  if (!keyword) return standardUpdates.value
  return standardUpdates.value.filter((item) => `${item.code}${item.name}${item.category}`.toLowerCase().includes(keyword))
})

/* ---------------- 新闻中心 ---------------- */
const featuredNews = computed(() => allNews[0])
const newsList = computed(() => allNews.slice(1, 6))

/* ---------------- 展会及研讨会 ---------------- */
const eventType = ref('全部')
const filteredEvents = computed(() =>
  resourceEvents.value.filter((event) => eventType.value === '全部' || event.type === eventType.value)
)

function eventDay(date: string) {
  return date.slice(8, 10)
}

function eventMonth(date: string) {
  return `${Number(date.slice(5, 7))} 月`
}

function eventDateLabel(event: ResourceEvent) {
  return event.endDate ? `${event.startDate} 至 ${event.endDate}` : event.startDate
}

function eventStatusTone(status: string) {
  if (status === '报名中') return 'border-green-600/40 bg-green-50 text-green-700'
  if (status === '即将开始') return 'border-gold/60 bg-[#FBF3E2] text-[#8B6A32]'
  return 'border-brand-line bg-[#F4F3F1] text-ink-faint'
}

const eventDialogOpen = ref(false)
const activeEvent = ref<ResourceEvent | null>(null)
const eventForm = ref({ name: '', company: '', phone: '', email: '', remark: '' })
const eventError = ref('')
const eventSubmitted = ref(false)

function openEventDialog(event: ResourceEvent) {
  if (event.status === '已结束') return
  activeEvent.value = event
  eventForm.value = { name: '', company: '', phone: '', email: '', remark: '' }
  eventError.value = ''
  eventSubmitted.value = false
  eventDialogOpen.value = true
}

function submitEvent() {
  const form = eventForm.value
  if (!form.name.trim()) {
    eventError.value = '请填写联系人姓名'
    return
  }
  if (!form.company.trim()) {
    eventError.value = '请填写单位名称'
    return
  }
  if (!/^1\d{10}$/.test(form.phone.trim())) {
    eventError.value = '请填写正确的 11 位手机号'
    return
  }
  const email = form.email.trim()
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    eventError.value = '请输入正确的邮箱地址'
    return
  }
  eventError.value = ''
  if (activeEvent.value) {
    activeEvent.value.seats = Math.max(0, activeEvent.value.seats - 1)
  }
  eventSubmitted.value = true
}

/* ---------------- 在线讲堂 ---------------- */
const courseCategory = ref('全部')
const filteredCourses = computed(() =>
  allCourses
    .filter((course) => courseCategory.value === '全部' || course.tag === courseCategory.value)
    .slice(0, 9)
)

/* ---------------- 视频 ---------------- */
const activeVideo = ref<ResourceVideo | null>(null)

/* ---------------- 路由参数联动 ---------------- */
function applyQuery() {
  activeTab.value = resolveTab(route.query.tab)

  const industry = typeof route.query.cat === 'string' ? route.query.cat : ''
  articleIndustry.value = articleIndustries.value.includes(industry) ? industry : '全部'

  const category = typeof route.query.type === 'string' ? route.query.type : ''
  downloadCategory.value = downloadCategories.value.includes(category) ? category : '全部'

  const toolKey = typeof route.query.tool === 'string' ? route.query.tool : ''
  if (toolKey) {
    const tool = resourceTools.value.find((item) => item.key === toolKey)
    if (tool) openTool(tool)
  }
}

function switchTab(tab: ResourceTab) {
  activeTab.value = tab
  if (route.query.tab === tab && Object.keys(route.query).length === 1) return
  router.replace({ path: '/resources', query: { tab } })
}

onMounted(() => {
  applyQuery()
  void loadResourceCenter()
})
watch(() => route.query, applyQuery)
</script>

<template>
  <div>
    <PageHero
      kicker="RESOURCE CENTER"
      title="资源中心"
      desc="技术文章、资料下载、免费工具、新闻与活动资讯一站式获取，助力企业高效完成标准解读与合规准备。"
      :stats="[
        { value: `${resourceArticles.length}`, label: '篇技术文章' },
        { value: `${resourceDownloads.length}`, label: '份资料下载' },
        { value: `${resourceTools.length}`, label: '个免费工具' }
      ]"
      :crumbs="[{ label: '首页', href: '/' }, { label: '资源中心' }]"
    />

    <section class="bg-[#F4F3F1] py-10 lg:py-14">
      <div class="site-container">
        <div class="border border-brand-line bg-white">
          <!-- 资源分类 Tabs -->
          <div class="no-scrollbar flex overflow-x-auto border-b border-brand-line/70 px-4 sm:px-6">
            <button
              v-for="tab in resourceTabs"
              :key="tab.key"
              class="relative shrink-0 whitespace-nowrap px-4 py-4 text-[13px] transition sm:px-6"
              :class="activeTab === tab.key ? 'font-semibold text-brand' : 'text-ink-soft hover:text-brand'"
              @click="switchTab(tab.key)"
            >
              {{ tab.label }}
              <span v-if="activeTab === tab.key" class="absolute inset-x-4 bottom-0 h-[2px] bg-brand sm:inset-x-6" />
            </button>
          </div>

          <div class="p-4 sm:p-6 lg:p-8">
            <!-- 技术文章 -->
            <div v-if="activeTab === 'articles'">
              <div class="flex flex-col gap-4 border-b border-brand-line/60 pb-5 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <h2 class="font-serif text-[20px] font-bold text-ink">技术文章</h2>
                  <p class="mt-1.5 text-[11.5px] text-ink-soft">按行业筛选技术解读与合规实践，点击卡片查看全文。</p>
                </div>
                <div class="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <select v-model="articleIndustry" class="h-10 border border-brand-line bg-white px-2 text-[12px] text-ink outline-none focus:border-brand/50">
                    <option value="全部">全部行业</option>
                    <option v-for="industry in articleIndustries" :key="industry" :value="industry">{{ industry }}</option>
                  </select>
                  <div class="relative">
                    <Search :size="15" class="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
                    <input
                      v-model="articleSearch"
                      type="search"
                      placeholder="搜索文章标题或关键词"
                      class="h-10 w-full border border-brand-line bg-white pl-9 pr-3 text-[12px] outline-none focus:border-brand/50 sm:w-[260px]"
                    />
                  </div>
                </div>
              </div>
              <p class="mt-4 text-[10.5px] text-ink-faint">共 {{ filteredArticles.length }} 篇技术文章</p>

              <div v-if="filteredArticles.length" class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <article
                  v-for="article in filteredArticles"
                  :key="article.id"
                  class="group overflow-hidden rounded-card border border-brand-line bg-white transition hover:border-brand/25 hover:shadow-card"
                >
                  <button type="button" class="flex h-full w-full flex-col text-left" @click="openArticle(article)">
                    <div class="relative aspect-[16/9] overflow-hidden">
                      <img :src="article.image" :alt="article.title" loading="lazy" class="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                      <div class="absolute inset-0 bg-gradient-to-t from-brand-deep/45 via-transparent to-transparent" />
                      <span class="absolute left-3 top-3 rounded-[2px] bg-white/92 px-2 py-0.5 text-[9.5px] font-medium text-brand">{{ article.industry }}</span>
                    </div>
                    <div class="flex flex-1 flex-col p-4">
                      <div class="flex items-center gap-2 text-[9.5px] text-ink-faint">
                        <span>{{ article.date }}</span>
                        <span class="h-px w-3 bg-brand-line" />
                        <span>{{ article.readTime }}</span>
                      </div>
                      <h3 class="mt-2 line-clamp-2 font-serif text-[15px] font-bold leading-6 text-ink transition group-hover:text-brand">{{ article.title }}</h3>
                      <p class="mt-1.5 line-clamp-2 flex-1 text-[10.5px] leading-5 text-ink-soft">{{ article.summary }}</p>
                      <span class="mt-3 inline-flex items-center gap-1 text-[10.5px] font-medium text-brand transition group-hover:gap-2">阅读全文 <ArrowRight :size="12" /></span>
                    </div>
                  </button>
                </article>
              </div>

              <div v-else class="mt-6 rounded-card border border-dashed border-brand-line py-14 text-center">
                <Search :size="26" class="mx-auto text-brand/30" />
                <p class="mt-3 font-serif text-[15px] font-bold text-ink">未找到相关文章</p>
                <p class="mt-1 text-[11px] text-ink-soft">请尝试更换行业或关键词。</p>
              </div>
            </div>

            <!-- 资料下载 -->
            <div v-else-if="activeTab === 'downloads'">
              <div class="flex flex-col gap-4 border-b border-brand-line/60 pb-5 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <h2 class="font-serif text-[20px] font-bold text-ink">资料下载</h2>
                  <p class="mt-1.5 text-[11.5px] text-ink-soft">服务手册、申请文件、培训资料与报告模板集中下载。</p>
                </div>
                <div class="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <select v-model="downloadCategory" class="h-10 border border-brand-line bg-white px-2 text-[12px] text-ink outline-none focus:border-brand/50">
                    <option value="全部">全部类型</option>
                    <option v-for="category in downloadCategories" :key="category" :value="category">{{ category }}</option>
                  </select>
                  <div class="relative">
                    <Search :size="15" class="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
                    <input
                      v-model="downloadSearch"
                      type="search"
                      placeholder="搜索资料名称"
                      class="h-10 w-full border border-brand-line bg-white pl-9 pr-3 text-[12px] outline-none focus:border-brand/50 sm:w-[260px]"
                    />
                  </div>
                </div>
              </div>

              <div class="mt-3 flex flex-wrap items-center gap-3 text-[10.5px]">
                <span class="text-ink-faint">共 {{ filteredDownloads.length }} 份资料</span>
                <span class="text-ink-faint">演示环境以文本文件代替原格式附件，正式资料请联系业务顾问获取。</span>
                <span v-if="downloadNotice" class="flex items-center gap-1 text-green-700"><CircleCheck :size="12" />{{ downloadNotice }}</span>
              </div>

              <div v-if="filteredDownloads.length" class="mt-4 border-t border-brand-line/60">
                <div
                  v-for="item in filteredDownloads"
                  :key="item.id"
                  class="flex flex-wrap items-center gap-3 border-b border-brand-line/60 px-1 py-4 sm:px-2"
                >
                  <span class="flex h-11 w-11 shrink-0 items-center justify-center border border-brand-line bg-brand-soft/50 font-serif text-[9px] font-bold text-brand">{{ item.format }}</span>
                  <div class="min-w-0 flex-1">
                    <p class="text-[12px] font-medium text-ink">{{ item.title }}</p>
                    <p class="mt-1 text-[10px] leading-5 text-ink-faint">{{ item.desc }}</p>
                    <div class="mt-1.5 flex flex-wrap items-center gap-2 text-[9.5px] text-ink-faint">
                      <span class="border border-brand-line px-1.5 py-0.5 text-brand/80">{{ item.category }}</span>
                      <span>{{ item.size }}</span>
                      <span>更新于 {{ item.updated }}</span>
                    </div>
                  </div>
                  <button
                    class="flex shrink-0 items-center gap-1 border border-brand px-3 py-1.5 text-[11px] text-brand transition hover:bg-brand hover:text-white"
                    @click="downloadResource(item)"
                  >
                    <Download :size="12" />下载
                  </button>
                </div>
              </div>
              <div v-else class="mt-6 rounded-card border border-dashed border-brand-line py-14 text-center">
                <FileText :size="26" class="mx-auto text-brand/30" />
                <p class="mt-3 font-serif text-[15px] font-bold text-ink">未找到相关资料</p>
                <p class="mt-1 text-[11px] text-ink-soft">请尝试更换资料类型或关键词。</p>
              </div>
            </div>

            <!-- 免费工具 -->
            <div v-else-if="activeTab === 'tools'">
              <div class="border-b border-brand-line/60 pb-5">
                <h2 class="font-serif text-[20px] font-bold text-ink">免费工具</h2>
                <p class="mt-1.5 text-[11.5px] text-ink-soft">在线计算、法规速查与标准动态查询，帮助您快速完成初步评估。</p>
              </div>

              <div class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <div
                  v-for="tool in resourceTools"
                  :key="tool.key"
                  class="group flex flex-col rounded-card border border-brand-line bg-white p-5 transition hover:border-brand/30 hover:shadow-card"
                >
                  <div class="flex items-start justify-between gap-2">
                    <span class="flex h-10 w-10 items-center justify-center bg-brand-soft text-brand">
                      <component :is="toolIcons[tool.key] || FlaskConical" :size="18" />
                    </span>
                    <span v-if="tool.tag" class="border border-gold/50 bg-[#FBF3E2] px-1.5 py-0.5 text-[9px] text-[#8B6A32]">{{ tool.tag }}</span>
                    <ExternalLink v-else-if="tool.mode === 'link'" :size="13" class="text-ink-faint" />
                  </div>
                  <h3 class="mt-3 font-serif text-[15px] font-bold text-ink">{{ tool.title }}</h3>
                  <p class="mt-1.5 flex-1 text-[10.5px] leading-5 text-ink-soft">{{ tool.desc }}</p>
                  <button
                    class="mt-4 inline-flex items-center gap-1.5 text-[11px] font-medium text-brand transition hover:gap-2.5"
                    @click="openTool(tool)"
                  >
                    {{ tool.mode === 'dialog' ? '立即使用' : '前往平台' }} <ArrowRight :size="13" />
                  </button>
                </div>
              </div>
              <p class="mt-4 text-[10px] text-ink-faint">工具结果为估算或演示数据，正式业务请以我院出具的检测报告与专业意见为准。</p>
            </div>

            <!-- 新闻中心 -->
            <div v-else-if="activeTab === 'news'">
              <div class="flex flex-col gap-3 border-b border-brand-line/60 pb-5 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 class="font-serif text-[20px] font-bold text-ink">新闻中心</h2>
                  <p class="mt-1.5 text-[11.5px] text-ink-soft">关注我院动态、标准更新与行业实践。</p>
                </div>
                <AppLink href="/news" class="inline-flex items-center gap-1 text-[11.5px] font-medium text-brand transition hover:gap-2">
                  进入新闻中心 <ArrowRight :size="13" />
                </AppLink>
              </div>

              <div v-if="featuredNews" class="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-[1.25fr_1fr]">
                <AppLink
                  :href="`/news/${featuredNews.id}`"
                  class="group overflow-hidden rounded-card border border-brand-line bg-white transition hover:border-brand/25 hover:shadow-card"
                >
                  <div class="relative aspect-[16/9] overflow-hidden">
                    <img :src="newsImage" alt="我院新闻" loading="lazy" class="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                    <div class="absolute inset-0 bg-gradient-to-t from-brand-deep/55 via-transparent to-transparent" />
                    <span class="absolute left-4 top-4 rounded-[2px] bg-white/92 px-2.5 py-1 text-[10px] font-medium text-brand">{{ featuredNews.category }}</span>
                  </div>
                  <div class="p-5">
                    <p class="text-[10px] tracking-[0.14em] text-ink-faint">{{ featuredNews.date }}</p>
                    <h3 class="mt-2 font-serif text-[20px] font-bold leading-snug text-ink transition group-hover:text-brand">{{ featuredNews.title }}</h3>
                    <p class="mt-2 line-clamp-2 text-[11.5px] leading-6 text-ink-soft">{{ featuredNews.desc }}</p>
                  </div>
                </AppLink>

                <div class="divide-y divide-brand-line/60 border-t border-brand-line/60 lg:border-t-0">
                  <AppLink
                    v-for="item in newsList"
                    :key="item.id"
                    :href="`/news/${item.id}`"
                    class="group flex items-start gap-3 py-3.5 transition hover:bg-brand-soft/30 lg:px-2"
                  >
                    <span class="w-10 shrink-0 text-center">
                      <span class="block font-serif text-[16px] font-bold leading-none text-brand/60">{{ item.date.slice(5) }}</span>
                      <span class="mt-1 block text-[8px] text-ink-faint">{{ item.date.slice(0, 4) }}</span>
                    </span>
                    <span class="min-w-0 flex-1">
                      <span class="flex items-center gap-2 text-[9px]">
                        <span class="text-brand/70">{{ item.category }}</span>
                        <span class="h-px w-3 bg-brand-line" />
                        <span class="text-ink-faint">{{ item.date }}</span>
                      </span>
                      <span class="mt-1 line-clamp-2 block font-serif text-[12.5px] font-semibold leading-5 text-ink transition group-hover:text-brand">{{ item.title }}</span>
                    </span>
                    <ArrowRight :size="13" class="mt-1 shrink-0 text-brand/25 transition group-hover:text-brand" />
                  </AppLink>
                </div>
              </div>
            </div>

            <!-- 展会及研讨会 -->
            <div v-else-if="activeTab === 'events'">
              <div class="flex flex-col gap-4 border-b border-brand-line/60 pb-5 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <h2 class="font-serif text-[20px] font-bold text-ink">展会及研讨会</h2>
                  <p class="mt-1.5 text-[11.5px] text-ink-soft">报名参加我院展会、论坛与专题研讨会，现场对接专家团队。</p>
                </div>
                <div class="flex flex-wrap items-center gap-1">
                  <button
                    v-for="type in eventTypes"
                    :key="type"
                    class="tab-pill shrink-0"
                    :class="eventType === type ? 'tab-pill-active' : ''"
                    @click="eventType = type"
                  >
                    {{ type }}
                  </button>
                </div>
              </div>

              <div v-if="filteredEvents.length" class="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-2">
                <article
                  v-for="event in filteredEvents"
                  :key="event.id"
                  class="flex gap-4 rounded-card border border-brand-line bg-white p-4 transition hover:border-brand/25"
                >
                  <div class="flex h-16 w-16 shrink-0 flex-col items-center justify-center border border-brand-line bg-brand-soft text-brand">
                    <span class="font-serif text-[22px] font-bold leading-none">{{ eventDay(event.startDate) }}</span>
                    <span class="mt-1 text-[9px]">{{ eventMonth(event.startDate) }}</span>
                  </div>
                  <div class="min-w-0 flex-1">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="border border-brand/25 bg-brand-soft/40 px-1.5 py-0.5 text-[9px] text-brand">{{ event.type }}</span>
                      <span class="border px-1.5 py-0.5 text-[9px]" :class="eventStatusTone(event.status)">{{ event.status }}</span>
                    </div>
                    <h3 class="mt-1.5 font-serif text-[14px] font-bold leading-6 text-ink">{{ event.title }}</h3>
                    <p class="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[9.5px] text-ink-faint">
                      <span class="flex items-center gap-1"><CalendarDays :size="11" />{{ eventDateLabel(event) }} {{ event.time }}</span>
                      <span class="flex items-center gap-1"><MapPin :size="11" />{{ event.city }} · {{ event.venue }}</span>
                    </p>
                    <p class="mt-1.5 line-clamp-2 text-[10.5px] leading-5 text-ink-soft">{{ event.desc }}</p>
                    <div class="mt-2 flex items-center justify-between gap-2">
                      <span class="text-[9.5px] text-ink-faint">{{ event.status === '已结束' ? '活动已结束' : `剩余 ${event.seats} 席` }}</span>
                      <button
                        v-if="event.status !== '已结束'"
                        class="border border-brand px-3 py-1 text-[10.5px] text-brand transition hover:bg-brand hover:text-white"
                        @click="openEventDialog(event)"
                      >
                        立即报名
                      </button>
                    </div>
                  </div>
                </article>
              </div>
              <div v-else class="mt-6 rounded-card border border-dashed border-brand-line py-14 text-center">
                <CalendarDays :size="26" class="mx-auto text-brand/30" />
                <p class="mt-3 font-serif text-[15px] font-bold text-ink">暂无该类型活动</p>
                <p class="mt-1 text-[11px] text-ink-soft">请切换活动类型查看其他安排。</p>
              </div>
            </div>

            <!-- 在线讲堂 -->
            <div v-else-if="activeTab === 'courses'">
              <div class="flex flex-col gap-4 border-b border-brand-line/60 pb-5 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <h2 class="font-serif text-[20px] font-bold text-ink">在线讲堂</h2>
                  <p class="mt-1.5 text-[11.5px] text-ink-soft">体系标准、生产运营与可持续发展课程，免费在线学习。</p>
                </div>
                <AppLink href="/courses" class="inline-flex items-center gap-1 text-[11.5px] font-medium text-brand transition hover:gap-2">
                  进入在线讲堂 <ArrowRight :size="13" />
                </AppLink>
              </div>

              <div class="mt-4 flex flex-wrap items-center gap-1">
                <button
                  v-for="category in courseCategories"
                  :key="category"
                  class="tab-pill shrink-0"
                  :class="courseCategory === category ? 'tab-pill-active' : ''"
                  @click="courseCategory = category"
                >
                  {{ category }}
                </button>
              </div>

              <div class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <AppLink
                  v-for="course in filteredCourses"
                  :key="course.id"
                  :href="`/course/${course.id}`"
                  class="group flex flex-col overflow-hidden rounded-card border border-brand-line bg-white transition duration-300 hover:-translate-y-1 hover:border-brand/25 hover:shadow-lift"
                >
                  <div class="relative aspect-[16/10] overflow-hidden bg-brand-mist">
                    <img :src="course.image" :alt="course.title" loading="lazy" class="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                    <div class="absolute inset-0 bg-brand-deep/20" />
                    <span class="absolute left-2.5 top-2.5 rounded-[2px] bg-brand-dark/80 px-2 py-[3px] text-[9px] text-white backdrop-blur">{{ course.tag }}</span>
                    <span class="absolute right-2.5 top-2.5 flex items-center gap-1 rounded-[2px] bg-black/35 px-2 py-[3px] text-[9px] text-white/90 backdrop-blur"><Clock3 :size="10" />{{ course.duration }}</span>
                  </div>
                  <div class="flex flex-1 flex-col p-4">
                    <h3 class="line-clamp-1 font-serif text-[14.5px] font-bold text-ink transition group-hover:text-brand">{{ course.title }}</h3>
                    <p class="mt-1.5 line-clamp-1 text-[10.5px] text-ink-soft">{{ course.sub }}</p>
                    <p class="mt-2 line-clamp-2 flex-1 text-[10px] leading-5 text-ink-faint">{{ course.desc }}</p>
                    <div class="mt-3 flex items-center justify-between border-t border-brand-line/60 pt-2.5">
                      <span class="text-[9.5px] text-ink-faint">{{ course.level }} · {{ course.format }}</span>
                      <span class="text-[10px] text-brand">免费学习 →</span>
                    </div>
                  </div>
                </AppLink>
              </div>

              <div v-if="!filteredCourses.length" class="mt-6 rounded-card border border-dashed border-brand-line py-14 text-center">
                <p class="font-serif text-[15px] font-bold text-ink">暂无该分类课程</p>
                <p class="mt-1 text-[11px] text-ink-soft">请切换其他课程分类查看。</p>
              </div>
            </div>

            <!-- 视频 -->
            <div v-else>
              <div class="border-b border-brand-line/60 pb-5">
                <h2 class="font-serif text-[20px] font-bold text-ink">视频专区</h2>
                <p class="mt-1.5 text-[11.5px] text-ink-soft">实验室探访、服务流程指引与专家解读视频。</p>
              </div>

              <div class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <button
                  v-for="video in resourceVideos"
                  :key="video.id"
                  type="button"
                  class="group overflow-hidden rounded-card border border-brand-line bg-white text-left transition hover:border-brand/25 hover:shadow-card"
                  @click="activeVideo = video"
                >
                  <div class="relative aspect-[16/9] overflow-hidden">
                    <img :src="video.image" :alt="video.title" loading="lazy" class="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                    <div class="absolute inset-0 bg-brand-deep/30" />
                    <span class="absolute left-3 top-3 rounded-[2px] bg-white/92 px-2 py-0.5 text-[9.5px] font-medium text-brand">{{ video.category }}</span>
                    <span class="absolute bottom-3 right-3 flex items-center gap-1 rounded-[2px] bg-black/45 px-2 py-0.5 text-[9.5px] text-white/90"><Clock3 :size="10" />{{ video.duration }}</span>
                    <span class="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-white/15 text-white backdrop-blur transition duration-300 group-hover:bg-white/25">
                      <Play :size="17" fill="currentColor" />
                    </span>
                  </div>
                  <div class="p-4">
                    <h3 class="line-clamp-1 font-serif text-[14.5px] font-bold text-ink transition group-hover:text-brand">{{ video.title }}</h3>
                    <p class="mt-1.5 line-clamp-2 text-[10.5px] leading-5 text-ink-soft">{{ video.desc }}</p>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <CtaBand
      title="需要标准解读或资料支持？"
      desc="联系我院业务顾问，获取行业专属的标准清单、检测方案与培训资料。"
      primary-label="咨询业务顾问"
      secondary-label="浏览在线讲堂"
      secondary-href="/courses"
    />

    <!-- 技术文章详情 -->
    <BaseModal
      :open="Boolean(activeArticle)"
      :title="activeArticle?.title ?? '技术文章'"
      width="lg"
      @update:open="activeArticle = null"
    >
      <template v-if="activeArticle">
        <div v-if="articleFiles.length" class="mb-3 text-xs"><strong class="mr-3">证书附件</strong><button v-for="file in articleFiles" :key="file.id" class="text-brand" @click="downloadDemo(file.name,file.body)">下载 {{file.name}}</button></div>
        <div class="flex flex-wrap items-center gap-3 text-[10.5px] text-ink-faint">
          <span class="border border-brand/25 bg-brand-soft/40 px-2 py-0.5 text-brand">{{ activeArticle.industry }}</span>
          <span>{{ activeArticle.date }}</span>
          <span class="flex items-center gap-1"><Clock3 :size="11" />{{ activeArticle.readTime }}</span>
        </div>
        <img :src="activeArticle.image" :alt="activeArticle.title" class="mt-4 aspect-[16/8] w-full rounded-[3px] object-cover" />
        <div class="mt-4 space-y-3 text-[12.5px] leading-7 text-ink-soft">
          <p v-for="(paragraph, i) in activeArticle.content" :key="i">{{ paragraph }}</p>
        </div>
        <div class="mt-5 flex flex-wrap gap-2">
          <span v-for="tag in activeArticle.tags" :key="tag" class="border border-brand-line px-2 py-0.5 text-[9.5px] text-ink-faint"># {{ tag }}</span>
        </div>
      </template>
      <template #footer>
        <div class="flex items-center justify-end gap-2">
          <button type="button" class="border border-brand-line bg-white px-4 py-1.5 text-[11.5px] text-ink-soft transition hover:border-brand/40 hover:text-brand" @click="activeArticle = null">关闭</button>
          <AppLink href="/quote" class="bg-brand px-5 py-1.5 text-[11.5px] font-medium text-white transition hover:bg-brand-dark">咨询相关服务</AppLink>
        </div>
      </template>
    </BaseModal>

    <!-- 碳足迹计算器 -->
    <BaseModal v-model:open="carbonOpen" title="碳足迹计算器" width="md" :close-on-overlay="false">
      <p class="text-[10.5px] leading-5 text-ink-soft">
        输入统计周期内的能源消耗量，快速估算范围一与范围二碳排放。演示排放因子仅供参考，正式核算请以适用方法学为准。
      </p>
      <div class="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <label class="block">
          <span class="mb-1.5 block text-[11px] text-ink">电力消耗（kWh）</span>
          <input v-model="carbonForm.electricity" type="number" min="0" placeholder="如：12000" class="h-9 w-full border border-brand-line px-3 text-[11.5px] outline-none focus:border-brand/50" />
        </label>
        <label class="block">
          <span class="mb-1.5 block text-[11px] text-ink">天然气（m³）</span>
          <input v-model="carbonForm.gas" type="number" min="0" placeholder="如：800" class="h-9 w-full border border-brand-line px-3 text-[11.5px] outline-none focus:border-brand/50" />
        </label>
        <label class="block">
          <span class="mb-1.5 block text-[11px] text-ink">柴油（L）</span>
          <input v-model="carbonForm.diesel" type="number" min="0" placeholder="如：200" class="h-9 w-full border border-brand-line px-3 text-[11.5px] outline-none focus:border-brand/50" />
        </label>
      </div>
      <p v-if="carbonError" class="mt-2 text-[11px] text-brand">{{ carbonError }}</p>
      <button type="button" class="mt-4 bg-brand px-5 py-2 text-[12px] font-semibold text-white transition hover:bg-brand-dark" @click="calculateCarbon">计算碳排放</button>

      <div v-if="carbonResult" class="mt-4 border border-brand-line/70">
        <div class="flex items-baseline justify-between border-b border-brand-line/60 bg-brand-soft/40 px-4 py-3">
          <span class="text-[11px] text-ink-soft">预计碳排放总量</span>
          <span class="font-serif text-[22px] font-bold text-brand">{{ carbonResult.total.toFixed(3) }} <span class="text-[11px] font-normal">tCO₂e</span></span>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full min-w-[460px] border-collapse text-[10.5px]">
            <thead>
              <tr class="bg-[#FAFAF8] text-ink-faint">
                <th class="border-b border-brand-line/50 px-3 py-2 text-left font-normal">排放源</th>
                <th class="border-b border-brand-line/50 px-3 py-2 text-right font-normal">消耗量</th>
                <th class="border-b border-brand-line/50 px-3 py-2 text-right font-normal">排放因子</th>
                <th class="border-b border-brand-line/50 px-3 py-2 text-right font-normal">排放量（kgCO₂e）</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in carbonResult.rows" :key="row.label" class="text-ink">
                <td class="border-b border-brand-line/40 px-3 py-2">{{ row.label }}</td>
                <td class="border-b border-brand-line/40 px-3 py-2 text-right">{{ row.amount }} {{ row.unit }}</td>
                <td class="border-b border-brand-line/40 px-3 py-2 text-right">{{ row.factor }}</td>
                <td class="border-b border-brand-line/40 px-3 py-2 text-right">{{ row.co2.toFixed(2) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <template #footer>
        <div class="flex items-center justify-end gap-2">
          <button type="button" class="border border-brand-line bg-white px-4 py-1.5 text-[11.5px] text-ink-soft transition hover:border-brand/40 hover:text-brand" @click="resetCarbon">重置数据</button>
          <button type="button" class="bg-brand px-5 py-1.5 text-[11.5px] font-medium text-white transition hover:bg-brand-dark" @click="carbonOpen = false">关闭</button>
        </div>
      </template>
    </BaseModal>

    <!-- 化学品法规查询 -->
    <BaseModal v-model:open="chemicalOpen" title="化学品法规查询" width="lg" :close-on-overlay="false">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p class="text-[10.5px] leading-5 text-ink-soft">覆盖 RoHS、REACH、POPs 与食品接触材料的常见限制物质，输入物质名称、CAS 号或法规名称查询。</p>
        <div class="relative w-full sm:w-[240px]">
          <Search :size="14" class="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
          <input v-model="chemicalKeyword" type="search" placeholder="搜索物质 / CAS / 法规" class="h-9 w-full border border-brand-line pl-9 pr-3 text-[11.5px] outline-none focus:border-brand/50" />
        </div>
      </div>
      <p class="mt-3 text-[10px] text-ink-faint">共 {{ filteredChemicalRules.length }} 条限制要求</p>
      <div class="mt-2 overflow-x-auto">
        <table class="w-full min-w-[640px] border-collapse text-[10.5px]">
          <thead>
            <tr class="bg-[#FAFAF8] text-ink-faint">
              <th class="border-b border-brand-line/60 px-3 py-2 text-left font-normal">物质名称</th>
              <th class="border-b border-brand-line/60 px-3 py-2 text-left font-normal">CAS 号</th>
              <th class="border-b border-brand-line/60 px-3 py-2 text-left font-normal">法规</th>
              <th class="border-b border-brand-line/60 px-3 py-2 text-left font-normal">限值</th>
              <th class="border-b border-brand-line/60 px-3 py-2 text-left font-normal">适用范围</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in filteredChemicalRules" :key="item.cas" class="text-ink">
              <td class="border-b border-brand-line/40 px-3 py-2">{{ item.substance }}</td>
              <td class="border-b border-brand-line/40 px-3 py-2 font-serif text-ink-soft">{{ item.cas }}</td>
              <td class="border-b border-brand-line/40 px-3 py-2 text-brand/80">{{ item.regulation }}</td>
              <td class="border-b border-brand-line/40 px-3 py-2">{{ item.limit }}</td>
              <td class="border-b border-brand-line/40 px-3 py-2 text-ink-soft">{{ item.scope }}</td>
            </tr>
          </tbody>
        </table>
        <p v-if="!filteredChemicalRules.length" class="py-8 text-center text-[11px] text-ink-faint">未查询到相关限制物质</p>
      </div>
      <template #footer>
        <div class="flex items-center justify-between gap-2">
          <span class="text-[9.5px] text-ink-faint">法规持续更新，具体适用性请咨询业务顾问。</span>
          <button type="button" class="bg-brand px-5 py-1.5 text-[11.5px] font-medium text-white transition hover:bg-brand-dark" @click="chemicalOpen = false">关闭</button>
        </div>
      </template>
    </BaseModal>

    <!-- 标准资讯查询 -->
    <BaseModal v-model:open="standardsOpen" title="标准资讯查询" width="lg" :close-on-overlay="false">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p class="text-[10.5px] leading-5 text-ink-soft">查询常用管理体系与产品标准的实施状态、生效日期与换版信息。</p>
        <div class="relative w-full sm:w-[240px]">
          <Search :size="14" class="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
          <input v-model="standardKeyword" type="search" placeholder="搜索标准号或名称" class="h-9 w-full border border-brand-line pl-9 pr-3 text-[11.5px] outline-none focus:border-brand/50" />
        </div>
      </div>
      <p class="mt-3 text-[10px] text-ink-faint">共 {{ filteredStandards.length }} 条标准记录</p>
      <div class="mt-2 overflow-x-auto">
        <table class="w-full min-w-[600px] border-collapse text-[10.5px]">
          <thead>
            <tr class="bg-[#FAFAF8] text-ink-faint">
              <th class="border-b border-brand-line/60 px-3 py-2 text-left font-normal">标准号</th>
              <th class="border-b border-brand-line/60 px-3 py-2 text-left font-normal">标准名称</th>
              <th class="border-b border-brand-line/60 px-3 py-2 text-left font-normal">状态</th>
              <th class="border-b border-brand-line/60 px-3 py-2 text-left font-normal">生效日期</th>
              <th class="border-b border-brand-line/60 px-3 py-2 text-left font-normal">类别</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in filteredStandards" :key="item.code" class="text-ink">
              <td class="border-b border-brand-line/40 px-3 py-2 font-serif">{{ item.code }}</td>
              <td class="border-b border-brand-line/40 px-3 py-2">{{ item.name }}</td>
              <td class="border-b border-brand-line/40 px-3 py-2 text-brand/80">{{ item.status }}</td>
              <td class="border-b border-brand-line/40 px-3 py-2 text-ink-soft">{{ item.date }}</td>
              <td class="border-b border-brand-line/40 px-3 py-2 text-ink-soft">{{ item.category }}</td>
            </tr>
          </tbody>
        </table>
        <p v-if="!filteredStandards.length" class="py-8 text-center text-[11px] text-ink-faint">未查询到相关标准</p>
      </div>
      <template #footer>
        <div class="flex items-center justify-between gap-2">
          <span class="text-[9.5px] text-ink-faint">标准信息以官方发布为准，如需标准全文或换版辅导请联系我院。</span>
          <button type="button" class="bg-brand px-5 py-1.5 text-[11.5px] font-medium text-white transition hover:bg-brand-dark" @click="standardsOpen = false">关闭</button>
        </div>
      </template>
    </BaseModal>

    <!-- 活动报名 -->
    <BaseModal
      v-model:open="eventDialogOpen"
      :title="eventSubmitted ? '报名成功' : '活动报名'"
      width="md"
      :close-on-overlay="false"
    >
      <template v-if="activeEvent">
        <div class="border border-brand-line/60 bg-brand-soft/40 px-4 py-3">
          <p class="font-serif text-[13px] font-bold text-ink">{{ activeEvent.title }}</p>
          <p class="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-ink-soft">
            <span class="flex items-center gap-1"><CalendarDays :size="11" />{{ eventDateLabel(activeEvent) }} {{ activeEvent.time }}</span>
            <span class="flex items-center gap-1"><MapPin :size="11" />{{ activeEvent.city }} · {{ activeEvent.venue }}</span>
          </p>
        </div>

        <div v-if="eventSubmitted" class="mt-4 flex items-start gap-2 border border-green-600/30 bg-green-50 px-4 py-3 text-[11px] leading-6 text-green-700">
          <CircleCheck :size="15" class="mt-0.5 shrink-0" />
          <span>报名信息已提交，我们将通过短信或邮件发送参会确认，请保持通讯畅通。</span>
        </div>

        <div v-else class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <p v-if="eventError" class="sm:col-span-2 border border-[#F5C6C6] bg-[#FDF3F3] px-3 py-2 text-[10.5px] text-[#C0362C]">{{ eventError }}</p>
          <label class="block">
            <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>联系人姓名</span>
            <input v-model="eventForm.name" type="text" placeholder="请输入姓名" class="h-9 w-full border border-brand-line px-3 text-[11.5px] outline-none focus:border-brand/50" />
          </label>
          <label class="block">
            <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>单位名称</span>
            <input v-model="eventForm.company" type="text" placeholder="请输入单位名称" class="h-9 w-full border border-brand-line px-3 text-[11.5px] outline-none focus:border-brand/50" />
          </label>
          <label class="block">
            <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>手机号</span>
            <input v-model="eventForm.phone" type="tel" maxlength="11" placeholder="11 位手机号" class="h-9 w-full border border-brand-line px-3 text-[11.5px] outline-none focus:border-brand/50" />
          </label>
          <label class="block">
            <span class="mb-1.5 text-[11px] text-ink">邮箱</span>
            <input v-model="eventForm.email" type="email" placeholder="用于接收参会确认（选填）" class="h-9 w-full border border-brand-line px-3 text-[11.5px] outline-none focus:border-brand/50" />
          </label>
          <label class="block sm:col-span-2">
            <span class="mb-1.5 text-[11px] text-ink">备注</span>
            <textarea v-model="eventForm.remark" rows="3" placeholder="如需咨询参会事宜，请在此留言" class="w-full border border-brand-line px-3 py-2 text-[11.5px] outline-none focus:border-brand/50" />
          </label>
        </div>
      </template>
      <template #footer>
        <div class="flex items-center justify-end gap-2">
          <button type="button" class="border border-brand-line bg-white px-4 py-1.5 text-[11.5px] text-ink-soft transition hover:border-brand/40 hover:text-brand" @click="eventDialogOpen = false">{{ eventSubmitted ? '完成' : '取消' }}</button>
          <button v-if="!eventSubmitted" type="button" class="bg-brand px-5 py-1.5 text-[11.5px] font-medium text-white transition hover:bg-brand-dark" @click="submitEvent">提交报名</button>
        </div>
      </template>
    </BaseModal>

    <!-- 视频详情 -->
    <BaseModal
      :open="Boolean(activeVideo)"
      :title="activeVideo?.title ?? '视频'"
      width="lg"
      @update:open="activeVideo = null"
    >
      <template v-if="activeVideo">
        <div class="relative aspect-video overflow-hidden rounded-[3px] bg-brand-deep">
          <img :src="activeVideo.image" :alt="activeVideo.title" class="h-full w-full object-cover opacity-70" />
          <div class="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/25 text-white">
            <span class="flex h-14 w-14 items-center justify-center rounded-full border border-white/50 bg-white/15">
              <Play :size="20" fill="currentColor" />
            </span>
            <span class="text-[11px] text-white/80">演示环境暂不提供在线播放</span>
          </div>
          <span class="absolute bottom-3 right-3 rounded-[2px] bg-black/45 px-2 py-0.5 text-[10px] text-white/90">{{ activeVideo.duration }}</span>
        </div>
        <div class="mt-4 flex flex-wrap items-center gap-3 text-[10.5px] text-ink-faint">
          <span class="border border-brand/25 bg-brand-soft/40 px-2 py-0.5 text-brand">{{ activeVideo.category }}</span>
          <span class="flex items-center gap-1"><Clock3 :size="11" />{{ activeVideo.duration }}</span>
        </div>
        <p class="mt-3 text-[12px] leading-7 text-ink-soft">{{ activeVideo.desc }}</p>
        <div class="mt-4 border border-brand-line/60 px-4 py-3">
          <p class="text-[11.5px] font-medium text-ink">内容章节</p>
          <ul class="mt-2 space-y-1.5">
            <li v-for="(chapter, index) in activeVideo.chapters" :key="chapter" class="flex items-start gap-2 text-[10.5px] leading-5 text-ink-soft">
              <span class="font-serif text-[9px] text-brand/60">{{ String(index + 1).padStart(2, '0') }}</span>{{ chapter }}
            </li>
          </ul>
        </div>
        <p class="mt-3 text-[10px] text-ink-faint">如需观看完整视频或预约实验室参观，请联系我院业务顾问。</p>
      </template>
      <template #footer>
        <div class="flex items-center justify-end gap-2">
          <button type="button" class="border border-brand-line bg-white px-4 py-1.5 text-[11.5px] text-ink-soft transition hover:border-brand/40 hover:text-brand" @click="activeVideo = null">关闭</button>
          <AppLink href="/quote" class="bg-brand px-5 py-1.5 text-[11.5px] font-medium text-white transition hover:bg-brand-dark">联系我院</AppLink>
        </div>
      </template>
    </BaseModal>
  </div>
</template>

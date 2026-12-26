<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { ArrowRight, Clock3, Play, Search, Sparkles } from '@lucide/vue'
import AppLink from '../components/AppLink.vue'
import PageHero from '../components/PageHero.vue'
import CtaBand from '../components/CtaBand.vue'
import SectionHeading from '../components/SectionHeading.vue'
import { contentApi } from '../api/content'
import type { ApiCourse } from '../api/content'
import { allCourses } from '../data/catalog'
import type { CourseItem } from '../data/catalog'
import courseTraining from '../assets/img/c-training.jpg'

const search = ref('')
const activeCategory = ref('全部')
const categories = ref<string[]>(['全部'])

/** 接口数据优先，失败或为空时保留静态课程 */
const courseList = ref<CourseItem[]>([...allCourses])

function plainText(html?: string | null) {
  if (!html) return ''
  const doc = new DOMParser().parseFromString(html, 'text/html')
  return (doc.body.textContent || '').replace(/\s+/g, ' ').trim()
}

function mapCourse(row: ApiCourse): CourseItem {
  return {
    id: row.id,
    title: row.title || '',
    sub: row.subTitle || row.categoryName || '我院培训中心',
    tag: row.categoryName || '体系标准',
    duration: row.durationMinutes ? `${row.durationMinutes} 分钟` : '45 分钟',
    image: row.cover || courseTraining,
    level: row.levelLabel || '基础',
    format: row.formatLabel || '在线课程',
    desc:
      plainText(row.intro) ||
      '课程围绕核心概念、标准要求与实务案例展开，帮助学员快速建立知识框架并应用于实际工作。'
  }
}

async function loadCategories() {
  try {
    const rows = await contentApi.categories('course')
    const names = (rows || []).map((item) => item.categoryName).filter(Boolean)
    categories.value = ['全部', ...names]
  } catch {
    categories.value = ['全部']
  }
}

async function loadCourses() {
  const category = activeCategory.value === '全部' ? undefined : activeCategory.value
  try {
    const data = await contentApi.courses({ category })
    const list = (data || []).filter((row) => row && row.title).map(mapCourse)
    courseList.value = list.length || category ? list : [...allCourses]
  } catch {
    courseList.value = [...allCourses]
  }
}

watch(activeCategory, loadCourses)
onMounted(() => {
  loadCategories()
  loadCourses()
})

const filtered = computed(() => {
  let list = courseList.value
  if (search.value.trim()) {
    const keyword = search.value.trim().toLowerCase()
    list = list.filter((course) => `${course.title}${course.sub}${course.tag}`.toLowerCase().includes(keyword))
  }
  return list
})

const schedule = [
  { date: '11 / 18', city: '上海', title: 'ISO 9001:2026 新版标准解读与换版辅导', type: '线下公开课' },
  { date: '11 / 25', city: '深圳', title: '新版 FMEA 失效模式分析实战工作坊', type: '线下公开课' },
  { date: '12 / 03', city: '线上', title: '欧盟电池法规合规路径专题直播', type: '在线直播' },
  { date: '12 / 12', city: '苏州', title: 'IATF 16949 内审员能力提升训练营', type: '线下公开课' }
]
</script>

<template>
  <div>
    <PageHero
      kicker="HHJCY ACADEMY"
      title="在线讲堂与培训课程"
      desc="体系标准、生产运营、职场管理与可持续发展系列课程，由我院专家讲师团队打造，随时随地开启专业成长。"
      :image="courseTraining"
      badge="我院培训中心"
      :stats="[
        { value: '300+', label: '年度课程' },
        { value: '10+', label: '在线课程主题' },
        { value: '6,000+', label: '年度学员' }
      ]"
      :actions="[
        { label: '查看公开课排期', href: '#schedule' },
        { label: '企业定制内训', href: '/quote' }
      ]"
      :crumbs="[{ label: '首页', href: '/' }, { label: '在线讲堂' }]"
    />

    <section class="bg-white py-14 lg:py-20">
      <div class="site-container">
        <div class="flex flex-col gap-4 border-b border-brand-line/70 pb-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p class="flex items-center gap-2.5 eyebrow"><span class="h-[2px] w-6 bg-brand" />COURSE LIBRARY</p>
            <h2 class="mt-2 font-serif text-[26px] font-bold text-ink">全部课程</h2>
            <p class="mt-1.5 text-[11.5px] text-ink-soft">免费课程可在线学习，部分课程支持企业内训与定制。</p>
          </div>

          <div class="relative w-full sm:w-[280px]">
            <Search :size="15" class="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
            <input
              v-model="search"
              type="search"
              placeholder="搜索课程主题，如 ISO 9001"
              class="h-10 w-full rounded-[3px] border border-brand-line bg-white pl-9 pr-3 text-[12px] outline-none focus:border-brand/50"
            />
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
          <span class="ml-auto hidden shrink-0 text-[10.5px] text-ink-faint sm:block">共 {{ filtered.length }} 门课程</span>
        </div>

        <div v-if="filtered.length" class="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <AppLink
            v-for="course in filtered"
            :key="course.id"
            :href="`/course/${course.id}`"
            class="card group flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:border-brand/25 hover:shadow-lift"
          >
            <div class="relative aspect-[16/10] overflow-hidden bg-brand-mist">
              <img :src="course.image" :alt="course.title" loading="lazy" class="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
              <div class="absolute inset-0 bg-brand-deep/20" />
              <span class="absolute left-2.5 top-2.5 rounded-[2px] bg-brand-dark/80 px-2 py-[3px] text-[9px] text-white backdrop-blur">{{ course.tag }}</span>
              <span class="absolute right-2.5 top-2.5 flex items-center gap-1 rounded-[2px] bg-black/35 px-2 py-[3px] text-[9px] text-white/90 backdrop-blur"><Clock3 :size="10" />{{ course.duration }}</span>
              <span class="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-white/15 text-white opacity-0 backdrop-blur transition duration-300 group-hover:opacity-100">
                <Play :size="16" fill="currentColor" />
              </span>
            </div>
            <div class="flex flex-1 flex-col p-4">
              <h3 class="line-clamp-1 font-serif text-[15.5px] font-bold text-ink transition group-hover:text-brand">{{ course.title }}</h3>
              <p class="mt-1.5 line-clamp-1 text-[10.5px] text-ink-soft">{{ course.sub }}</p>
              <p class="mt-2 line-clamp-2 flex-1 text-[10px] leading-5 text-ink-faint">{{ course.desc }}</p>
              <div class="mt-3 flex items-center justify-between border-t border-brand-line/60 pt-2.5">
                <span class="text-[9.5px] text-ink-faint">{{ course.level }} · {{ course.format }}</span>
                <span class="text-[10px] text-brand">免费学习 →</span>
              </div>
            </div>
          </AppLink>
        </div>

        <div v-else class="mt-10 rounded-card border border-dashed border-brand-line py-14 text-center">
          <Search :size="28" class="mx-auto text-brand/30" />
          <p class="mt-3 font-serif text-[16px] font-bold text-ink">未找到相关课程</p>
          <p class="mt-1 text-[11px] text-ink-soft">尝试更换关键词，或提交企业内训需求。</p>
          <AppLink href="/quote" class="mt-4 inline-flex items-center gap-1 text-[11px] text-brand">定制企业内训 <ArrowRight :size="12" /></AppLink>
        </div>
      </div>
    </section>

    <section class="border-y border-brand-line/60 bg-brand-soft py-14 lg:py-16">
      <div class="site-container">
        <SectionHeading
          kicker="LEARNING PATH"
          title="从学习到应用的三步路径"
          desc="结合岗位能力目标选择课程，通过测评与实操巩固，形成可落地的方法与工具。"
        />
        <div class="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div v-for="(step, i) in [
            { no: '01', title: '选择学习方向', desc: '按体系标准、生产运营、职场管理或可持续发展选择课程组合。' },
            { no: '02', title: '完成课程与测评', desc: '在线学习核心内容，参与案例研讨与知识测评。' },
            { no: '03', title: '应用到工作场景', desc: '将工具与方法带回岗位，结合企业实际持续改进。' }
          ]" :key="step.no" class="relative rounded-card border border-brand-line bg-white p-6">
            <span class="font-serif text-[34px] font-bold leading-none text-brand/20">{{ step.no }}</span>
            <h3 class="mt-4 font-serif text-[16px] font-bold text-ink">{{ step.title }}</h3>
            <p class="mt-2 text-[11px] leading-6 text-ink-soft">{{ step.desc }}</p>
            <Sparkles v-if="i === 2" :size="18" class="absolute right-5 top-5 text-gold" />
          </div>
        </div>
      </div>
    </section>

    <section id="schedule" class="scroll-mt-32 bg-white py-14 lg:py-16">
      <div class="site-container">
        <SectionHeading
          kicker="UPCOMING SCHEDULE"
          title="近期公开课排期"
          desc="以下为部分线下公开课与直播安排，具体以报名页面为准。"
          more-label="获取完整课表"
          more-href="/quote"
        />
        <div class="mt-7 overflow-hidden rounded-card border border-brand-line">
          <div class="hidden grid-cols-[100px_80px_1fr_120px_100px] gap-4 border-b border-brand-line bg-brand-soft/70 px-5 py-3 text-[10px] text-ink-faint md:grid">
            <span>日期</span><span>城市</span><span>课程主题</span><span>形式</span><span class="text-right">报名</span>
          </div>
          <div v-for="item in schedule" :key="item.title" class="grid grid-cols-1 gap-2 border-b border-brand-line/60 px-5 py-4 text-[11px] md:grid-cols-[100px_80px_1fr_120px_100px] md:items-center md:gap-4">
            <span class="font-serif text-[13px] font-bold text-brand">{{ item.date }}</span>
            <span class="text-ink-soft">{{ item.city }}</span>
            <span class="font-medium text-ink">{{ item.title }}</span>
            <span class="w-fit rounded-[2px] bg-brand-soft px-2 py-1 text-[9px] text-brand">{{ item.type }}</span>
            <AppLink href="/quote" class="flex items-center gap-1 text-[10px] font-medium text-brand md:justify-end">预约报名 <ArrowRight :size="12" /></AppLink>
          </div>
        </div>
      </div>
    </section>

    <CtaBand title="企业需要定制内训？" desc="结合企业行业、岗位与体系现状，我院可定制课程内容、案例与考核方式，安排讲师到企业授课。" primary-label="定制企业内训" secondary-label="查看培训服务" secondary-href="/training" />
  </div>
</template>

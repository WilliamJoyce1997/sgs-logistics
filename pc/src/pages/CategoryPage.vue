<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { ArrowRight, ArrowUpRight, ChevronDown, Clock3, Flame } from '@lucide/vue'
import AppLink from '../components/AppLink.vue'
import PageHero from '../components/PageHero.vue'
import CtaBand from '../components/CtaBand.vue'
import SectionHeading from '../components/SectionHeading.vue'
import { contentApi } from '../api/content'
import type { ApiServicePage } from '../api/content'
import { allCourses, catalogPages } from '../data/catalog'
import type { CatalogPageData } from '../data/catalog'

const props = defineProps<{ pageKey: string }>()
const apiPage = ref<ApiServicePage | null>(null)
const activeFaq = ref<number | null>(0)

const text = (value: unknown) => (value === null || value === undefined ? '' : String(value))

function blockRows(data: ApiServicePage, blockType: string) {
  const block = (data.blocks || []).find((row) => row.blockType === blockType)
  return Array.isArray(block?.content) ? (block?.content as Array<Record<string, unknown>>) : []
}

/** 接口配置优先，字段缺失时逐项回退静态目录 */
function mapPage(base: CatalogPageData | undefined, data: ApiServicePage): CatalogPageData {
  const stats = (data.stats || [])
    .map((row) => ({ value: text(row.value), label: text(row.label) }))
    .filter((row) => row.value || row.label)

  const groups = (data.groups || [])
    .map((group) => ({
      title: group.groupTitle || '',
      desc: group.groupDesc || '',
      items: (group.items || [])
        .map((item) => ({
          name: item.itemName || '',
          desc: item.itemDesc || '',
          hot: item.hot === '1' || item.hot === 'true'
        }))
        .filter((item) => item.name)
    }))
    .filter((group) => group.title && group.items.length)

  const process = blockRows(data, 'process')
    .map((row) => ({ no: text(row.no), title: text(row.title), desc: text(row.desc) }))
    .filter((row) => row.title)

  const faqs = blockRows(data, 'faq')
    .map((row) => ({ q: text(row.q), a: text(row.a) }))
    .filter((row) => row.q)

  const related = blockRows(data, 'link')
    .map((row) => ({ label: text(row.label), href: text(row.href) || '#' }))
    .filter((row) => row.label)

  return {
    key: props.pageKey,
    kicker: data.kicker || base?.kicker || '',
    title: data.pageTitle || base?.title || '',
    desc: data.description || base?.desc || '',
    badge: data.badge || base?.badge || '',
    image: data.image || base?.image || '',
    stats: stats.length ? stats : base?.stats ?? [],
    groups: groups.length ? groups : base?.groups ?? [],
    process: process.length ? process : base?.process ?? [],
    faqs: faqs.length ? faqs : base?.faqs ?? [],
    related: related.length ? related : base?.related ?? [],
    showCourses:
      data.showCourses === null || data.showCourses === undefined
        ? base?.showCourses
        : data.showCourses === '1'
  }
}

const page = computed<CatalogPageData | null>(() => {
  const base = catalogPages[props.pageKey]
  if (!apiPage.value) return base ?? null
  return mapPage(base, apiPage.value)
})

async function loadPage() {
  apiPage.value = null
  try {
    const data = await contentApi.servicePage(props.pageKey)
    if (data && data.pageKey) apiPage.value = data
  } catch {
    apiPage.value = null
  }
}

onMounted(loadPage)
watch(() => props.pageKey, loadPage)

const heroActions = computed(() => [
  { label: '获取方案与报价', href: '/quote' },
  { label: '在线下单', href: '/mall' }
])
</script>

<template>
  <div v-if="page">
    <PageHero
      :kicker="page.kicker"
      :title="page.title"
      :desc="page.desc"
      :image="page.image"
      :badge="page.badge"
      :stats="page.stats"
      :actions="heroActions"
      :crumbs="[{ label: '首页', href: '/' }, { label: page.title }]"
    />

    <section class="bg-white py-14 lg:py-20">
      <div class="site-container">
        <SectionHeading
          kicker="SERVICE SCOPE"
          :title="`${page.title} · 服务范围`"
          desc="按业务领域梳理核心服务，便于快速定位所需的测试、检验、认证或培训方案。"
          more-label="返回服务总览"
          more-href="/services"
        />

        <div class="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
          <aside class="hidden lg:block">
            <div class="sticky top-[190px] rounded-card border border-brand-line bg-brand-soft/50 p-3">
              <p class="px-2 py-1 text-[10px] tracking-[0.18em] text-ink-faint">SERVICE INDEX</p>
              <a
                v-for="(group, i) in page.groups"
                :key="group.title"
                :href="`#group-${i}`"
                class="mt-1 flex items-center gap-2 rounded-[3px] px-2 py-2 text-[11.5px] text-ink-soft transition hover:bg-white hover:text-brand"
              >
                <span class="text-[9px] font-semibold text-brand/40">{{ String(i + 1).padStart(2, '0') }}</span>
                {{ group.title }}
              </a>
            </div>
          </aside>

          <div class="space-y-10">
            <section
              v-for="(group, gi) in page.groups"
              :id="`group-${gi}`"
              :key="group.title"
              class="scroll-mt-40"
            >
              <div class="flex items-end justify-between gap-4 border-b border-brand-line/70 pb-3">
                <div class="flex items-start gap-3">
                  <span class="mt-1 font-serif text-[20px] font-bold leading-none text-brand/25">
                    {{ String(gi + 1).padStart(2, '0') }}
                  </span>
                  <div>
                    <h3 class="font-serif text-[20px] font-bold text-ink">{{ group.title }}</h3>
                    <p v-if="group.desc" class="mt-1 text-[11px] leading-5 text-ink-soft">{{ group.desc }}</p>
                  </div>
                </div>
                <span class="shrink-0 text-[10px] text-ink-faint">{{ group.items.length }} 项服务</span>
              </div>

              <div class="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                <AppLink
                  v-for="item in group.items"
                  :key="item.name"
                  href="/quote"
                  class="card group flex flex-col justify-between p-4 transition duration-300 hover:-translate-y-0.5 hover:border-brand/25 hover:bg-brand-soft/40 hover:shadow-card"
                >
                  <div>
                    <div class="flex items-start justify-between gap-2">
                      <h4 class="pr-2 font-serif text-[14.5px] font-bold leading-snug text-ink transition group-hover:text-brand">
                        {{ item.name }}
                      </h4>
                      <span v-if="item.hot" class="flex shrink-0 items-center gap-0.5 rounded-[2px] bg-brand px-1.5 py-[2px] text-[8px] font-semibold text-white">
                        <Flame :size="9" />HOT
                      </span>
                      <ArrowUpRight :size="14" class="shrink-0 text-brand/25 transition group-hover:text-brand" />
                    </div>
                    <p v-if="item.desc" class="mt-2 line-clamp-2 text-[11px] leading-[17px] text-ink-soft">{{ item.desc }}</p>
                  </div>
                  <div class="mt-3 flex items-center justify-between border-t border-brand-line/60 pt-2.5">
                    <span class="flex items-center gap-1 text-[9.5px] text-ink-faint">
                      <Clock3 :size="11" />按需定制周期
                    </span>
                    <span class="text-[10px] text-brand opacity-0 transition group-hover:opacity-100">获取方案 →</span>
                  </div>
                </AppLink>
              </div>
            </section>
          </div>
        </div>
      </div>
    </section>

    <section class="relative overflow-hidden bg-brand-deep py-14 lg:py-16">
      <div class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_15%,rgba(178,58,65,.3),transparent_45%)]" />
      <div class="site-container relative">
        <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p class="flex items-center gap-2.5 text-[10.5px] font-semibold tracking-[0.28em] text-gold-light/75">
              <span class="h-[2px] w-6 bg-gold-light" />HOW WE WORK
            </p>
            <h2 class="mt-3 font-serif text-[26px] font-bold text-white sm:text-[30px]">标准化服务流程</h2>
          </div>
          <p class="max-w-sm text-[11px] leading-6 text-white/45 sm:text-right">从需求沟通到报告交付，全流程透明可追踪。</p>
        </div>
        <div class="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div v-for="step in page.process" :key="step.no" class="border-l border-white/15 pl-5">
            <p class="font-serif text-[26px] font-bold leading-none text-gold-light/75">{{ step.no }}</p>
            <p class="mt-3 font-serif text-[14px] font-semibold text-white">{{ step.title }}</p>
            <p class="mt-1.5 text-[10.5px] leading-5 text-white/45">{{ step.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <section v-if="page.showCourses" class="border-t border-brand-line/60 bg-white py-14 lg:py-20">
      <div class="site-container">
        <SectionHeading
          kicker="POPULAR COURSES"
          title="配套培训课程"
          desc="结合标准要求与岗位场景，帮助团队快速建立能力。"
          more-label="进入在线讲堂"
          more-href="/courses"
        />
        <div class="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <AppLink
            v-for="course in allCourses.slice(0, 4)"
            :key="course.id"
            :href="`/course/${course.id}`"
            class="card group overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-card"
          >
            <div class="relative aspect-[16/10] overflow-hidden bg-brand-mist">
              <img :src="course.image" :alt="course.title" loading="lazy" class="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
              <div class="absolute inset-0 bg-brand-deep/15" />
              <span class="absolute left-2.5 top-2.5 rounded-[2px] bg-brand-dark/80 px-2 py-[3px] text-[9px] text-white">{{ course.tag }}</span>
            </div>
            <div class="p-4">
              <h3 class="line-clamp-1 font-serif text-[15px] font-bold text-ink group-hover:text-brand">{{ course.title }}</h3>
              <p class="mt-1.5 line-clamp-1 text-[11px] text-ink-soft">{{ course.sub }}</p>
              <div class="mt-3 flex items-center justify-between border-t border-brand-line/60 pt-2.5 text-[10px] text-ink-faint">
                <span>{{ course.duration }}</span>
                <span class="text-brand">进入课程 →</span>
              </div>
            </div>
          </AppLink>
        </div>
      </div>
    </section>

    <section class="border-t border-brand-line/60 bg-brand-soft py-14 lg:py-16">
      <div class="site-container grid grid-cols-1 gap-8 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <p class="flex items-center gap-2.5 eyebrow"><span class="h-[2px] w-6 bg-brand" />FAQ</p>
          <h2 class="mt-3 font-serif text-[26px] font-bold text-ink">常见问题</h2>
          <p class="mt-3 max-w-md text-[12px] leading-6 text-ink-soft">
            如果您的问题不在下列内容中，欢迎联系我院顾问，我们将结合您的行业与目标市场提供针对性解答。
          </p>
          <div class="mt-6 flex flex-wrap gap-2">
            <AppLink
              v-for="link in page.related"
              :key="link.label"
              :href="link.href"
              class="inline-flex items-center gap-1.5 rounded-[3px] border border-brand-line bg-white px-3 py-2 text-[11px] text-ink-soft transition hover:border-brand hover:text-brand"
            >
              {{ link.label }} <ArrowRight :size="12" />
            </AppLink>
          </div>
        </div>

        <div class="space-y-3">
          <div
            v-for="(faq, i) in page.faqs"
            :key="faq.q"
            class="overflow-hidden rounded-card border border-brand-line bg-white"
          >
            <button
              class="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
              :aria-expanded="activeFaq === i"
              @click="activeFaq = activeFaq === i ? null : i"
            >
              <span class="font-serif text-[13.5px] font-semibold text-ink">{{ faq.q }}</span>
              <ChevronDown
                :size="15"
                class="shrink-0 text-brand/50 transition-transform duration-300"
                :class="activeFaq === i ? 'rotate-180' : ''"
              />
            </button>
            <div
              class="grid transition-all duration-300"
              :class="activeFaq === i ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'"
            >
              <div class="overflow-hidden">
                <p class="px-5 pb-4 text-[11.5px] leading-6 text-ink-soft">{{ faq.a }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <CtaBand />
  </div>
</template>

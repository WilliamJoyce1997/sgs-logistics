<script setup lang="ts">
import { onMounted, ref } from 'vue'
import type { Component } from 'vue'
import {
  ArrowRight,
  BadgeCheck,
  ClipboardCheck,
  FlaskConical,
  Globe2,
  GraduationCap,
  Leaf,
  Ruler,
  ShieldCheck
} from '@lucide/vue'
import AppLink from '../components/AppLink.vue'
import PageHero from '../components/PageHero.vue'
import CtaBand from '../components/CtaBand.vue'
import SectionHeading from '../components/SectionHeading.vue'
import { contentApi } from '../api/content'
import type { ApiServicePage } from '../api/content'
import { serviceCategories } from '../data/catalog'
import type { ServiceCategory } from '../data/catalog'
import heroIso from '../assets/img/hero-iso.jpg'

const icons: Record<string, Component> = {
  flask: FlaskConical,
  clipboard: ClipboardCheck,
  shield: ShieldCheck,
  badge: BadgeCheck,
  graduation: GraduationCap,
  leaf: Leaf,
  ruler: Ruler,
  globe: Globe2
}

/** 服务页标识，与路由一致（testing/inspection/certification/training/ehs） */
const servicePageKeys = ['testing', 'inspection', 'certification', 'training', 'ehs'] as const

/** 接口配置优先，未配置或失败时保留静态服务卡片 */
const serviceCards = ref<ServiceCategory[]>([...serviceCategories])

async function loadServicePages() {
  try {
    const results = await Promise.allSettled(servicePageKeys.map((key) => contentApi.servicePage(key)))
    const pages = new Map<string, ApiServicePage>()
    results.forEach((result, index) => {
      if (result.status === 'fulfilled' && result.value) {
        pages.set(servicePageKeys[index], result.value)
      }
    })
    if (!pages.size) return
    serviceCards.value = serviceCategories.map((card) => {
      const key = servicePageKeys.find((item) => card.href === `/${item}`)
      const data = key ? pages.get(key) : undefined
      if (!data) return card
      return {
        ...card,
        title: data.pageTitle || card.title,
        desc: data.description || card.desc,
        image: data.image || card.image
      }
    })
  } catch {
    serviceCards.value = [...serviceCategories]
  }
}

onMounted(loadServicePages)

const highlights = [
  { title: '官方自营，价格透明', desc: '全国统一报价，在线下单，流程可追踪。', href: '/mall' },
  { title: '体系认证一站式', desc: '从差距分析到证书签发，覆盖通用与行业标准。', href: '/certification' },
  { title: '专家讲师团队', desc: '标准解读与实战课程，支持企业定制内训。', href: '/training' },
  { title: '快速响应报价', desc: '1 个工作日内反馈方案与报价。', href: '/quote' }
]
</script>

<template>
  <div>
    <PageHero
      kicker="SERVICE PORTFOLIO"
      title="服务与产品"
      desc="覆盖测试、检验、认证、培训、计量与可持续发展的一站式质量服务组合，以全球网络与专业能力支撑企业质量与合规目标。"
      :image="heroIso"
      badge="我院全链条服务"
      :stats="[
        { value: '8', label: '大服务板块' },
        { value: '2,000+', label: '实验室与分支机构' },
        { value: '119', label: '服务国家与地区' }
      ]"
      :actions="[
        { label: '快速获取报价', href: '/quote' },
        { label: '进入检测超市', href: '/mall' }
      ]"
      :crumbs="[{ label: '首页', href: '/' }, { label: '服务与产品' }]"
    />

    <section class="bg-white py-14 lg:py-20">
      <div class="site-container">
        <SectionHeading
          kicker="WHAT WE DO"
          title="按业务领域找到所需服务"
          desc="从实验室到现场，从标准解读到体系认证，我院以模块化服务组合满足不同阶段的质量需求。"
          more-label="咨询服务顾问"
          more-href="/quote"
        />

        <div class="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <AppLink
            v-for="category in serviceCards"
            :key="category.title"
            :href="category.href"
            class="card group flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:border-brand/25 hover:shadow-lift"
          >
            <div class="relative aspect-[16/9] overflow-hidden bg-brand-mist">
              <img :src="category.image" :alt="category.title" loading="lazy" class="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
              <div class="absolute inset-0 bg-gradient-to-t from-brand-deep/70 via-brand-deep/10 to-transparent" />
              <span class="absolute left-3 top-3 flex h-8 w-8 items-center justify-center rounded-[3px] bg-white/90 text-brand">
                <component :is="icons[category.icon]" :size="16" />
              </span>
              <span class="absolute bottom-3 left-3 text-[9px] tracking-[0.18em] text-white/70">{{ category.en }}</span>
            </div>
            <div class="flex flex-1 flex-col p-4">
              <h3 class="font-serif text-[17px] font-bold text-ink transition group-hover:text-brand">{{ category.title }}</h3>
              <p class="mt-1.5 line-clamp-2 flex-1 text-[11px] leading-5 text-ink-soft">{{ category.desc }}</p>
              <div class="mt-3 flex flex-wrap gap-1.5">
                <span v-for="item in category.items" :key="item" class="rounded-[2px] bg-brand-soft px-1.5 py-1 text-[9px] text-ink-soft">{{ item }}</span>
              </div>
              <div class="mt-3 flex items-center justify-between border-t border-brand-line/60 pt-2.5">
                <span class="text-[10px] text-ink-faint">查看服务详情</span>
                <ArrowRight :size="13" class="text-brand/40 transition group-hover:translate-x-1 group-hover:text-brand" />
              </div>
            </div>
          </AppLink>
        </div>
      </div>
    </section>

    <section class="border-y border-brand-line/60 bg-brand-soft py-14 lg:py-16">
      <div class="site-container grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.1fr] lg:items-center">
        <div>
          <p class="flex items-center gap-2.5 eyebrow"><span class="h-[2px] w-6 bg-brand" />HHJCY ADVANTAGE</p>
          <h2 class="mt-3 font-serif text-[28px] font-bold text-ink">为什么选择我院</h2>
          <p class="mt-3 max-w-lg text-[12.5px] leading-6 text-ink-soft">
            独立的第三方立场、全球认可的技术能力与本地化服务网络，让每一份报告与证书都具备可信度与执行力。
          </p>
          <div class="mt-5 grid grid-cols-2 gap-3">
            <div v-for="item in ['145+ 年行业积淀', '119 个国家网络', '2,000+ 实验室', '99.6% 报告合格率']" :key="item" class="flex items-center gap-2 text-[11px] text-ink-soft">
              <span class="h-1.5 w-1.5 rounded-full bg-brand" />{{ item }}
            </div>
          </div>
        </div>
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <AppLink
            v-for="highlight in highlights"
            :key="highlight.title"
            :href="highlight.href"
            class="group rounded-card border border-brand-line bg-white p-5 transition hover:border-brand/25 hover:shadow-card"
          >
            <h3 class="font-serif text-[14px] font-bold text-ink group-hover:text-brand">{{ highlight.title }}</h3>
            <p class="mt-1.5 text-[11px] leading-5 text-ink-soft">{{ highlight.desc }}</p>
            <span class="mt-3 flex items-center gap-1 text-[10.5px] text-brand">
              了解更多 <ArrowRight :size="12" class="transition group-hover:translate-x-1" />
            </span>
          </AppLink>
        </div>
      </div>
    </section>

    <section class="bg-white py-14 lg:py-20">
      <div class="site-container">
        <SectionHeading kicker="QUICK ACCESS" title="常用入口" desc="快速进入高频服务与工具。" />
        <div class="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <AppLink
            v-for="entry in [
              { label: '检测超市', desc: '官方自营服务在线下单', href: '/mall', no: '01' },
              { label: '价格查询', desc: '3 个步骤获取定制方案', href: '/quote', no: '02' },
              { label: '在线讲堂', desc: '标准与实务课程随时学', href: '/courses', no: '03' },
              { label: '新闻中心', desc: '标准更新与行业洞察', href: '/news', no: '04' }
            ]"
            :key="entry.label"
            :href="entry.href"
            class="group flex items-center justify-between rounded-card border border-brand-line bg-white p-5 transition hover:border-brand/30 hover:bg-brand-soft/50"
          >
            <div class="flex items-center gap-4">
              <span class="font-serif text-[22px] font-bold text-brand/20">{{ entry.no }}</span>
              <div>
                <p class="font-serif text-[15px] font-bold text-ink group-hover:text-brand">{{ entry.label }}</p>
                <p class="mt-1 text-[10.5px] text-ink-faint">{{ entry.desc }}</p>
              </div>
            </div>
            <ArrowRight :size="16" class="text-brand/30 transition group-hover:translate-x-1 group-hover:text-brand" />
          </AppLink>
        </div>
      </div>
    </section>

    <CtaBand />
  </div>
</template>

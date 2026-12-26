<script setup lang="ts">
import type { Component } from 'vue'
import { onBeforeUnmount, onMounted, ref } from 'vue'
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Calendar,
  Download,
  FileText,
  Gauge,
  Phone,
  ShoppingBag,
  UserRound,
  Wrench
} from '@lucide/vue'
import { serviceRail } from '../data/site'
import { usePortal } from '../composables/usePortal'
import AppLink from './AppLink.vue'

const { heroSlides, quickLinks, toolsLinks, hotNews } = usePortal()
const index = ref(0)
const paused = ref(false)
const activeRail = ref(0)
let timer: ReturnType<typeof setInterval> | undefined

const iconMap: Record<string, Component> = {
  gauge: Gauge,
  'shopping-bag': ShoppingBag,
  'badge-check': BadgeCheck,
  calendar: Calendar,
  'file-text': FileText,
  download: Download,
  wrench: Wrench
}

const railHrefs = [
  '/testing',
  '/certification',
  '/services',
  '/inspection',
  '/government',
  '/certification',
  '/training',
  '/testing',
  '/ehs',
  '/ehs',
  '/testing',
  '/testing'
]

const pad = (n: number) => String(n).padStart(2, '0')

function goTo(i: number) {
  index.value = (i + heroSlides.value.length) % heroSlides.value.length
  restart()
}

function next() {
  goTo(index.value + 1)
}

function prev() {
  goTo(index.value - 1)
}

function restart() {
  window.clearInterval(timer)
  timer = setInterval(() => {
    if (!paused.value) index.value = (index.value + 1) % heroSlides.value.length
  }, 6200)
}

onMounted(restart)
onBeforeUnmount(() => window.clearInterval(timer))
</script>

<template>
  <section class="relative overflow-hidden bg-brand-deep">
    <div class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_15%,rgba(178,58,65,.35),transparent_42%),radial-gradient(circle_at_88%_80%,rgba(176,138,90,.16),transparent_36%)]" />
    <div class="pointer-events-none absolute inset-0 grain opacity-20" />

    <div class="site-container relative py-5 lg:py-7">
      <div class="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[240px_minmax(0,1fr)_320px]">
        <!-- Service rail -->
        <aside class="hero-service-rail hidden overflow-hidden rounded-card bg-white shadow-card xl:flex xl:flex-col">
          <div class="border-b border-brand-line/70 px-4 py-4">
            <p class="font-serif text-[15px] font-bold text-ink">我们的服务</p>
            <p class="mt-0.5 text-[9px] tracking-[0.2em] text-ink-faint">SERVICE PORTFOLIO</p>
          </div>
          <div class="no-scrollbar flex-1 overflow-y-auto py-1">
            <AppLink
              v-for="(item, i) in serviceRail"
              :key="item"
              :href="railHrefs[i] ?? '/services'"
              class="group relative flex items-center justify-between px-4 py-[9px] text-[12.5px] transition-colors"
              :class="activeRail === i ? 'bg-brand-soft font-semibold text-brand' : 'text-ink-soft hover:bg-brand-soft/60 hover:text-brand'"
              @mouseenter="activeRail = i"
            >
              <span class="absolute inset-y-0 left-0 w-[2px] bg-brand transition-transform" :class="activeRail === i ? 'scale-y-100' : 'scale-y-0'" />
              {{ item }}
              <ArrowRight
                :size="12"
                class="opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-60"
                :class="activeRail === i ? '!opacity-60' : ''"
              />
            </AppLink>
          </div>
          <div class="border-t border-brand-line/70 p-3">
            <AppLink
              href="/services"
              class="flex items-center justify-center gap-1.5 rounded-[3px] bg-brand-soft py-2 text-[11.5px] font-medium text-brand transition hover:bg-brand hover:text-white"
            >
              查看全部服务 <ArrowRight :size="13" />
            </AppLink>
          </div>
        </aside>

        <!-- Carousel -->
        <div
          class="group relative overflow-hidden rounded-card bg-brand-dark shadow-card xl:min-h-[468px]"
          @mouseenter="paused = true"
          @mouseleave="paused = false"
        >
          <div class="relative h-[300px] sm:h-[380px] xl:h-full xl:min-h-[468px]">
            <div
              v-for="(slide, i) in heroSlides"
              :key="slide.titleAccent"
              class="absolute inset-0 transition-all duration-[800ms] ease-[cubic-bezier(.22,1,.36,1)]"
              :class="i === index ? 'z-10 scale-100 opacity-100' : 'z-0 scale-[1.06] opacity-0'"
              :aria-hidden="i !== index"
            >
              <img
                :src="slide.image"
                alt=""
                class="absolute inset-0 h-full w-full object-cover"
                :loading="i === 0 ? 'eager' : 'lazy'"
              />
              <div class="absolute inset-0 bg-gradient-to-r from-brand-deep/95 via-brand-deep/70 to-brand-deep/15" />
              <div class="absolute inset-0 bg-gradient-to-t from-brand-deep/80 via-transparent to-brand-deep/25" />

              <div class="relative flex h-full flex-col justify-between p-6 sm:p-8 xl:p-10">
                <div class="flex items-start justify-between gap-4">
                  <p class="flex items-center gap-2 text-[10px] font-semibold tracking-[0.22em] text-gold-light/90 sm:text-[11px]">
                    <span class="h-px w-6 bg-gold-light/70" />
                    {{ slide.kicker }}
                  </p>
                  <span class="hidden font-serif text-[11px] tracking-[0.2em] text-white/45 sm:block">
                    {{ pad(i + 1) }} <span class="mx-1 text-white/25">/</span> {{ pad(heroSlides.length) }}
                  </span>
                </div>

                <div class="max-w-[560px]">
                  <h1 class="font-serif text-[26px] font-bold leading-[1.22] text-white sm:text-[34px] xl:text-[40px]">
                    {{ slide.title }}
                    <span class="mt-1 block text-gold-light">{{ slide.titleAccent }}</span>
                  </h1>
                  <p class="mt-3 max-w-[500px] text-[12.5px] leading-6 text-white/75 sm:text-[13.5px] sm:leading-7">
                    {{ slide.subtitle }}
                  </p>
                  <div class="mt-5 flex flex-wrap items-center gap-3 sm:mt-7">
                    <AppLink
                      :href="slide.href"
                      class="inline-flex items-center gap-2 rounded-[3px] bg-white px-5 py-2.5 text-[12.5px] font-semibold text-brand transition hover:gap-3 hover:bg-gold-light"
                    >
                      {{ slide.cta }} <ArrowRight :size="15" />
                    </AppLink>
                    <a
                      href="tel:4000303111"
                      class="inline-flex items-center gap-2 rounded-[3px] border border-white/25 px-4 py-2.5 text-[12px] text-white/80 transition hover:border-white hover:text-white"
                    >
                      <Phone :size="14" /> 400 0303 111
                    </a>
                  </div>
                </div>

                <div class="mt-4 flex items-center gap-3">
                  <span
                    v-for="(_dot, di) in heroSlides"
                    :key="di"
                    class="h-[2px] cursor-pointer transition-all duration-500"
                    :class="di === index ? 'w-7 bg-gold-light' : 'w-7 bg-white/25 hover:bg-white/50'"
                    role="button"
                    tabindex="0"
                    :aria-label="`切换至第 ${di + 1} 张`"
                    @click="goTo(di)"
                    @keydown.enter="goTo(di)"
                  />
                </div>
              </div>
            </div>

            <div class="absolute right-4 top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-2 sm:flex">
              <button
                class="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/15 text-white/75 backdrop-blur transition hover:border-white hover:bg-white hover:text-brand"
                aria-label="上一张"
                @click="prev"
              >
                <ArrowLeft :size="16" />
              </button>
              <button
                class="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/15 text-white/75 backdrop-blur transition hover:border-white hover:bg-white hover:text-brand"
                aria-label="下一张"
                @click="next"
              >
                <ArrowRight :size="16" />
              </button>
            </div>
          </div>
        </div>

        <!-- Quick access panel -->
        <div class="flex flex-col overflow-hidden rounded-card bg-white shadow-card">
          <div class="flex items-center gap-3 border-b border-brand-line/70 px-4 py-3.5">
            <span class="flex h-9 w-9 items-center justify-center rounded-full bg-brand-soft text-brand">
              <UserRound :size="17" />
            </span>
            <div class="min-w-0">
              <p class="font-serif text-[14px] font-bold text-ink">Hi，您好</p>
              <p class="truncate text-[11px] text-ink-faint">在线下单，轻松管理我的订单</p>
            </div>
          </div>

          <div class="px-4 pt-3.5">
            <a
              href="#"
              class="flex items-center justify-center gap-2 rounded-[3px] bg-brand py-2.5 text-[12.5px] font-semibold tracking-wide text-white transition hover:bg-brand-dark"
            >
              登录 / 注册 <ArrowRight :size="14" />
            </a>
            <p class="mt-2 text-center text-[10px] text-ink-faint">注册会员，查询订单与报告更便捷</p>
          </div>

          <div class="grid grid-cols-4 gap-1 px-3 py-3.5">
            <AppLink
              v-for="link in quickLinks"
              :key="link.label"
              :href="link.href"
              class="group flex flex-col items-center gap-1.5 rounded-[3px] px-1 py-2 text-center transition hover:bg-brand-soft"
            >
              <component
                :is="iconMap[link.icon]"
                :size="18"
                class="text-brand/75 transition group-hover:scale-110 group-hover:text-brand"
              />
              <span class="text-[10px] leading-tight text-ink-soft transition group-hover:text-brand">{{ link.label }}</span>
            </AppLink>
          </div>

          <div class="mx-4 flex items-center justify-between border-y border-brand-line/60 py-2.5">
            <AppLink
              v-for="tool in toolsLinks"
              :key="tool.label"
              :href="tool.href"
              class="flex items-center gap-1 text-[10.5px] text-ink-soft transition hover:text-brand"
            >
              <component :is="iconMap[tool.icon]" :size="12" class="text-brand/60" />
              {{ tool.label }}
            </AppLink>
          </div>

          <div class="flex min-h-0 flex-1 flex-col px-4 py-3">
            <div class="flex items-center justify-between">
              <p class="flex items-center gap-1.5 font-serif text-[12.5px] font-bold text-ink">
                <span class="h-3 w-[3px] bg-brand" />热点资讯
              </p>
              <AppLink href="/news" class="text-[10px] text-ink-faint transition hover:text-brand">更多 ›</AppLink>
            </div>
            <ul class="mt-2 space-y-2">
              <li v-for="item in hotNews" :key="item.title" class="flex items-start gap-2">
                <span class="mt-0.5 shrink-0 font-serif text-[10px] tabular-nums text-brand/60">{{ item.date }}</span>
                <AppLink
                  :href="item.href"
                  class="line-clamp-2 text-[11px] leading-[1.55] text-ink-soft transition hover:text-brand"
                >
                  {{ item.title }}
                </AppLink>
              </li>
            </ul>
          </div>

          <div class="mt-auto flex items-center justify-between bg-brand-soft px-4 py-2.5">
            <span class="text-[10px] text-ink-faint">检测超市 · 官方自营</span>
            <AppLink href="/mall" class="flex items-center gap-1 text-[10.5px] font-medium text-brand">
              立即下单 <ArrowRight :size="12" />
            </AppLink>
          </div>
        </div>
      </div>

      <!-- Sector strip -->
      <div class="mt-5 flex items-center gap-3 overflow-x-auto border-t border-white/10 pt-4 no-scrollbar">
        <span class="hidden shrink-0 text-[10px] tracking-[0.2em] text-white/40 sm:block">SOLUTIONS</span>
        <AppLink
          v-for="sector in ['通用标准', '绿色与低碳', '合规与可持续发展', '数字信任', '交通运输与物流', '大健康服务', '品牌与服务']"
          :key="sector"
          href="/industry"
          class="shrink-0 rounded-full border border-white/15 px-3.5 py-1.5 text-[11.5px] text-white/65 transition hover:border-white/40 hover:bg-white hover:text-brand"
        >
          {{ sector }}
        </AppLink>
        <AppLink
          href="/services"
          class="ml-auto hidden shrink-0 items-center gap-1.5 text-[11px] text-white/55 transition hover:text-white md:flex"
        >
          全站导航 <ArrowRight :size="13" />
        </AppLink>
      </div>
    </div>
  </section>
</template>

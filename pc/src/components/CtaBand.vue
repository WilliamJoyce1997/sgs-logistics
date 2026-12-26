<script setup lang="ts">
import { ArrowRight, Phone } from '@lucide/vue'
import AppLink from './AppLink.vue'

withDefaults(
  defineProps<{
    kicker?: string
    title?: string
    desc?: string
    primaryLabel?: string
    primaryHref?: string
    secondaryLabel?: string
    secondaryHref?: string
  }>(),
  {
    kicker: 'GET IN TOUCH',
    title: '需要更具体的方案？',
    desc: '我院专业顾问团队将在 1 个工作日内与您联系，提供透明、可执行的检测认证方案。',
    primaryLabel: '获取定制报价',
    primaryHref: '/quote',
    secondaryLabel: '查看检测超市',
    secondaryHref: '/mall'
  }
)
</script>

<template>
  <section class="relative overflow-hidden border-t border-brand-line bg-brand-soft py-12 lg:py-14">
    <span class="pointer-events-none absolute -right-6 -top-10 font-serif text-[150px] font-black leading-none text-brand/[0.04]">HHJCY</span>
    <div class="site-container relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
      <div>
        <p class="flex items-center gap-2.5 eyebrow">
          <span class="h-[2px] w-6 bg-brand" />{{ kicker }}
        </p>
        <h2 class="mt-3 font-serif text-[26px] font-bold text-ink sm:text-[30px]">{{ title }}</h2>
        <p class="mt-2 max-w-xl text-[12.5px] leading-6 text-ink-soft">{{ desc }}</p>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <AppLink
          :href="primaryHref"
          class="inline-flex items-center gap-2 rounded-[3px] bg-brand px-6 py-3 text-[12.5px] font-semibold text-white transition hover:bg-brand-dark"
        >
          {{ primaryLabel }} <ArrowRight :size="15" />
        </AppLink>
        <AppLink
          :href="secondaryHref"
          class="inline-flex items-center gap-2 rounded-[3px] border border-brand/25 bg-white px-5 py-3 text-[12px] text-brand transition hover:border-brand hover:bg-brand hover:text-white"
        >
          {{ secondaryLabel }}
        </AppLink>
        <a
          href="tel:4000303111"
          class="hidden items-center gap-1.5 px-2 text-[11.5px] text-ink-soft transition hover:text-brand sm:flex"
        >
          <Phone :size="13" /> 400 0303 111
        </a>
      </div>
    </div>
  </section>
</template>

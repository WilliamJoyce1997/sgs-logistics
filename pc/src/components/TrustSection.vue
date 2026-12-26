<script setup lang="ts">
import type { Component } from 'vue'
import { Award, Layers3, ReceiptText, Timer } from '@lucide/vue'
import { stats, trustMarks, valueProps } from '../data/site'

const icons: Record<string, Component> = {
  layers: Layers3,
  timer: Timer,
  award: Award,
  receipt: ReceiptText
}

const marks = [...trustMarks, ...trustMarks]
</script>

<template>
  <section id="trust" class="border-t border-brand-line/60 bg-brand-soft py-14 lg:py-16">
    <div class="site-container">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p class="flex items-center gap-2.5 eyebrow">
            <span class="h-[2px] w-6 bg-brand" />CERTIFICATION MARKS
          </p>
          <h2 class="mt-3 font-serif text-[24px] font-bold text-ink">认证标识服务</h2>
        </div>
        <p class="max-w-md text-[11.5px] leading-6 text-ink-soft sm:text-right">
          覆盖管理体系、产品认证与可持续发展领域的国际认可标志，为您的产品与品牌提供可信背书。
        </p>
      </div>
    </div>

    <!-- Marquee -->
    <div class="relative mt-7 overflow-hidden border-y border-brand-line/70 bg-white/55 py-5">
      <div class="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-brand-soft to-transparent" />
      <div class="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-brand-soft to-transparent" />
      <div class="flex w-max animate-marquee items-center gap-3 hover:[animation-play-state:paused]">
        <div
          v-for="(mark, i) in marks"
          :key="`${mark}-${i}`"
          class="flex h-[74px] w-[170px] shrink-0 flex-col items-center justify-center rounded-[3px] border border-brand-line bg-white transition hover:border-brand/40"
        >
          <span class="font-serif text-[15px] font-bold tracking-tight text-brand-deep">{{ mark }}</span>
          <span class="mt-1 text-[8px] tracking-[0.2em] text-ink-faint">HHJCY CERTIFIED</span>
        </div>
      </div>
    </div>

    <div class="site-container mt-10">
      <div class="grid grid-cols-1 overflow-hidden rounded-card border border-brand-line bg-white sm:grid-cols-2 lg:grid-cols-4">
        <div
          v-for="(prop, i) in valueProps"
          :key="prop.title"
          class="flex items-start gap-3.5 border-brand-line/60 p-6"
          :class="[
            i > 0 ? 'border-t sm:border-t-0' : '',
            i % 2 === 1 ? 'sm:border-l' : '',
            i > 1 ? 'lg:border-l' : ''
          ]"
        >
          <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-[3px] bg-brand-soft text-brand">
            <component :is="icons[prop.icon]" :size="18" />
          </span>
          <div>
            <p class="font-serif text-[15px] font-bold text-ink">{{ prop.title }}</p>
            <p class="mt-1.5 text-[10.5px] leading-5 text-ink-faint">{{ prop.text }}</p>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Global stats -->
  <section class="relative overflow-hidden bg-brand-deep py-14 lg:py-16">
    <div class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(178,58,65,.32),transparent_45%),radial-gradient(circle_at_85%_85%,rgba(176,138,90,.14),transparent_40%)]" />
    <div class="pointer-events-none absolute inset-0 grain opacity-15" />

    <div class="site-container relative">
      <div class="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p class="flex items-center gap-2.5 text-[10.5px] font-semibold tracking-[0.28em] text-gold-light/75">
            <span class="h-[2px] w-6 bg-gold-light" />QUALITY INFRASTRUCTURE OF TRUST
          </p>
          <h2 class="mt-3 font-serif text-[25px] font-bold text-white sm:text-[28px]">
            以专业技术，筑牢质量安全基础
          </h2>
        </div>
        <p class="max-w-sm text-[11px] leading-6 text-white/50 sm:text-right">
          我院是红河州人民政府设立的公益一类事业单位，面向政府、企业与社会公众提供全链条质量基础设施服务。
        </p>
      </div>

      <div class="mt-9 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div v-for="stat in stats" :key="stat.label" class="border-l border-white/15 pl-5">
          <p class="font-serif text-[40px] font-bold leading-none tracking-tight text-gold-light sm:text-[46px]">
            {{ stat.value }}
          </p>
          <p class="mt-3 text-[12px] text-white/80">{{ stat.label }}</p>
          <p class="mt-1 text-[8.5px] tracking-[0.2em] text-white/35">{{ stat.sub }}</p>
        </div>
      </div>
    </div>
  </section>
</template>

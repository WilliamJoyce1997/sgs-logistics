<script setup lang="ts">
import { ArrowRight, Compass } from '@lucide/vue'
import AppLink from '../components/AppLink.vue'
</script>

<template>
  <section class="relative overflow-hidden bg-brand-deep py-24 lg:py-32">
    <div class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(178,58,65,.35),transparent_45%)]" />
    <div class="pointer-events-none absolute inset-0 grain opacity-15" />
    <div class="site-container relative flex flex-col items-center text-center">
      <span class="flex h-14 w-14 items-center justify-center rounded-full border border-white/20 text-gold-light">
        <Compass :size="26" />
      </span>
      <p class="mt-5 font-serif text-[54px] font-bold leading-none text-gold-light/60">404</p>
      <h1 class="mt-3 font-serif text-[30px] font-bold text-white">页面走丢了</h1>
      <p class="mt-3 max-w-md text-[12px] leading-6 text-white/55">
        您访问的页面可能已调整或不存在。可以返回首页，或通过下方入口继续查找服务。
      </p>
      <div class="mt-6 flex flex-wrap justify-center gap-3">
        <AppLink href="/" class="inline-flex items-center gap-2 rounded-[3px] bg-white px-5 py-2.5 text-[12px] font-semibold text-brand transition hover:bg-gold-light">
          返回首页 <ArrowRight :size="14" />
        </AppLink>
        <AppLink href="/mall" class="inline-flex items-center gap-2 rounded-[3px] border border-white/25 px-5 py-2.5 text-[12px] text-white/80 transition hover:border-white hover:text-white">
          检测超市
        </AppLink>
        <AppLink href="/quote" class="inline-flex items-center gap-2 rounded-[3px] border border-white/25 px-5 py-2.5 text-[12px] text-white/80 transition hover:border-white hover:text-white">
          价格查询
        </AppLink>
      </div>
    </div>
  </section>
</template>

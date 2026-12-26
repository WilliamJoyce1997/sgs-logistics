<script setup lang="ts">
import { ClipboardList, FileDown, Headphones, BadgePercent, Phone, ChevronRight } from '@lucide/vue'
import AppLink from './AppLink.vue'
import BrandLogo from './BrandLogo.vue'

withDefaults(
  defineProps<{
    title: string
    subtitle: string
    crumb?: string
    kicker?: string
    panelTitle?: string
    panelText?: string
  }>(),
  {
    crumb: '会员登录',
    kicker: 'HHJCY MEMBER CENTER',
    panelTitle: '一个账号，管理全部服务',
    panelText: '在线查询订单进度、下载检测报告、管理优惠权益，并获取标准更新与培训资讯。'
  }
)

const benefits = [
  { icon: ClipboardList, title: '订单与进度', text: '实时查看检测、审核与培训订单状态' },
  { icon: FileDown, title: '报告下载', text: '集中管理电子报告与证书文件' },
  { icon: Headphones, title: '专属顾问', text: '会员需求优先受理与一对一跟进' },
  { icon: BadgePercent, title: '会员权益', text: '优惠券、活动优先报名与专属课程' }
]
</script>

<template>
  <section class="relative overflow-hidden bg-brand-soft py-8 lg:py-12">
    <div class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_8%_10%,rgba(178,58,65,.08),transparent_35%),radial-gradient(circle_at_92%_85%,rgba(176,138,90,.1),transparent_35%)]" />

    <div class="site-container relative">
      <nav class="flex items-center gap-1.5 text-[10.5px] text-ink-faint" aria-label="面包屑">
        <AppLink href="/" class="transition hover:text-brand">首页</AppLink>
        <ChevronRight :size="11" class="text-brand/30" />
        <span class="text-ink-soft">{{ crumb }}</span>
      </nav>

      <div class="mt-4 grid overflow-hidden rounded-card border border-brand-line bg-white shadow-card lg:grid-cols-[0.9fr_1.1fr]">
        <!-- Brand panel -->
        <aside class="relative hidden flex-col justify-between overflow-hidden bg-brand-deep p-8 lg:flex">
          <div class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_15%,rgba(178,58,65,.35),transparent_48%),radial-gradient(circle_at_85%_90%,rgba(176,138,90,.18),transparent_42%)]" />
          <div class="pointer-events-none absolute inset-0 grain opacity-15" />
          <span class="pointer-events-none absolute -bottom-10 -right-6 font-serif text-[160px] font-black leading-none text-white/[0.05]">HHJCY</span>

          <div class="relative">
            <AppLink href="/" aria-label="红河州检验检测院首页">
              <BrandLogo tone="light" />
            </AppLink>

            <p class="mt-10 flex items-center gap-2 text-[10px] font-semibold tracking-[0.26em] text-gold-light/80">
              <span class="h-[2px] w-5 bg-gold-light" />{{ kicker }}
            </p>
            <h2 class="mt-3 font-serif text-[27px] font-bold leading-tight text-white">
              {{ panelTitle }}
            </h2>
            <p class="mt-3 max-w-sm text-[11.5px] leading-6 text-white/55">{{ panelText }}</p>
          </div>

          <ul class="relative mt-8 space-y-4">
            <li v-for="benefit in benefits" :key="benefit.title" class="flex items-start gap-3">
              <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-[3px] border border-white/15 text-gold-light/85">
                <component :is="benefit.icon" :size="15" />
              </span>
              <div>
                <p class="font-serif text-[12.5px] font-semibold text-white">{{ benefit.title }}</p>
                <p class="mt-0.5 text-[10px] leading-4 text-white/45">{{ benefit.text }}</p>
              </div>
            </li>
          </ul>

          <div class="relative mt-8 border-t border-white/10 pt-4">
            <p class="text-[9.5px] tracking-[0.18em] text-white/40">会员服务热线</p>
            <a href="tel:4000303111" class="mt-1 flex items-center gap-2 font-serif text-[20px] font-bold text-white transition hover:text-gold-light">
              <Phone :size="15" class="text-gold-light" />400 0303 111
            </a>
            <p class="mt-1 text-[9.5px] text-white/35">周一至周五 08:30 - 17:30</p>
          </div>
        </aside>

        <!-- Form area -->
        <div class="p-6 sm:p-9 lg:p-10">
          <div class="mb-6 flex items-center justify-between lg:hidden">
            <AppLink href="/" aria-label="红河州检验检测院首页"><BrandLogo compact /></AppLink>
            <span class="text-[9.5px] tracking-[0.16em] text-ink-faint">MEMBER CENTER</span>
          </div>

          <p class="eyebrow">{{ kicker }}</p>
          <h1 class="mt-2 font-serif text-[27px] font-bold text-ink sm:text-[30px]">{{ title }}</h1>
          <p class="mt-2 text-[11.5px] leading-6 text-ink-soft">{{ subtitle }}</p>

          <div class="mt-6">
            <slot />
          </div>

          <p class="mt-7 flex items-center gap-1.5 text-[9.5px] text-ink-faint">
            <span class="h-1.5 w-1.5 rounded-full bg-brand/40" />
            信息仅用于会员服务与业务沟通，我院将严格保护您的隐私
          </p>
        </div>
      </div>
    </div>
  </section>
</template>

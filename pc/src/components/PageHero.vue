<script setup lang="ts">
import { ArrowRight, ChevronRight, Phone } from '@lucide/vue'
import AppLink from './AppLink.vue'

type Crumb = { label: string; href?: string }
type HeroStat = { value: string; label: string }
type Action = { label: string; href: string }

withDefaults(
  defineProps<{
    kicker?: string
    title: string
    desc?: string
    image?: string
    badge?: string
    crumbs?: Crumb[]
    stats?: HeroStat[]
    actions?: Action[]
  }>(),
  { crumbs: () => [{ label: '首页', href: '/' }], actions: () => [] }
)
</script>

<template>
  <section class="relative overflow-hidden bg-brand-deep">
    <div class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_12%_15%,rgba(178,58,65,.38),transparent_44%),radial-gradient(circle_at_88%_85%,rgba(176,138,90,.16),transparent_38%)]" />
    <div class="pointer-events-none absolute inset-0 grain opacity-15" />
    <span class="pointer-events-none absolute -bottom-16 right-0 hidden font-serif text-[200px] font-black leading-none text-white/[0.035] lg:block">
      HHJCY
    </span>

    <div class="site-container relative py-7 lg:py-11">
      <nav class="flex flex-wrap items-center gap-1.5 text-[10.5px]" aria-label="面包屑">
        <template v-for="(crumb, i) in crumbs" :key="crumb.label">
          <AppLink
            v-if="crumb.href"
            :href="crumb.href"
            class="text-white/45 transition hover:text-gold-light"
          >
            {{ crumb.label }}
          </AppLink>
          <span v-else class="text-white/70">{{ crumb.label }}</span>
          <ChevronRight v-if="i < crumbs.length - 1" :size="11" class="text-white/25" />
        </template>
      </nav>

      <div
        class="mt-6 grid items-center gap-8 lg:mt-8"
        :class="image ? 'lg:grid-cols-[1.35fr_1fr]' : ''"
      >
        <div>
          <p class="flex items-center gap-2.5 text-[10.5px] font-semibold uppercase tracking-[0.28em] text-gold-light/80">
            <span class="h-[2px] w-6 bg-gold-light" />
            {{ kicker ?? 'HHJCY SERVICES' }}
          </p>
          <h1 class="mt-3 font-serif text-[30px] font-bold leading-[1.2] text-white sm:text-[38px] lg:text-[44px]">
            {{ title }}
          </h1>
          <p v-if="desc" class="mt-4 max-w-2xl text-[13px] leading-7 text-white/60">
            {{ desc }}
          </p>

          <div v-if="actions.length" class="mt-6 flex flex-wrap items-center gap-3">
            <AppLink
              v-for="(action, i) in actions"
              :key="action.label"
              :href="action.href"
              class="inline-flex items-center gap-2 rounded-[3px] px-5 py-2.5 text-[12.5px] font-semibold transition"
              :class="i === 0
                ? 'bg-white text-brand hover:bg-gold-light'
                : 'border border-white/25 text-white/80 hover:border-white hover:text-white'"
            >
              {{ action.label }}
              <ArrowRight v-if="i === 0" :size="14" />
            </AppLink>
            <a
              href="tel:4000303111"
              class="inline-flex items-center gap-2 px-2 text-[11.5px] text-white/55 transition hover:text-white"
            >
              <Phone :size="13" /> 400 0303 111
            </a>
          </div>
        </div>

        <div v-if="image" class="relative hidden overflow-hidden rounded-card border border-white/15 lg:block">
          <img :src="image" alt="" class="aspect-[16/10] h-full w-full object-cover" />
          <div class="absolute inset-0 bg-gradient-to-t from-brand-deep/85 via-brand-deep/10 to-transparent" />
          <div class="absolute inset-x-0 bottom-0 flex items-end justify-between p-4">
            <p class="font-serif text-[13px] font-semibold text-white/90">{{ badge ?? '红河州检验检测院' }}</p>
            <span class="text-[9px] tracking-[0.2em] text-gold-light/80">HHJCY CERTIFIED</span>
          </div>
        </div>
      </div>

      <div
        v-if="stats && stats.length"
        class="mt-8 grid grid-cols-2 gap-5 border-t border-white/10 pt-6 sm:grid-cols-3 lg:max-w-3xl"
      >
        <div v-for="stat in stats" :key="stat.label">
          <p class="font-serif text-[26px] font-bold leading-none text-gold-light sm:text-[30px]">{{ stat.value }}</p>
          <p class="mt-2 text-[10.5px] text-white/50">{{ stat.label }}</p>
        </div>
      </div>
    </div>
  </section>
</template>

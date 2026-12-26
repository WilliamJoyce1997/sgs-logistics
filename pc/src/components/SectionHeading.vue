<script setup lang="ts">
import { ArrowRight } from '@lucide/vue'

withDefaults(
  defineProps<{
    kicker?: string
    title: string
    desc?: string
    moreLabel?: string
    moreHref?: string
    tone?: 'light' | 'dark'
  }>(),
  { tone: 'dark', moreHref: '#' }
)
</script>

<template>
  <div class="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
    <div class="max-w-3xl">
      <p v-if="kicker" class="flex items-center gap-2.5 eyebrow" :class="tone === 'light' ? '!text-white/60' : ''">
        <span class="h-[2px] w-6" :class="tone === 'light' ? 'bg-gold-light' : 'bg-brand'" />
        {{ kicker }}
      </p>
      <h2 class="section-title mt-3 text-balance" :class="tone === 'light' ? '!text-white' : ''">
        {{ title }}
      </h2>
      <p
        v-if="desc"
        class="mt-3 max-w-2xl text-[14px] leading-7"
        :class="tone === 'light' ? 'text-white/70' : 'text-ink-soft'"
      >
        {{ desc }}
      </p>
    </div>

    <a
      v-if="moreLabel"
      :href="moreHref"
      class="group inline-flex shrink-0 items-center gap-2 text-[13px] font-medium transition-colors"
      :class="tone === 'light' ? 'text-white/75 hover:text-white' : 'text-ink-soft hover:text-brand'"
    >
      {{ moreLabel }}
      <ArrowRight :size="16" class="transition-transform duration-300 group-hover:translate-x-1" />
    </a>
  </div>
</template>

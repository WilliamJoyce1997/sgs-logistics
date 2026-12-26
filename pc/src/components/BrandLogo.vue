<script setup lang="ts">
import hhjcyLogo from '../assets/brand/hhjcy-logo.jpg'

withDefaults(defineProps<{ tone?: 'dark' | 'light'; compact?: boolean }>(), {
  tone: 'dark',
  compact: false
})
</script>

<template>
  <div class="flex min-w-0 items-center gap-2.5 sm:gap-3">
    <img
      :src="hhjcyLogo"
      alt="红河州检验检测院院徽"
      class="h-9 w-9 shrink-0 rounded-full bg-white object-contain ring-1 sm:h-11 sm:w-11"
      :class="tone === 'light' ? 'ring-white/25' : 'ring-brand/20'"
    />

    <div class="min-w-0">
      <p
        class="font-serif text-[12px] font-bold leading-[1.3] tracking-[0.02em] sm:text-[16px] lg:text-[17px]"
        :class="tone === 'light' ? 'text-white' : 'text-brand-deep'"
      >
        {{ compact ? '红河州检验检测院' : '红河州检验检测院一体化服务平台' }}
      </p>
      <p
        v-if="!compact"
        class="mt-1 hidden text-[8.5px] tracking-[0.05em] sm:block"
        :class="tone === 'light' ? 'text-white/50' : 'text-ink-faint'"
      >
        专业第三方检验检测认证机构 · CMA / CNAS / CAL 资质
      </p>
    </div>
  </div>
</template>

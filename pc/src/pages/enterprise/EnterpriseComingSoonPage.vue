<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { Construction } from '@lucide/vue'

const route = useRoute()

const title = computed(() => {
  const metaTitle = route.meta?.title
  return typeof metaTitle === 'string' && metaTitle ? metaTitle : '功能模块'
})
</script>

<template>
  <section class="rounded-card border border-brand-line bg-white p-8 text-center shadow-card sm:p-12">
    <span class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-soft text-brand">
      <Construction :size="22" />
    </span>
    <h1 class="mt-4 font-serif text-[20px] font-bold text-ink">{{ title }}</h1>
    <p class="mx-auto mt-2 max-w-md text-[11.5px] leading-6 text-ink-soft">
      该模块正在建设中，将随后续版本上线。当前版本已完成企业端登录、菜单与账号信息展示。
    </p>
    <p class="mt-4 text-[10px] tracking-[0.12em] text-ink-faint">ENTERPRISE MODULE · COMING SOON</p>
  </section>
</template>

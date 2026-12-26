<script setup lang="ts">
import { ArrowRight, Leaf } from '@lucide/vue'
import AppLink from './AppLink.vue'
import SectionHeading from './SectionHeading.vue'
import { ehsGroups } from '../data/site'
</script>

<template>
  <section id="ehs" class="bg-white py-16 lg:py-20">
    <div class="site-container">
      <SectionHeading
        kicker="ENVIRONMENT, HEALTH & SAFETY"
        title="环境健康安全"
        desc="从现场检测到能效低碳，再到安全咨询与培训，我院以全链条 EHS 服务守护企业可持续发展。"
        more-label="查看 EHS 服务"
        more-href="/ehs"
      />

      <div class="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-3">
        <article
          v-for="(group, i) in ehsGroups"
          :key="group.title"
          class="card flex flex-col overflow-hidden transition duration-300 hover:border-brand/25 hover:shadow-card"
        >
          <div class="flex items-center justify-between border-b border-brand-line/60 bg-brand-soft/50 px-5 py-4">
            <div class="flex items-center gap-2.5">
              <span class="flex h-9 w-9 items-center justify-center rounded-[3px] bg-white text-brand">
                <Leaf :size="17" />
              </span>
              <h3 class="font-serif text-[17px] font-bold text-ink">{{ group.title }}</h3>
            </div>
            <span class="font-serif text-[12px] tracking-[0.2em] text-brand/30">0{{ i + 1 }}</span>
          </div>

          <div class="grid flex-1 grid-cols-2 gap-x-4 px-5 py-3">
            <AppLink
              v-for="link in [...group.links, ...(group.extra ?? [])]"
              :key="link"
              href="/ehs"
              class="group/link flex items-center gap-2 border-b border-brand-line/40 py-[8px] text-[11.5px] text-ink-soft transition hover:text-brand"
            >
              <span class="h-[3px] w-[3px] shrink-0 rounded-full bg-brand/35 transition group-hover/link:bg-brand" />
              <span class="truncate">{{ link }}</span>
            </AppLink>
          </div>

          <AppLink
            href="/quote"
            class="mx-5 mb-4 flex items-center justify-center gap-1.5 rounded-[3px] bg-brand-soft py-2 text-[11.5px] font-medium text-brand transition hover:bg-brand hover:text-white"
          >
            咨询 EHS 方案 <ArrowRight :size="13" />
          </AppLink>
        </article>
      </div>
    </div>
  </section>
</template>

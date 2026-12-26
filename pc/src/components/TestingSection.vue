<script setup lang="ts">
import { ref } from 'vue'
import { ArrowRight, FlaskConical } from '@lucide/vue'
import AppLink from './AppLink.vue'
import SectionHeading from './SectionHeading.vue'
import { testingFeature, testingTabs } from '../data/site'

const activeTab = ref(0)
</script>

<template>
  <section id="testing" class="bg-white py-16 lg:py-20">
    <div class="site-container">
      <SectionHeading
        kicker="TESTING & ANALYSIS"
        title="分析测试服务"
        desc="从原材料到终端产品，覆盖工业、消费品、食品、纺织与矿产领域，以专业实验室能力为质量与合规提供可靠依据。"
        more-label="查看全部测试服务"
        more-href="/testing"
      />

      <div class="mt-6 flex items-center gap-1 overflow-x-auto border-b border-brand-line/70 pb-2 no-scrollbar">
        <button
          v-for="(tab, i) in testingTabs"
          :key="tab.label"
          class="tab-pill shrink-0"
          :class="activeTab === i ? 'tab-pill-active' : ''"
          @click="activeTab = i"
        >
          {{ tab.label }}
        </button>
        <AppLink href="/testing" class="ml-auto hidden shrink-0 items-center gap-1 pl-4 text-[12px] text-ink-faint hover:text-brand sm:flex">
          更多行业方案 <ArrowRight :size="13" />
        </AppLink>
      </div>

      <div class="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-[340px_minmax(0,1fr)]">
        <!-- Feature -->
        <div class="group relative min-h-[300px] overflow-hidden rounded-card bg-brand-deep lg:min-h-[420px]">
          <img
            :src="testingFeature.image"
            :alt="testingFeature.title"
            loading="lazy"
            class="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-brand-deep/95 via-brand-deep/45 to-brand-deep/10" />
          <div class="relative flex h-full min-h-[300px] flex-col justify-between p-6 lg:min-h-[420px]">
            <div class="flex items-center justify-between">
              <p class="text-[10px] font-semibold tracking-[0.24em] text-gold-light/85">{{ testingFeature.kicker }}</p>
              <span class="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 text-white/70">
                <FlaskConical :size="16" />
              </span>
            </div>
            <div>
              <h3 class="font-serif text-[26px] font-bold leading-tight text-white">{{ testingFeature.title }}</h3>
              <p class="mt-2.5 text-[11.5px] leading-6 text-white/65">{{ testingFeature.text }}</p>
              <AppLink href="/testing" class="mt-5 inline-flex items-center gap-2 border-b border-white/30 pb-1 text-[12px] text-white transition hover:gap-3">
                了解专业能力 <ArrowRight :size="14" />
              </AppLink>
            </div>
          </div>
        </div>

        <!-- Cards -->
        <Transition
          enter-active-class="transition duration-300 ease-out"
          enter-from-class="translate-y-2 opacity-0"
          enter-to-class="translate-y-0 opacity-100"
          leave-active-class="transition duration-150 ease-in"
          leave-from-class="opacity-100"
          leave-to-class="opacity-0"
          mode="out-in"
        >
          <div :key="activeTab" class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <AppLink
              v-for="(item, i) in testingTabs[activeTab].items"
              :key="item.name"
              href="/testing"
              class="card group relative flex flex-col justify-between overflow-hidden p-4 transition duration-300 hover:-translate-y-1 hover:border-brand/25 hover:bg-brand-soft/50 hover:shadow-card"
            >
              <span class="pointer-events-none absolute right-3 top-1.5 font-serif text-[30px] font-bold leading-none text-brand/[0.08]">
                {{ String(i + 1).padStart(2, '0') }}
              </span>

              <div>
                <span class="flex h-9 w-9 items-center justify-center rounded-[3px] bg-brand-soft text-brand transition group-hover:bg-white">
                  <FlaskConical :size="16" />
                </span>
                <h3 class="mt-3 pr-6 font-serif text-[14.5px] font-bold leading-snug text-ink transition group-hover:text-brand">
                  {{ item.name }}
                </h3>
                <p class="mt-1.5 line-clamp-2 min-h-[34px] text-[11px] leading-[17px] text-ink-soft">
                  {{ item.desc }}
                </p>
              </div>

              <div class="mt-4 flex items-center justify-between border-t border-brand-line/60 pt-2.5">
                <span class="flex items-center gap-1.5 text-[10px] text-ink-faint">
                  <span v-if="item.hot" class="rounded-[2px] bg-brand px-1 py-[1px] text-[8px] font-semibold text-white">HOT</span>
                  专业实验室
                </span>
                <span class="flex items-center gap-0.5 text-[10.5px] text-brand opacity-0 transition group-hover:opacity-100">
                  查看详情 <ArrowRight :size="12" />
                </span>
              </div>
            </AppLink>
          </div>
        </Transition>
      </div>
    </div>
  </section>
</template>

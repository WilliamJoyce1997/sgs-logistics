<script setup lang="ts">
import { computed, ref } from 'vue'
import { ArrowRight, Clock3, Play } from '@lucide/vue'
import AppLink from './AppLink.vue'
import SectionHeading from './SectionHeading.vue'
import { courseFeature, courseTabs, courses } from '../data/site'

const activeTab = ref(0)

const filtered = computed(() => {
  if (activeTab.value === 0) return courses
  return courses.filter((course) => course.tag === courseTabs[activeTab.value])
})
</script>

<template>
  <section id="courses" class="border-y border-brand-line/60 bg-brand-soft py-16 lg:py-20">
    <div class="site-container">
      <SectionHeading
        kicker="HHJCY ACADEMY / 在线讲堂"
        title="专业课程，随时随地开讲"
        desc="体系标准、生产运营、职场管理与可持续发展系列课程，专家讲师带您把握标准变化与职场进阶机遇。"
        more-label="进入在线讲堂"
        more-href="/courses"
      />

      <div class="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-[300px_minmax(0,1fr)]">
        <!-- Feature -->
        <AppLink href="/courses" class="group relative min-h-[280px] overflow-hidden rounded-card bg-brand-deep lg:min-h-[420px]">
          <img
            :src="courseFeature.image"
            alt="我院在线讲堂"
            loading="lazy"
            class="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-brand-deep/95 via-brand-deep/45 to-brand-deep/10" />
          <div class="relative flex h-full min-h-[280px] flex-col justify-end p-6 lg:min-h-[420px]">
            <p class="text-[10px] font-semibold tracking-[0.24em] text-gold-light/85">HHJCY ACADEMY</p>
            <h3 class="mt-2.5 font-serif text-[24px] font-bold leading-tight text-white">
              {{ courseFeature.title }}
            </h3>
            <p class="mt-2 text-[12px] leading-6 text-white/70">{{ courseFeature.sub }}</p>
            <p class="mt-2 hidden text-[11px] leading-5 text-white/50 sm:block">{{ courseFeature.text }}</p>
            <span class="mt-5 inline-flex w-fit items-center gap-2 border-b border-white/30 pb-1 text-[12px] text-white transition group-hover:gap-3">
              立即查看 <ArrowRight :size="14" />
            </span>
          </div>
        </AppLink>

        <div class="flex flex-col">
          <div class="flex items-center gap-1 overflow-x-auto border-b border-brand-line pb-2 no-scrollbar">
            <button
              v-for="(tab, i) in courseTabs"
              :key="tab"
              class="tab-pill shrink-0"
              :class="activeTab === i ? 'tab-pill-active' : ''"
              @click="activeTab = i"
            >
              {{ tab }}
            </button>
            <AppLink href="/courses" class="ml-auto hidden shrink-0 items-center gap-1 pl-4 text-[11.5px] text-ink-faint hover:text-brand sm:flex">
              全部课程 <ArrowRight :size="13" />
            </AppLink>
          </div>

          <div class="mt-4 grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <AppLink
              v-for="course in filtered"
              :key="course.title"
              href="/courses"
              class="card group flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:border-brand/30 hover:shadow-lift"
            >
              <div class="relative aspect-[16/10] overflow-hidden bg-brand-mist">
                <img
                  :src="course.image"
                  :alt="course.title"
                  loading="lazy"
                  class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div class="absolute inset-0 bg-brand-deep/15" />
                <span class="absolute left-2.5 top-2.5 rounded-[2px] bg-brand-dark/80 px-2 py-[3px] text-[9px] text-white backdrop-blur">
                  {{ course.tag }}
                </span>
                <span class="absolute right-2.5 top-2.5 flex items-center gap-1 rounded-[2px] bg-black/35 px-2 py-[3px] text-[9px] text-white/90 backdrop-blur">
                  <Clock3 :size="10" /> {{ course.duration }}
                </span>
                <span class="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-white/15 text-white opacity-0 backdrop-blur transition duration-300 group-hover:opacity-100">
                  <Play :size="15" fill="currentColor" />
                </span>
              </div>
              <div class="flex flex-1 flex-col justify-between p-4">
                <div>
                  <h3 class="line-clamp-1 font-serif text-[15px] font-bold text-ink transition group-hover:text-brand">
                    {{ course.title }}
                  </h3>
                  <p class="mt-1.5 line-clamp-1 text-[11px] text-ink-soft">{{ course.sub }}</p>
                </div>
                <div class="mt-3 flex items-center justify-between border-t border-brand-line/60 pt-2.5">
                  <span class="text-[10px] text-ink-faint">免费课程 · 在线学习</span>
                  <span class="flex items-center gap-0.5 text-[10.5px] text-brand">
                    进入课程 <ArrowRight :size="12" />
                  </span>
                </div>
              </div>
            </AppLink>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

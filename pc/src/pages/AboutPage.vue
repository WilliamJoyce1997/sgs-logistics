<script setup lang="ts">
import { computed } from 'vue'
import { ArrowRight, ChevronRight, Play } from '@lucide/vue'
import AppLink from '../components/AppLink.vue'
import { usePortal } from '../composables/usePortal'
import inspectionImg from '../assets/img/inspection.jpg'
import testingLabImg from '../assets/img/testing-lab.jpg'

const {
  aboutProfile,
  aboutStats,
  aboutExploreLinks,
  aboutPromiseLinks,
  serviceCategories,
  industryCategories
} = usePortal()

/** 我们的服务:与顶部大面板同源,每组取前 4 条 */
const serviceGroups = computed(() =>
  serviceCategories.value.map((c) => ({
    title: c.name,
    href: c.href,
    links: c.sections.flatMap((s) => s.links).slice(0, 4)
  }))
)

/** 我们的业务领域:行业分组,每组取前 3 条 */
const industryGroups = computed(() =>
  industryCategories.value.map((i) => ({
    title: i.name,
    href: '/industry',
    links: i.sections.flatMap((s) => s.links).slice(0, 3)
  }))
)

const exploreLinks = aboutExploreLinks
const promiseLinks = aboutPromiseLinks
</script>

<template>
  <div class="bg-[#F4F4F4]">
    <!-- 面包屑 -->
    <div class="border-b border-[#E5E5E5] bg-white">
      <div class="site-container flex h-11 items-center gap-1.5 text-[12px] text-ink-soft">
        <AppLink href="/" class="transition hover:text-brand">首页</AppLink>
        <ChevronRight :size="12" class="text-ink-faint" />
        <span class="text-ink">关于我院</span>
      </div>
    </div>

    <div class="site-container grid grid-cols-1 gap-6 py-8 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div class="min-w-0 space-y-6">
        <!-- 简介 + 引言 -->
        <section class="grid grid-cols-1 gap-10 bg-white p-8 lg:grid-cols-[1.2fr_1fr] lg:p-10">
          <div>
            <h1 class="font-serif text-[30px] font-bold leading-tight text-ink lg:text-[34px]">
              {{ aboutProfile.pageTitle }}
            </h1>
            <div
              class="about-intro mt-5 text-[13px] leading-7 text-ink-soft [&>p+p]:mt-3"
              v-html="aboutProfile.introHtml"
            />
            <AppLink
              href="/services"
              class="mt-6 inline-flex items-center gap-1.5 text-[13px] font-medium text-brand transition-all hover:gap-3"
            >
              阅读更多 <ArrowRight :size="14" />
            </AppLink>
          </div>

          <figure class="self-start bg-brand-soft/50 p-6">
            <img
              :src="aboutProfile.quoteImage || inspectionImg"
              alt="红河州检验检测院总工程师"
              loading="lazy"
              class="h-[190px] w-full object-cover"
            />
            <blockquote class="mt-5 font-serif text-[15px] leading-7 text-ink">
              “{{ aboutProfile.quoteText }}”
            </blockquote>
            <figcaption class="mt-4">
              <p class="font-serif text-[17px] italic text-brand">{{ aboutProfile.quoteAuthor }}</p>
              <p class="mt-1 text-[11.5px] text-ink-soft">{{ aboutProfile.quoteTitle }}</p>
            </figcaption>
          </figure>
        </section>

        <!-- 数据条 -->
        <section class="grid grid-cols-2 gap-6 bg-white px-8 py-9 sm:grid-cols-3 lg:grid-cols-5">
          <div v-for="stat in aboutStats" :key="stat.label" class="text-center">
            <p class="font-serif text-[26px] font-bold leading-none text-brand">{{ stat.value }}</p>
            <p class="mt-2 text-[11.5px] leading-5 text-ink-soft">{{ stat.label }}</p>
          </div>
        </section>

        <!-- 视频 -->
        <section class="bg-white p-8">
          <AppLink :href="aboutProfile.videoUrl || '/courses'" class="group relative block overflow-hidden">
            <img
              :src="aboutProfile.videoCover || testingLabImg"
              alt="我院专业与诚信的视频"
              loading="lazy"
              class="h-[240px] w-full object-cover transition duration-500 group-hover:scale-[1.02] lg:h-[300px]"
            />
            <div class="absolute inset-0 bg-black/25 transition group-hover:bg-black/15" />
            <span
              class="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-brand shadow-lift transition group-hover:scale-110"
            >
              <Play :size="24" class="ml-1" />
            </span>
            <span class="absolute bottom-4 left-5 font-serif text-[15px] font-bold text-white drop-shadow">
              我院专业与诚信的视频
            </span>
          </AppLink>
        </section>

        <!-- 我们的服务 -->
        <section class="bg-white p-8">
          <h2 class="font-serif text-[22px] font-bold text-ink">我们的服务</h2>
          <div class="mt-6 grid grid-cols-1 gap-x-10 gap-y-7 sm:grid-cols-2">
            <div v-for="group in serviceGroups" :key="group.title">
              <AppLink
                :href="group.href"
                class="font-serif text-[14px] font-bold text-ink transition hover:text-brand"
              >
                {{ group.title }}
              </AppLink>
              <ul class="mt-3 space-y-2">
                <li v-for="link in group.links" :key="link.label">
                  <AppLink
                    :href="link.href"
                    class="flex items-center justify-between border-b border-[#F0F0F0] py-1 text-[12.5px] text-ink-soft transition hover:text-brand"
                  >
                    {{ link.label }}
                    <ChevronRight :size="12" class="shrink-0 text-ink-faint" />
                  </AppLink>
                </li>
              </ul>
            </div>
          </div>
        </section>

        <!-- 我们的业务领域 -->
        <section class="bg-white p-8">
          <h2 class="font-serif text-[22px] font-bold text-ink">我们的业务领域</h2>
          <div class="mt-6 grid grid-cols-1 gap-x-10 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
            <div v-for="group in industryGroups" :key="group.title">
              <AppLink
                :href="group.href"
                class="font-serif text-[14px] font-bold text-ink transition hover:text-brand"
              >
                {{ group.title }}
              </AppLink>
              <ul class="mt-3 space-y-2">
                <li v-for="link in group.links" :key="link.label">
                  <AppLink
                    :href="link.href"
                    class="flex items-center justify-between border-b border-[#F0F0F0] py-1 text-[12.5px] text-ink-soft transition hover:text-brand"
                  >
                    {{ link.label }}
                    <ChevronRight :size="12" class="shrink-0 text-ink-faint" />
                  </AppLink>
                </li>
              </ul>
            </div>
          </div>
        </section>
      </div>

      <!-- 右侧边栏 -->
      <aside class="space-y-6 self-start">
        <div class="bg-white p-6">
          <h3 class="font-serif text-[16px] font-bold text-ink">探索更多</h3>
          <ul class="mt-4">
            <li v-for="link in exploreLinks" :key="link.label">
              <AppLink
                :href="link.href"
                class="flex items-center justify-between border-b border-[#F0F0F0] py-2.5 text-[13px] text-ink-soft transition hover:text-brand"
              >
                {{ link.label }}
                <ChevronRight :size="13" class="shrink-0 text-ink-faint" />
              </AppLink>
            </li>
          </ul>
        </div>

        <div class="bg-white p-6">
          <h3 class="font-serif text-[16px] font-bold text-ink">我们的承诺</h3>
          <ul class="mt-4">
            <li v-for="link in promiseLinks" :key="link.label">
              <AppLink
                :href="link.href"
                class="flex items-center justify-between border-b border-[#F0F0F0] py-2.5 text-[13px] text-ink-soft transition hover:text-brand"
              >
                {{ link.label }}
                <ChevronRight :size="13" class="shrink-0 text-ink-faint" />
              </AppLink>
            </li>
          </ul>
        </div>
      </aside>
    </div>
  </div>
</template>

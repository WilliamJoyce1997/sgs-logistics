<script setup lang="ts">
import { ArrowRight, GraduationCap } from '@lucide/vue'
import AppLink from './AppLink.vue'
import SectionHeading from './SectionHeading.vue'
import { trainingGroups } from '../data/site'
</script>

<template>
  <section id="training" class="relative overflow-hidden bg-brand-dark py-16 lg:py-20">
    <div class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(178,58,65,.4),transparent_45%),radial-gradient(circle_at_88%_75%,rgba(176,138,90,.15),transparent_40%)]" />
    <div class="pointer-events-none absolute inset-0 grain opacity-15" />

    <div class="site-container relative">
      <SectionHeading
        kicker="HHJCY TRAINING"
        title="培训服务"
        desc="从标准解读到实战落地，我院培训中心以体系化课程与专家讲师团队，助力个人成长与企业能力建设。"
        more-label="查看全部课程"
        more-href="/training"
        tone="light"
      />

      <div class="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-3">
        <article
          v-for="group in trainingGroups"
          :key="group.title"
          class="group relative flex flex-col border border-white/12 bg-white/[0.035] p-6 transition duration-300 hover:border-gold-light/40 hover:bg-white/[0.07]"
        >
          <div class="flex items-start justify-between">
            <span class="font-serif text-[34px] font-bold leading-none text-gold-light/45">{{ group.number }}</span>
            <span class="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-gold-light/80">
              <GraduationCap :size="16" />
            </span>
          </div>

          <h3 class="mt-5 font-serif text-[21px] font-bold text-white">{{ group.title }}</h3>
          <p class="mt-2.5 min-h-[60px] text-[11.5px] leading-6 text-white/55">{{ group.desc }}</p>

          <div class="my-5 h-px w-full bg-white/10" />

          <ul class="flex-1 space-y-2.5">
            <li v-for="link in group.links" :key="link">
              <AppLink href="/training" class="flex items-start gap-2 text-[12px] leading-5 text-white/70 transition hover:text-white">
                <span class="mt-2 h-[3px] w-[3px] shrink-0 bg-gold-light/70" />
                {{ link }}
              </AppLink>
            </li>
          </ul>

          <AppLink
            href="/courses"
            class="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-[11.5px] text-gold-light transition group-hover:gap-2"
          >
            了解更多课程
            <ArrowRight :size="14" />
          </AppLink>
        </article>
      </div>
    </div>
  </section>
</template>

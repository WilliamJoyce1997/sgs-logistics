<script setup lang="ts">
import type { Component } from 'vue'
import { ArrowRight, BadgeCheck, ShieldCheck, UsersRound } from '@lucide/vue'
import AppLink from './AppLink.vue'
import SectionHeading from './SectionHeading.vue'
import { certificationGroups } from '../data/site'

const icons: Record<string, Component> = {
  shield: ShieldCheck,
  'badge-check': BadgeCheck,
  users: UsersRound
}
</script>

<template>
  <section id="certification" class="bg-white py-16 lg:py-20">
    <div class="site-container">
      <SectionHeading
        kicker="CERTIFICATION & AUDIT"
        title="体系认证与企业审核"
        desc="通用体系、行业标准与企业责任审核，我院以国际认可的审核能力，帮助企业建立可持续的信任基础。"
        more-label="查看全部认证服务"
        more-href="/certification"
      />

      <div class="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-3">
        <article
          v-for="group in certificationGroups"
          :key="group.title"
          class="card group flex flex-col overflow-hidden transition duration-300 hover:border-brand/25 hover:shadow-card"
        >
          <div class="border-b border-brand-line/60 bg-brand-soft/60 p-5">
            <div class="flex items-start justify-between">
              <span class="flex h-11 w-11 items-center justify-center rounded-[3px] border border-brand/15 bg-white text-brand">
                <component :is="icons[group.icon]" :size="19" />
              </span>
              <span class="font-serif text-[10px] tracking-[0.2em] text-brand/35">我院</span>
            </div>
            <h3 class="mt-4 font-serif text-[19px] font-bold text-ink transition group-hover:text-brand">
              {{ group.title }}
            </h3>
            <p class="mt-1.5 text-[11px] text-ink-soft">{{ group.desc }}</p>
          </div>

          <div class="grid flex-1 grid-cols-2 gap-x-4 gap-y-0 px-5 py-4">
            <AppLink
              v-for="link in group.links"
              :key="link"
              href="/certification"
              class="group/link flex items-center gap-2 border-b border-brand-line/40 py-[7px] text-[11.5px] text-ink-soft transition hover:text-brand"
            >
              <span class="h-[3px] w-[3px] shrink-0 bg-brand/40 transition group-hover/link:bg-brand" />
              <span class="truncate">{{ link }}</span>
            </AppLink>
          </div>

          <AppLink
            href="/certification"
            class="mx-5 mb-4 flex items-center justify-center gap-1.5 rounded-[3px] border border-brand-line py-2 text-[11.5px] text-ink-soft transition hover:border-brand hover:bg-brand hover:text-white"
          >
            查看全部服务 <ArrowRight :size="13" />
          </AppLink>
        </article>
      </div>
    </div>
  </section>
</template>

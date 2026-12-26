<script setup lang="ts">
import { ArrowRight, ChevronRight } from '@lucide/vue'
import AppLink from './AppLink.vue'
import SectionHeading from './SectionHeading.vue'
import { clearanceSection, inspectionSection } from '../data/site'

const blocks = [
  { id: 'inspection', data: inspectionSection, no: '01' },
  { id: 'clearance', data: clearanceSection, no: '02' }
]
</script>

<template>
  <section class="border-y border-brand-line/60 bg-brand-soft py-16 lg:py-20">
    <div class="site-container">
      <SectionHeading
        kicker="FIELD & TRADE SERVICES"
        title="现场检验与清关支持"
        desc="从工厂到港口，从装船前检验到清关证书，我院以全球网络守护每一票货物的质量与合规。"
        more-label="了解现场服务"
        more-href="/inspection"
      />

      <div class="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-2">
        <article
          v-for="block in blocks"
          :id="block.id"
          :key="block.id"
          class="card group overflow-hidden transition duration-300 hover:border-brand/25 hover:shadow-card"
        >
          <div class="flex items-start justify-between gap-4 border-b border-brand-line/60 p-5">
            <div>
              <p class="eyebrow">{{ block.data.kicker }}</p>
              <h3 class="mt-2 font-serif text-[21px] font-bold text-ink transition group-hover:text-brand">
                {{ block.data.title }}
              </h3>
              <p class="mt-2 text-[11.5px] leading-5 text-ink-soft">{{ block.data.text }}</p>
            </div>
            <span class="font-serif text-[30px] font-bold leading-none text-brand/15">{{ block.no }}</span>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-[170px_minmax(0,1fr)]">
            <div class="relative min-h-[150px] overflow-hidden bg-brand-mist sm:min-h-[300px]">
              <img
                :src="block.data.image"
                :alt="block.data.title"
                loading="lazy"
                class="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-brand-deep/55 to-transparent" />
              <span class="absolute bottom-3 left-3 rounded-[2px] bg-white/90 px-2 py-1 text-[9px] tracking-wider text-brand">
                HHJCY SINCE 2001
              </span>
            </div>

            <ul class="divide-y divide-brand-line/50">
              <li v-for="item in block.data.items" :key="item.name">
                <AppLink
                  :href="block.id === 'inspection' ? '/inspection' : '/government'"
                  class="group/row flex items-center gap-3 px-4 py-3 transition hover:bg-brand-soft/70"
                >
                  <span class="min-w-0 flex-1">
                    <span class="block text-[12.5px] font-medium text-ink transition group-hover/row:text-brand">
                      {{ item.name }}
                    </span>
                    <span class="mt-0.5 block truncate text-[10.5px] text-ink-faint">{{ item.desc }}</span>
                  </span>
                  <ChevronRight :size="14" class="shrink-0 text-brand/30 transition group-hover/row:translate-x-0.5 group-hover/row:text-brand" />
                </AppLink>
              </li>
            </ul>
          </div>

          <div class="flex items-center justify-between border-t border-brand-line/60 px-5 py-3">
            <span class="text-[10.5px] text-ink-faint">覆盖全国主要口岸与产业带</span>
            <AppLink
              :href="block.id === 'inspection' ? '/inspection' : '/government'"
              class="flex items-center gap-1 text-[11.5px] font-medium text-brand transition hover:gap-2"
            >
              查看更多 <ArrowRight :size="13" />
            </AppLink>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

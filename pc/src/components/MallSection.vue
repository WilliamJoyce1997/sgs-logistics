<script setup lang="ts">
import { ref } from 'vue'
import { ArrowRight, ChevronRight, Flame, ShoppingBag } from '@lucide/vue'
import AppLink from './AppLink.vue'
import SectionHeading from './SectionHeading.vue'
import { mallTabs, products } from '../data/site'

const activeTab = ref(0)
</script>

<template>
  <section id="mall" class="bg-white py-16 lg:py-20">
    <div class="site-container">
      <SectionHeading
        kicker="ONLINE INSPECTION MARKET"
        title="检测超市，在线下单"
        desc="官方自营检测服务，价格透明、快速受理。在线选购，全国实验室网络就近安排。"
        more-label="进入检测超市"
        more-href="/mall"
      />

      <div class="mt-7 flex items-center gap-1 overflow-x-auto border-y border-brand-line/60 py-2 no-scrollbar">
        <a
          v-for="(tab, i) in mallTabs"
          :key="tab"
          href="#mall"
          class="tab-pill shrink-0"
          :class="activeTab === i ? 'tab-pill-active' : ''"
          @click="activeTab = i"
        >
          {{ tab }}
        </a>
        <AppLink href="/mall" class="ml-auto hidden shrink-0 items-center gap-1 pl-4 text-[12px] text-ink-faint hover:text-brand sm:flex">
          全部服务 <ArrowRight :size="13" />
        </AppLink>
      </div>

      <div class="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-[292px_minmax(0,1fr)]">
        <!-- Ranking -->
        <aside class="card flex flex-col overflow-hidden">
          <div class="flex items-center justify-between border-b border-brand-line/70 bg-brand-soft px-4 py-3.5">
            <p class="flex items-center gap-2 font-serif text-[15px] font-bold text-brand-deep">
              <Flame :size="16" class="text-brand" />热销服务排行
            </p>
            <span class="text-[9.5px] tracking-[0.16em] text-brand/45">TOP 6</span>
          </div>

          <ul class="flex-1 divide-y divide-brand-line/50">
            <li v-for="(product, i) in products" :key="product.name">
              <AppLink
                :href="`/product/${i}`"
                class="group flex items-center gap-3 px-4 py-[13px] transition hover:bg-brand-soft/60"
              >
                <span
                  class="w-5 shrink-0 font-serif text-[19px] font-bold leading-none"
                  :class="i < 3 ? 'text-brand' : 'text-brand/30'"
                >
                  {{ i + 1 }}
                </span>
                <span class="min-w-0 flex-1">
                  <span class="block truncate text-[12.5px] font-medium text-ink transition group-hover:text-brand">
                    {{ product.name }}
                  </span>
                  <span class="mt-0.5 block truncate text-[10.5px] text-ink-faint">{{ product.desc }}</span>
                </span>
                <span class="shrink-0 text-right">
                  <span class="block font-serif text-[13px] font-semibold text-brand">¥{{ product.price }}</span>
                  <span class="block text-[9px] text-ink-faint">起</span>
                </span>
              </AppLink>
            </li>
          </ul>

          <AppLink
            href="/mall"
            class="flex items-center justify-center gap-1.5 border-t border-brand-line/60 py-3 text-[11.5px] text-ink-soft transition hover:bg-brand hover:text-white"
          >
            查看完整榜单 <ChevronRight :size="13" />
          </AppLink>
        </aside>

        <!-- Products -->
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <AppLink
            v-for="(product, pi) in products"
            :key="product.name"
            :href="`/product/${pi}`"
            class="card group overflow-hidden transition duration-300 hover:-translate-y-1 hover:border-brand/30 hover:shadow-lift"
          >
            <div class="relative aspect-[4/3] overflow-hidden bg-brand-mist">
              <img
                :src="product.image"
                :alt="product.name"
                loading="lazy"
                class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-brand-deep/35 via-transparent to-transparent" />
              <span class="absolute left-3 top-3 rounded-[2px] bg-brand-dark/85 px-2 py-1 text-[9.5px] tracking-wide text-white backdrop-blur">
                {{ product.tag }}
              </span>
              <span
                v-if="product.badge"
                class="absolute right-3 top-3 rounded-[2px] bg-gold-light px-2 py-1 text-[9.5px] font-semibold text-brand-deep"
              >
                {{ product.badge }}
              </span>
              <span
                class="absolute bottom-3 right-3 flex h-8 w-8 translate-y-2 items-center justify-center rounded-full bg-white/95 text-brand opacity-0 shadow transition duration-300 group-hover:translate-y-0 group-hover:opacity-100"
              >
                <ShoppingBag :size="14" />
              </span>
            </div>

            <div class="p-4">
              <h3 class="truncate font-serif text-[16px] font-bold text-ink transition group-hover:text-brand">
                {{ product.name }}
              </h3>
              <p class="mt-1.5 line-clamp-1 text-[11px] leading-5 text-ink-soft">{{ product.desc }}</p>

              <div class="mt-3 flex items-end justify-between border-t border-brand-line/60 pt-3">
                <p class="flex items-baseline gap-0.5">
                  <span class="text-[10px] font-medium text-brand">¥</span>
                  <span class="font-serif text-[23px] font-bold leading-none text-brand">{{ product.price }}</span>
                  <span class="ml-0.5 text-[9.5px] text-ink-faint">起 / {{ product.unit }}</span>
                </p>
                <span class="text-[9.5px] text-ink-faint">{{ product.sales }}</span>
              </div>
            </div>
          </AppLink>
        </div>
      </div>
    </div>
  </section>
</template>

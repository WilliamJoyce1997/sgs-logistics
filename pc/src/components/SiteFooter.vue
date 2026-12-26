<script setup lang="ts">
import { ArrowUp, MapPin, Phone } from '@lucide/vue'
import BrandLogo from './BrandLogo.vue'
import AppLink from './AppLink.vue'
import { usePortal } from '../composables/usePortal'

const { footerColumns, footerQuick, footerBrand } = usePortal()

const qrCells = Array.from({ length: 36 }, (_, i) => {
  const row = Math.floor(i / 6)
  const col = i % 6
  const corner = (row < 2 && col < 2) || (row < 2 && col > 3) || (row > 3 && col < 2)
  return corner || (i * 7 + 3) % 5 < 2
})

function toTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <footer id="footer" class="relative overflow-hidden bg-brand-deep text-white">
    <div class="h-[3px] w-full bg-gradient-to-r from-brand via-gold to-brand" />
    <div class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_12%_10%,rgba(178,58,65,.28),transparent_42%),radial-gradient(circle_at_88%_80%,rgba(176,138,90,.12),transparent_36%)]" />
    <div class="pointer-events-none absolute inset-0 grain opacity-10" />

    <div class="site-container relative">
      <!-- Quick entry -->
      <div class="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-white/10 py-4">
        <span class="text-[10px] tracking-[0.2em] text-white/40">QUICK ACCESS</span>
        <AppLink
          v-for="item in footerQuick"
          :key="item.label"
          :href="item.href"
          class="text-[11.5px] text-white/70 transition hover:text-gold-light"
        >
          {{ item.label }}
        </AppLink>
        <span class="ml-auto hidden items-center gap-1.5 text-[10.5px] text-white/40 sm:flex">
          <MapPin :size="12" />全国服务网络 · 就近安排
        </span>
      </div>

      <div class="grid grid-cols-1 gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(3,minmax(0,.7fr))_auto]">
        <!-- Brand -->
        <div>
          <BrandLogo tone="light" />
          <p class="mt-5 max-w-sm text-[11.5px] leading-6 text-white/55">
            {{ footerBrand.description }}
          </p>

          <p class="mt-6 text-[10px] tracking-[0.18em] text-white/40">{{ footerBrand.hotlineLabel }}</p>
          <a :href="`tel:${footerBrand.hotline.replace(/\s/g, '')}`" class="mt-1 block font-serif text-[30px] font-bold leading-tight text-white transition hover:text-gold-light">
            {{ footerBrand.hotline }}
          </a>
          <p class="mt-1.5 text-[11px] text-white/50">{{ footerBrand.serviceHours }}</p>

          <div class="mt-5 space-y-1.5 text-[10.5px] text-white/50">
            <p class="flex items-center gap-1.5"><MapPin :size="12" />{{ footerBrand.address }}</p>
            <p class="flex items-center gap-1.5"><Phone :size="12" />{{ footerBrand.complaint }}</p>
          </div>
        </div>

        <!-- Links -->
        <div v-for="column in footerColumns" :key="column.title">
          <p class="font-serif text-[14px] font-bold text-white">{{ column.title }}</p>
          <span class="mt-3 block h-px w-6 bg-gold-light/60" />
          <ul class="mt-4 space-y-2.5">
            <li v-for="link in column.links" :key="link.label">
              <AppLink :href="link.href" class="text-[11.5px] text-white/55 transition hover:text-gold-light">{{ link.label }}</AppLink>
            </li>
          </ul>
        </div>

        <!-- QR -->
        <div>
          <p class="font-serif text-[14px] font-bold text-white">关注我们</p>
          <span class="mt-3 block h-px w-6 bg-gold-light/60" />
          <div class="mt-4 flex gap-4">
            <div v-for="label in ['官方微信', '视频号']" :key="label" class="text-center">
              <div class="qr-tile">
                <span
                  v-for="(filled, i) in qrCells"
                  :key="i"
                  class="rounded-[1px]"
                  :class="filled ? 'bg-brand-deep/85' : 'bg-transparent'"
                />
              </div>
              <p class="mt-2 text-[9.5px] text-white/50">{{ label }}</p>
            </div>
          </div>
          <a href="#" class="mt-4 inline-flex items-center gap-1 text-[10.5px] text-gold-light/80 transition hover:text-gold-light">
            关注公众号获取标准更新 →
          </a>
        </div>
      </div>
    </div>

    <!-- Legal -->
    <div class="border-t border-white/10">
      <div class="site-container flex flex-col gap-3 py-5 text-[10.5px] text-white/40 sm:flex-row sm:items-center sm:justify-between">
        <p>{{ footerBrand.copyright }}</p>
        <div class="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <a
            v-for="item in footerBrand.legalLinks"
            :key="item.label"
            :href="item.href"
            class="transition hover:text-white/70"
          >{{ item.label }}</a>
          <button
            class="flex items-center gap-1 transition hover:text-white/70"
            @click="toTop"
          >
            回到顶部 <ArrowUp :size="12" />
          </button>
        </div>
      </div>
    </div>
  </footer>
</template>

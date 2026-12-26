<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowUp, ShoppingCart, Phone, MessageCircle, HelpCircle } from '@lucide/vue'
import { useCart } from '../composables/useCart'

const router = useRouter()
const { count: cartCount } = useCart()
const showTop = ref(false)

function onScroll() {
  showTop.value = window.scrollY > 600
}

function toTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function goCart() {
  router.push('/cart')
}

onMounted(() => window.addEventListener('scroll', onScroll, { passive: true }))
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))
</script>

<template>
  <div class="fixed bottom-24 right-3 z-30 flex flex-col border border-[#E7E3DE] bg-white shadow-card sm:right-5">
    <button
      class="group relative flex h-11 w-11 flex-col items-center justify-center gap-0.5 text-[9px] text-ink-soft transition hover:bg-brand-soft hover:text-brand sm:h-12 sm:w-12"
      aria-label="购物车"
      @click="goCart"
    >
      <ShoppingCart :size="16" />
      <span class="mt-0.5">购物车</span>
      <span v-if="cartCount" class="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[9px] leading-none text-white">{{ cartCount > 99 ? '99+' : cartCount }}</span>
    </button>
    <a
      href="tel:4000303111"
      class="group relative flex h-11 w-11 flex-col items-center justify-center gap-0.5 border-t border-[#EDE9E4] text-[9px] text-ink-soft transition hover:bg-brand-soft hover:text-brand sm:h-12 sm:w-12"
      aria-label="直线电话 400 0303 111"
    >
      <Phone :size="16" />
      <span class="mt-0.5">直线</span>
      <!-- hover 提示 -->
      <span
        class="pointer-events-none absolute right-full mr-2 whitespace-nowrap rounded-[3px] bg-brand-deep px-2.5 py-1.5 text-[10.5px] text-white opacity-0 shadow transition group-hover:opacity-100"
      >
        400 0303 111
      </span>
    </a>
    <button
      class="group relative flex h-11 w-11 flex-col items-center justify-center gap-0.5 border-t border-[#EDE9E4] text-[9px] text-ink-soft transition hover:bg-brand-soft hover:text-brand sm:h-12 sm:w-12"
      aria-label="在线咨询"
    >
      <MessageCircle :size="16" />
      <span class="mt-0.5">咨询</span>
    </button>
    <button
      class="group relative flex h-11 w-11 flex-col items-center justify-center gap-0.5 border-t border-[#EDE9E4] text-[9px] text-ink-soft transition hover:bg-brand-soft hover:text-brand sm:h-12 sm:w-12"
      aria-label="帮助中心"
    >
      <HelpCircle :size="16" />
      <span class="mt-0.5">帮助</span>
    </button>

    <!-- 回到顶部 -->
    <button
      class="group relative flex h-11 w-11 flex-col items-center justify-center gap-0.5 border-t border-[#EDE9E4] text-[9px] text-ink-soft transition-all duration-300 hover:bg-brand-soft hover:text-brand sm:h-12 sm:w-12"
      :class="showTop ? 'max-h-12 opacity-100' : 'pointer-events-none max-h-0 opacity-0'"
      aria-label="回到顶部"
      @click="toTop"
    >
      <ArrowUp :size="16" />
      <span class="mt-0.5">顶部</span>
    </button>
  </div>
</template>

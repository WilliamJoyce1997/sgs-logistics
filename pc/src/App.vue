<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import SiteHeader from './components/SiteHeader.vue'
import SiteFooter from './components/SiteFooter.vue'
import FloatingTools from './components/FloatingTools.vue'
import GlobalToast from './components/GlobalToast.vue'
import { loadPortalData } from './composables/usePortal'

const route = useRoute()
// 企业端使用独立控制台布局，不展示门户头尾与悬浮工具
const isEnterprise = computed(() => route.path === '/enterprise' || route.path.startsWith('/enterprise/'))

onMounted(() => {
  loadPortalData()
})
</script>

<template>
  <a
    v-if="!isEnterprise"
    href="#main"
    class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-[3px] focus:bg-brand focus:px-4 focus:py-2 focus:text-sm focus:text-white"
  >
    跳至主要内容
  </a>

  <SiteHeader v-if="!isEnterprise" />

  <main id="main">
    <RouterView />
  </main>

  <SiteFooter v-if="!isEnterprise" />
  <FloatingTools v-if="!isEnterprise" />

  <GlobalToast />
</template>

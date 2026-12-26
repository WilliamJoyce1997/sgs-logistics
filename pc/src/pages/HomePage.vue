<script setup lang="ts">
import MallSection from '../components/MallSection.vue'
import QuoteSection from '../components/QuoteSection.vue'
import CoursesSection from '../components/CoursesSection.vue'
import TestingSection from '../components/TestingSection.vue'
import ServiceSplitSection from '../components/ServiceSplitSection.vue'
import CertificationSection from '../components/CertificationSection.vue'
import TrainingSection from '../components/TrainingSection.vue'
import EhsSection from '../components/EhsSection.vue'
import TrustSection from '../components/TrustSection.vue'
import NewsSection from '../components/NewsSection.vue'
import ServicesMegaMenu from '../components/ServicesMegaMenu.vue'
import { useMegaPanel } from '../composables/useMegaPanel'

const { panelSource } = useMegaPanel()
</script>

<template>
    <nav aria-label="平台入口" class="site-container flex flex-wrap justify-end gap-4 py-2 text-xs">
      <RouterLink class="text-brand" to="/enterprise/workbench">企业工作台</RouterLink>
      <a class="text-brand" href="./admin/#/login">管理端</a>
    </nav>
  <!-- 首页常驻大面板:悬停导航「我们的服务 / 行业与产业」切换内容 -->
  <div class="hidden border-b border-[#EAEAEA] bg-white shadow-[0_18px_30px_-26px_rgba(0,0,0,.35)] lg:block">


    <div class="site-container">
      <ServicesMegaMenu :open="true" :source="panelSource === 'industry' ? 'industry' : 'services'" />
    </div>
  </div>

  <!-- <HeroSection /> -->
  <MallSection v-reveal />
  <QuoteSection v-reveal />
  <CoursesSection v-reveal />
  <TestingSection v-reveal />
  <ServiceSplitSection v-reveal />
  <CertificationSection v-reveal />
  <TrainingSection v-reveal />
  <EhsSection v-reveal />
  <TrustSection />
  <NewsSection v-reveal />
</template>

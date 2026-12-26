<script setup lang="ts">
import { ArrowRight, Clock3, FileCheck2, Globe2, Phone } from '@lucide/vue'
import AppLink from '../components/AppLink.vue'
import PageHero from '../components/PageHero.vue'
import CtaBand from '../components/CtaBand.vue'
import SectionHeading from '../components/SectionHeading.vue'
import { governmentCerts, tradeServices } from '../data/catalog'
import clearanceImg from '../assets/img/clearance.jpg'

const steps = [
  { no: '01', title: '确认目的国要求', desc: '根据产品类别与出口国家确认证书类型与管控范围。' },
  { no: '02', title: '提交申请与文件', desc: '提供发票、测试报告、产品资料与授权文件。' },
  { no: '03', title: '检验与评定', desc: '按方案执行文件评审、测试或现场检验。' },
  { no: '04', title: '签发清关证书', desc: '出具 CoC、AC 或 TIR 等证书，支持货物清关。' }
]
</script>

<template>
  <div>
    <PageHero
      kicker="GOVERNMENT & TRADE SERVICES"
      title="政务服务与清关支持"
      desc="覆盖全球主要贸易伙伴的产品符合性评定、清关证书与贸易核实服务，让跨境贸易更简单、更可预期。"
      :image="clearanceImg"
      badge="全球清关与贸易网络"
      :stats="[
        { value: '20+', label: '覆盖国家与地区' },
        { value: '4-7', label: '平均出证工作日' },
        { value: '6', label: '类清关证书方案' }
      ]"
      :actions="[
        { label: '获取清关方案', href: '/quote' },
        { label: '查看现场检验', href: '/inspection' }
      ]"
      :crumbs="[{ label: '首页', href: '/' }, { label: '政务服务' }]"
    />

    <section class="bg-white py-14 lg:py-20">
      <div class="site-container">
        <SectionHeading
          kicker="CLEARANCE CERTIFICATES"
          title="清关证书服务"
          desc="根据目的国法规与产品类别，协助企业完成符合性评定并取得清关所需证书。"
          more-label="咨询证书方案"
          more-href="/quote"
        />

        <div class="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <div
            v-for="cert in governmentCerts"
            :key="cert.country"
            class="card group flex flex-col p-5 transition duration-300 hover:border-brand/25 hover:shadow-card"
          >
            <div class="flex items-start justify-between gap-3">
              <div>
                <p class="text-[9.5px] tracking-[0.18em] text-brand/50">{{ cert.code }}</p>
                <h3 class="mt-1 font-serif text-[18px] font-bold text-ink transition group-hover:text-brand">{{ cert.country }}</h3>
              </div>
              <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-[3px] bg-brand-soft text-brand">
                <Globe2 :size="17" />
              </span>
            </div>
            <p class="mt-2.5 text-[11px] leading-5 text-ink-soft">{{ cert.desc }}</p>

            <ul class="mt-3 flex-1 space-y-1.5 border-t border-brand-line/60 pt-3">
              <li v-for="doc in cert.docs" :key="doc" class="flex items-start gap-2 text-[10.5px] leading-5 text-ink-soft">
                <FileCheck2 :size="12" class="mt-0.5 shrink-0 text-brand/50" />{{ doc }}
              </li>
            </ul>

            <div class="mt-3 flex items-center justify-between border-t border-brand-line/60 pt-3">
              <span class="flex items-center gap-1 text-[9.5px] text-ink-faint"><Clock3 :size="11" />{{ cert.cycle }}</span>
              <AppLink href="/quote" class="flex items-center gap-1 text-[10.5px] font-medium text-brand">
                立即申请 <ArrowRight :size="12" />
              </AppLink>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="border-y border-brand-line/60 bg-brand-soft py-14 lg:py-16">
      <div class="site-container">
        <SectionHeading
          kicker="TRADE SUPPORT"
          title="贸易核实与支持服务"
          desc="在清关证书之外，我院还提供电子跟踪单、贸易核实与退运核查等服务，覆盖贸易全流程。"
          more-label="了解贸易服务"
          more-href="/quote"
        />
        <div class="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <div
            v-for="(service, i) in tradeServices"
            :key="service.name"
            class="card group flex items-start gap-4 p-5 transition hover:border-brand/25 hover:bg-white"
          >
            <span class="font-serif text-[20px] font-bold leading-none text-brand/25">{{ String(i + 1).padStart(2, '0') }}</span>
            <div class="min-w-0">
              <h3 class="font-serif text-[14px] font-bold text-ink group-hover:text-brand">{{ service.name }}</h3>
              <p class="mt-1.5 text-[10.5px] leading-5 text-ink-soft">{{ service.desc }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="bg-white py-14 lg:py-16">
      <div class="site-container grid grid-cols-1 gap-8 lg:grid-cols-[1fr_1.3fr] lg:items-start">
        <div>
          <p class="flex items-center gap-2.5 eyebrow"><span class="h-[2px] w-6 bg-brand" />HOW IT WORKS</p>
          <h2 class="mt-3 font-serif text-[28px] font-bold text-ink">清关证书办理流程</h2>
          <p class="mt-3 max-w-md text-[12px] leading-6 text-ink-soft">
            从目的国要求确认到证书签发，我院协助企业准备文件、执行评定并跟进清关使用。不同国家方案的资料与周期略有差异。
          </p>
          <div class="mt-6 flex items-center gap-2 rounded-card border border-brand-line bg-brand-soft/50 px-4 py-3">
            <Phone :size="16" class="text-brand" />
            <div>
              <p class="text-[10px] text-ink-faint">清关业务咨询</p>
              <a href="tel:4000303111" class="font-serif text-[18px] font-bold text-brand">400 0303 111</a>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div v-for="step in steps" :key="step.no" class="card p-5">
            <p class="font-serif text-[24px] font-bold leading-none text-brand/25">{{ step.no }}</p>
            <h3 class="mt-3 font-serif text-[14.5px] font-bold text-ink">{{ step.title }}</h3>
            <p class="mt-1.5 text-[10.5px] leading-5 text-ink-soft">{{ step.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <CtaBand title="不确定需要哪种清关证书？" desc="提供产品类别、目的国与贸易方式，我院顾问将协助确认合规路径与所需文件。" />
  </div>
</template>

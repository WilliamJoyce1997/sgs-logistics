<script setup lang="ts">
import { computed, ref } from 'vue'
import { ArrowRight, CheckCircle2, ChevronRight, TriangleAlert } from '@lucide/vue'
import AppLink from '../components/AppLink.vue'
import PageHero from '../components/PageHero.vue'
import CtaBand from '../components/CtaBand.vue'
import SectionHeading from '../components/SectionHeading.vue'
import { industrySolutions } from '../data/catalog'
import courseAuto from '../assets/img/c-auto.jpg'

const active = ref(0)
const current = computed(() => industrySolutions[active.value])

const cases = [
  {
    tag: '汽车', title: '我院为吉利汽车颁发 ISO/SAE 21434 与 ISO 26262 证书', desc: '以标准筑牢汽车网络安全与功能安全防线。'
  },
  {
    tag: '医疗', title: '我院为多家制造商颁发 IVDR 证书，助力中国企业出海', desc: '高效交付，覆盖欧盟体外诊断法规合规路径。'
  },
  {
    tag: '可持续', title: '我院为福耀集团颁发 ISO 14067 产品碳足迹核查声明', desc: '以可信碳数据支持企业高质量出海。'
  }
]
</script>

<template>
  <div>
    <PageHero
      kicker="INDUSTRY SOLUTIONS"
      title="行业与产业解决方案"
      desc="深入理解行业价值链与监管环境，以测试、检验、认证与可持续发展服务，帮助企业应对质量、合规与市场准入挑战。"
      :image="courseAuto"
      badge="8 大行业方向"
      :stats="[
        { value: '8', label: '重点行业方向' },
        { value: '40+', label: '行业认证与审核方案' },
        { value: '119', label: '全球服务网络' }
      ]"
      :actions="[
        { label: '获取行业方案', href: '/quote' },
        { label: '查看全部服务', href: '/services' }
      ]"
      :crumbs="[{ label: '首页', href: '/' }, { label: '行业与产业' }]"
    />

    <section class="bg-white py-14 lg:py-20">
      <div class="site-container">
        <SectionHeading
          kicker="CHOOSE YOUR INDUSTRY"
          title="选择您的行业"
          desc="点击行业查看典型挑战与对应的我院服务组合。"
          more-label="咨询服务顾问"
          more-href="/quote"
        />

        <div class="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-[260px_minmax(0,1fr)]">
          <div class="grid grid-cols-2 gap-2 lg:grid-cols-1">
            <button
              v-for="(industry, i) in industrySolutions"
              :key="industry.name"
              class="group flex items-center justify-between gap-2 rounded-[4px] border px-4 py-3 text-left transition"
              :class="active === i
                ? 'border-brand bg-brand text-white'
                : 'border-brand-line bg-white text-ink-soft hover:border-brand/30 hover:text-brand'"
              @click="active = i"
            >
              <span>
                <span class="block font-serif text-[13.5px] font-semibold">{{ industry.name }}</span>
                <span class="mt-0.5 hidden text-[8px] tracking-[0.14em] lg:block" :class="active === i ? 'text-white/50' : 'text-ink-faint'">
                  {{ industry.en }}
                </span>
              </span>
              <ChevronRight :size="14" class="shrink-0" :class="active === i ? 'text-gold-light' : 'text-brand/25'" />
            </button>
          </div>

          <div class="overflow-hidden rounded-card border border-brand-line bg-white">
            <div class="relative aspect-[16/7] overflow-hidden">
              <img :src="current.image" :alt="current.name" class="h-full w-full object-cover" />
              <div class="absolute inset-0 bg-gradient-to-t from-brand-deep/85 via-brand-deep/25 to-transparent" />
              <div class="absolute inset-x-0 bottom-0 flex items-end justify-between p-5 sm:p-6">
                <div>
                  <p class="text-[9px] tracking-[0.2em] text-gold-light/80">{{ current.en }}</p>
                  <h3 class="mt-1.5 font-serif text-[24px] font-bold text-white sm:text-[28px]">{{ current.name }}</h3>
                </div>
                <div class="hidden text-right sm:block">
                  <p class="font-serif text-[24px] font-bold leading-none text-gold-light">{{ current.stat.value }}</p>
                  <p class="mt-1 text-[9.5px] text-white/55">{{ current.stat.label }}</p>
                </div>
              </div>
            </div>

            <div class="p-5 sm:p-6">
              <p class="text-[12px] leading-6 text-ink-soft">{{ current.desc }}</p>

              <div class="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <p class="flex items-center gap-1.5 font-serif text-[13.5px] font-bold text-ink">
                    <TriangleAlert :size="14" class="text-brand" />典型挑战
                  </p>
                  <ul class="mt-2.5 space-y-2">
                    <li v-for="challenge in current.challenges" :key="challenge" class="flex items-start gap-2 text-[11px] leading-5 text-ink-soft">
                      <span class="mt-2 h-[3px] w-[3px] shrink-0 bg-brand/40" />{{ challenge }}
                    </li>
                  </ul>
                </div>
                <div>
                  <p class="flex items-center gap-1.5 font-serif text-[13.5px] font-bold text-ink">
                    <CheckCircle2 :size="14" class="text-brand" />我院解决方案
                  </p>
                  <ul class="mt-2.5 space-y-2">
                    <li v-for="solution in current.solutions" :key="solution" class="flex items-start gap-2 text-[11px] leading-5 text-ink-soft">
                      <span class="mt-2 h-[3px] w-[3px] shrink-0 bg-brand/40" />{{ solution }}
                    </li>
                  </ul>
                </div>
              </div>

              <div class="mt-5 flex flex-wrap items-center gap-3 border-t border-brand-line/60 pt-4">
                <AppLink href="/quote" class="inline-flex items-center gap-2 rounded-[3px] bg-brand px-4 py-2.5 text-[11.5px] font-semibold text-white transition hover:bg-brand-dark">
                  获取行业方案 <ArrowRight :size="13" />
                </AppLink>
                <AppLink href="/testing" class="inline-flex items-center gap-2 rounded-[3px] border border-brand-line px-4 py-2.5 text-[11.5px] text-ink-soft transition hover:border-brand hover:text-brand">
                  查看相关测试
                </AppLink>
                <a href="tel:4000303111" class="text-[11px] text-ink-faint transition hover:text-brand">咨询 400 0303 111</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="border-y border-brand-line/60 bg-brand-soft py-14 lg:py-16">
      <div class="site-container">
        <SectionHeading
          kicker="SOLUTION MAP"
          title="行业解决方案一览"
          desc="按行业快速定位核心服务入口。"
          more-label="返回服务总览"
          more-href="/services"
        />
        <div class="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <button
            v-for="(industry, i) in industrySolutions"
            :key="industry.name"
            class="card group flex items-center gap-4 p-4 text-left transition hover:border-brand/25 hover:bg-white"
            @click="active = i"
          >
            <div class="relative h-16 w-20 shrink-0 overflow-hidden rounded-[3px]">
              <img :src="industry.image" :alt="industry.name" loading="lazy" class="h-full w-full object-cover transition duration-500 group-hover:scale-110" />
            </div>
            <div class="min-w-0 flex-1">
              <p class="font-serif text-[13px] font-bold text-ink group-hover:text-brand">{{ industry.name }}</p>
              <p class="mt-1 line-clamp-1 text-[9.5px] text-ink-faint">{{ industry.en }}</p>
              <p class="mt-1 text-[10px] text-brand">查看方案 →</p>
            </div>
          </button>
        </div>
      </div>
    </section>

    <section class="bg-white py-14 lg:py-16">
      <div class="site-container">
        <SectionHeading kicker="CASE STUDIES" title="行业案例" desc="以专业能力陪伴客户应对质量、合规与可持续发展挑战。" more-label="进入新闻中心" more-href="/news" />
        <div class="mt-7 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <AppLink
            v-for="(item, i) in cases"
            :key="item.title"
            href="/news"
            class="group rounded-card border border-brand-line bg-white p-5 transition hover:-translate-y-1 hover:border-brand/25 hover:shadow-card"
          >
            <span class="inline-flex rounded-[2px] bg-brand-soft px-2 py-1 text-[9px] text-brand">{{ item.tag }}</span>
            <h3 class="mt-3 font-serif text-[15px] font-bold leading-relaxed text-ink transition group-hover:text-brand">{{ item.title }}</h3>
            <p class="mt-2 text-[10.5px] leading-5 text-ink-soft">{{ item.desc }}</p>
            <div class="mt-4 flex items-center justify-between border-t border-brand-line/60 pt-3">
              <span class="text-[9.5px] text-ink-faint">案例 {{ String(i + 1).padStart(2, '0') }}</span>
              <ArrowRight :size="13" class="text-brand/30 transition group-hover:translate-x-1 group-hover:text-brand" />
            </div>
          </AppLink>
        </div>
      </div>
    </section>

    <CtaBand title="没有找到您的行业？" desc="我院服务覆盖更多细分产业。告诉我们您的产品与目标市场，顾问将为您匹配对应服务。" />
  </div>
</template>

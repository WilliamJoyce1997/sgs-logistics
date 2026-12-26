<script setup lang="ts">
import { ref } from 'vue'
import { ArrowRight, CheckCircle2, PhoneCall, ScanLine } from '@lucide/vue'
import AppLink from './AppLink.vue'

const categories = ['产品检测', '体系认证', '工厂审核', '检验与现场', '培训咨询']
const activeCategory = ref(0)
const submitted = ref(false)
const name = ref('')
const phone = ref('')
const demand = ref('')

const steps = [
  { no: '01', title: '选择服务类别', text: '勾选您所需的产品或审核类别' },
  { no: '02', title: '填写企业与需求', text: '留下联系方式，便于顾问沟通' },
  { no: '03', title: '获取定制方案', text: '1 个工作日内反馈报价与方案' }
]

function submit() {
  if (!name.value || !phone.value) return
  submitted.value = true
}
</script>

<template>
  <section id="quote" class="relative overflow-hidden bg-brand-deep py-16 lg:py-20">
    <div class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_10%_20%,rgba(178,58,65,.35),transparent_45%),radial-gradient(circle_at_85%_75%,rgba(176,138,90,.18),transparent_40%)]" />
    <div class="pointer-events-none absolute inset-0 grain opacity-20" />
    <span class="pointer-events-none absolute -right-10 top-1/2 hidden -translate-y-1/2 font-serif text-[220px] font-black leading-none text-white/[0.04] lg:block">
      QUOTE
    </span>

    <div class="site-container relative grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_440px] lg:items-center">
      <div>
        <p class="flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-light/80">
          <span class="h-[2px] w-6 bg-gold-light" />
          FAST QUOTATION
        </p>
        <h2 class="mt-4 font-serif text-[28px] font-bold leading-tight text-white sm:text-[34px] lg:text-[40px]">
          价格查询，专注服务的<span class="text-gold-light">每一个环节</span>
        </h2>
        <p class="mt-4 max-w-xl text-[13.5px] leading-7 text-white/65">
         我院专业顾问团队将在 1 个工作日内与您联系，提供透明、可执行的检测认证方案。全国业务受理，官方自营，价格清晰。
        </p>

        <div class="mt-9 grid gap-5 sm:grid-cols-3">
          <div v-for="step in steps" :key="step.no" class="border-l border-white/15 pl-4">
            <p class="font-serif text-[26px] font-bold leading-none text-gold-light/70">{{ step.no }}</p>
            <p class="mt-2.5 font-serif text-[14px] font-semibold text-white">{{ step.title }}</p>
            <p class="mt-1.5 text-[11px] leading-5 text-white/50">{{ step.text }}</p>
          </div>
        </div>

        <div class="mt-9 flex flex-wrap items-center gap-6">
          <a href="tel:4000303111" class="flex items-center gap-2 text-[13px] text-white/80 transition hover:text-white">
            <span class="flex h-9 w-9 items-center justify-center rounded-full border border-gold-light/40 text-gold-light">
              <PhoneCall :size="16" />
            </span>
            <span>
              <span class="block text-[10px] tracking-wider text-white/45">官方热线</span>
              <span class="font-serif text-[17px] font-bold">400 0303 111</span>
            </span>
          </a>
          <span class="h-px flex-1 bg-white/10" />
          <AppLink href="/mall" class="flex items-center gap-2 text-[12px] text-white/60 transition hover:gap-3 hover:text-white">
            直接在检测超市下单 <ArrowRight :size="14" />
          </AppLink>
        </div>
      </div>

      <div class="rounded-card bg-white p-6 shadow-lift sm:p-7">
        <div class="flex items-start justify-between gap-4">
          <div>
            <p class="font-serif text-[19px] font-bold text-ink">获取定制方案</p>
            <p class="mt-1 text-[11px] text-ink-faint">简单 3 个步骤，获取专属报价</p>
          </div>
          <span class="rounded-[2px] bg-brand-soft px-2 py-1 text-[9.5px] font-semibold text-brand">免 费 咨 询</span>
        </div>

        <Transition
          enter-active-class="transition duration-300"
          enter-from-class="opacity-0 translate-y-2"
          enter-to-class="opacity-100 translate-y-0"
          leave-active-class="transition duration-200"
          leave-from-class="opacity-100"
          leave-to-class="opacity-0"
        >
          <div v-if="submitted" class="mt-8 flex flex-col items-center py-10 text-center">
            <CheckCircle2 :size="42" class="text-brand" />
            <p class="mt-3 font-serif text-[18px] font-bold text-ink">提交成功</p>
            <p class="mt-2 max-w-[280px] text-[12px] leading-6 text-ink-soft">
              感谢您的咨询，我院顾问将在 1 个工作日内与您联系。
            </p>
            <button
              class="mt-5 text-[12px] text-brand underline underline-offset-4"
              @click="submitted = false"
            >
              再次填写
            </button>
          </div>

          <form v-else class="mt-5" @submit.prevent="submit">
            <p class="text-[11.5px] font-medium text-ink-soft">请选择服务类别</p>
            <div class="mt-2.5 flex flex-wrap gap-2">
              <button
                v-for="(category, i) in categories"
                :key="category"
                type="button"
                class="rounded-[3px] border px-3 py-1.5 text-[11.5px] transition"
                :class="activeCategory === i
                  ? 'border-brand bg-brand text-white'
                  : 'border-brand-line bg-white text-ink-soft hover:border-brand/40 hover:text-brand'"
                @click="activeCategory = i"
              >
                {{ category }}
              </button>
            </div>

            <div class="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                v-model="name"
                required
                type="text"
                placeholder="您的姓名"
                class="h-10 w-full rounded-[3px] border border-brand-line px-3 text-[12.5px] outline-none transition placeholder:text-ink-faint focus:border-brand/50"
              />
              <input
                v-model="phone"
                required
                type="tel"
                placeholder="联系电话"
                class="h-10 w-full rounded-[3px] border border-brand-line px-3 text-[12.5px] outline-none transition placeholder:text-ink-faint focus:border-brand/50"
              />
            </div>
            <textarea
              v-model="demand"
              rows="3"
              placeholder="简要描述产品或检测需求（选填）"
              class="mt-3 w-full resize-none rounded-[3px] border border-brand-line px-3 py-2.5 text-[12.5px] leading-6 outline-none transition placeholder:text-ink-faint focus:border-brand/50"
            />

            <div class="mt-4 flex items-center gap-4">
              <button type="submit" class="btn-primary flex-1 !py-2.5">
                立即获取报价 <ArrowRight :size="15" />
              </button>
              <span class="hidden text-center text-[10px] leading-4 text-ink-faint sm:block">
                提交即表示同意<br />隐私政策
              </span>
            </div>

            <div class="mt-4 flex items-center gap-3 rounded-[3px] bg-brand-soft px-3 py-2.5">
              <ScanLine :size="22" class="shrink-0 text-brand" />
              <p class="text-[10.5px] leading-4 text-ink-soft">
                扫码添加我院企业顾问，获取标准更新与培训资讯
              </p>
            </div>
          </form>
        </Transition>
      </div>
    </div>
  </section>
</template>

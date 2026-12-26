<script setup lang="ts">
import type { SubmitQuoteResult } from '../../data/quote/api'

/**
 * 报价提交结果页 —— 隔离占位组件
 *
 * 真实站的结果页形态尚未验证（提交被短信验证码阻断），
 * 后续拿到真实页面后只需替换本组件，不影响问卷流程。
 */

defineProps<{
  result: SubmitQuoteResult
  categoryPath: string
}>()

const emit = defineEmits<{
  (e: 'restart'): void
}>()
</script>

<template>
  <section class="card overflow-hidden">
    <div class="border-b border-brand-line/60 bg-brand-soft/60 px-6 py-10 text-center">
      <span class="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand text-white">
        <svg viewBox="0 0 24 24" class="h-7 w-7" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M5 12.5l4.5 4.5L19 7" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </span>
      <h2 class="mt-4 font-serif text-[22px] font-bold text-ink">需求已提交</h2>
      <p class="mx-auto mt-2 max-w-[520px] text-[12px] leading-6 text-ink-soft">
        我们已收到您的报价需求，SGS 工程师将在 1 个工作日内与您联系确认项目与费用，请保持手机畅通。
      </p>
    </div>

    <div class="px-6 py-6">
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div class="rounded-[4px] border border-brand-line bg-white px-4 py-3">
          <p class="text-[10.5px] text-ink-faint">报价单号</p>
          <p class="mt-1 font-serif text-[15px] font-bold text-ink">{{ result.quoteNo }}</p>
        </div>
        <div class="rounded-[4px] border border-brand-line bg-white px-4 py-3">
          <p class="text-[10.5px] text-ink-faint">提交时间</p>
          <p class="mt-1 text-[12.5px] text-ink">{{ result.submittedAt }}</p>
        </div>
        <div class="rounded-[4px] border border-brand-line bg-white px-4 py-3 sm:col-span-2">
          <p class="text-[10.5px] text-ink-faint">产品类别</p>
          <p class="mt-1 text-[12.5px] leading-6 text-ink">{{ categoryPath || '—' }}</p>
        </div>
        <div class="rounded-[4px] border border-brand-line bg-white px-4 py-3 sm:col-span-2">
          <p class="text-[10.5px] text-ink-faint">已选项目</p>
          <p class="mt-1 text-[12.5px] text-ink">{{ result.itemCount }} 项</p>
        </div>
      </div>

      <p class="mt-4 rounded-[4px] border border-dashed border-brand-line px-4 py-3 text-[10.5px] leading-5 text-ink-faint">
        当前为报价结果占位页，仅展示提交回执信息。真实结果页内容待确认后替换。
      </p>

      <div class="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          class="rounded-[3px] bg-brand px-6 py-2.5 text-[12.5px] font-medium text-white transition hover:bg-brand-dark"
          @click="emit('restart')"
        >
          重新填写报价
        </button>
        <RouterLink
          to="/"
          class="rounded-[3px] border border-brand-line bg-white px-6 py-2.5 text-[12.5px] text-ink-soft transition hover:border-brand/40 hover:text-brand"
        >
          返回首页
        </RouterLink>
      </div>
    </div>
  </section>
</template>

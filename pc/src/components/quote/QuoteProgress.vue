<script setup lang="ts">
import { computed } from 'vue'

/** 报价进度条：只呈现前三步，第四步「联系信息」不上进度条（与真实站一致） */
const props = defineProps<{
  current: number
  answered: number
}>()

const emit = defineEmits<{
  (e: 'select', step: number): void
}>()

const steps = [
  { step: 1, label: '产品信息' },
  { step: 2, label: '项目选择' },
  { step: 3, label: '其他信息' }
]

const activeIndex = computed(() => Math.min(props.current, steps.length) - 1)

function clickable(step: number) {
  return step <= props.answered && step !== props.current
}

function select(step: number) {
  if (clickable(step)) emit('select', step)
}
</script>

<template>
  <ol class="flex w-full items-start justify-center gap-0">
    <li v-for="(item, index) in steps" :key="item.step" class="flex flex-1 items-start last:flex-none">
      <button
        type="button"
        class="group flex min-w-0 flex-col items-center gap-1.5 px-1"
        :class="clickable(item.step) ? 'cursor-pointer' : 'cursor-default'"
        :disabled="!clickable(item.step)"
        @click="select(item.step)"
      >
        <span
          class="flex h-8 w-8 items-center justify-center rounded-full border text-[12px] font-semibold transition"
          :class="
            index === activeIndex
              ? 'border-brand bg-brand text-white shadow-card'
              : index < activeIndex || item.step <= answered
                ? 'border-brand/30 bg-brand-soft text-brand'
                : 'border-brand-line bg-white text-ink-faint'
          "
        >
          <svg
            v-if="item.step <= answered && item.step !== current"
            viewBox="0 0 16 16"
            class="h-3.5 w-3.5"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path d="M3 8.5l3 3 7-7" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <template v-else>{{ String(item.step).padStart(2, '0') }}</template>
        </span>
        <span
          class="whitespace-nowrap text-[11.5px] transition"
          :class="index === activeIndex ? 'font-semibold text-brand' : 'text-ink-soft group-hover:text-brand'"
        >
          {{ item.label }}
        </span>
      </button>

      <span
        v-if="index < steps.length - 1"
        class="mt-4 h-px flex-1 min-w-[36px] transition-colors"
        :class="item.step < current ? 'bg-brand/50' : 'bg-brand-line'"
      />
    </li>
  </ol>
</template>

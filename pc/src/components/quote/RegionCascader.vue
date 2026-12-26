<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { RegionNode } from '../../data/quote/types'

/** 省 / 市 / 区 三级级联（原生实现，无 UI 库依赖） */

const props = withDefaults(
  defineProps<{
    modelValue: string[]
    options: RegionNode[]
    placeholder?: string
    invalid?: boolean
  }>(),
  { placeholder: '请选择所在地区', invalid: false }
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string[]): void
}>()

const open = ref(false)
const rootRef = ref<HTMLElement | null>(null)

const level2 = computed<RegionNode[]>(
  () => props.options.find((node) => node.value === props.modelValue[0])?.children ?? []
)
const level3 = computed<RegionNode[]>(
  () => level2.value.find((node) => node.value === props.modelValue[1])?.children ?? []
)

const displayText = computed(() =>
  props.modelValue.map((value) => value.split('/').pop() ?? value).join(' / ')
)

function pick(level: number, node: RegionNode) {
  const next = props.modelValue.slice(0, level)
  next[level] = node.value
  emit('update:modelValue', next)
  if (!node.children?.length) open.value = false
}

function isActive(level: number, node: RegionNode) {
  return props.modelValue[level] === node.value
}

function onDocumentClick(event: MouseEvent) {
  if (rootRef.value && !rootRef.value.contains(event.target as Node)) open.value = false
}

onMounted(() => document.addEventListener('click', onDocumentClick))
onBeforeUnmount(() => document.removeEventListener('click', onDocumentClick))
</script>

<template>
  <div ref="rootRef" class="relative">
    <button
      type="button"
      class="flex h-9 w-full items-center justify-between gap-2 rounded-[3px] border bg-white px-3 text-left text-[12px] transition"
      :class="invalid ? 'border-brand' : 'border-brand-line hover:border-brand/40'"
      @click="open = !open"
    >
      <span :class="displayText ? 'text-ink' : 'text-ink-faint'">
        {{ displayText || placeholder }}
      </span>
      <svg
        viewBox="0 0 16 16"
        class="h-3 w-3 shrink-0 text-ink-faint transition"
        :class="open ? 'rotate-180' : ''"
        fill="none"
        stroke="currentColor"
        stroke-width="1.6"
      >
        <path d="M3.5 6l4.5 4 4.5-4" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </button>

    <div
      v-if="open"
      class="absolute left-0 top-full z-30 mt-1 flex w-[520px] max-w-[86vw] overflow-hidden rounded-[4px] border border-brand-line bg-white shadow-lift"
    >
      <div class="max-h-[260px] min-w-0 flex-1 overflow-y-auto border-r border-brand-line/70">
        <button
          v-for="node in options"
          :key="node.value"
          type="button"
          class="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-[12px] transition hover:bg-brand-soft"
          :class="isActive(0, node) ? 'bg-brand-soft font-medium text-brand' : 'text-ink-soft'"
          @click="pick(0, node)"
        >
          <span>{{ node.label }}</span>
          <span class="text-[10px] text-ink-faint">{{ node.children?.length ? '›' : '' }}</span>
        </button>
      </div>

      <div class="max-h-[260px] min-w-0 flex-1 overflow-y-auto border-r border-brand-line/70">
        <p v-if="!level2.length" class="px-3 py-6 text-center text-[11px] text-ink-faint">请先选择省份</p>
        <button
          v-for="node in level2"
          :key="node.value"
          type="button"
          class="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-[12px] transition hover:bg-brand-soft"
          :class="isActive(1, node) ? 'bg-brand-soft font-medium text-brand' : 'text-ink-soft'"
          @click="pick(1, node)"
        >
          <span>{{ node.label }}</span>
          <span class="text-[10px] text-ink-faint">{{ node.children?.length ? '›' : '' }}</span>
        </button>
      </div>

      <div class="max-h-[260px] min-w-0 flex-1 overflow-y-auto">
        <p v-if="!level3.length" class="px-3 py-6 text-center text-[11px] text-ink-faint">请先选择城市</p>
        <button
          v-for="node in level3"
          :key="node.value"
          type="button"
          class="w-full px-3 py-2 text-left text-[12px] transition hover:bg-brand-soft"
          :class="isActive(2, node) ? 'bg-brand-soft font-medium text-brand' : 'text-ink-soft'"
          @click="pick(2, node)"
        >
          {{ node.label }}
        </button>
      </div>
    </div>
  </div>
</template>

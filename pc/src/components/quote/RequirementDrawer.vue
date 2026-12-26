<script setup lang="ts">
import type { SelectedItem } from '../../data/quote/types'

/** 需求清单抽屉：展示已加入项目，支持单项移除与清空 */

defineProps<{
  open: boolean
  items: SelectedItem[]
}>()

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void
  (e: 'remove', key: string): void
  (e: 'clear'): void
}>()

function summary(item: SelectedItem) {
  const values: string[] = []
  Object.values(item.answers).forEach((value) => {
    if (Array.isArray(value)) {
      values.push(...value)
    } else if (value) {
      values.push(value)
    }
  })
  Object.values(item.uploadNames).forEach((names) => {
    names.forEach((name) => values.push(`附件：${name}`))
  })
  const text = values.join(' / ')
  return text.length > 56 ? `${text.slice(0, 56)}…` : text
}

function close() {
  emit('update:open', false)
}
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-200"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-150"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div v-if="open" class="fixed inset-0 z-[150]">
        <div class="absolute inset-0 bg-brand-deep/40" @click="close" />
        <Transition
          appear
          enter-active-class="transition duration-300"
          enter-from-class="translate-x-full"
          enter-to-class="translate-x-0"
          leave-active-class="transition duration-200"
          leave-from-class="translate-x-0"
          leave-to-class="translate-x-full"
        >
          <aside class="absolute right-0 top-0 flex h-full w-full max-w-[420px] flex-col border-l border-brand-line bg-white shadow-lift">
            <div class="flex items-center justify-between border-b border-brand-line/70 px-5 py-4">
              <div>
                <p class="font-serif text-[16px] font-bold text-ink">需求清单</p>
                <p class="mt-0.5 text-[10.5px] text-ink-faint">已选择 {{ items.length }} 个项目</p>
              </div>
              <button
                type="button"
                class="flex h-7 w-7 items-center justify-center rounded-[3px] text-ink-faint transition hover:bg-brand-soft hover:text-brand"
                aria-label="关闭"
                @click="close"
              >
                <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8">
                  <path d="M6 6l12 12M18 6L6 18" stroke-linecap="round" />
                </svg>
              </button>
            </div>

            <div class="min-h-0 flex-1 overflow-y-auto px-5 py-4">
              <p v-if="!items.length" class="py-16 text-center text-[12px] text-ink-faint">
                暂无已选项目<br />
                <span class="text-[10.5px]">在左侧项目卡片中查看详情并加入需求清单</span>
              </p>
              <ul v-else class="space-y-2.5">
                <li
                  v-for="item in items"
                  :key="item.key"
                  class="rounded-[4px] border border-brand-line bg-white p-3.5"
                >
                  <div class="flex items-start justify-between gap-3">
                    <div class="min-w-0">
                      <p class="text-[12.5px] font-medium leading-5 text-ink">{{ item.itemName }}</p>
                      <p class="mt-0.5 text-[10.5px] text-ink-faint">{{ item.groupName }}</p>
                    </div>
                    <button
                      type="button"
                      class="shrink-0 text-[10.5px] text-ink-faint underline underline-offset-2 transition hover:text-brand"
                      @click="emit('remove', item.key)"
                    >
                      移除
                    </button>
                  </div>
                  <p v-if="summary(item)" class="mt-2 rounded-[3px] bg-brand-soft/60 px-2 py-1.5 text-[10.5px] leading-5 text-ink-soft">
                    {{ summary(item) }}
                  </p>
                </li>
              </ul>
            </div>

            <div class="flex items-center justify-between gap-3 border-t border-brand-line/70 px-5 py-4">
              <button
                type="button"
                class="text-[11.5px] text-ink-faint transition hover:text-brand disabled:cursor-not-allowed disabled:opacity-40"
                :disabled="!items.length"
                @click="emit('clear')"
              >
                清空清单
              </button>
              <button
                type="button"
                class="rounded-[3px] bg-brand px-5 py-2 text-[12.5px] font-medium text-white transition hover:bg-brand-dark"
                @click="close"
              >
                继续选择
              </button>
            </div>
          </aside>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import BaseModal from './BaseModal.vue'

withDefaults(
  defineProps<{
    open: boolean
    title?: string
    body?: string
    confirmText?: string
    cancelText?: string
    /** 仅一个「确定」按钮时设为 false */
    showCancel?: boolean
  }>(),
  { title: '提示', body: '', confirmText: '确定', cancelText: '取消', showCancel: true }
)

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void
  (e: 'confirm'): void
  (e: 'cancel'): void
}>()

function cancel() {
  emit('update:open', false)
  emit('cancel')
}

function confirm() {
  emit('update:open', false)
  emit('confirm')
}
</script>

<template>
  <BaseModal :open="open" :title="title" width="md" :close-on-overlay="false" @update:open="emit('update:open', $event)">
    <p class="text-[13px] leading-7 text-ink-soft">{{ body }}</p>
    <template #footer>
      <div class="flex items-center justify-end gap-3">
        <button
          v-if="showCancel"
          type="button"
          class="rounded-[3px] border border-brand-line bg-white px-5 py-2 text-[12.5px] text-ink-soft transition hover:border-brand/40 hover:text-brand"
          @click="cancel"
        >
          {{ cancelText }}
        </button>
        <button
          type="button"
          class="rounded-[3px] bg-brand px-5 py-2 text-[12.5px] font-medium text-white transition hover:bg-brand-dark"
          @click="confirm"
        >
          {{ confirmText }}
        </button>
      </div>
    </template>
  </BaseModal>
</template>

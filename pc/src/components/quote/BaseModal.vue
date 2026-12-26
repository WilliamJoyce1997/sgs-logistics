<script setup lang="ts">
import { onBeforeUnmount, onMounted, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    open: boolean
    title?: string
    width?: 'md' | 'lg' | 'xl' | 'full'
    closeOnOverlay?: boolean
  }>(),
  { title: '', width: 'lg', closeOnOverlay: true }
)

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void
  (e: 'close'): void
}>()

const widthClass = {
  md: 'max-w-[560px]',
  lg: 'max-w-[820px]',
  xl: 'max-w-[1040px]',
  full: 'max-w-[1180px]'
}

function close() {
  emit('update:open', false)
  emit('close')
}

function onOverlayClick() {
  if (props.closeOnOverlay) close()
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && props.open) close()
}

watch(
  () => props.open,
  (open) => {
    document.body.style.overflow = open ? 'hidden' : ''
  }
)

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  document.body.style.overflow = ''
})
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
      <div v-if="open" class="fixed inset-0 z-[160] flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-brand-deep/45" @click="onOverlayClick" />
        <div
          class="relative flex max-h-[88vh] w-full flex-col overflow-hidden rounded-card border border-brand-line bg-white shadow-lift"
          :class="widthClass[width]"
          role="dialog"
          aria-modal="true"
        >
          <div class="flex shrink-0 items-center justify-between border-b border-brand-line/70 px-5 py-3.5">
            <p class="font-serif text-[15px] font-bold text-ink">{{ title }}</p>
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
            <slot />
          </div>

          <div v-if="$slots.footer" class="shrink-0 border-t border-brand-line/70 bg-brand-soft/40 px-5 py-3">
            <slot name="footer" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

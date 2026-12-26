<script setup lang="ts">
import { AlertCircle, X } from '@lucide/vue'
import { useToast } from '../composables/useToast'

const { toastMessage, dismissToast } = useToast()
</script>

<template>
  <Teleport to="body">
    <Transition name="global-toast">
      <div
        v-if="toastMessage"
        role="alert"
        aria-live="assertive"
        class="pointer-events-none fixed inset-x-0 top-[128px] z-[9999] flex justify-center px-4"
      >
        <div
          class="pointer-events-auto flex w-full max-w-md items-start gap-2.5 rounded-[4px] border border-white/10 bg-brand-deep px-4 py-3 text-[12px] text-white shadow-[0_20px_50px_-12px_rgba(0,0,0,.5)]"
        >
          <AlertCircle :size="16" class="mt-0.5 shrink-0 text-gold-light" />
          <span class="flex-1 leading-5">{{ toastMessage }}</span>
          <button
            type="button"
            class="-mr-1 -mt-1 flex h-6 w-6 shrink-0 items-center justify-center text-white/60 transition hover:text-white"
            aria-label="关闭提示"
            @click="dismissToast"
          >
            <X :size="14" />
          </button>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.global-toast-enter-active,
.global-toast-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}

.global-toast-enter-from,
.global-toast-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>

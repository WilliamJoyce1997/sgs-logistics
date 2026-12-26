<script setup lang="ts">
import { ref, watch } from 'vue'
import { qryStep3Questions } from '../../data/quote/api'
import type { QuestionConfig } from '../../data/quote/types'
import { useQuoteDraft } from '../../composables/useQuoteDraft'
import { useQuoteToast } from '../../composables/useQuoteToast'
import DynamicQuestions from './DynamicQuestions.vue'
import RequirementDrawer from './RequirementDrawer.vue'

/** 第 3 步：其他信息（问题集合随 questionId 变化） */

const emit = defineEmits<{
  (e: 'next'): void
  (e: 'prev'): void
}>()

const { state, selectedCount, removeItem } = useQuoteDraft()
const { showToast } = useQuoteToast()

const questions = ref<QuestionConfig[]>([])
const loading = ref(false)
const formRef = ref<InstanceType<typeof DynamicQuestions> | null>(null)
const drawerOpen = ref(false)

async function loadQuestions() {
  if (!state.questionId) return
  loading.value = true
  questions.value = await qryStep3Questions(state.questionId)
  loading.value = false
}

watch(() => state.questionId, () => void loadQuestions(), { immediate: true })

function goNext() {
  if (formRef.value && !formRef.value.validate()) {
    showToast('请填写必填项')
    return
  }
  emit('next')
}
</script>

<template>
  <section class="card p-5 sm:p-7">
    <div class="flex items-center justify-between">
      <h2 class="font-serif text-[16px] font-bold text-ink">其他信息</h2>
      <p class="text-[10.5px] text-ink-faint">带 <span class="text-brand">*</span> 为必填项</p>
    </div>

    <p v-if="loading" class="mt-5 py-14 text-center text-[12px] text-ink-faint">加载中…</p>
    <div v-else class="mt-4 border-t border-brand-line/60 pt-4">
      <DynamicQuestions
        v-if="questions.length"
        ref="formRef"
        :questions="questions"
        :answers="state.step3Answers"
        :uploads="state.step3Uploads"
      />
      <p v-else class="py-10 text-center text-[12px] text-ink-faint">该类别暂无需要补充的信息，可直接进入下一步。</p>
    </div>

    <div class="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-brand-line/60 pt-4">
      <button
        type="button"
        class="text-[11px] text-ink-soft underline underline-offset-2 transition hover:text-brand"
        @click="drawerOpen = true"
      >
        需求清单（{{ selectedCount }}项）
      </button>
      <div class="flex items-center gap-3">
        <button
          type="button"
          class="rounded-[3px] border border-brand-line bg-white px-5 py-2 text-[12.5px] text-ink-soft transition hover:border-brand/40 hover:text-brand"
          @click="emit('prev')"
        >
          上一步
        </button>
        <button
          type="button"
          class="rounded-[3px] bg-brand px-6 py-2 text-[12.5px] font-medium text-white transition hover:bg-brand-dark"
          @click="goNext"
        >
          下一步
        </button>
      </div>
    </div>
  </section>

  <RequirementDrawer
    v-model:open="drawerOpen"
    :items="state.items"
    @remove="removeItem"
    @clear="state.items = []"
  />
</template>

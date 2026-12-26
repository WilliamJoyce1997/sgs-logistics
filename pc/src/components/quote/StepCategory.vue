<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { qryStep1ExtraQuestions } from '../../data/quote/api'
import type { CategoryPathNode, QuestionConfig } from '../../data/quote/types'
import { useQuoteDraft } from '../../composables/useQuoteDraft'
import { useQuoteToast } from '../../composables/useQuoteToast'
import CategoryPickerDialog from './CategoryPickerDialog.vue'
import ConfirmModal from './ConfirmModal.vue'
import DynamicQuestions from './DynamicQuestions.vue'

/** 第 1 步：产品信息（产品类别 + 类目附加问题） */

const emit = defineEmits<{
  (e: 'next'): void
}>()

const { state, categoryText, hasDownstream, setCategory, revertCategory, commitCategory, resetDownstream } =
  useQuoteDraft()
const { showToast } = useQuoteToast()

const pickerOpen = ref(false)
const confirmOpen = ref(false)
const attempted = ref(false)
const extraQuestions = ref<QuestionConfig[]>([])
const formRef = ref<InstanceType<typeof DynamicQuestions> | null>(null)

const snapshot = ref<{
  path: CategoryPathNode[]
  answers: Record<string, string | string[]>
} | null>(null)

const noCategory = computed(() => state.category.length === 0)

async function loadExtraQuestions(questionId: number | null) {
  extraQuestions.value = questionId ? await qryStep1ExtraQuestions(questionId) : []
}

watch(
  () => state.questionId,
  (questionId) => {
    void loadExtraQuestions(questionId)
  }
)

onMounted(() => {
  void loadExtraQuestions(state.questionId)
})

function openPicker() {
  snapshot.value = {
    path: state.category.map((node) => ({ ...node })),
    answers: { ...state.step1Answers }
  }
  pickerOpen.value = true
}

function onCategoryPicked(path: CategoryPathNode[]) {
  setCategory(path)
}

function changedCategory() {
  const current = state.category.map((node) => node.catagoryId).join(',')
  const committed = state.committedCategory.map((node) => node.catagoryId).join(',')
  return Boolean(committed) && current !== committed
}

function goNext() {
  attempted.value = true
  if (noCategory.value) {
    showToast('请选择产品或服务类别')
    return
  }
  if (extraQuestions.value.length && !formRef.value?.validate()) {
    showToast('请填写必填项')
    return
  }
  if (changedCategory() && hasDownstream()) {
    confirmOpen.value = true
    return
  }
  commitCategory()
  emit('next')
}

function confirmChange() {
  resetDownstream()
  commitCategory()
  emit('next')
}

function cancelChange() {
  revertCategory()
  if (snapshot.value) {
    state.step1Answers = { ...snapshot.value.answers }
  }
  attempted.value = false
}
</script>

<template>
  <section class="card p-5 sm:p-7">
    <div class="flex items-center justify-between">
      <h2 class="font-serif text-[16px] font-bold text-ink">产品基本信息</h2>
      <p class="text-[10.5px] text-ink-faint">带 <span class="text-brand">*</span> 为必填项</p>
    </div>

    <div class="mt-4 border-t border-brand-line/60 pt-4">
      <div class="flex flex-col gap-2 sm:flex-row sm:gap-4">
        <p class="w-[86px] shrink-0 pt-2 text-[12.5px] text-ink-soft">
          <span class="text-brand">*</span> 产品类别
        </p>
        <div class="min-w-0 flex-1">
          <button
            v-if="noCategory"
            type="button"
            class="flex w-full items-center justify-between gap-3 rounded-[3px] border border-dashed border-brand/35 bg-brand-soft/40 px-4 py-2.5 text-left text-[12.5px] text-ink-faint transition hover:border-brand hover:text-brand"
            @click="openPicker"
          >
            <span>请选择需要的产品或服务类别</span>
            <span class="text-[16px] leading-none">＋</span>
          </button>
          <div v-else class="flex flex-wrap items-center gap-3 rounded-[3px] border border-brand-line bg-white px-4 py-2.5">
            <span class="text-[12.5px] font-medium leading-6 text-ink">{{ categoryText }}</span>
            <button
              type="button"
              class="rounded-[3px] border border-brand/25 px-2.5 py-1 text-[10.5px] text-brand transition hover:bg-brand hover:text-white"
              @click="openPicker"
            >
              修改类别
            </button>
          </div>
          <p v-if="attempted && noCategory" class="mt-1.5 text-[10.5px] text-brand">请选择</p>
        </div>
      </div>

      <div v-if="extraQuestions.length" class="mt-5 border-t border-brand-line/60 pt-4">
        <DynamicQuestions ref="formRef" :questions="extraQuestions" :answers="state.step1Answers" />
      </div>
    </div>

    <div class="mt-6 flex items-center justify-end border-t border-brand-line/60 pt-4">
      <button
        type="button"
        class="rounded-[3px] px-7 py-2.5 text-[12.5px] font-medium text-white transition"
        :class="noCategory ? 'cursor-not-allowed bg-brand/30' : 'bg-brand hover:bg-brand-dark'"
        :disabled="noCategory"
        @click="goNext"
      >
        下一步
      </button>
    </div>
  </section>

  <CategoryPickerDialog
    v-model:open="pickerOpen"
    :value="state.category"
    @confirm="onCategoryPicked"
  />

  <ConfirmModal
    v-model:open="confirmOpen"
    title="确认修改信息"
    body="重新修改类别后，原有类别和服务项目将被覆盖， 是否要继续操作？"
    @confirm="confirmChange"
    @cancel="cancelChange"
  />
</template>

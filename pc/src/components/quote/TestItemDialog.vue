<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
import type { AnswerValue, SelectedItem, TestGroup, TestItem } from '../../data/quote/types'
import { useQuoteToast } from '../../composables/useQuoteToast'
import BaseModal from './BaseModal.vue'
import ConfirmModal from './ConfirmModal.vue'
import DynamicQuestions from './DynamicQuestions.vue'

/** 测试项目详情弹窗：填写项目问题 → 加入需求清单 / 放弃 */

const props = defineProps<{
  open: boolean
  group: TestGroup | null
  item: TestItem | null
  saved: SelectedItem | null
}>()

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void
  (e: 'save', item: SelectedItem): void
  (e: 'abandon', key: string): void
}>()

const { showToast } = useQuoteToast()

const answers = reactive<Record<string, AnswerValue>>({})
const uploads = reactive<Record<string, string[]>>({})
const formRef = ref<InstanceType<typeof DynamicQuestions> | null>(null)
const abandonOpen = ref(false)

const itemKey = () => (props.group && props.item ? `${props.group.groupId}:${props.item.itemId}` : '')

function cloneAnswers(source: Record<string, AnswerValue>): Record<string, AnswerValue> {
  const copy: Record<string, AnswerValue> = {}
  Object.keys(source).forEach((key) => {
    const value = source[key]
    copy[key] = Array.isArray(value) ? [...value] : value
  })
  return copy
}

function cloneUploads(source: Record<string, string[]>): Record<string, string[]> {
  const copy: Record<string, string[]> = {}
  Object.keys(source).forEach((key) => {
    copy[key] = [...source[key]]
  })
  return copy
}

watch(
  () => props.open,
  (open) => {
    if (!open) return
    Object.keys(answers).forEach((key) => delete answers[key])
    Object.keys(uploads).forEach((key) => delete uploads[key])
    if (props.saved) {
      Object.assign(answers, cloneAnswers(props.saved.answers))
      Object.assign(uploads, cloneUploads(props.saved.uploadNames))
    }
  }
)

function close() {
  emit('update:open', false)
}

function addToCart() {
  if (!props.group || !props.item) return
  const hasQuestions = props.item.questions.length > 0
  if (hasQuestions && !formRef.value?.validate()) {
    showToast('请填写必填项')
    return
  }
  emit('save', {
    key: itemKey(),
    groupId: props.group.groupId,
    groupName: props.group.groupName,
    itemId: props.item.itemId,
    itemName: props.item.itemName,
    answers: cloneAnswers(answers),
    uploadNames: cloneUploads(uploads)
  })
  emit('update:open', false)
}

function confirmAbandon() {
  emit('abandon', itemKey())
  abandonOpen.value = false
  close()
}
</script>

<template>
  <BaseModal
    :open="open"
    :title="item?.itemName ?? ''"
    width="lg"
    :close-on-overlay="false"
    @update:open="emit('update:open', $event)"
  >
    <p class="text-[11px] text-ink-faint">
      {{ group?.groupName }} <span class="mx-1 text-brand/50">>></span> {{ item?.itemName }}
    </p>

    <div v-if="item?.memoTitle || item?.memoDesc" class="mt-3 rounded-[4px] border border-brand-line/70 bg-brand-soft/50 p-3.5">
      <p v-if="item.memoTitle" class="text-[12px] font-medium text-ink">{{ item.memoTitle }}</p>
      <p v-if="item.memoDesc" class="mt-1 text-[11.5px] leading-6 text-ink-soft">{{ item.memoDesc }}</p>
    </div>

    <div v-if="item?.questions.length" class="mt-4">
      <DynamicQuestions ref="formRef" :questions="item.questions" :answers="answers" :uploads="uploads" />
    </div>
    <p v-else class="mt-4 rounded-[4px] bg-brand-soft/50 px-3.5 py-3 text-[11.5px] text-ink-soft">
      该项目无需填写额外信息，可直接加入需求清单。
    </p>

    <template #footer>
      <div class="flex items-center justify-end gap-3">
        <button
          type="button"
          class="rounded-[3px] border border-brand-line bg-white px-5 py-2 text-[12.5px] text-ink-soft transition hover:border-brand/40 hover:text-brand"
          @click="abandonOpen = true"
        >
          放弃
        </button>
        <button
          type="button"
          class="rounded-[3px] bg-brand px-5 py-2 text-[12.5px] font-medium text-white transition hover:bg-brand-dark"
          @click="addToCart"
        >
          加入需求清单
        </button>
      </div>
    </template>
  </BaseModal>

  <ConfirmModal
    v-model:open="abandonOpen"
    title="提示"
    :body="`确认放弃“${item?.itemName ?? ''}”？`"
    @confirm="confirmAbandon"
  />
</template>

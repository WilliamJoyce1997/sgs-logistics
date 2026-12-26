<script setup lang="ts">
import { reactive, ref } from 'vue'
import type { AnswerValue, QuestionConfig } from '../../data/quote/types'

/**
 * 动态问题渲染器
 * - 支持 radio / checkbox / text / textarea / upload / 条件子组 / 附件组合 / 清空
 * - 答案与上传文件名由父级传入的响应式对象承载（与草稿 store 共用）
 */

const props = withDefaults(
  defineProps<{
    questions: QuestionConfig[]
    answers: Record<string, AnswerValue>
    uploads?: Record<string, string[]>
    dense?: boolean
  }>(),
  { uploads: () => ({}), dense: false }
)

const errors = reactive<Record<string, string>>({})
const collapsed = reactive<Record<string, boolean>>({})
const fileInputs = ref<Record<string, HTMLInputElement | null>>({})

const UPLOAD_TIP = '可上传图片、文档等文件,最多上传5个文件，超过可压缩打包上传。'

function valuesOf(id: string): string[] {
  const value = props.answers[id]
  if (Array.isArray(value)) return value
  return value ? [value] : []
}

function isChecked(id: string, value: string) {
  return valuesOf(id).includes(value)
}

function isEmpty(value: AnswerValue | undefined) {
  return Array.isArray(value) ? value.length === 0 : !value
}

function errorText(question: QuestionConfig) {
  return question.type === 'text' || question.type === 'textarea' ? '请输入' : '请选择'
}

function selectRadio(question: QuestionConfig, value: string) {
  props.answers[question.id] = value
  delete errors[question.id]
}

function toggleCheckbox(question: QuestionConfig, value: string) {
  const current = valuesOf(question.id)
  const next = current.includes(value) ? current.filter((item) => item !== value) : [...current, value]
  props.answers[question.id] = next
  delete errors[question.id]

  const conditional = question.conditional
  if (conditional && value === conditional.triggerOption && !next.includes(value)) {
    delete props.answers[conditional.id]
    delete errors[conditional.id]
    collapsed[question.id] = false
  }
}

function toggleConditional(question: QuestionConfig, value: string) {
  if (!question.conditional) return
  const id = question.conditional.id
  const current = valuesOf(id)
  props.answers[id] = current.includes(value)
    ? current.filter((item) => item !== value)
    : [...current, value]
  delete errors[id]
}

function clearQuestion(question: QuestionConfig) {
  delete props.answers[question.id]
  delete errors[question.id]
  if (question.conditional) {
    delete props.answers[question.conditional.id]
    delete errors[question.conditional.id]
  }
  if (question.withUpload) props.uploads[question.id] = []
}

function clearConditional(question: QuestionConfig) {
  if (!question.conditional) return
  delete props.answers[question.conditional.id]
  delete errors[question.conditional.id]
}

function isExpanded(question: QuestionConfig) {
  if (!question.conditional) return false
  return isChecked(question.id, question.conditional.triggerOption)
}

function setFileInput(id: string, el: Element | null) {
  fileInputs.value[id] = el as HTMLInputElement | null
}

function onFiles(question: QuestionConfig, event: Event) {
  const input = event.target as HTMLInputElement
  const names = [...(props.uploads[question.id] ?? [])]
  Array.from(input.files ?? []).forEach((file) => {
    if (names.length < 5) names.push(file.name)
  })
  props.uploads[question.id] = names.slice(0, 5)
  input.value = ''
}

function removeFile(questionId: string, index: number) {
  const names = [...(props.uploads[questionId] ?? [])]
  names.splice(index, 1)
  props.uploads[questionId] = names
}

/** 供父级调用：校验必填项，返回是否通过 */
function validate() {
  const next: Record<string, string> = {}
  props.questions.forEach((question) => {
    if (question.required && isEmpty(props.answers[question.id])) {
      next[question.id] = errorText(question)
    }
    const conditional = question.conditional
    if (conditional && isExpanded(question) && conditional.required && isEmpty(props.answers[conditional.id])) {
      next[conditional.id] = '请选择'
    }
  })
  Object.keys(errors).forEach((key) => delete errors[key])
  Object.assign(errors, next)
  return Object.keys(next).length === 0
}

defineExpose({ validate })
</script>

<template>
  <div>
    <div
      v-for="question in questions"
      :key="question.id"
      class="border-b border-brand-line/50 py-4 first:pt-0 last:border-b-0 last:pb-0"
      :class="dense ? 'py-3' : ''"
    >
      <div class="flex items-start justify-between gap-3">
        <div class="flex flex-wrap items-center gap-1.5 text-[12.5px] font-medium leading-6 text-ink">
          <span>{{ question.label }}</span>
          <span v-if="question.required" class="text-brand">*</span>
          <span v-if="question.tooltip" class="group relative inline-flex">
            <span
              class="flex h-4 w-4 cursor-help items-center justify-center rounded-full border border-brand-line text-[9px] text-ink-faint"
            >
              ?
            </span>
            <span
              class="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1.5 w-52 -translate-x-1/2 rounded-[3px] bg-brand-deep px-2.5 py-1.5 text-[10px] font-normal leading-4 text-white opacity-0 shadow-lift transition group-hover:opacity-100"
            >
              {{ question.tooltip }}
            </span>
          </span>
        </div>
        <button
          v-if="question.clearable"
          type="button"
          class="shrink-0 text-[10.5px] text-ink-faint underline underline-offset-2 transition hover:text-brand"
          @click="clearQuestion(question)"
        >
          清空
        </button>
      </div>

      <!-- 单选 -->
      <div v-if="question.type === 'radio'" class="mt-2.5 flex flex-wrap gap-2">
        <button
          v-for="option in question.options ?? []"
          :key="option.value"
          type="button"
          class="flex items-center gap-1.5 rounded-[3px] border px-3 py-1.5 text-[12px] transition"
          :class="
            isChecked(question.id, option.value)
              ? 'border-brand bg-brand-soft font-medium text-brand'
              : 'border-brand-line bg-white text-ink-soft hover:border-brand/40 hover:text-brand'
          "
          @click="selectRadio(question, option.value)"
        >
          <span
            class="flex h-3 w-3 items-center justify-center rounded-full border"
            :class="isChecked(question.id, option.value) ? 'border-brand' : 'border-ink-faint/60'"
          >
            <span v-if="isChecked(question.id, option.value)" class="h-1.5 w-1.5 rounded-full bg-brand" />
          </span>
          <span>{{ option.label }}</span>
          <span v-if="option.recommended" class="rounded-[2px] bg-gold/15 px-1 text-[9px] text-gold">SGS推荐</span>
        </button>
      </div>

      <!-- 多选 -->
      <div v-else-if="question.type === 'checkbox'" class="mt-2.5 flex flex-wrap gap-2">
        <button
          v-for="option in question.options ?? []"
          :key="option.value"
          type="button"
          class="flex items-center gap-1.5 rounded-[3px] border px-3 py-1.5 text-[12px] transition"
          :class="
            isChecked(question.id, option.value)
              ? 'border-brand bg-brand-soft font-medium text-brand'
              : 'border-brand-line bg-white text-ink-soft hover:border-brand/40 hover:text-brand'
          "
          @click="toggleCheckbox(question, option.value)"
        >
          <span
            class="flex h-3 w-3 items-center justify-center rounded-[2px] border"
            :class="isChecked(question.id, option.value) ? 'border-brand bg-brand text-white' : 'border-ink-faint/60'"
          >
            <svg
              v-if="isChecked(question.id, option.value)"
              viewBox="0 0 12 12"
              class="h-2.5 w-2.5"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="M2.5 6.2l2.2 2.2 4.8-5" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </span>
          <span>{{ option.label }}</span>
          <span v-if="option.recommended" class="rounded-[2px] bg-gold/15 px-1 text-[9px] text-gold">SGS推荐</span>
          <span v-if="option.tooltip" class="group relative inline-flex">
            <span
              class="flex h-4 w-4 cursor-help items-center justify-center rounded-full border border-brand-line text-[9px] text-ink-faint"
            >
              ?
            </span>
            <span
              class="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1.5 w-52 -translate-x-1/2 rounded-[3px] bg-brand-deep px-2.5 py-1.5 text-[10px] font-normal leading-4 text-white opacity-0 shadow-lift transition group-hover:opacity-100"
            >
              {{ option.tooltip }}
            </span>
          </span>
        </button>
      </div>

      <!-- 单行文本 -->
      <input
        v-else-if="question.type === 'text'"
        v-model="answers[question.id]"
        type="text"
        :placeholder="question.placeholder"
        :maxlength="question.maxlength"
        class="mt-2.5 h-9 w-full rounded-[3px] border border-brand-line px-3 text-[12px] outline-none transition placeholder:text-ink-faint focus:border-brand/50"
        @input="delete errors[question.id]"
      />

      <!-- 多行文本 / 文本+附件 -->
      <template v-else-if="question.type === 'textarea'">
        <textarea
          v-model="answers[question.id]"
          rows="3"
          :placeholder="question.placeholder"
          :maxlength="question.maxlength"
          class="mt-2.5 w-full resize-none rounded-[3px] border border-brand-line px-3 py-2 text-[12px] leading-6 outline-none transition placeholder:text-ink-faint focus:border-brand/50"
          @input="delete errors[question.id]"
        />
        <div v-if="question.withUpload" class="mt-2">
          <div class="flex flex-wrap items-center gap-2">
            <button
              type="button"
              class="inline-flex items-center gap-1.5 rounded-[3px] border border-dashed border-brand/40 bg-white px-3 py-1.5 text-[11.5px] text-brand transition hover:border-brand hover:bg-brand-soft"
              @click="fileInputs[question.id]?.click()"
            >
              ＋ 上传附件
            </button>
            <input
              :ref="(el) => setFileInput(question.id, el as Element | null)"
              type="file"
              multiple
              class="hidden"
              @change="onFiles(question, $event)"
            />
            <span
              v-for="(name, index) in uploads[question.id] ?? []"
              :key="`${name}-${index}`"
              class="flex items-center gap-1 rounded-[3px] border border-brand-line bg-white px-2 py-1 text-[10.5px] text-ink-soft"
            >
              {{ name }}
              <button type="button" class="text-ink-faint transition hover:text-brand" @click="removeFile(question.id, index)">
                ×
              </button>
            </span>
          </div>
          <p class="mt-1.5 text-[10px] leading-4 text-ink-faint">{{ UPLOAD_TIP }}</p>
        </div>
      </template>

      <!-- 纯上传 -->
      <div v-else-if="question.type === 'upload'" class="mt-2.5">
        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            class="inline-flex items-center gap-1.5 rounded-[3px] border border-dashed border-brand/40 bg-white px-3 py-1.5 text-[11.5px] text-brand transition hover:border-brand hover:bg-brand-soft"
            @click="fileInputs[question.id]?.click()"
          >
            ＋ 上传文件
          </button>
          <input
            :ref="(el) => setFileInput(question.id, el as Element | null)"
            type="file"
            multiple
            class="hidden"
            @change="onFiles(question, $event)"
          />
          <span
            v-for="(name, index) in uploads[question.id] ?? []"
            :key="`${name}-${index}`"
            class="flex items-center gap-1 rounded-[3px] border border-brand-line bg-white px-2 py-1 text-[10.5px] text-ink-soft"
          >
            {{ name }}
            <button type="button" class="text-ink-faint transition hover:text-brand" @click="removeFile(question.id, index)">
              ×
            </button>
          </span>
        </div>
        <p class="mt-1.5 text-[10px] leading-4 text-ink-faint">{{ UPLOAD_TIP }}</p>
      </div>

      <!-- 条件子组 -->
      <div
        v-if="question.conditional && isExpanded(question)"
        class="mt-3 rounded-[4px] border border-brand-line bg-brand-soft/50 p-3"
      >
        <div class="flex items-start justify-between gap-3">
          <p class="text-[12px] font-medium leading-6 text-ink">
            {{ question.conditional.label }}
            <span v-if="question.conditional.required" class="text-brand">*</span>
          </p>
          <div class="flex shrink-0 items-center gap-3">
            <button
              type="button"
              class="text-[10.5px] text-ink-faint underline underline-offset-2 transition hover:text-brand"
              @click="clearConditional(question)"
            >
              清空
            </button>
            <button
              v-if="question.conditional.collapsible"
              type="button"
              class="text-[10.5px] text-brand underline underline-offset-2"
              @click="collapsed[question.id] = !collapsed[question.id]"
            >
              {{ collapsed[question.id] ? '展开' : '收起' }}
            </button>
          </div>
        </div>

        <div v-if="!collapsed[question.id]" class="mt-2.5 flex flex-wrap gap-2">
          <button
            v-for="option in question.conditional.options"
            :key="option.value"
            type="button"
            class="flex items-center gap-1.5 rounded-[3px] border px-3 py-1.5 text-[12px] transition"
            :class="
              isChecked(question.conditional.id, option.value)
                ? 'border-brand bg-white font-medium text-brand'
                : 'border-brand-line bg-white/70 text-ink-soft hover:border-brand/40 hover:text-brand'
            "
            @click="toggleConditional(question, option.value)"
          >
            <span
              class="flex h-3 w-3 items-center justify-center rounded-[2px] border"
              :class="
                isChecked(question.conditional.id, option.value)
                  ? 'border-brand bg-brand text-white'
                  : 'border-ink-faint/60'
              "
            >
              <svg
                v-if="isChecked(question.conditional.id, option.value)"
                viewBox="0 0 12 12"
                class="h-2.5 w-2.5"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <path d="M2.5 6.2l2.2 2.2 4.8-5" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </span>
            <span>{{ option.label }}</span>
            <span v-if="option.recommended" class="rounded-[2px] bg-gold/15 px-1 text-[9px] text-gold">SGS推荐</span>
          </button>
        </div>

        <p v-if="errors[question.conditional.id]" class="mt-1.5 text-[10.5px] text-brand">
          {{ errors[question.conditional.id] }}
        </p>
      </div>

      <p v-if="errors[question.id]" class="mt-1.5 text-[10.5px] text-brand">{{ errors[question.id] }}</p>
    </div>
  </div>
</template>

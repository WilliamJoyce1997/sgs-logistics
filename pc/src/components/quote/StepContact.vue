<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { qryRegions, sendSmsCode, submitQuote, type SubmitQuoteResult } from '../../data/quote/api'
import type { AnswerValue, RegionNode } from '../../data/quote/types'
import { useQuoteDraft } from '../../composables/useQuoteDraft'
import { useQuoteToast } from '../../composables/useQuoteToast'
import ConfirmModal from './ConfirmModal.vue'
import RegionCascader from './RegionCascader.vue'

/** 第 4 步：联系信息（进度条不展示该步，也没有「上一步」按钮） */

const emit = defineEmits<{
  (e: 'submitted', result: SubmitQuoteResult): void
}>()

const { state, categoryText } = useQuoteDraft()
const { showToast } = useQuoteToast()

const contact = state.contact
const errors = reactive<Record<string, string>>({})
const regions = ref<RegionNode[]>([])
const summaryOpen = ref(true)
const agreementOpen = ref(false)
const submitting = ref(false)
const countdown = ref(0)
const sentCode = ref('')
let timer: number | undefined

const PHONE_RE = /^1[3-9]\d{9}$/
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

onMounted(async () => {
  regions.value = await qryRegions()
})

onBeforeUnmount(() => {
  if (timer) window.clearInterval(timer)
})

function flattenAnswers(answers: Record<string, AnswerValue>): string[] {
  const values: string[] = []
  Object.values(answers).forEach((value) => {
    if (Array.isArray(value)) values.push(...value)
    else if (value) values.push(value)
  })
  return values
}

const step1Summary = computed(() => flattenAnswers(state.step1Answers).join('、'))

const step3Summary = computed(() => {
  const values = flattenAnswers(state.step3Answers)
  Object.values(state.step3Uploads).forEach((names) => values.push(...names))
  return values.join('；')
})

function validate() {
  const next: Record<string, string> = {}
  if (!contact.name.trim()) next.name = '请输入姓名'
  if (!contact.company.trim()) next.company = '请输入企业名称'
  if (!contact.region.length) next.region = '请选择所在地区'
  if (!contact.email.trim()) next.email = '请输入邮箱'
  else if (!EMAIL_RE.test(contact.email)) next.email = '请输入正确的邮箱'
  if (!contact.phone.trim()) next.phone = '请输入手机'
  else if (!PHONE_RE.test(contact.phone)) next.phone = '请输入正确的手机号码'
  if (!contact.captcha.trim()) next.captcha = '请输入验证码'
  else if (sentCode.value && contact.captcha.trim() !== sentCode.value) next.captcha = '验证码不正确'

  Object.keys(errors).forEach((key) => delete errors[key])
  Object.assign(errors, next)
  return Object.keys(next).length === 0
}

function startCountdown(seconds: number) {
  countdown.value = seconds
  if (timer) window.clearInterval(timer)
  timer = window.setInterval(() => {
    countdown.value -= 1
    if (countdown.value <= 0 && timer) {
      window.clearInterval(timer)
      timer = undefined
    }
  }, 1000)
}

async function sendCode() {
  if (!PHONE_RE.test(contact.phone)) {
    errors.phone = '请输入正确的手机号码'
    showToast('请输入正确的手机号码')
    return
  }
  const result = await sendSmsCode(contact.phone)
  sentCode.value = result.mockCode
  startCountdown(result.expiresIn)
  showToast(`验证码已发送（模拟环境验证码：${result.mockCode}）`)
}

async function submit() {
  if (!contact.agreed) {
    agreementOpen.value = true
    return
  }
  if (!validate()) {
    showToast('请填写必填项')
    return
  }
  submitting.value = true
  try {
    const result = await submitQuote({
      questionId: state.questionId ?? 0,
      categoryPath: categoryText.value,
      step1Answers: state.step1Answers,
      items: state.items,
      step3Answers: state.step3Answers,
      contact: { ...state.contact, region: [...state.contact.region] }
    })
    emit('submitted', result)
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="space-y-5">
    <!-- 需求信息 -->
    <section class="card p-5 sm:p-7">
      <button
        type="button"
        class="flex w-full items-center justify-between gap-3 text-left"
        @click="summaryOpen = !summaryOpen"
      >
        <h2 class="font-serif text-[16px] font-bold text-ink">需求信息</h2>
        <span class="text-[10.5px] text-ink-faint">{{ summaryOpen ? '收起' : '展开' }}</span>
      </button>

      <div v-if="summaryOpen" class="mt-4 space-y-2.5 border-t border-brand-line/60 pt-4 text-[11.5px] leading-6 text-ink-soft">
        <p>
          <span class="text-ink">产品信息：</span>{{ categoryText }}
          <template v-if="step1Summary">；{{ step1Summary }}</template>
          ；
        </p>
        <div v-if="state.items.length">
          <p class="text-ink">已选项目：</p>
          <p v-for="item in state.items" :key="item.key" class="pl-3">{{ item.groupName }}-{{ item.itemName }}</p>
        </div>
        <p v-if="step3Summary">
          <span class="text-ink">其他信息：</span>{{ step3Summary }}；
        </p>
      </div>
    </section>

    <!-- 联系信息 -->
    <section class="card p-5 sm:p-7">
      <div class="flex items-center justify-between">
        <h2 class="font-serif text-[16px] font-bold text-ink">请留下您的企业信息和联系方式</h2>
        <p class="text-[10.5px] text-ink-faint">带 <span class="text-brand">*</span> 为必填项</p>
      </div>

      <div class="mt-4 space-y-3.5 border-t border-brand-line/60 pt-4">
        <!-- 姓名 -->
        <div class="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:gap-3">
          <p class="w-[92px] shrink-0 pt-2 text-[12px] text-ink-soft"><span class="text-brand">*</span> 姓名：</p>
          <div class="min-w-0 flex-1">
            <input
              v-model="contact.name"
              type="text"
              maxlength="25"
              placeholder="请输入姓名"
              class="h-9 w-full rounded-[3px] border px-3 text-[12px] outline-none transition placeholder:text-ink-faint focus:border-brand/50"
              :class="errors.name ? 'border-brand' : 'border-brand-line'"
              @input="delete errors.name"
            />
            <p v-if="errors.name" class="mt-1 text-[10.5px] text-brand">{{ errors.name }}</p>
          </div>
        </div>

        <!-- 先生 / 女士 -->
        <div class="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:gap-3">
          <p class="w-[92px] shrink-0 pt-2 text-[12px] text-ink-soft"><span class="text-brand">*</span> 先生 / 女士</p>
          <div class="flex min-w-0 flex-1 flex-wrap gap-2 pt-0.5">
            <button
              v-for="option in [{ label: '先生', value: '1' }, { label: '女士', value: '2' }]"
              :key="option.value"
              type="button"
              class="flex items-center gap-1.5 rounded-[3px] border px-3 py-1.5 text-[12px] transition"
              :class="
                contact.gender === option.value
                  ? 'border-brand bg-brand-soft font-medium text-brand'
                  : 'border-brand-line bg-white text-ink-soft hover:border-brand/40 hover:text-brand'
              "
              @click="contact.gender = option.value"
            >
              <span
                class="flex h-3 w-3 items-center justify-center rounded-full border"
                :class="contact.gender === option.value ? 'border-brand' : 'border-ink-faint/60'"
              >
                <span v-if="contact.gender === option.value" class="h-1.5 w-1.5 rounded-full bg-brand" />
              </span>
              {{ option.label }}
            </button>
          </div>
        </div>

        <!-- 企业名称 -->
        <div class="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:gap-3">
          <p class="w-[92px] shrink-0 pt-2 text-[12px] text-ink-soft"><span class="text-brand">*</span> 企业名称：</p>
          <div class="min-w-0 flex-1">
            <input
              v-model="contact.company"
              type="text"
              maxlength="200"
              placeholder="请输入企业名称"
              class="h-9 w-full rounded-[3px] border px-3 text-[12px] outline-none transition placeholder:text-ink-faint focus:border-brand/50"
              :class="errors.company ? 'border-brand' : 'border-brand-line'"
              @input="delete errors.company"
            />
            <p v-if="errors.company" class="mt-1 text-[10.5px] text-brand">{{ errors.company }}</p>
          </div>
        </div>

        <!-- 所在地区 -->
        <div class="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:gap-3">
          <p class="w-[92px] shrink-0 pt-2 text-[12px] text-ink-soft"><span class="text-brand">*</span> 所在地区：</p>
          <div class="min-w-0 flex-1">
            <RegionCascader
              v-model="contact.region"
              :options="regions"
              :invalid="Boolean(errors.region)"
              @update:model-value="delete errors.region"
            />
            <p v-if="errors.region" class="mt-1 text-[10.5px] text-brand">{{ errors.region }}</p>
          </div>
        </div>

        <!-- 邮箱 -->
        <div class="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:gap-3">
          <p class="w-[92px] shrink-0 pt-2 text-[12px] text-ink-soft"><span class="text-brand">*</span> 邮箱：</p>
          <div class="min-w-0 flex-1">
            <input
              v-model="contact.email"
              type="email"
              maxlength="80"
              placeholder="请输入邮箱"
              class="h-9 w-full rounded-[3px] border px-3 text-[12px] outline-none transition placeholder:text-ink-faint focus:border-brand/50"
              :class="errors.email ? 'border-brand' : 'border-brand-line'"
              @input="delete errors.email"
            />
            <p v-if="errors.email" class="mt-1 text-[10.5px] text-brand">{{ errors.email }}</p>
          </div>
        </div>

        <!-- 手机 -->
        <div class="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:gap-3">
          <p class="w-[92px] shrink-0 pt-2 text-[12px] text-ink-soft"><span class="text-brand">*</span> 手机：</p>
          <div class="min-w-0 flex-1">
            <input
              v-model="contact.phone"
              type="tel"
              maxlength="11"
              placeholder="请输入手机"
              class="h-9 w-full rounded-[3px] border px-3 text-[12px] outline-none transition placeholder:text-ink-faint focus:border-brand/50"
              :class="errors.phone ? 'border-brand' : 'border-brand-line'"
              @input="delete errors.phone"
            />
            <p v-if="errors.phone" class="mt-1 text-[10.5px] text-brand">{{ errors.phone }}</p>
          </div>
        </div>

        <!-- 验证码 -->
        <div class="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:gap-3">
          <p class="w-[92px] shrink-0 pt-2 text-[12px] text-ink-soft"><span class="text-brand">*</span> 验证码：</p>
          <div class="min-w-0 flex-1">
            <div class="flex items-stretch gap-2">
              <input
                v-model="contact.captcha"
                type="text"
                maxlength="6"
                placeholder="填写验证码"
                class="h-9 min-w-0 flex-1 rounded-[3px] border px-3 text-[12px] outline-none transition placeholder:text-ink-faint focus:border-brand/50"
                :class="errors.captcha ? 'border-brand' : 'border-brand-line'"
                @input="delete errors.captcha"
              />
              <button
                type="button"
                class="shrink-0 rounded-[3px] border border-brand/30 px-3 text-[11.5px] text-brand transition hover:bg-brand hover:text-white disabled:cursor-not-allowed disabled:border-brand-line disabled:text-ink-faint disabled:hover:bg-white"
                :disabled="countdown > 0"
                @click="sendCode"
              >
                {{ countdown > 0 ? `${countdown}s 后重发` : '发送验证码' }}
              </button>
            </div>
            <p v-if="errors.captcha" class="mt-1 text-[10.5px] text-brand">{{ errors.captcha }}</p>
          </div>
        </div>

        <!-- 协议 + 提交 -->
        <div class="border-t border-brand-line/60 pt-4">
          <label class="flex items-start gap-2 text-[11px] leading-5 text-ink-soft">
            <input v-model="contact.agreed" type="checkbox" class="mt-0.5 h-3.5 w-3.5 accent-[#8A1C24]" />
            <span>
              提交即自动注册会员，我已阅读并同意注册及
              <a
                href="https://www.sgsgroup.com.cn/zh-cn/privacy-at-sgs"
                target="_blank"
                rel="noreferrer"
                class="text-brand underline underline-offset-2"
              >
                隐私条款
              </a>
              ，SGS保护您的隐私。
            </span>
          </label>

          <button
            type="button"
            class="mt-4 w-full rounded-[3px] bg-brand py-3 text-[13px] font-semibold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:bg-brand/50"
            :disabled="submitting"
            @click="submit"
          >
            {{ submitting ? '提交中…' : '提交' }}
          </button>
        </div>
      </div>
    </section>

    <ConfirmModal
      v-model:open="agreementOpen"
      title="提示"
      body="同意注册条款和隐藏协议后才可以继续提交"
      :show-cancel="false"
    />
  </div>
</template>

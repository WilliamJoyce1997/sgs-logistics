<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  LockKeyhole,
  MessageSquare,
  ShieldCheck,
  Smartphone
} from '@lucide/vue'
import AppLink from '../components/AppLink.vue'
import AuthShell from '../components/AuthShell.vue'

const router = useRouter()
const step = ref(1)
const account = ref('')
const code = ref('')
const password = ref('')
const confirmPassword = ref('')
const showPassword = ref(false)
const error = ref('')
const countdown = ref(0)
let timer: ReturnType<typeof setInterval> | undefined

const steps = [
  { no: 1, title: '验证身份' },
  { no: 2, title: '重置密码' },
  { no: 3, title: '完成' }
]

function sendCode() {
  const value = account.value.trim()
  if (!/^1\d{10}$/.test(value) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    error.value = '请输入正确的手机号或邮箱'
    return
  }
  error.value = ''
  countdown.value = 60
  window.clearInterval(timer)
  timer = setInterval(() => {
    countdown.value -= 1
    if (countdown.value <= 0) window.clearInterval(timer)
  }, 1000)
}

function next() {
  error.value = ''
  const value = account.value.trim()
  if (!value) {
    error.value = '请输入注册时使用的手机号或邮箱'
    return
  }
  if (!/^1\d{10}$/.test(value) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    error.value = '请输入正确的手机号或邮箱'
    return
  }
  if (!code.value) {
    error.value = '请输入验证码'
    return
  }
  step.value = 2
}

function resetPassword() {
  error.value = ''
  if (password.value.length < 6) {
    error.value = '密码至少需要 6 位字符'
    return
  }
  if (password.value !== confirmPassword.value) {
    error.value = '两次输入的密码不一致'
    return
  }
  step.value = 3
}

onBeforeUnmount(() => window.clearInterval(timer))
</script>

<template>
  <AuthShell
    title="找回密码"
    subtitle="通过注册手机号或邮箱验证身份，重置您的会员登录密码。"
    crumb="找回密码"
    panel-title="安全找回，继续管理您的服务"
    panel-text="密码重置后，订单、报告与会员权益不会受到影响。如遇账号异常，可联系会员服务热线协助处理。"
  >
    <div class="flex items-center gap-2">
      <div v-for="(item, i) in steps" :key="item.no" class="flex flex-1 items-center gap-2">
        <span
          class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[10.5px] transition"
          :class="step >= item.no ? 'border-brand bg-brand text-white' : 'border-brand-line bg-white text-ink-faint'"
        >
          <CheckCircle2 v-if="step > item.no" :size="13" />
          <span v-else>{{ item.no }}</span>
        </span>
        <span class="text-[10.5px] transition" :class="step >= item.no ? 'font-medium text-ink' : 'text-ink-faint'">{{ item.title }}</span>
        <span v-if="i < steps.length - 1" class="h-px flex-1 bg-brand-line" />
      </div>
    </div>

    <div v-if="step === 1" class="mt-6">
      <label class="block">
        <span class="mb-1.5 block text-[10.5px] font-medium text-ink-soft">手机号或邮箱</span>
        <div class="relative">
          <Smartphone :size="15" class="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
          <input v-model="account" type="text" placeholder="请输入注册时使用的手机号或邮箱" class="h-11 w-full rounded-[3px] border border-brand-line pl-9 pr-3 text-[12px] outline-none transition placeholder:text-ink-faint focus:border-brand/50" />
        </div>
      </label>

      <label class="mt-4 block">
        <span class="mb-1.5 block text-[10.5px] font-medium text-ink-soft">验证码</span>
        <div class="flex gap-2">
          <div class="relative min-w-0 flex-1">
            <MessageSquare :size="15" class="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
            <input v-model="code" type="text" maxlength="6" placeholder="请输入验证码" class="h-11 w-full rounded-[3px] border border-brand-line pl-9 pr-3 text-[12px] outline-none transition placeholder:text-ink-faint focus:border-brand/50" />
          </div>
          <button type="button" class="h-11 shrink-0 rounded-[3px] border border-brand/25 px-3 text-[10.5px] text-brand transition hover:bg-brand hover:text-white disabled:opacity-50" :disabled="countdown > 0" @click="sendCode">
            {{ countdown > 0 ? `${countdown}s 后重发` : '获取验证码' }}
          </button>
        </div>
        <span class="mt-1.5 block text-[9px] text-ink-faint">演示环境：填写任意 4-6 位验证码即可继续</span>
      </label>

      <p v-if="error" class="mt-3 rounded-[3px] bg-brand/5 px-3 py-2 text-[10.5px] text-brand">{{ error }}</p>

      <button type="button" class="mt-5 flex w-full items-center justify-center gap-2 rounded-[3px] bg-brand py-3 text-[12.5px] font-semibold text-white transition hover:bg-brand-dark" @click="next">
        下一步 <ArrowRight :size="15" />
      </button>
    </div>

    <form v-else-if="step === 2" class="mt-6" @submit.prevent="resetPassword">
      <label class="block">
        <span class="mb-1.5 block text-[10.5px] font-medium text-ink-soft">新密码</span>
        <div class="relative">
          <LockKeyhole :size="15" class="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
          <input v-model="password" :type="showPassword ? 'text' : 'password'" placeholder="至少 6 位字符" class="h-11 w-full rounded-[3px] border border-brand-line pl-9 pr-10 text-[12px] outline-none transition placeholder:text-ink-faint focus:border-brand/50" />
          <button type="button" class="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center text-ink-faint hover:text-brand" :aria-label="showPassword ? '隐藏密码' : '显示密码'" @click="showPassword = !showPassword">
            <EyeOff v-if="showPassword" :size="15" />
            <Eye v-else :size="15" />
          </button>
        </div>
      </label>

      <label class="mt-4 block">
        <span class="mb-1.5 block text-[10.5px] font-medium text-ink-soft">确认新密码</span>
        <div class="relative">
          <KeyRound :size="15" class="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
          <input v-model="confirmPassword" :type="showPassword ? 'text' : 'password'" placeholder="请再次输入新密码" class="h-11 w-full rounded-[3px] border border-brand-line pl-9 pr-3 text-[12px] outline-none transition placeholder:text-ink-faint focus:border-brand/50" />
        </div>
      </label>

      <p v-if="error" class="mt-3 rounded-[3px] bg-brand/5 px-3 py-2 text-[10.5px] text-brand">{{ error }}</p>

      <button type="submit" class="mt-5 flex w-full items-center justify-center gap-2 rounded-[3px] bg-brand py-3 text-[12.5px] font-semibold text-white transition hover:bg-brand-dark">
        重置密码 <ArrowRight :size="15" />
      </button>

      <button type="button" class="mt-3 flex w-full items-center justify-center gap-1.5 text-[10.5px] text-ink-faint transition hover:text-brand" @click="step = 1">
        <ArrowLeft :size="12" />返回上一步
      </button>
    </form>

    <div v-else class="flex flex-col items-center py-8 text-center">
      <span class="flex h-14 w-14 items-center justify-center rounded-full bg-brand-soft text-brand">
        <CheckCircle2 :size="30" />
      </span>
      <p class="mt-4 font-serif text-[22px] font-bold text-ink">密码已重置</p>
      <p class="mt-2 text-[11.5px] leading-6 text-ink-soft">新密码已生效，请使用新密码登录企业服务中心。</p>
      <button class="mt-6 flex w-full items-center justify-center gap-2 rounded-[3px] bg-brand py-3 text-[12.5px] font-semibold text-white transition hover:bg-brand-dark" @click="router.push('/login')">
        返回登录 <ArrowRight :size="15" />
      </button>
    </div>

    <div class="mt-6 flex items-center justify-between border-t border-brand-line/60 pt-4 text-[10.5px]">
      <AppLink href="/login" class="flex items-center gap-1 text-ink-soft transition hover:text-brand">
        <ArrowLeft :size="12" />返回登录
      </AppLink>
      <AppLink href="/register" class="font-medium text-brand transition hover:underline">注册新账号</AppLink>
    </div>

    <div class="mt-4 flex items-start gap-2.5 rounded-[3px] border border-brand-line bg-brand-soft/40 px-3.5 py-3">
      <ShieldCheck :size="16" class="mt-0.5 shrink-0 text-brand" />
      <p class="text-[10px] leading-5 text-ink-soft">
        如无法通过自助方式找回，请联系会员服务热线 <a href="tel:4000303111" class="font-medium text-brand">400 0303 111</a>，我们将协助核实账号信息。
      </p>
    </div>
  </AuthShell>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowRight, CheckCircle2, Eye, EyeOff, LockKeyhole, ShieldCheck, UserRound } from '@lucide/vue'
import AppLink from '../components/AppLink.vue'
import AuthShell from '../components/AuthShell.vue'
import { maskPhone, useAuth } from '../composables/useAuth'

const router = useRouter()
const { user, loginWithEnterprise } = useAuth()

const account = ref('demo')
const password = ref('demo2026')
const showPassword = ref(false)
const remember = ref(true)
const error = ref('')
const success = ref(false)
const submitting = ref(false)

const submitLabel = computed(() => (submitting.value ? '登录中…' : success.value ? '进入企业服务中心' : '登录'))

async function submit() {
  if (success.value) {
    router.push('/enterprise/workbench')
    return
  }
  if (submitting.value) return
  error.value = ''

  const accountValue = account.value.trim()
  if (!accountValue) {
    error.value = '请输入企业账号'
    return
  }
  if (!password.value) {
    error.value = '请输入登录密码'
    return
  }

  submitting.value = true
  try {
    await loginWithEnterprise(accountValue, password.value)
    success.value = true
  } catch (e) {
    error.value = e instanceof Error ? e.message : '登录失败，请稍后重试'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <AuthShell
    title="欢迎回来"
    subtitle="静态演示 · 已预填企业账号 demo / demo2026，请勿输入真实凭据。"
    crumb="企业登录"
    :panel-title="'一个账号，管理企业全部服务'"
  >
    <div v-if="success" class="flex flex-col items-center py-10 text-center">
      <span class="flex h-14 w-14 items-center justify-center rounded-full bg-brand-soft text-brand">
        <CheckCircle2 :size="30" />
      </span>
      <p class="mt-4 font-serif text-[22px] font-bold text-ink">登录成功</p>
      <p class="mt-2 text-[11.5px] leading-6 text-ink-soft">
        欢迎回来，{{ user ? maskPhone(user.phone) : '' }}<br />
        企业服务中心已准备就绪。
      </p>
      <button
        class="mt-6 flex w-full items-center justify-center gap-2 rounded-[3px] bg-brand py-3 text-[12.5px] font-semibold text-white transition hover:bg-brand-dark"
        @click="router.push('/enterprise/workbench')"
      >
        进入企业服务中心 <ArrowRight :size="15" />
      </button>
    </div>

    <form v-else @submit.prevent="submit">
      <div class="mt-1 space-y-4">
        <label class="block">
          <span class="mb-1.5 block text-[10.5px] font-medium text-ink-soft">企业账号</span>
          <div class="relative">
            <UserRound :size="15" class="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
            <input
              v-model="account"
              type="text"
              placeholder="请输入手机号或登录账号"
              class="h-11 w-full rounded-[3px] border border-brand-line bg-white pl-9 pr-3 text-[12px] outline-none transition placeholder:text-ink-faint focus:border-brand/50"
            />
          </div>
        </label>

        <label class="block">
          <span class="mb-1.5 block text-[10.5px] font-medium text-ink-soft">登录密码</span>
          <div class="relative">
            <LockKeyhole :size="15" class="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
            <input
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              placeholder="请输入登录密码"
              class="h-11 w-full rounded-[3px] border border-brand-line bg-white pl-9 pr-10 text-[12px] outline-none transition placeholder:text-ink-faint focus:border-brand/50"
            />
            <button
              type="button"
              class="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-[3px] text-ink-faint transition hover:text-brand"
              :aria-label="showPassword ? '隐藏密码' : '显示密码'"
              @click="showPassword = !showPassword"
            >
              <EyeOff v-if="showPassword" :size="15" />
              <Eye v-else :size="15" />
            </button>
          </div>
        </label>
      </div>

      <div class="mt-4 flex items-center justify-between">
        <label class="flex cursor-pointer items-center gap-2 text-[10.5px] text-ink-soft">
          <input v-model="remember" type="checkbox" class="h-3.5 w-3.5 accent-brand" />
          记住登录状态
        </label>
        <AppLink href="/forgot-password" class="text-[10.5px] text-brand transition hover:underline">忘记密码？</AppLink>
      </div>

      <p v-if="error" class="mt-3 rounded-[3px] bg-brand/5 px-3 py-2 text-[10.5px] text-brand">{{ error }}</p>

      <button
        type="submit"
        :disabled="submitting"
        class="mt-5 flex w-full items-center justify-center gap-2 rounded-[3px] bg-brand py-3 text-[12.5px] font-semibold text-white transition hover:bg-brand-dark disabled:opacity-60"
      >
        {{ submitLabel }} <ArrowRight :size="15" />
      </button>

      <div class="mt-5 flex items-center justify-between text-[10.5px]">
        <span class="text-ink-faint">还没有企业账号？</span>
        <AppLink href="/register" class="font-medium text-brand transition hover:underline">立即注册</AppLink>
      </div>

      <div class="mt-6 flex items-start gap-2.5 rounded-[3px] border border-brand-line bg-brand-soft/40 px-3.5 py-3">
        <ShieldCheck :size="16" class="mt-0.5 shrink-0 text-brand" />
        <p class="text-[10px] leading-5 text-ink-soft">
          企业批量下单、报告管理与专属顾问服务，可联系会员服务热线
          <a href="tel:4000303111" class="font-medium text-brand">400 0303 3111</a>。
        </p>
      </div>
    </form>
  </AuthShell>
</template>

<template>
  <div class="grid min-h-full bg-brand-soft lg:grid-cols-2">
    <section class="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-brand-deep via-brand-dark to-brand p-12 text-white lg:flex">
      <div class="relative z-10">
        <div class="flex items-center gap-3">
          <div class="flex h-12 w-12 items-center justify-center rounded bg-white/10 text-lg font-semibold tracking-widest">
            SGS
          </div>
          <div>
            <div class="text-lg font-semibold">SGS 检测院</div>
            <div class="text-xs tracking-[0.3em] text-white/60">TESTING · INSPECTION · CERTIFICATION</div>
          </div>
        </div>
        <h1 class="mt-16 max-w-md text-3xl font-semibold leading-snug">
          检测院平台管理端
        </h1>
        <p class="mt-4 max-w-md text-sm leading-7 text-white/70">
          统一管理平台账号、角色权限、企业租户与安全审计。系统按等保三级要求建设，实行三权分立与安全登录防护。
        </p>
        <div class="mt-10 grid max-w-md grid-cols-3 gap-4 text-center">
          <div class="rounded border border-white/15 bg-white/5 p-3">
            <div class="text-sm font-medium">三权分立</div>
            <div class="mt-1 text-[11px] text-white/50">系统 / 安全 / 审计</div>
          </div>
          <div class="rounded border border-white/15 bg-white/5 p-3">
            <div class="text-sm font-medium">登录防护</div>
            <div class="mt-1 text-[11px] text-white/50">账号密码 + 验证码</div>
          </div>
          <div class="rounded border border-white/15 bg-white/5 p-3">
            <div class="text-sm font-medium">哈希链审计</div>
            <div class="mt-1 text-[11px] text-white/50">只追加可校验</div>
          </div>
        </div>
      </div>
      <div class="relative z-10 text-[11px] text-white/40">
        建议使用 Chrome / Edge 最新版本访问 · 请勿在公共设备保存登录状态
      </div>
      <div class="pointer-events-none absolute -right-24 top-24 h-72 w-72 rounded-full border border-white/10"></div>
      <div class="pointer-events-none absolute -bottom-20 right-10 h-96 w-96 rounded-full border border-white/10"></div>
    </section>

    <section class="flex items-center justify-center p-6">
      <div class="w-full max-w-md">
        <div class="mb-8 lg:hidden">
          <div class="text-xl font-semibold text-brand">SGS 检测院平台管理端</div>
        </div>
        <div class="rounded-lg bg-white p-8 shadow-[0_24px_60px_-30px_rgba(74,12,17,.35)]">
          <h2 class="text-xl font-semibold text-ink">账号登录</h2>
          <p class="mt-1 text-xs text-ink-faint">请输入管理员账号、密码与图形验证码</p>
          <el-form class="mt-6" label-position="top" @submit.prevent>
            <el-form-item label="登录名">
              <el-input v-model="form.username" size="large" autocomplete="username" placeholder="请输入登录名">
                <template #prefix><el-icon><User /></el-icon></template>
              </el-input>
            </el-form-item>
            <el-form-item label="密码">
              <el-input
                v-model="form.password"
                size="large"
                type="password"
                show-password
                autocomplete="current-password"
                placeholder="请输入密码"
                @keyup.enter="submitLogin"
              >
                <template #prefix><el-icon><Lock /></el-icon></template>
              </el-input>
            </el-form-item>
            <el-form-item label="图形验证码">
              <div class="flex w-full gap-3">
                <el-input
                  v-model="form.captchaCode"
                  size="large"
                  maxlength="4"
                  placeholder="4 位验证码"
                  @keyup.enter="submitLogin"
                />
                <button
                  type="button"
                  class="h-10 w-[120px] shrink-0 overflow-hidden rounded border border-brand-line bg-brand-soft"
                  title="点击刷新"
                  @click="loadCaptcha"
                >
                  <img v-if="captcha.image" :src="captcha.image" alt="验证码" class="h-full w-full object-cover" />
                  <span v-else class="text-xs text-ink-faint">加载中…</span>
                </button>
              </div>
            </el-form-item>
            <el-button type="primary" size="large" class="mt-2 w-full" :loading="loading" @click="submitLogin">
              登录
            </el-button>
          </el-form>
        </div>
        <p class="mt-6 text-center text-[11px] text-ink-faint">
          静态演示 · sysadmin / demo2026 · 验证码 2026，请勿输入真实凭据
        </p>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getCaptcha, login } from '@/api/auth'
import { useUserStore } from '@/stores/user'
import type { CaptchaVO } from '@/types'

const router = useRouter()
const route = useRoute()
const store = useUserStore()

const loading = ref(false)
const form = reactive({ username: 'sysadmin', password: 'demo2026', captchaUuid: '', captchaCode: '' })
const captcha = reactive<CaptchaVO>({ uuid: '', image: '' })

async function loadCaptcha() {
  try {
    const data = await getCaptcha()
    captcha.uuid = data.uuid
    captcha.image = data.image
    form.captchaCode = ''
  } catch (error) {
    // 拦截器已提示
  }
}

async function submitLogin() {
  if (!form.username || !form.password) {
    ElMessage.warning('请输入登录名与密码')
    return
  }
  if (!form.captchaCode) {
    ElMessage.warning('请输入图形验证码')
    return
  }
  loading.value = true
  try {
    const data = await login({
      username: form.username.trim(),
      password: form.password,
      captchaUuid: captcha.uuid,
      captchaCode: form.captchaCode
    })
    finishLogin(data.token || '', data.passwordExpired)
  } catch (error) {
    loadCaptcha()
  } finally {
    loading.value = false
  }
}

function finishLogin(token: string, passwordExpired: boolean) {
  if (!token) {
    ElMessage.error('登录失败，请重试')
    return
  }
  store.setToken(token)
  store.forcePassword = passwordExpired
  const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/'
  router.replace(redirect)
}

onMounted(loadCaptcha)
</script>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  MapPin,
  MessageSquare,
  Search,
  ShieldCheck,
  Smartphone,
  UserRound,
  X
} from '@lucide/vue'
import AppLink from '../components/AppLink.vue'
import AuthShell from '../components/AuthShell.vue'
import RegionCascader from '../components/quote/RegionCascader.vue'
import { memberAuthApi, type UnitOption } from '../api/auth'
import { loadRegions, type RegionNode } from '../data/region'
import { maskPhone, useAuth } from '../composables/useAuth'
import { dismissToast } from '../composables/useToast'

const router = useRouter()
const { user, register } = useAuth()

const accountType = ref<'enterprise' | 'individual'>('enterprise')
const name = ref('')
const phone = ref('')
const code = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const customerType = ref<'1' | '2' | '3'>('1')
const region = ref<string[]>([])
const regionOptions = ref<RegionNode[]>([])
const regionLoading = ref(false)
const regAddress = ref('')
const address = ref('')
const showPassword = ref(false)
const agreed = ref(false)
const error = ref('')
const success = ref(false)
const submitting = ref(false)
const devCode = ref('')
const countdown = ref(0)
let timer: ReturnType<typeof setInterval> | undefined

/** 客户类别，对应 CUST.CUSTOMER_TYPE：1 委托商、2 经销商、3 分包商 */
const customerTypeOptions = [
  { value: '1', label: '委托商' },
  { value: '2', label: '经销商' },
  { value: '3', label: '分包商' }
] as const

// ---- 单位搜索：读取对方客户表 CUST ----
const unitQuery = ref('')
const unitDropdownOpen = ref(false)
const unitInputRef = ref<HTMLElement | null>(null)
const unitSuggestions = ref<UnitOption[]>([])
const unitLoading = ref(false)
const unitError=ref('')
const unitRegistered=ref(false)
const selectedUnitName = ref('') // 选中后固定显示的单位名称
const selectedCreditCode = ref('') // 选中后自动回填的社会信用代码（CUST.CREDIT_LEVEL）
const selectedUnitRegAddress = ref('') // 选中单位时自动回填的注册地址，用于判断是否被手工修改
const selectedUnitAddress = ref('') // 选中单位时自动回填的详细地址
let unitSearchTimer: ReturnType<typeof setTimeout> | undefined
let unitSearchSeq = 0

async function loadUnits(keyword: string) {
  const seq = ++unitSearchSeq
  unitLoading.value = true
  unitError.value = ''
  try {
    const list = await memberAuthApi.searchUnits(keyword)
    if (seq === unitSearchSeq) unitSuggestions.value = list
  } catch (e) {
    if (seq === unitSearchSeq) { unitSuggestions.value = [];unitError.value=(e as Error).message }
  } finally {
    if (seq === unitSearchSeq) unitLoading.value = false
  }
}

function onUnitFocus() {
  unitDropdownOpen.value = true
  if (!unitSuggestions.value.length && !unitLoading.value) void loadUnits(unitQuery.value.trim())
}

function onUnitInput() {
  unitDropdownOpen.value = true
  window.clearTimeout(unitSearchTimer)
  unitSearchTimer = window.setTimeout(() => void loadUnits(unitQuery.value.trim()), 280)
}

function selectUnit(item: UnitOption) {
  unitRegistered.value=Boolean(item.registered)
  selectedUnitName.value = item.name
  selectedCreditCode.value = item.creditCode
  selectedUnitRegAddress.value = item.regAddress ?? ''
  selectedUnitAddress.value = item.address ?? ''
  unitQuery.value = item.name
  regAddress.value = item.regAddress ?? ''
  address.value = item.address ?? ''
  region.value = item.pro && item.city && item.county
    ? [item.pro, `${item.pro}/${item.city}`, `${item.pro}/${item.city}/${item.county}`]
    : []
  unitDropdownOpen.value = false
  // 清空用户可能手动改过的信用代码错误提示
  if (error.value.includes('信用代码')) error.value = ''
}

async function loadRegionOptions() {
  regionLoading.value = true
  try {
    regionOptions.value = await loadRegions()
  } catch {
    error.value = '地区数据加载失败，请刷新页面重试'
  } finally {
    regionLoading.value = false
  }
}

function clearUnit() {
  resetAutoRegAddress()
  selectedUnitName.value = ''
  selectedCreditCode.value = ''
  unitQuery.value = ''
}

/** 清空由单位选择自动回填、且用户未手工修改过的地址 */
function resetAutoRegAddress() {
  if (selectedUnitRegAddress.value && regAddress.value === selectedUnitRegAddress.value) {
    regAddress.value = ''
  }
  if (selectedUnitAddress.value && address.value === selectedUnitAddress.value) {
    address.value = ''
  }
  selectedUnitRegAddress.value = ''
  selectedUnitAddress.value = ''
}

function onClickOutside(e: MouseEvent) {
  if (!unitInputRef.value) return
  if (!unitInputRef.value.contains(e.target as Node)) unitDropdownOpen.value = false
}

watch(unitQuery, (val) => {
  // 输入后如果不再匹配已选单位，允许用户改单位（清空已选）
  if (selectedUnitName.value && val !== selectedUnitName.value) {
    resetAutoRegAddress()
    selectedUnitName.value = ''
    selectedCreditCode.value = ''
  }
})

onMounted(() => {
  document.addEventListener('click', onClickOutside)
  void loadRegionOptions()
})
onBeforeUnmount(() => {
  window.clearInterval(timer)
  window.clearTimeout(unitSearchTimer)
  document.removeEventListener('click', onClickOutside)
})
// ---- 单位搜索结束 ----

async function sendCode() {
  if (!/^1\d{10}$/.test(phone.value)) {
    error.value = '请输入正确的 11 位手机号'
    return
  }
  error.value = ''
  try {
    const result = await memberAuthApi.sendCode(phone.value.trim(), 'register')
    devCode.value = result.devCode ?? ''
    countdown.value = 60
    window.clearInterval(timer)
    timer = setInterval(() => {
      countdown.value -= 1
      if (countdown.value <= 0) window.clearInterval(timer)
    }, 1000)
  } catch (e) {
    const message = e instanceof Error ? e.message.trim() : ''
    error.value = message && message.toLowerCase() !== 'ok' ? message : '验证码发送失败，请稍后重试'
  }
}

async function submit() {
  if (submitting.value) return
  if (accountType.value==='enterprise' && unitRegistered.value && selectedUnitName.value) {error.value='该企业已注册，请联系单位管理员';return}
  error.value = ''
  const unitName = unitQuery.value.trim()
  if (!name.value.trim()) {
    error.value = '请输入您的姓名'
    return
  }
  if (accountType.value === 'enterprise' && !unitName) {
    error.value = '请输入单位全称'
    return
  }
  if (accountType.value === 'enterprise' && !/^[0-9A-Za-z]{18}$/.test(selectedCreditCode.value.trim())) {
    error.value = '请输入 18 位统一社会信用代码'
    return
  }
  if (accountType.value === 'enterprise' && region.value.length !== 3) {
    error.value = '请选择省/市/县'
    return
  }
  if (!/^1\d{10}$/.test(phone.value)) {
    error.value = '请输入正确的 11 位手机号'
    return
  }
  if (!code.value) {
    error.value = '请输入短信验证码'
    return
  }
  if (email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
    error.value = '请输入正确的电子邮箱'
    return
  }
  if (password.value.length < 6) {
    error.value = '密码至少需要 6 位字符'
    return
  }
  if (password.value !== confirmPassword.value) {
    error.value = '两次输入的密码不一致'
    return
  }
  if (!agreed.value) {
    error.value = '请阅读并同意服务条款与隐私政策'
    return
  }

  submitting.value = true
  try {
    await register({
      accountType: accountType.value === 'enterprise' ? 'enterprise' : 'individual',
      name: name.value.trim(),
      phone: phone.value.trim(),
      code: code.value.trim(),
      password: password.value,
      email: email.value.trim() || undefined,
      unitName: accountType.value === 'enterprise' ? unitName : undefined,
      creditCode: accountType.value === 'enterprise' ? selectedCreditCode.value.trim().toUpperCase() : undefined,
      customerType: accountType.value === 'enterprise' ? customerType.value : undefined,
      regAddress: accountType.value === 'enterprise' ? regAddress.value.trim() || undefined : undefined,
      address: accountType.value === 'enterprise' ? address.value.trim() || undefined : undefined,
      pro: accountType.value === 'enterprise' ? region.value[0] : undefined,
      city: accountType.value === 'enterprise' ? region.value[1]?.split('/')[1] : undefined,
      county: accountType.value === 'enterprise' ? region.value[2]?.split('/')[2] : undefined
    })
    success.value = true
    dismissToast()
  } catch (e) {
    const message = e instanceof Error ? e.message.trim() : ''
    error.value = message && message.toLowerCase() !== 'ok' ? message : '注册失败，请稍后重试'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <AuthShell
    title="注册会员"
    subtitle="创建会员账号，在线管理订单与报告，获取专属服务与权益。"
    crumb="会员注册"
    panel-title="注册会员，开启高效服务体验"
    panel-text="企业会员可管理批量订单、成员与报告；个人会员可快速下单、下载报告并报名课程。"
  >
    <div v-if="success" class="flex flex-col items-center py-10 text-center">
      <span class="flex h-14 w-14 items-center justify-center rounded-full bg-brand-soft text-brand">
        <CheckCircle2 :size="30" />
      </span>
      <p class="mt-4 font-serif text-[22px] font-bold text-ink">注册成功</p>
      <p class="mt-2 text-[11.5px] leading-6 text-ink-soft">
        账号 {{ user ? maskPhone(user.phone) : '' }} 已开通 {{ user?.level ?? '会员' }} 权益。<br />
        您可以在企业服务中心查询订单与报告。
      </p>
      <button
        class="mt-6 flex w-full items-center justify-center gap-2 rounded-[3px] bg-brand py-3 text-[12.5px] font-semibold text-white transition hover:bg-brand-dark"
        @click="router.push('/login')"
      >
        进入企业服务中心 <ArrowRight :size="15" />
      </button>
    </div>

    <form v-else @submit.prevent="submit">
      <!-- 会员类型切换 -->
      <div class="grid grid-cols-2 gap-2">
        <button
          type="button"
          class="flex items-center justify-center gap-1.5 rounded-[3px] border py-2.5 text-[11.5px] transition"
          :class="accountType === 'enterprise' ? 'border-brand bg-brand text-white' : 'border-brand-line text-ink-soft hover:border-brand/40 hover:text-brand'"
          @click="accountType = 'enterprise'"
        >
          <Building2 :size="13" />企业会员
        </button>
        <button
          type="button"
          class="flex items-center justify-center gap-1.5 rounded-[3px] border py-2.5 text-[11.5px] transition"
          :class="accountType === 'individual' ? 'border-brand bg-brand text-white' : 'border-brand-line text-ink-soft hover:border-brand/40 hover:text-brand'"
          @click="accountType = 'individual'"
        >
          <UserRound :size="13" />个人会员
        </button>
      </div>

      <!-- 企业会员：单位搜索 + 社会信用代码 联动 -->
      <div v-if="accountType === 'enterprise'" class="mt-4 rounded-[4px] border border-brand-line/60 bg-brand-soft/30 p-3">
        <p class="text-[11px] font-medium text-brand">企业信息 · 搜索单位可自动识别信用代码与注册地址</p>

        <!-- 单位搜索 -->
        <div class="mt-3" ref="unitInputRef">
          <label class="block">
            <span class="mb-1.5 flex items-center gap-1 text-[10.5px] font-medium text-ink-soft">
              <span class="text-brand">*</span>单位全称
            </span>
            <div class="relative">
              <Building2 :size="15" class="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
              <input
                v-model="unitQuery"
                type="text"
                placeholder="输入单位名称或社会信用代码搜索"
                class="h-11 w-full rounded-[3px] border border-brand-line bg-white pl-9 pr-16 text-[12px] outline-none transition placeholder:text-ink-faint focus:border-brand/50"
                @focus="onUnitFocus"
                @input="onUnitInput"
              />
              <button
                v-if="selectedUnitName"
                type="button"
                class="absolute right-8 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-[3px] text-ink-faint hover:text-brand"
                aria-label="清除"
                @click.stop="clearUnit"
              >
                <X :size="13" />
              </button>
              <Search :size="15" class="absolute right-3 top-1/2 -translate-y-1/2 text-ink-faint" />
            </div>
          </label>

          <!-- 下拉建议：来自对方客户表 CUST -->
          <div
            v-if="unitDropdownOpen && unitLoading"
            class="absolute z-[60] mt-1 w-[calc(100%-1.5rem)] min-w-[320px] rounded-[3px] border border-brand-line bg-white px-3 py-2 text-[11px] text-ink-faint shadow-card"
          >
            正在查询客户库…
          </div>
          <div
            v-else-if="unitDropdownOpen && unitSuggestions.length"
            class="absolute z-[60] mt-1 max-h-[240px] w-[calc(100%-1.5rem)] min-w-[320px] overflow-y-auto rounded-[3px] border border-brand-line bg-white shadow-card"
          >
            <button
              v-for="item in unitSuggestions"
              :key="item.creditCode"
              type="button"
              class="block w-full px-3 py-2 text-left transition hover:bg-brand-soft"
              :class="selectedUnitName === item.name ? 'bg-brand-soft text-brand' : 'text-ink-soft'"
              @click="selectUnit(item)"
            >
              <p class="text-[12px] font-medium text-ink">{{ item.name }}</p>
              <p class="mt-0.5 text-[10px] text-ink-faint">演示信用代码 {{ item.creditCode }} · {{item.county}} · {{item.registered ? '已注册' : '未注册'}}</p>
            </button>
          </div>
          <p v-else-if="unitDropdownOpen" class="absolute z-[60] mt-1 rounded-[3px] border border-brand-line bg-white px-3 py-2 text-[11px] text-ink-faint shadow-card">
            {{ unitError || (unitQuery ? '未查询到企业，请核对企业名称' : '暂无匹配档案') }}
          </p>
        </div>

        <p v-if="unitRegistered && selectedUnitName" class="mt-2 text-brand" role="status">该企业已注册，请联系单位管理员。</p>
        <!-- 自动回填的社会信用代码 -->
        <div class="mt-3">
          <label class="block">
            <span class="mb-1.5 flex items-center gap-1 text-[10.5px] font-medium text-ink-soft">
              <span class="text-brand">*</span>统一社会信用代码
            </span>
            <div class="relative">
              <LockKeyhole :size="14" class="absolute left-3 top-1/2 -translate-y-1/2 text-brand" />
              <input
                v-model="selectedCreditCode"
                type="text"
                :placeholder="selectedUnitName ? '已自动识别，可核对修改' : '选择单位后自动回填'"
                :readonly="Boolean(selectedUnitName)"
                class="h-11 w-full rounded-[3px] border border-brand-line bg-white pl-9 pr-3 text-[12px] outline-none transition placeholder:text-ink-faint focus:border-brand/50"
                :class="selectedUnitName ? 'border-brand/40 bg-brand-soft/30 text-brand' : ''"
              />
              <span
                v-if="selectedUnitName"
                class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[9.5px] rounded bg-brand/10 px-1.5 py-0.5 text-brand"
              >
                已自动识别
              </span>
            </div>
            <p v-if="!selectedUnitName" class="mt-1 text-[9.5px] text-ink-faint">在上方搜索并选中单位后，将自动填入此代码</p>
          </label>
        </div>

        <!-- 对方客户档案字段：所在地区 / 客户类别 / 注册地址 / 详细地址 -->
        <div class="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label class="block sm:col-span-2">
            <span class="mb-1.5 block text-[10.5px] font-medium text-ink-soft">
              <span class="text-brand">*</span>所在地区
            </span>
            <RegionCascader v-model="region" :options="regionOptions" placeholder="请选择省 / 市 / 县" />
            <p v-if="regionLoading" class="mt-1 text-[9.5px] text-ink-faint">正在加载地区数据…</p>
          </label>

          <label class="block">
            <span class="mb-1.5 block text-[10.5px] font-medium text-ink-soft">客户类别</span>
            <select
              v-model="customerType"
              class="h-11 w-full rounded-[3px] border border-brand-line bg-white px-3 text-[12px] outline-none transition focus:border-brand/50"
            >
              <option v-for="item in customerTypeOptions" :key="item.value" :value="item.value">{{ item.label }}</option>
            </select>
          </label>

          <label class="block">
            <span class="mb-1.5 block text-[10.5px] font-medium text-ink-soft">注册地址（选填）</span>
            <div class="relative">
              <MapPin :size="15" class="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
              <input
                v-model="regAddress"
                type="text"
                maxlength="200"
                placeholder="营业执照登记地址"
                class="h-11 w-full rounded-[3px] border border-brand-line bg-white pl-9 pr-3 text-[12px] outline-none transition placeholder:text-ink-faint focus:border-brand/50"
              />
            </div>
          </label>

          <label class="block sm:col-span-2">
            <span class="mb-1.5 block text-[10.5px] font-medium text-ink-soft">详细地址（选填）</span>
            <div class="relative">
              <MapPin :size="15" class="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
              <input
                v-model="address"
                type="text"
                maxlength="200"
                placeholder="实际经营或报告寄送地址"
                class="h-11 w-full rounded-[3px] border border-brand-line bg-white pl-9 pr-3 text-[12px] outline-none transition placeholder:text-ink-faint focus:border-brand/50"
              />
            </div>
          </label>
        </div>
      </div>

      <!-- 基础字段 -->
      <div class="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label class="block">
          <span class="mb-1.5 block text-[10.5px] font-medium text-ink-soft">
            <span class="text-brand">*</span>{{ accountType === 'enterprise' ? '联系人' : '姓名' }}
          </span>
          <div class="relative">
            <UserRound :size="15" class="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
            <input v-model="name" type="text" :placeholder="accountType === 'enterprise' ? '请输入联系人姓名' : '请输入您的姓名'" class="h-11 w-full rounded-[3px] border border-brand-line pl-9 pr-3 text-[12px] outline-none transition placeholder:text-ink-faint focus:border-brand/50" />
          </div>
        </label>

        <label class="block">
          <span class="mb-1.5 block text-[10.5px] font-medium text-ink-soft">
            <span class="text-brand">*</span>手机号
          </span>
          <div class="relative">
            <Smartphone :size="15" class="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
            <input v-model="phone" type="tel" maxlength="11" placeholder="请输入 11 位手机号" class="h-11 w-full rounded-[3px] border border-brand-line pl-9 pr-3 text-[12px] outline-none transition placeholder:text-ink-faint focus:border-brand/50" />
          </div>
        </label>

        <label class="block">
          <span class="mb-1.5 block text-[10.5px] font-medium text-ink-soft">
            <span class="text-brand">*</span>短信验证码
          </span>
          <div class="flex gap-2">
            <div class="relative min-w-0 flex-1">
              <MessageSquare :size="15" class="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
              <input v-model="code" type="text" maxlength="6" placeholder="验证码" class="h-11 w-full rounded-[3px] border border-brand-line pl-9 pr-3 text-[12px] outline-none transition placeholder:text-ink-faint focus:border-brand/50" />
            </div>
            <button type="button" class="h-11 shrink-0 rounded-[3px] border border-brand/25 px-3 text-[10.5px] text-brand transition hover:bg-brand hover:text-white disabled:opacity-50" :disabled="countdown > 0" @click="sendCode">
              {{ countdown > 0 ? `${countdown}s` : '获取验证码' }}
            </button>
          </div>
          <span v-if="devCode" class="mt-1.5 block text-[9px] text-ink-faint">开发环境验证码：{{ devCode }}</span>
        </label>

        <label class="block">
          <span class="mb-1.5 block text-[10.5px] font-medium text-ink-soft">电子邮箱（选填）</span>
          <div class="relative">
            <Mail :size="15" class="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
            <input v-model="email" type="email" maxlength="128" placeholder="用于接收报告与通知" class="h-11 w-full rounded-[3px] border border-brand-line pl-9 pr-3 text-[12px] outline-none transition placeholder:text-ink-faint focus:border-brand/50" />
          </div>
        </label>

        <label class="block">
          <span class="mb-1.5 block text-[10.5px] font-medium text-ink-soft">
            <span class="text-brand">*</span>登录密码
          </span>
          <div class="relative">
            <LockKeyhole :size="15" class="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
            <input v-model="password" :type="showPassword ? 'text' : 'password'" placeholder="至少 6 位字符" class="h-11 w-full rounded-[3px] border border-brand-line pl-9 pr-10 text-[12px] outline-none transition placeholder:text-ink-faint focus:border-brand/50" />
            <button type="button" class="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center text-ink-faint hover:text-brand" :aria-label="showPassword ? '隐藏密码' : '显示密码'" @click="showPassword = !showPassword">
              <EyeOff v-if="showPassword" :size="15" />
              <Eye v-else :size="15" />
            </button>
          </div>
        </label>

        <label class="block">
          <span class="mb-1.5 block text-[10.5px] font-medium text-ink-soft">
            <span class="text-brand">*</span>确认密码
          </span>
          <div class="relative">
            <LockKeyhole :size="15" class="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
            <input v-model="confirmPassword" :type="showPassword ? 'text' : 'password'" placeholder="请再次输入密码" class="h-11 w-full rounded-[3px] border border-brand-line pl-9 pr-3 text-[12px] outline-none transition placeholder:text-ink-faint focus:border-brand/50" />
          </div>
        </label>
      </div>

      <label class="mt-4 flex cursor-pointer items-start gap-2 text-[10px] leading-5 text-ink-soft">
        <input v-model="agreed" type="checkbox" class="mt-0.5 h-3.5 w-3.5 shrink-0 accent-brand" />
        <span>
          我已阅读并同意
          <AppLink href="/about" class="text-brand hover:underline">服务条款</AppLink>
          与
          <AppLink href="/about" class="text-brand hover:underline">隐私政策</AppLink>
        </span>
      </label>

      <p v-if="error" class="mt-3 rounded-[3px] bg-brand/5 px-3 py-2 text-[10.5px] text-brand">{{ error }}</p>

      <button type="submit" :disabled="submitting" class="mt-5 flex w-full items-center justify-center gap-2 rounded-[3px] bg-brand py-3 text-[12.5px] font-semibold text-white transition hover:bg-brand-dark disabled:opacity-60">
        {{ submitting ? '注册中…' : '创建会员账号' }} <ArrowRight :size="15" />
      </button>

      <div class="mt-5 flex items-center justify-between text-[10.5px]">
        <span class="text-ink-faint">已有会员账号？</span>
        <AppLink href="/login" class="font-medium text-brand transition hover:underline">立即登录</AppLink>
      </div>

      <div class="mt-6 flex items-start gap-2.5 rounded-[3px] border border-brand-line bg-brand-soft/40 px-3.5 py-3">
        <ShieldCheck :size="16" class="mt-0.5 shrink-0 text-brand" />
        <p class="text-[10px] leading-5 text-ink-soft">
          企业会员可享批量下单、成员管理与专属顾问服务。短信验证码 5 分钟内有效，请勿泄露。
        </p>
      </div>
    </form>
  </AuthShell>

</template>

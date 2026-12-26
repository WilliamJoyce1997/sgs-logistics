<template>
  <div class="flex h-full">
    <aside
      class="flex flex-col bg-gradient-to-b from-brand-deep via-brand-dark to-brand text-white transition-all"
      :class="collapsed ? 'w-16' : 'w-56'"
    >
      <div class="flex h-16 items-center gap-2 border-b border-white/10 px-4">
        <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded bg-white/10 text-sm font-semibold tracking-widest">
          SGS
        </div>
        <div v-if="!collapsed" class="min-w-0">
          <div class="truncate text-sm font-semibold">检测院平台管理端</div>
          <div class="truncate text-[11px] text-white/60">SGS ADMIN CONSOLE</div>
        </div>
      </div>
      <el-scrollbar class="flex-1">
        <el-menu
          :default-active="activeMenu"
          :collapse="collapsed"
          :collapse-transition="false"
          background-color="transparent"
          text-color="rgba(255,255,255,.78)"
          active-text-color="#FFFFFF"
          router
          class="sgs-menu py-2"
        >
          <SidebarMenu :items="store.menuTree" />
        </el-menu>
      </el-scrollbar>
      <div v-if="!collapsed" class="border-t border-white/10 px-4 py-3 text-[11px] leading-5 text-white/50">
        <div>等保三级 · 三权分立</div>
        <div>会话 30 分钟无操作失效</div>
      </div>
    </aside>

    <div class="flex min-w-0 flex-1 flex-col">
      <header class="flex h-16 items-center justify-between border-b border-brand-line bg-white px-4 shadow-sm">
        <div class="flex items-center gap-3">
          <el-button text circle @click="collapsed = !collapsed">
            <el-icon :size="18"><Fold v-if="!collapsed" /><Expand v-else /></el-icon>
          </el-button>
          <el-breadcrumb separator="/">
            <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item v-for="item in breadcrumbs" :key="item.path">
              {{ item.meta.title }}
            </el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <div class="flex items-center gap-3">
          <a class="text-sm text-brand" href="../#/enterprise/workbench">企业端演示</a>
          <el-tag v-if="store.info && !store.info.mfaBound" type="warning" effect="plain" size="small">
            未绑定动态口令
          </el-tag>
          <el-tag v-else type="success" effect="plain" size="small">动态口令已绑定</el-tag>
          <el-dropdown trigger="click">
            <span class="flex cursor-pointer items-center gap-2 text-sm text-ink">
              <el-avatar :size="30" class="bg-brand text-white">
                {{ displayName.slice(0, 1) }}
              </el-avatar>
              <span class="hidden sm:inline">{{ displayName }}</span>
              <el-icon><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="openPassword">修改密码</el-dropdown-item>
                <el-dropdown-item v-if="store.info && !store.info.mfaBound" @click="openMfa">
                  绑定动态口令
                </el-dropdown-item>
                <el-dropdown-item v-if="store.info && store.info.mfaBound" @click="openRecovery">
                  恢复码
                </el-dropdown-item>
                <el-dropdown-item divided @click="handleLogout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </header>

      <main class="min-h-0 flex-1 overflow-y-auto bg-[#f5f2f0] p-4">
        <router-view />
      </main>
    </div>

    <el-dialog
      v-model="pwdVisible"
      title="修改密码"
      width="460px"
      :close-on-click-modal="false"
      :close-on-press-escape="!store.forcePassword"
      :show-close="!store.forcePassword"
    >
      <el-alert
        v-if="store.forcePassword"
        type="warning"
        :closable="false"
        title="首次登录或密码过期，必须修改密码后才能继续操作"
        class="mb-4"
      />
      <el-form :model="pwdForm" label-width="90px">
        <el-form-item label="原密码">
          <el-input v-model="pwdForm.oldPassword" type="password" show-password autocomplete="off" />
        </el-form-item>
        <el-form-item label="新密码">
          <el-input v-model="pwdForm.newPassword" type="password" show-password autocomplete="new-password" />
        </el-form-item>
        <el-form-item label="确认密码">
          <el-input v-model="pwdForm.confirm" type="password" show-password autocomplete="new-password" />
        </el-form-item>
        <div class="pl-[90px] text-xs leading-5 text-ink-faint">
          至少 8 位，包含大写字母、小写字母、数字、特殊字符中的三类；不得与前 5 次密码重复。
        </div>
      </el-form>
      <template #footer>
        <el-button v-if="!store.forcePassword" @click="pwdVisible = false">取消</el-button>
        <el-button type="primary" :loading="pwdSaving" @click="submitPassword">确定修改</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="mfaVisible"
      title="绑定动态口令"
      width="480px"
      :close-on-click-modal="false"
      :close-on-press-escape="!store.forceMfa"
      :show-close="!store.forceMfa"
      @open="loadSecret"
    >
      <el-alert
        v-if="store.forceMfa"
        type="warning"
        :closable="false"
        title="管理员必须绑定动态口令后才能继续操作"
        class="mb-4"
      />
      <div class="space-y-3 text-sm text-ink-soft">
        <p>1. 在手机认证器（如 Google Authenticator、Microsoft Authenticator）中手动添加账户。</p>
        <p>2. 输入以下密钥：</p>
        <div class="flex items-center gap-2">
          <el-input :model-value="secret.secret" readonly />
          <el-button @click="copySecret">复制</el-button>
        </div>
        <p class="break-all text-xs text-ink-faint">otpauth：{{ secret.otpauth }}</p>
        <p>3. 输入认证器生成的 6 位动态口令完成绑定。</p>
        <el-input v-model="mfaCode" maxlength="6" placeholder="6 位动态口令" class="!w-48" />
      </div>
      <template #footer>
        <el-button v-if="!store.forceMfa" @click="mfaVisible = false">取消</el-button>
        <el-button type="primary" :loading="mfaSaving" @click="submitMfa">完成绑定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="recoveryVisible" title="双因子恢复码" width="560px" @open="loadRecoveryStatus">
      <el-alert
        type="warning"
        :closable="false"
        title="恢复码用于动态口令不可用时登录，每个只能使用一次；重新生成会使旧恢复码立即失效"
        class="mb-4"
      />
      <el-form label-width="90px">
        <el-form-item label="登录密码">
          <el-input v-model="recoveryPassword" type="password" show-password autocomplete="current-password" />
        </el-form-item>
        <el-form-item v-if="store.info?.mfaEnabled" label="动态口令">
          <el-input v-model="recoveryMfaCode" maxlength="6" placeholder="6 位动态口令" />
        </el-form-item>
      </el-form>
      <div v-if="recoveryCodes.length" class="rounded border border-brand-line bg-brand-soft/40 p-4">
        <div class="mb-3 text-xs font-medium text-ink">
          请立即抄录或保存，关闭后将无法再次查看。
        </div>
        <div class="grid grid-cols-2 gap-2 font-mono text-sm text-ink">
          <span v-for="code in recoveryCodes" :key="code">{{ code }}</span>
        </div>
        <el-button size="small" class="mt-3" @click="copyRecoveryCodes">复制全部</el-button>
      </div>
      <div v-else class="text-xs text-ink-faint">当前剩余可用恢复码：{{ recoveryRemaining }} 个</div>
      <template #footer>
        <el-button @click="recoveryVisible = false">关闭</el-button>
        <el-button type="primary" :loading="recoverySaving" @click="submitRecoveryCodes">生成新恢复码</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import SidebarMenu from './SidebarMenu.vue'
import { useUserStore } from '@/stores/user'
import { bindMfa, changePassword, generateRecoveryCodes, getMfaSecret, getRecoveryStatus, logout } from '@/api/auth'
import type { MfaSecretVO } from '@/types'

const route = useRoute()
const router = useRouter()
const store = useUserStore()

const collapsed = ref(false)
const activeMenu = computed(() => route.path)
const displayName = computed(() => store.info?.nickname || store.info?.username || '管理员')
const breadcrumbs = computed(() =>
  route.matched.filter((item) => item.meta && item.meta.title && item.path !== '/')
)

const pwdVisible = ref(false)
const pwdSaving = ref(false)
const pwdForm = reactive({ oldPassword: '', newPassword: '', confirm: '' })

const mfaVisible = ref(false)
const mfaSaving = ref(false)
const mfaCode = ref('')
const secret = reactive<MfaSecretVO>({ secret: '', otpauth: '' })

const recoveryVisible = ref(false)
const recoverySaving = ref(false)
const recoveryPassword = ref('')
const recoveryMfaCode = ref('')
const recoveryCodes = ref<string[]>([])
const recoveryRemaining = ref(0)

watch(
  () => store.forcePassword,
  (value) => {
    if (value) {
      pwdVisible.value = true
    }
  },
  { immediate: true }
)

function openPassword() {
  pwdForm.oldPassword = ''
  pwdForm.newPassword = ''
  pwdForm.confirm = ''
  pwdVisible.value = true
}

function openMfa() {
  mfaCode.value = ''
  mfaVisible.value = true
}

async function loadSecret() {
  try {
    const data = await getMfaSecret()
    secret.secret = data.secret
    secret.otpauth = data.otpauth
  } catch (error) {
    mfaVisible.value = false
  }
}

async function copySecret() {
  try {
    await navigator.clipboard.writeText(secret.secret)
    ElMessage.success('密钥已复制')
  } catch (error) {
    ElMessage.warning('复制失败，请手动选择密钥')
  }
}

async function submitPassword() {
  if (!pwdForm.oldPassword || !pwdForm.newPassword) {
    ElMessage.warning('请填写原密码与新密码')
    return
  }
  if (pwdForm.newPassword !== pwdForm.confirm) {
    ElMessage.warning('两次输入的新密码不一致')
    return
  }
  pwdSaving.value = true
  try {
    await changePassword(pwdForm.oldPassword, pwdForm.newPassword)
    ElMessage.success('密码修改成功')
    pwdVisible.value = false
    store.forcePassword = false
    await store.fetchMe()
  } finally {
    pwdSaving.value = false
  }
}

async function submitMfa() {
  if (!/^\d{6}$/.test(mfaCode.value)) {
    ElMessage.warning('请输入 6 位动态口令')
    return
  }
  mfaSaving.value = true
  try {
    await bindMfa(mfaCode.value)
    ElMessage.success('动态口令绑定成功')
    mfaVisible.value = false
    store.forceMfa = false
    await store.fetchMe()
  } finally {
    mfaSaving.value = false
  }
}

function openRecovery() {
  recoveryPassword.value = ''
  recoveryMfaCode.value = ''
  recoveryCodes.value = []
  recoveryVisible.value = true
}

async function loadRecoveryStatus() {
  try {
    const data = await getRecoveryStatus()
    recoveryRemaining.value = data.remaining
  } catch (error) {
    recoveryRemaining.value = 0
  }
}

async function submitRecoveryCodes() {
  if (!recoveryPassword.value) {
    ElMessage.warning('请输入登录密码')
    return
  }
  if (store.info?.mfaEnabled && !/^\d{6}$/.test(recoveryMfaCode.value)) {
    ElMessage.warning('请输入 6 位动态口令')
    return
  }
  recoverySaving.value = true
  try {
    const data = await generateRecoveryCodes(
      recoveryPassword.value,
      store.info?.mfaEnabled ? recoveryMfaCode.value : undefined
    )
    recoveryCodes.value = data.codes
    recoveryRemaining.value = data.remaining
    recoveryPassword.value = ''
    recoveryMfaCode.value = ''
    ElMessage.success('恢复码已生成')
  } finally {
    recoverySaving.value = false
  }
}

async function copyRecoveryCodes() {
  try {
    await navigator.clipboard.writeText(recoveryCodes.value.join('\n'))
    ElMessage.success('恢复码已复制')
  } catch (error) {
    ElMessage.warning('复制失败，请手动抄录')
  }
}

async function handleLogout() {  try {
    await ElMessageBox.confirm('确定退出当前账号吗？', '退出登录', { type: 'warning' })
  } catch (error) {
    return
  }
  try {
    await logout()
  } catch (error) {
    // 会话已失效时忽略
  }
  store.reset()
  router.replace('/login')
}

function onAccountState(event: Event) {
  const detail = (event as CustomEvent).detail || {}
  if (detail.code === 4105) {
    store.forcePassword = true
    pwdVisible.value = true
  } else if (detail.code === 4107) {
    store.forceMfa = true
    mfaVisible.value = true
  }
}

onMounted(() => window.addEventListener('sgs-account-state', onAccountState))
onBeforeUnmount(() => window.removeEventListener('sgs-account-state', onAccountState))
</script>

<style>
.sgs-menu .el-menu-item.is-active {
  background: rgba(255, 255, 255, 0.16);
  border-radius: 4px;
  margin: 2px 8px;
}
.sgs-menu .el-menu-item,
.sgs-menu .el-sub-menu__title {
  height: 44px;
  line-height: 44px;
  margin: 2px 8px;
  border-radius: 4px;
}
.sgs-menu .el-menu-item:hover,
.sgs-menu .el-sub-menu__title:hover {
  background: rgba(255, 255, 255, 0.1) !important;
}
.sgs-menu .el-menu .el-menu-item {
  min-width: auto;
  padding-left: 44px !important;
}
</style>

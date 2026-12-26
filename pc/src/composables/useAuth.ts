import { computed, ref } from 'vue'
import { memberAuthApi, type MemberUser, type RegisterPayload } from '../api/auth'
import { enterpriseAuthApi, enterpriseToken, type EnterpriseUser } from '../api/enterprise'
import { clearAuthToken, getAuthToken, setAuthToken } from '../api/http'

export type AuthUser = MemberUser

const STORAGE_KEY = 'sgs-member'

function readUser(): AuthUser | null {
  if (!enterpriseToken.get() && !getAuthToken()) return null
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as AuthUser) : null
  } catch {
    return null
  }
}

/** 企业端账号映射为门户用户视图，保证头部与企业服务中心沿用同一份状态 */
function toAuthUser(me: EnterpriseUser): AuthUser {
  return {
    id: Number(me.userId),
    name: me.nickname || me.username,
    phone: me.username,
    email: null,
    company: me.orgName,
    creditCode: null,
    level: me.userType,
    userType: me.userType,
    orgId: me.orgId ?? undefined
  }
}

const user = ref<AuthUser | null>(readUser())

function saveUser(next: AuthUser | null) {
  user.value = next
  try {
    if (next) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } else {
      localStorage.removeItem(STORAGE_KEY)
    }
  } catch {
    // 本地存储不可用时仅保留会话内状态
  }
}

export function useAuth() {
  const isLoggedIn = computed(() => Boolean(user.value))

  async function loginWithEnterprise(account: string, password: string) {
    const result = await enterpriseAuthApi.login(account, password)
    enterpriseToken.set(result.token)
    clearAuthToken()
    const me = await enterpriseAuthApi.me()
    saveUser(toAuthUser(me))
    return user.value
  }

  async function loginWithPassword(account: string, password: string) {
    const result = await memberAuthApi.login(account, password)
    setAuthToken(result.token)
    saveUser(result.user)
    return result.user
  }

  async function loginWithSms(phone: string, code: string) {
    const result = await memberAuthApi.smsLogin(phone, code)
    setAuthToken(result.token)
    saveUser(result.user)
    return result.user
  }

  async function register(payload: RegisterPayload) {
    const result = await memberAuthApi.register(payload)
    setAuthToken(result.token)
    saveUser(result.user)
    return result.user
  }

  async function refresh() {
    if (enterpriseToken.get()) {
      const me = await enterpriseAuthApi.me()
      saveUser(toAuthUser(me))
      return user.value
    }
    if (!getAuthToken()) {
      saveUser(null)
      return null
    }
    const next = await memberAuthApi.me()
    saveUser(next)
    return next
  }

  /** 仅清理本地登录态，不调用登出接口（用于登录态已失效场景） */
  function resetSession() {
    clearAuthToken()
    enterpriseToken.clear()
    saveUser(null)
  }

  function logout() {
    if (enterpriseToken.get()) {
      void enterpriseAuthApi.logout().catch(() => undefined)
    }
    if (getAuthToken()) {
      void memberAuthApi.logout().catch(() => undefined)
    }
    resetSession()
  }

  return {
    user,
    isLoggedIn,
    loginWithEnterprise,
    loginWithPassword,
    loginWithSms,
    register,
    refresh,
    logout,
    resetSession
  }
}

export function maskPhone(phone: string) {
  return phone.replace(/^(\d{3})\d{4}(\d{4})$/, '$1****$2')
}

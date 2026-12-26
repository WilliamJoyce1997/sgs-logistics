import { computed, ref } from 'vue'
import {
  enterpriseAuthApi,
  enterpriseToken,
  type EnterpriseUser,
  type RouterNode
} from '../api/enterprise'

const STORAGE_KEY = 'sgs-enterprise-user'

function readUser(): EnterpriseUser | null {
  if (!enterpriseToken.get()) return null
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as EnterpriseUser) : null
  } catch {
    return null
  }
}

const user = ref<EnterpriseUser | null>(readUser())
const menus = ref<RouterNode[]>([])

function saveUser(next: EnterpriseUser | null) {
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

export function useEnterpriseAuth() {
  const isLoggedIn = computed(() => Boolean(user.value))
  const passwordExpired = computed(() => Boolean(user.value?.passwordExpired))
  const permissions = computed(() => user.value?.permissions ?? [])

  function can(perm: string) {
    const list = permissions.value
    return list.includes('*') || list.includes(perm)
  }

  async function login(account: string, password: string) {
    const result = await enterpriseAuthApi.login(account, password)
    enterpriseToken.set(result.token)
    try {
      const info = await enterpriseAuthApi.me()
      saveUser({ ...info, passwordExpired: result.passwordExpired || info.passwordExpired })
      return info
    } catch (error) {
      resetSession()
      throw error
    }
  }

  async function refresh() {
    if (!enterpriseToken.get()) {
      saveUser(null)
      return null
    }
    const info = await enterpriseAuthApi.me()
    saveUser(info)
    return info
  }

  async function loadMenus() {
    const data = await enterpriseAuthApi.routers()
    menus.value = data
    return data
  }

  function resetSession() {
    enterpriseToken.clear()
    menus.value = []
    saveUser(null)
  }

  function logout() {
    if (enterpriseToken.get()) {
      void enterpriseAuthApi.logout().catch(() => undefined)
    }
    resetSession()
  }

  return { user, menus, isLoggedIn, passwordExpired, permissions, can, login, refresh, loadMenus, logout, resetSession }
}

/**
 * 请求封装：统一响应结构、超时与 token 注入。
 * 门户会员、企业端各自的 token 使用独立 storage key，互不覆盖。
 * 所有非成功响应统一通过全局 toast 提示（3 秒自动消失）。
 * 登录态失效（401）时清理会话并回调应用入口跳转登录页。
 */
import { showToast } from '../composables/useToast'

export interface ApiResponse<T> {
  code: number
  msg: string
  data: T
}

export class ApiError extends Error {
  code: number

  constructor(code: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.code = code
  }
}

import { localFetch } from '../../../shared/api.js'
import { prefix } from '../../../shared/orders.js'
const TIMEOUT = 8000

type UnauthorizedHandler = () => void

let unauthorizedHandler: UnauthorizedHandler | null = null
let lastUnauthorizedAt = 0

/** 由应用入口注册 401 处理，避免 HTTP 层直接依赖路由 */
export function setUnauthorizedHandler(handler: UnauthorizedHandler | null) {
  unauthorizedHandler = handler
}

/** 并发请求同时返回 401 时只处理一次，避免重复跳转 */
function notifyUnauthorized() {
  const now = Date.now()
  if (now - lastUnauthorizedAt < 1000) return
  lastUnauthorizedAt = now
  unauthorizedHandler?.()
}

function fallbackMessage(code: number) {
  if (code === 401) return '登录状态已失效，请重新登录'
  if (code === 403) return '没有操作权限'
  if (code === 404) return '请求的资源不存在'
  if (code === 429) return '操作过于频繁，请稍后重试'
  if (code >= 500) return '服务异常，请稍后重试'
  return `请求失败（${code}）`
}

export interface HttpClient {
  getToken: () => string | null
  setToken: (token: string) => void
  clearToken: () => void
  request: <T>(path: string, init?: RequestInit) => Promise<T>
  download: (path: string, fallbackName?: string) => Promise<void>
}

export function createHttpClient(tokenKey: string): HttpClient {
  tokenKey = prefix + tokenKey
  function getToken(): string | null {
    try {
      return localStorage.getItem(tokenKey)
    } catch {
      return null
    }
  }

  function setToken(token: string) {
    try {
      localStorage.setItem(tokenKey, token)
    } catch {
      // 本地存储不可用时仅保留会话内状态
    }
  }

  function clearToken() {
    try {
      localStorage.removeItem(tokenKey)
    } catch {
      // ignore
    }
  }

  async function request<T>(path: string, init?: RequestInit): Promise<T> {
    const controller = new AbortController()
    const isFormData = typeof FormData !== 'undefined' && init?.body instanceof FormData
    const timer = window.setTimeout(() => controller.abort(), isFormData ? 60000 : TIMEOUT)
    const token = getToken()
    try {
      let response: Response
      try {
        response = await localFetch(path, {
          headers: {
            ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...(init?.headers || {})
          },
          signal: controller.signal,
          ...init
        })
      } catch (e) {
        if (e instanceof DOMException && e.name === 'AbortError') {
          const error = new ApiError(-1, '请求超时，请稍后重试')
          showToast(error.message)
          throw error
        }
        const error = new ApiError(-1, '网络异常，请检查网络后重试')
        showToast(error.message)
        throw error
      }

      const raw = await response.text()
      let body: (Partial<ApiResponse<T>> & { message?: string }) | null = null
      if (raw) {
        try {
          body = JSON.parse(raw) as Partial<ApiResponse<T>> & { message?: string }
        } catch {
          body = null
        }
      }

      if (!response.ok) {
        const message = body?.msg || body?.message
        const error = new ApiError(
          response.status,
          message || (response.status >= 500 ? '服务暂时不可用，请稍后重试' : `请求失败（${response.status}）`)
        )
        if (response.status === 401) notifyUnauthorized()
        showToast(error.message)
        throw error
      }
      if (!body) {
        const error = new ApiError(response.status, '响应数据格式异常，请稍后重试')
        showToast(error.message)
        throw error
      }

      // 当前后端成功码为 0，同时兼容通用约定 200；其余均视为失败并提示
      const code = typeof body.code === 'number' ? body.code : -1
      if (code !== 0 && code !== 200) {
        const error = new ApiError(code, body.msg || body.message || fallbackMessage(code))
        if (code === 401) notifyUnauthorized()
        showToast(error.message)
        throw error
      }
      return body.data as T
    } finally {
      window.clearTimeout(timer)
    }
  }

  async function download(path: string, fallbackName = 'download'): Promise<void> {
    const token = getToken()
    let response: Response
    try {
      response = await localFetch(path, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      })
    } catch {
      const error = new ApiError(-1, '网络异常，请检查网络后重试')
      showToast(error.message)
      throw error
    }
    if (!response.ok) {
      let message = ''
      try {
        const body = (await response.json()) as { msg?: string; message?: string }
        message = body.msg || body.message || ''
      } catch {
        message = ''
      }
      const error = new ApiError(response.status, message || fallbackMessage(response.status))
      if (response.status === 401) notifyUnauthorized()
      showToast(error.message)
      throw error
    }
    const blob = await response.blob()
    const disposition = response.headers.get('Content-Disposition') || ''
    const match = /filename\*=UTF-8''([^;]+)/i.exec(disposition)
    const fileName = match ? decodeURIComponent(match[1]) : fallbackName
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = fileName
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    URL.revokeObjectURL(url)
  }

  return { getToken, setToken, clearToken, request, download }
}

/** 门户会员端请求客户端 */
const memberClient = createHttpClient('sgs-member-token')

export const getAuthToken = memberClient.getToken
export const setAuthToken = memberClient.setToken
export const clearAuthToken = memberClient.clearToken
export const request = memberClient.request

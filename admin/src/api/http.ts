import { api } from '../../../shared/api.js'
import axios, { type AxiosRequestConfig } from 'axios'
import { ElMessage } from 'element-plus'

import { prefix } from '../../../shared/orders.js'
const TOKEN_KEY = prefix + 'sgs_admin_token'

export const getToken = () => localStorage.getItem(TOKEN_KEY) || ''
export const setToken = (token: string) => localStorage.setItem(TOKEN_KEY, token)
export const clearToken = () => localStorage.removeItem(TOKEN_KEY)

const service = axios.create({
  adapter: async config => {
    const body=typeof config.data==='string'?JSON.parse(config.data):config.data
    try {
      const result=await api(config.url,config.method?.toUpperCase(),body,config.params,config.responseType==='blob')
      return {config,headers:{},status:200,statusText:'OK',data:result instanceof Blob?result:{code:0,data:result}}
    } catch(e:any) {
      return {config,headers:{},status:200,statusText:'OK',data:{code:400,msg:e.message}}
    }
  },
  timeout: 20000
})

service.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

let redirecting = false

function redirectToLogin() {
  clearToken()
  if (redirecting) {
    return
  }
  redirecting = true
  window.location.hash = '/login'
}

service.interceptors.response.use(
  (response) => {
    const body = response.data
    if (body && typeof body.code === 'number') {
      if (body.code === 0) {
        return body.data
      }
      if (body.code === 401) {
        redirectToLogin()
      } else if (body.code === 4105 || body.code === 4107) {
        window.dispatchEvent(new CustomEvent('sgs-account-state', { detail: body }))
      } else if (body.code !== 403) {
        ElMessage.error(body.msg || '请求失败')
      }
      return Promise.reject(new Error(body.msg || '请求失败'))
    }
    return body
  },
  (error) => {
    if (error.response?.status === 401) {
      redirectToLogin()
    } else {
      ElMessage.error(error.response?.status === 403 ? '没有操作权限' : '网络异常，请稍后重试')
    }
    return Promise.reject(error)
  }
)

export function request<T>(config: AxiosRequestConfig): Promise<T> {
  return service.request(config) as unknown as Promise<T>
}

export const get = <T>(url: string, params?: Record<string, unknown>) =>
  request<T>({ url, method: 'get', params })

export const post = <T>(url: string, data?: unknown) => request<T>({ url, method: 'post', data })

export const put = <T>(url: string, data?: unknown) => request<T>({ url, method: 'put', data })

export const del = <T>(url: string) => request<T>({ url, method: 'delete' })

export const upload = <T>(url: string, file: File, bizType?: string) => {
  const form = new FormData()
  form.append('file', file)
  if (bizType) {
    form.append('bizType', bizType)
  }
  return request<T>({
    url,
    method: 'post',
    data: form,
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

export async function download(url: string, params?: Record<string, unknown>, fallbackName = 'export.csv') {
  const blob = await request<Blob>({ url, method: 'get', params, responseType: 'blob' })
  if (blob.type && blob.type.includes('application/json')) {
    const body = JSON.parse(await blob.text())
    const msg = body?.msg || '下载失败'
    ElMessage.error(msg)
    throw new Error(msg)
  }
  const objectUrl = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = objectUrl
  link.download = fallbackName
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(objectUrl)
}

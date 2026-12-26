import { del, get, post, put } from './http'
import type { PageResult } from '@/types'

export interface IntfChannel {
  id: number
  channelCode: string
  channelName: string
  baseUrl?: string
  authType?: string
  appKey?: string
  secretConfigured?: boolean
  tokenCacheKey?: string
  timeoutMs?: number
  retryPolicy?: string
  callbackUrl?: string
  status: string
  remark?: string
  createTime?: string
  updateTime?: string
}

export interface ConnectionTest {
  ready: boolean
  summary: string
  baseUrlConfigured: boolean
  authConfigured: boolean
  note: string
}

export interface IntfFieldMapping {
  id: number
  bizType: string
  direction?: string
  externalField?: string
  internalField?: string
  transformRule?: string
  dictType?: string
  status: string
  createTime?: string
}

export interface IntfSyncTask {
  id: number
  bizType: string
  syncMode?: string
  status?: string
  totalCount?: number
  successCount?: number
  failCount?: number
  startTime?: string
  endTime?: string
  triggerType?: string
  remark?: string
  createTime?: string
}

export interface IntfApiLog {
  id: number
  direction: string
  channelId?: number
  apiCode?: string
  requestId?: string
  httpMethod?: string
  url?: string
  requestBody?: string
  responseBody?: string
  httpStatus?: number
  costTime?: number
  errorMsg?: string
  createTime?: string
}

export const integrationChannelApi = {
  page: (params: Record<string, unknown>) => get<PageResult<IntfChannel>>('/admin/integration/channel/page', params),
  detail: (id: number) => get<IntfChannel>(`/admin/integration/channel/${id}`),
  create: (data: Record<string, unknown>) => post<number>('/admin/integration/channel', data),
  update: (data: Record<string, unknown>) => put<void>('/admin/integration/channel', data),
  remove: (id: number) => del<void>(`/admin/integration/channel/${id}`),
  test: (id: number) => post<ConnectionTest>(`/admin/integration/channel/${id}/test`)
}

export const integrationMappingApi = {
  page: (params: Record<string, unknown>) => get<PageResult<IntfFieldMapping>>('/admin/integration/mapping/page', params),
  create: (data: Record<string, unknown>) => post<number>('/admin/integration/mapping', data),
  update: (data: Record<string, unknown>) => put<void>('/admin/integration/mapping', data),
  remove: (id: number) => del<void>(`/admin/integration/mapping/${id}`)
}

export const integrationSyncApi = {
  page: (params: Record<string, unknown>) => get<PageResult<IntfSyncTask>>('/admin/integration/sync/page', params),
  trigger: (data: Record<string, unknown>) => post<number>('/admin/integration/sync/trigger', data)
}

export const integrationLogApi = {
  page: (params: Record<string, unknown>) => get<PageResult<IntfApiLog>>('/admin/integration/log/page', params),
  detail: (id: number) => get<IntfApiLog>(`/admin/integration/log/${id}`)
}

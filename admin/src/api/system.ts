import { del, download, get, post, put, upload } from './http'
import type { AuditVerifyVO, PageResult } from '@/types'

export interface ExportRequestRow {
  id: number
  exportType: string
  params?: string
  reason: string
  status: string
  requesterId: number
  requesterName?: string
  approverId?: number
  approverName?: string
  approveTime?: string
  expireTime?: string
  downloadTime?: string
  rejectReason?: string
  createTime?: string
}

export const exportApi = {
  page: (params: Record<string, unknown>) => get<PageResult<ExportRequestRow>>('/admin/system/export', params),
  create: (data: { exportType: string; reason: string; params?: Record<string, unknown> }) =>
    post<number>('/admin/system/export/request', data),
  approve: (id: number) => post<void>(`/admin/system/export/${id}/approve`),
  reject: (id: number, reason: string) => post<void>(`/admin/system/export/${id}/reject`, { reason }),
  download: (id: number) => download(`/admin/system/export/${id}/download`, undefined, 'export.csv')
}

export const userApi = {
  page: (params: Record<string, unknown>) => get<PageResult<any>>('/admin/system/user', params),
  detail: (id: number) => get<any>(`/admin/system/user/${id}`),
  create: (data: Record<string, unknown>) => post<number>('/admin/system/user', data),
  update: (data: Record<string, unknown>) => put<void>('/admin/system/user', data),
  remove: (ids: number[]) => del<void>(`/admin/system/user/${ids.join(',')}`),
  resetPwd: (id: number, password?: string) => put<void>(`/admin/system/user/${id}/resetPwd`, { password }),
  changeStatus: (id: number, status: string) => put<void>(`/admin/system/user/${id}/status`, { status }),
  roles: (id: number) => get<number[]>(`/admin/system/user/${id}/roles`),
  assignRoles: (id: number, roleIds: number[]) => put<void>(`/admin/system/user/${id}/roles`, { roleIds })
}

export const roleApi = {
  page: (params: Record<string, unknown>) => get<PageResult<any>>('/admin/system/role', params),
  list: () => get<any[]>('/admin/system/role/list'),
  detail: (id: number) => get<any>(`/admin/system/role/${id}`),
  create: (data: Record<string, unknown>) => post<number>('/admin/system/role', data),
  update: (data: Record<string, unknown>) => put<void>('/admin/system/role', data),
  remove: (ids: number[]) => del<void>(`/admin/system/role/${ids.join(',')}`),
  menus: (id: number) => get<number[]>(`/admin/system/role/${id}/menus`),
  assignMenus: (id: number, menuIds: number[]) => put<void>(`/admin/system/role/${id}/menus`, { menuIds })
}

export const menuApi = {
  list: () => get<any[]>('/admin/system/menu'),
  detail: (id: number) => get<any>(`/admin/system/menu/${id}`),
  create: (data: Record<string, unknown>) => post<number>('/admin/system/menu', data),
  update: (data: Record<string, unknown>) => put<void>('/admin/system/menu', data),
  remove: (id: number) => del<void>(`/admin/system/menu/${id}`)
}

export const platformApi = {
  list: () => get<any[]>('/admin/system/platform'),
  detail: (id: number) => get<any>(`/admin/system/platform/${id}`),
  create: (data: Record<string, unknown>) => post<number>('/admin/system/platform', data),
  update: (data: Record<string, unknown>) => put<void>('/admin/system/platform', data),
  remove: (id: number) => del<void>(`/admin/system/platform/${id}`)
}

export const orgApi = {
  page: (params: Record<string, unknown>) => get<PageResult<any>>('/admin/system/org', params),
  list: () => get<any[]>('/admin/system/org/list'),
  detail: (id: number) => get<any>(`/admin/system/org/${id}`),
  create: (data: Record<string, unknown>) => post<number>('/admin/system/org', data),
  update: (data: Record<string, unknown>) => put<void>('/admin/system/org', data),
  remove: (id: number) => del<void>(`/admin/system/org/${id}`),
  audit: (id: number, auditStatus: string, rejectReason?: string) =>
    put<void>(`/admin/system/org/${id}/audit`, { auditStatus, rejectReason })
}

export const deptApi = {
  list: () => get<any[]>('/admin/system/dept'),
  detail: (id: number) => get<any>(`/admin/system/dept/${id}`),
  create: (data: Record<string, unknown>) => post<number>('/admin/system/dept', data),
  update: (data: Record<string, unknown>) => put<void>('/admin/system/dept', data),
  remove: (id: number) => del<void>(`/admin/system/dept/${id}`)
}

export const dictApi = {
  typePage: (params: Record<string, unknown>) => get<PageResult<any>>('/admin/system/dict/type/page', params),
  typeList: () => get<any[]>('/admin/system/dict/type/list'),
  createType: (data: Record<string, unknown>) => post<number>('/admin/system/dict/type', data),
  updateType: (data: Record<string, unknown>) => put<void>('/admin/system/dict/type', data),
  removeType: (id: number) => del<void>(`/admin/system/dict/type/${id}`),
  dataList: (dictType: string) => get<any[]>(`/admin/system/dict/data/${dictType}`),
  createData: (data: Record<string, unknown>) => post<number>('/admin/system/dict/data', data),
  updateData: (data: Record<string, unknown>) => put<void>('/admin/system/dict/data', data),
  removeData: (id: number) => del<void>(`/admin/system/dict/data/${id}`)
}

export const configApi = {
  page: (params: Record<string, unknown>) => get<PageResult<any>>('/admin/system/config', params),
  create: (data: Record<string, unknown>) => post<number>('/admin/system/config', data),
  update: (data: Record<string, unknown>) => put<void>('/admin/system/config', data),
  remove: (id: number) => del<void>(`/admin/system/config/${id}`)
}

export interface FileReferenceItem {
  label: string
  tableName: string
  columnName: string
  count: number
}

export interface FileReference {
  fileId: number
  fileName: string
  url?: string
  total: number
  references: FileReferenceItem[]
}

export const fileApi = {
  page: (params: Record<string, unknown>) => get<PageResult<any>>('/admin/system/file', params),
  upload: (file: File, bizType?: string) => upload<any>('/admin/system/file/upload', file, bizType),
  remove: (ids: number[]) => del<void>(`/admin/system/file/${ids.join(',')}`),
  references: (id: number) => get<FileReference>(`/admin/system/file/${id}/references`),
  download: (id: number, name?: string) => download(`/admin/system/file/${id}/download`, undefined, name || 'file')
}

export const logApi = {
  operPage: (params: Record<string, unknown>) => get<PageResult<any>>('/admin/system/log/oper', params),
  loginPage: (params: Record<string, unknown>) => get<PageResult<any>>('/admin/system/log/login', params)
}

export const securityApi = {
  policies: () => get<any[]>('/admin/system/security/policy'),
  updatePolicy: (items: Array<{ policyKey: string; policyValue: string }>) =>
    put<void>('/admin/system/security/policy', { items }),
  auditPage: (params: Record<string, unknown>) =>
    get<PageResult<any>>('/admin/system/security/audit', params),
  verifyAudit: () => get<AuditVerifyVO>('/admin/system/security/audit/verify'),
  keys: () => get<any[]>('/admin/system/security/key'),
  rotateKey: (id: number) => post<any>(`/admin/system/security/key/${id}/rotate`),
  review: (params: Record<string, unknown>) =>
    get<PageResult<any>>('/admin/system/security/review', params)
}

export const dashboardApi = {
  stats: () => get<Record<string, any>>('/admin/system/dashboard/stats')
}

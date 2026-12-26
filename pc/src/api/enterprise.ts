/**
 * 企业端接口：认证（登录/当前用户/菜单/改密/登出）。
 * 企业端 token 独立存储，避免覆盖平台端与门户会员的登录态。
 */
import { createHttpClient } from './http'

export interface EnterpriseLoginResult {
  token: string
  tokenName: string
  passwordExpired: boolean
}

export interface EnterpriseUser {
  userId: number | string
  username: string
  nickname: string
  platform: string
  orgId: number | null
  orgName: string | null
  userType: string
  deptName: string | null
  empNo: string | null
  jobTitle: string | null
  roles: string[]
  permissions: string[]
  passwordExpired: boolean
  lastLoginTime: string | null
}

export interface RouterMeta {
  title: string
  icon: string | null
  hidden: boolean
  perms: string | null
}

export interface RouterNode {
  id: number | string
  name: string
  path: string | null
  component: string | null
  menuType: 'M' | 'C' | 'B'
  meta: RouterMeta
  children: RouterNode[]
}

const client = createHttpClient('sgs-enterprise-token')
export const enterpriseClient = client

export const enterpriseToken = {
  get: client.getToken,
  set: client.setToken,
  clear: client.clearToken
}

export const enterpriseAuthApi = {
  login: (account: string, password: string) =>
    client.request<EnterpriseLoginResult>('/enterprise/auth/login', {
      method: 'POST',
      body: JSON.stringify({ account, password })
    }),
  me: () => client.request<EnterpriseUser>('/enterprise/auth/me'),
  routers: () => client.request<RouterNode[]>('/enterprise/auth/routers'),
  changePassword: (oldPassword: string, newPassword: string) =>
    client.request<void>('/enterprise/auth/password', {
      method: 'PUT',
      body: JSON.stringify({ oldPassword, newPassword })
    }),
  logout: () => client.request<void>('/enterprise/auth/logout', { method: 'POST' })
}

export interface DeviceCategory {
  id: number | string
  orgId: number
  parentId: number | string
  categoryCode: string
  categoryName: string
  level: number
  sourceType: string
  sort: number
  status: string
  remark: string | null
  deviceCount: number
  standard: boolean
  leaf: boolean
  children: DeviceCategory[]
}

export interface DeviceCategoryOption {
  id: number | string
  parentId: number | string
  categoryName: string
  level: number
  status: string
  sourceType: string
  leaf: boolean
}

export interface DeptOption {
  id: number | string
  parentId: number | string
  deptName: string
  level: number
  status: string
}

export interface CustodianOption {
  id: number | string
  nickname: string
  empNo: string | null
  deptId: number | string | null
}

export interface DeviceOptions {
  categories: DeviceCategoryOption[]
  depts: DeptOption[]
  custodians: CustodianOption[]
}

export interface DictOption {
  value: string
  label: string
}

export interface Device {
  id: number | string
  deptId: number | string | null
  deptName: string | null
  categoryId: number | string
  categoryName: string | null
  categoryPath: string | null
  deviceCode: string
  deviceName: string
  model: string | null
  spec: string | null
  serialNo: string | null
  manufacturer: string | null
  supplier: string | null
  purchaseDate: string | null
  useDate: string | null
  location: string | null
  custodianId: number | string | null
  custodianName: string | null
  status: string
  riskLevel: string
  inspectionCycle: number | null
  lastInspectionDate: string | null
  nextInspectionDate: string | null
  daysRemaining: number | null
  certificateFileId: number | string | null
  remark: string | null
  /** 以下字段来自对方 DEVICE_PARAM，企业端只读 */
  instrumentAttribute?: string | null
  /** 仪器属性名称，来自对方 instrumentAttribute 字典 */
  instrumentAttributeName?: string | null
  /** 仪器状态原始值（对方 deviceStatus 字典值） */
  statusValue?: string | null
  /** 仪器状态名称，来自对方 deviceStatus 字典 */
  statusName?: string | null
  /** 仪器来源（企业侧扩展字段） */
  instrumentSource?: string | null
  calibrationStatus?: string | null
  threeColorMark?: string | null
  mandatoryCheck?: boolean
  specialEquipment?: boolean
  fileUrl?: string | null
  createTime: string | null
}

export interface DeviceStats {
  total: number
  inUse: number
  nearDue: number
  overdue: number
}

export interface DeviceQuery {
  pageNum?: number
  pageSize?: number
  keyword?: string
  categoryId?: number | string | null
  includeSubCategory?: boolean
  deptId?: number | string | null
  includeSubDept?: boolean
  status?: string
  riskLevel?: string
}

export interface DeviceSavePayload {
  id?: number | string
  deviceCode: string
  deviceName: string
  model?: string | null
  spec?: string | null
  serialNo?: string | null
  manufacturer?: string | null
  supplier?: string | null
  purchaseDate?: string | null
  useDate?: string | null
  deptId: number | string
  categoryId: number | string
  location?: string | null
  custodianId?: number | string | null
  status?: string
  instrumentAttribute?: string | null
  instrumentSource?: string | null
  riskLevel?: string
  inspectionCycle?: number | null
  lastInspectionDate?: string | null
  nextInspectionDate?: string | null
  certificateFileId?: number | string | null
  remark?: string | null
}

function queryString(
  params: DeviceQuery | StaffQuery | RoleQuery | ProductQuery
) {
  const search = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value === null || value === undefined || value === '') return
    search.append(key, String(value))
  })
  const text = search.toString()
  return text ? `?${text}` : ''
}

/** 对方字典（只读）：按 type_code 获取字典项 */
export const enterpriseDictApi = {
  list: (typeCode: string) =>
    client.request<DictOption[]>(`/enterprise/dict/${encodeURIComponent(typeCode)}`)
}

/** 设备类型由对方 LIMS 维护，企业端只读 */
export const enterpriseDeviceCategoryApi = {
  tree: () => client.request<DeviceCategory[]>('/enterprise/device/category/tree'),
  list: () => client.request<DeviceCategory[]>('/enterprise/device/category/list')
}

export const enterpriseDeviceApi = {
  page: (query: DeviceQuery) =>
    client.request<{ total: number; list: Device[] }>(`/enterprise/device/page${queryString(query)}`),
  stats: () => client.request<DeviceStats>('/enterprise/device/stats'),
  options: () => client.request<DeviceOptions>('/enterprise/device/options'),
  detail: (id: number | string) => client.request<Device>(`/enterprise/device/${id}`),
  create: (payload: DeviceSavePayload) =>
    client.request<number | string>('/enterprise/device', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  update: (payload: DeviceSavePayload) =>
    client.request<void>('/enterprise/device', {
      method: 'PUT',
      body: JSON.stringify(payload)
    }),
  remove: (id: number | string) =>
    client.request<void>(`/enterprise/device/${id}`, { method: 'DELETE' })
}

/* ---------------- 组织架构 ---------------- */

export interface EnterpriseDept {
  id: number | string
  parentId: number | string
  ancestors: string | null
  deptCode: string | null
  deptName: string
  leader: string | null
  phone: string | null
  sort: number | null
  status: string
  memberCount: number
  children: EnterpriseDept[]
}

export interface DeptSavePayload {
  id?: number | string
  parentId?: number | string | null
  deptName: string
  deptCode?: string | null
  leader?: string | null
  phone?: string | null
  sort?: number | null
  status?: string
}

export const enterpriseDeptApi = {
  tree: () => client.request<EnterpriseDept[]>('/enterprise/dept/tree'),
  detail: (id: number | string) => client.request<EnterpriseDept>(`/enterprise/dept/${id}`),
  create: (payload: DeptSavePayload) =>
    client.request<number | string>('/enterprise/dept', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  update: (payload: DeptSavePayload) =>
    client.request<void>('/enterprise/dept', {
      method: 'PUT',
      body: JSON.stringify(payload)
    }),
  remove: (id: number | string) =>
    client.request<void>(`/enterprise/dept/${id}`, { method: 'DELETE' }),
  changeStatus: (id: number | string, status: string) =>
    client.request<void>(`/enterprise/dept/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status })
    })
}

/* ---------------- 员工 ---------------- */

export interface EnterpriseStaff {
  id: number | string
  username: string
  nickname: string
  phone: string | null
  email: string | null
  empNo: string | null
  jobTitle: string | null
  deptId: number | string | null
  deptName: string | null
  status: string
  lastLoginTime: string | null
  passwordExpired: boolean
  roleIds: (number | string)[]
  roleNames: string[]
}

export interface StaffQuery {
  pageNum?: number
  pageSize?: number
  keyword?: string
  deptId?: number | string | null
  includeSubDept?: boolean
  roleId?: number | string | null
  status?: string
}

export interface StaffSavePayload {
  id?: number | string
  username?: string | null
  password?: string | null
  nickname: string
  phone: string
  email?: string | null
  deptId: number | string | null
  empNo?: string | null
  jobTitle?: string | null
  status?: string
  roleIds: (number | string)[]
}

export interface TempPassword {
  userId: number | string | null
  password: string | null
}

export const enterpriseUserApi = {
  page: (query: StaffQuery) =>
    client.request<{ total: number; list: EnterpriseStaff[] }>(`/enterprise/user/page${queryString(query)}`),
  detail: (id: number | string) => client.request<EnterpriseStaff>(`/enterprise/user/${id}`),
  create: (payload: StaffSavePayload) =>
    client.request<TempPassword>('/enterprise/user', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  update: (payload: StaffSavePayload) =>
    client.request<void>('/enterprise/user', {
      method: 'PUT',
      body: JSON.stringify(payload)
    }),
  remove: (id: number | string) =>
    client.request<void>(`/enterprise/user/${id}`, { method: 'DELETE' }),
  changeStatus: (id: number | string, status: string) =>
    client.request<void>(`/enterprise/user/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status })
    }),
  resetPassword: (id: number | string, password?: string | null) =>
    client.request<TempPassword>(`/enterprise/user/${id}/reset-password`, {
      method: 'PUT',
      body: JSON.stringify({ password: password ?? null })
    }),
  assignRoles: (id: number | string, roleIds: (number | string)[]) =>
    client.request<void>(`/enterprise/user/${id}/roles`, {
      method: 'PUT',
      body: JSON.stringify({ roleIds })
    })
}

/* ---------------- 角色 ---------------- */

export interface EnterpriseRole {
  id: number | string
  roleKey: string
  roleName: string
  roleScope: string | null
  dataScope: string | null
  sort: number | null
  builtIn: string | null
  status: string
  remark: string | null
  employeeCount: number
  createTime: string | null
}

export interface RoleQuery {
  pageNum?: number
  pageSize?: number
  keyword?: string
  status?: string
}

export interface RoleSavePayload {
  id?: number | string
  roleKey: string
  roleName: string
  dataScope?: string | null
  sort?: number | null
  status?: string
  remark?: string | null
  menuIds?: (number | string)[] | null
}

export interface RoleMenuNode {
  id: number | string
  parentId: number | string | null
  menuName: string
  menuType: 'M' | 'C' | 'B'
  path: string | null
  perms: string | null
  sort: number | null
  children: RoleMenuNode[]
}

export const enterpriseRoleApi = {
  list: () => client.request<EnterpriseRole[]>('/enterprise/role/list'),
  page: (query: RoleQuery) =>
    client.request<{ total: number; list: EnterpriseRole[] }>(`/enterprise/role/page${queryString(query)}`),
  detail: (id: number | string) => client.request<EnterpriseRole>(`/enterprise/role/${id}`),
  create: (payload: RoleSavePayload) =>
    client.request<number | string>('/enterprise/role', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  update: (payload: RoleSavePayload) =>
    client.request<void>('/enterprise/role', {
      method: 'PUT',
      body: JSON.stringify(payload)
    }),
  remove: (id: number | string) =>
    client.request<void>(`/enterprise/role/${id}`, { method: 'DELETE' }),
  menuTree: () => client.request<RoleMenuNode[]>('/enterprise/role/menu-tree'),
  menus: (id: number | string) => client.request<(number | string)[]>(`/enterprise/role/${id}/menus`),
  assignMenus: (id: number | string, menuIds: (number | string)[]) =>
    client.request<void>(`/enterprise/role/${id}/menus`, {
      method: 'PUT',
      body: JSON.stringify({ menuIds })
    })
}

/* ---------------- 企业资料 ---------------- */

export interface EnterpriseOrgProfile {
  orgId: number | string | null
  orgName: string | null
  creditCode: string | null
  enName: string | null
  contactName: string | null
  contactPhone: string | null
  email: string | null
  fax: string | null
  web: string | null
  regAddr: string | null
  addr: string | null
  pro: string | null
  city: string | null
  county: string | null
  zip: string | null
  bank: string | null
  account: string | null
  remarks: string | null
  updateTime: string | null
}

/** 保存时信用代码只读，仍随请求带上供后端比对 */
export interface ProfileSavePayload {
  orgName: string
  creditCode?: string | null
  enName?: string | null
  contactName?: string | null
  contactPhone?: string | null
  email?: string | null
  fax?: string | null
  web?: string | null
  regAddr?: string | null
  addr?: string | null
  pro?: string | null
  city?: string | null
  county?: string | null
  zip?: string | null
  bank?: string | null
  account?: string | null
  remarks?: string | null
}

export const enterpriseOrgApi = {
  getProfile: () => client.request<EnterpriseOrgProfile>('/enterprise/org/profile'),
  saveProfile: (payload: ProfileSavePayload) =>
    client.request<EnterpriseOrgProfile>('/enterprise/org/profile', {
      method: 'PUT',
      body: JSON.stringify(payload)
    })
}

/* ---------------- 产品类别 ---------------- */

export interface ProductCategory {
  id: number | string
  orgId: number | string
  parentId: number | string
  categoryCode?: string | null
  categoryName: string
  level: number
  sort: number
  status?: string
  remark?: string | null
  productCount: number
  leaf: boolean
  children: ProductCategory[]
}

export interface ProductCategoryOption {
  id: number | string
  parentId: number | string
  categoryCode?: string | null
  categoryName: string
  level: number
  leaf: boolean
}

export const enterpriseProductCategoryApi = {
  tree: () => client.request<ProductCategory[]>('/enterprise/product/category/tree'),
  list: () => client.request<ProductCategory[]>('/enterprise/product/category/list'),
  options: () => client.request<ProductCategoryOption[]>('/enterprise/product/category/options'),
  detail: (id: number | string) =>
    client.request<ProductCategory>(`/enterprise/product/category/${id}`)
}

/* ---------------- 产品信息 ---------------- */

export interface Product {
  id: number | string
  categoryId: number | string | null
  categoryName: string | null
  categoryPath: string | null
  sampleName: string
  cate1: string | null
  cate2: string | null
  cate3: string | null
  cate4: string | null
  qualityGrade: string | null
  spotPackType: string | null
  sampleSpeci: string | null
  sampleAmountUnit: string | null
  sampleShape: string | null
  sampleSaveWay: string | null
  sampleType: string | null
  sampleSource: string | null
  needAptitude: string | null
  productComName: string | null
  productLinker: string | null
  productPhone: string | null
  productBusiNum: string | null
  productComProvince: string | null
  productComCity: string | null
  productComRegion: string | null
  productComAddress: string | null
  productPostcode: string | null
  spotedComTown: string | null
  customerName: string | null
  attachmentCount: number
  createTime: string | null
  updateTime: string | null
}

export interface ProductQuery {
  pageNum?: number
  pageSize?: number
  keyword?: string
  categoryId?: number | string | null
  includeSubCategory?: boolean
}

export interface ProductSavePayload {
  id?: number | string
  sampleName: string
  categoryId?: number | string | null
  qualityGrade?: string | null
  spotPackType?: string | null
  sampleSpeci?: string | null
  sampleAmountUnit?: string | null
  sampleShape?: string | null
  sampleSaveWay?: string | null
  sampleType?: string | null
  sampleSource?: string | null
  needAptitude?: string | null
  productComName?: string | null
  productLinker?: string | null
  productPhone?: string | null
  productBusiNum?: string | null
  productComProvince?: string | null
  productComCity?: string | null
  productComRegion?: string | null
  productComAddress?: string | null
  productPostcode?: string | null
  spotedComTown?: string | null
  customerName?: string | null
}

export interface ProductStats {
  total: number
  categorized: number
  withManufacturer: number
  attachmentTotal: number
}

export interface ProductOptions {
  categories: ProductCategoryOption[]
  orgName: string | null
}

export const enterpriseProductApi = {
  page: (query: ProductQuery) =>
    client.request<{ total: number; list: Product[] }>(
      `/enterprise/product/page${queryString(query)}`
    ),
  stats: () => client.request<ProductStats>('/enterprise/product/stats'),
  options: () => client.request<ProductOptions>('/enterprise/product/options'),
  detail: (id: number | string) => client.request<Product>(`/enterprise/product/${id}`),
  create: (payload: ProductSavePayload) =>
    client.request<number | string>('/enterprise/product', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  update: (payload: ProductSavePayload) =>
    client.request<void>('/enterprise/product', {
      method: 'PUT',
      body: JSON.stringify(payload)
    }),
  remove: (id: number | string) =>
    client.request<void>(`/enterprise/product/${id}`, { method: 'DELETE' })
}

/* ---------------- 产品附件 ---------------- */

export interface ProductAttachment {
  id: number | string
  productId: number | string
  fileId: number | string
  fileType: 'image' | 'manual' | 'certificate' | 'other' | string
  originalName: string | null
  fileName: string | null
  fileSize: number | null
  mime: string | null
  remark: string | null
  createBy: string | null
  createTime: string | null
}

export const enterpriseProductAttachmentApi = {
  list: (productId: number | string) =>
    client.request<ProductAttachment[]>(`/enterprise/product/${productId}/attachment/list`),
  upload: (productId: number | string, file: File, fileType: string, remark?: string | null) => {
    const form = new FormData()
    form.append('file', file)
    form.append('fileType', fileType)
    if (remark) form.append('remark', remark)
    return client.request<ProductAttachment>(`/enterprise/product/${productId}/attachment`, {
      method: 'POST',
      body: form
    })
  },
  download: (productId: number | string, id: number | string, fileName?: string | null) =>
    client.download(
      `/enterprise/product/${productId}/attachment/${id}/download`,
      fileName || 'attachment'
    ),
  remove: (productId: number | string, id: number | string) =>
    client.request<void>(`/enterprise/product/${productId}/attachment/${id}`, {
      method: 'DELETE'
    })
}

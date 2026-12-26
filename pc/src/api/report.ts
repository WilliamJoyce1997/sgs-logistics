/**
 * 企业端网上报检接口：计量业务草稿、提交、详情与检测项目。
 */
import { createHttpClient } from './http'

const client = createHttpClient('sgs-enterprise-token')

export interface ReportPageItem {
  projectId: number | string
  projectNo: string | null
  companyName: string | null
  certOrgName: string | null
  projectTime: string | null
  itemCount: number
  status: string
  statusText: string
  paymentStatus: string | null
  businessUserName: string | null
  returnReason: string | null
  cancelReason: string | null
  createTime: string | null
}

export interface ReportDetail {
  projectId: number | string
  projectNo: string | null
  status: string
  statusText: string
  paymentStatus: string | null
  businessUserName: string | null
  returnReason: string | null
  cancelReason: string | null
  company: string | null
  contact: string | null
  phone: string | null
  email: string | null
  projectType: string | null
  certOrgName: string | null
  certOrgAddress: string | null
  deliveryMethod: string | null
  projectTime: string | null
  planDate: string | null
  sampleReceiveDate: string | null
  backMethod: string | null
  mailAddress: string | null
  mailContact: string | null
  mailPhone: string | null
  mailMethod: string | null
  mailFee: number | null
  otherRequirements: string | null
  remark: string | null
  createTime: string | null
  createName: string | null
}

export interface ReportSample {
  sampleId: number | string | null
  deviceId: number | string | null
  sortOrder: number | null
  serviceType: string | null
  standItemId: number | string | null
  sampleName: string
  modelSpec: string
  factoryNumber: string
  suitCount: number | null
  manufacturer: string | null
  suitPieceCount: string | null
  sampleRealName: string | null
  deviceNo: string | null
  testParam: string | null
  calibrationRequire: string | null
  planDate: string | null
  isUrgent: number | null
  isStro: number | null
  isDualNo: number | null
  sampleFace: string | null
  accessoryInfo: string | null
  powerTypes: string | null
  certCount: string | null
  remake: string | null
  transferNumber: string | null
}

export interface ReportSamplePayload {
  deviceId?: number | string | null
  sampleId?: number | string | null
  sortOrder?: number | null
  serviceType?: string | null
  sampleName: string
  modelSpec: string
  factoryNumber: string
  suitCount?: number | null
  manufacturer?: string | null
  suitPieceCount?: string | null
  sampleRealName?: string | null
  deviceNo?: string | null
  isStro?: boolean
  isUrgent?: boolean
  isDualNo?: boolean
  testParam?: string | null
  calibrationRequire?: string | null
  planDate?: string | null
  sampleFace?: string | null
  accessoryInfo?: string | null
  powerTypes?: string | null
  certCount?: string | null
  subArea?: string | null
  remake?: string | null
  standItemId?: number | string | null
}

export interface ReportSavePayload {
  demoQuote?: import("./demo").QuoteHandoff
  projectId?: number | string | null
  contact: string
  phone: string
  email?: string | null
  certOrgName: string
  certOrgAddress?: string | null
  deliveryMethod: string
  projectTime: string
  planDate?: string | null
  backMethod?: string | null
  mailAddress?: string | null
  mailContact?: string | null
  mailPhone?: string | null
  remark?: string | null
  /** 客户签名图（base64 dataURL），来自签名管理 */
  customerSign?: string | null
  samples: ReportSamplePayload[]
}

export interface ReportFormOptions {
  companyId: number | string
  companyName: string
  contact: string | null
  phone: string | null
  email: string | null
  address: string | null
  certOrgName: string
  certOrgAddress: string | null
  projectTime: string
}

export interface StandItem {
  id: number | string
  standItemName: string
  standItemCode: string | null
  price: number | null
  methodName: string | null
  methodShort: string | null
  itemWay: string | null
}

export interface ReportQuery {
  pageNum?: number
  pageSize?: number
  status?: string
  keyword?: string
}

function queryString(params: object) {
  const search = new URLSearchParams()
  Object.entries(params as Record<string, unknown>).forEach(([key, value]) => {
    if (value === null || value === undefined || value === '') return
    search.append(key, String(value))
  })
  const text = search.toString()
  return text ? `?${text}` : ''
}

export const enterpriseReportApi = {
  page: (query: ReportQuery) =>
    client.request<{ total: number; list: ReportPageItem[] }>(
      `/enterprise/report/meter/page${queryString(query)}`
    ),
  options: () => client.request<ReportFormOptions>('/enterprise/report/meter/options'),
  detail: (id: number | string) =>
    client.request<ReportDetail>(`/enterprise/report/meter/${id}`),
  samples: (id: number | string) =>
    client.request<ReportSample[]>(`/enterprise/report/meter/${id}/samples`),
  standItems: (query: { name?: string; pageNo?: number; pageSize?: number }) =>
    client.request<{ total: number; list: StandItem[] }>(
      `/enterprise/report/meter/stand-items${queryString(query)}`
    ),
  save: (payload: ReportSavePayload) =>
    client.request<ReportDetail>('/enterprise/report/meter', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  update: (payload: ReportSavePayload) =>
    client.request<ReportDetail>('/enterprise/report/meter', {
      method: 'PUT',
      body: JSON.stringify(payload)
    }),
  createNow: (payload: ReportSavePayload) =>
    client.request<ReportDetail>('/enterprise/report/meter/create', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  submit: (id: number | string) =>
    client.request<void>(`/enterprise/report/meter/${id}/submit`, { method: 'POST' }),
  remove: (ids: (number | string)[]) =>
    client.request<void>(`/enterprise/report/meter/${ids.join(',')}`, { method: 'DELETE' })
}

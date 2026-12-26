/**
 * 企业端质检业务接口：LIMS 委托样品登记、子样品与检测项目。
 */
import { createHttpClient } from './http'

const client = createHttpClient('sgs-enterprise-token')

export interface QualityPageItem {
  sampleId: number | string
  sampleNo: string | null
  sampleName: string | null
  projectId: number | string | null
  projectNo: string | null
  entrustName: string | null
  sampleStatus: string | null
  sampleStatusText: string
  receiveDate: string | null
  reportNo: string | null
  testMoney: number | string | null
  sampleBatchNo: string | null
  productId: number | string | null
  productName: string | null
  testCount: number
}

export interface QualityDetail extends QualityPageItem {
  sampleSpeci: string | null
  spotPackType: string | null
  spotPackTypeText: string | null
  sampleShape: string | null
  sampleShapeText: string | null
  sampleSaveWay: string | null
  sampleSaveWayText: string | null
  sampleRegistAmount: string | null
  sampleAmountUnit: string | null
  presampleAmount: string | null
  qualityGrade: string | null
  cate1: string | null
  cate2: string | null
  cate3: string | null
  cate4: string | null
  productComName: string | null
  productLinker: string | null
  productPhone: string | null
  productBusiNum: string | null
  productComProvince: string | null
  productComCity: string | null
  productComRegion: string | null
  productComAddress: string | null
  productPostcode: string | null
  productDate: string | null
  productDeal: string | null
  productDealText: string | null
  sampleUrgent: string | null
  sampleUrgentText: string | null
}

export interface QualityTest {
  testId: number | string
  itemId: number | string | null
  itemName: string | null
  testRule: string | null
  testValueUnit: string | null
  state: string | null
  scUid: string | null
  scName: string | null
  scNo: string | null
  orderNum: string | null
}

export interface QualityChild {
  scUid: string
  scName: string | null
  scNo: string | null
  tests: QualityTest[]
}

export interface QualityCatalogItem {
  itemId: number | string
  itemName: string | null
  busiType: string | null
  methodId: number | string | null
  methodShort: string | null
  limitType: string | null
  limit: string | null
  unit: string | null
}

export interface QualityOption {
  value: string
  label: string
}

export interface QualityFormOptions {
  companyName: string
  entrustEmail: string
  signDate: string
  entrustLinkName: string | null
  entrustLinkPhone: string | null
  entrustStreet: string | null
  entrustProvince: string | null
  entrustCity: string | null
  entrustRegion: string | null
  entrustPostcode: string | null
  productDeals: QualityOption[]
  statusOptions: QualityOption[]
}

export interface QualityBusiOption {
  busiId: number | string
  busiName: string
}

export interface QualityProduct {
  productId: number | string
  productName: string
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
  productComProvince: string | null
  productComCity: string | null
  productComRegion: string | null
  productComAddress: string | null
  productLinker: string | null
  productPhone: string | null
  productBusiNum: string | null
  productPostcode: string | null
  productDate?: string | null
  customerName: string | null
}

export interface QualitySubmitPayload {
  demoQuote?: import("./demo").QuoteHandoff
  project: {
    entrustName: string
    entrustEmail: string
    projectName: string
    busiId: number | string
    signDate: string
    entrustLinkName?: string | null
    entrustLinkPhone?: string | null
    entrustStreet?: string | null
    entrustProvince?: string | null
    entrustCity?: string | null
    entrustRegion?: string | null
    entrustPostcode?: string | null
    reportLan?: string | null
    reportGet?: string | null
    mailAddress?: string | null
    mailProvince?: string | null
    mailCity?: string | null
    mailRegion?: string | null
    mailContact?: string | null
    mailPhone?: string | null
    remark?: string | null
  }
  sample: {
    sampleName: string
    spotPackType: string
    sampleSpeci: string
    sampleRegistAmount: number | null
    sampleAmountUnit: string
    sampleShape: string
    sampleSaveWay: string
    cate1?: string | null
    cate2?: string | null
    cate3?: string | null
    cate4?: string | null
    presampleAmount?: number | null
    qualityGrade?: string | null
    productLinker?: string | null
    productPhone?: string | null
    productBusiNum?: string | null
    productComProvince?: string | null
    productComCity?: string | null
    productComRegion?: string | null
    productComAddress?: string | null
    productPostcode?: string | null
    productDate?: string | null
    productDeal?: string | null
    reportTemplate?: number | null
    sampleUrgent?: number | null
    sampleBatchNo?: string | null
    productComName?: string | null
    remark?: string | null
  }
  productId?: number | string | null
  groups: { scName: string | null; scRemark?: string | null; itemIds: (number | string)[] }[]
}

export interface QualitySubmitResult {
  sampleId: number | string
  sampleNo: string
  projectId: number | string | null
  projectNo: string | null
  warnings: string[]
}

export interface QualityQuery {
  pageNum?: number
  pageSize?: number
  sampleNo?: string
  sampleName?: string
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

export const enterpriseQualityApi = {
  page: (query: QualityQuery) =>
    client.request<{ total: number; list: QualityPageItem[] }>(
      `/enterprise/report/quality/page${queryString(query)}`
    ),
  options: () => client.request<QualityFormOptions>('/enterprise/report/quality/options'),
  busiOptions: () => client.request<QualityBusiOption[]>('/enterprise/report/quality/busi-options'),
  products: (keyword?: string) =>
    client.request<QualityProduct[]>(
      `/enterprise/report/quality/products${queryString({ keyword })}`
    ),
  catalog: (query: { busiType?: string; itemName?: string; pageNo?: number; pageSize?: number }) =>
    client.request<{ total: number; list: QualityCatalogItem[] }>(
      `/enterprise/report/quality/tests/catalog${queryString(query)}`
    ),
  detail: (sampleId: number | string) =>
    client.request<QualityDetail>(`/enterprise/report/quality/${sampleId}`),
  tests: (sampleId: number | string) =>
    client.request<QualityTest[]>(`/enterprise/report/quality/${sampleId}/tests`),
  submit: (payload: QualitySubmitPayload) =>
    client.request<QualitySubmitResult>('/enterprise/report/quality/submit', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  createTest: (sampleId: number | string, payload: { itemId: number | string; scUid?: string | null }) =>
    client.request<QualityTest[]>(`/enterprise/report/quality/${sampleId}/tests`, {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  deleteTest: (sampleId: number | string, testId: number | string) =>
    client.request<QualityTest[]>(`/enterprise/report/quality/${sampleId}/tests/${testId}`, {
      method: 'DELETE'
    }),
  createChild: (sampleId: number | string, payload: { scName: string; scRemark?: string | null }) =>
    client.request<QualityChild>(`/enterprise/report/quality/${sampleId}/children`, {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  deleteChild: (sampleId: number | string, scUid: string) =>
    client.request<void>(`/enterprise/report/quality/${sampleId}/children/${encodeURIComponent(scUid)}`, {
      method: 'DELETE'
    })
}

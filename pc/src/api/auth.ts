/**
 * 门户会员认证接口：短信验证码、登录、注册、当前用户与退出。
 */
import { request } from './http'

export type MemberUserType = 'enterprise' | 'individual'

export interface MemberUser {
  id: number
  name: string
  phone: string
  email?: string | null
  company?: string | null
  creditCode?: string | null
  level: string
  userType: string
  orgId?: number | null
}

export interface MemberLoginResult {
  token: string
  tokenName: string
  user: MemberUser
}

export interface SmsCodeResult {
  expireSeconds: number
  devCode?: string | null
}

/** 注册页单位下拉选项，来自对方客户表 CUST */
export interface UnitOption {
  registered?: boolean
  name: string
  creditCode: string
  regAddress?: string | null
  address?: string | null
  pro?: string | null
  city?: string | null
  county?: string | null
}

export interface RegisterPayload {
  accountType: MemberUserType
  name: string
  phone: string
  code: string
  password: string
  unitName?: string
  /** 统一社会信用代码，写入对方客户表 CUST.CREDIT_LEVEL */
  creditCode?: string
  /** 以下为企业会员可选信息，对应 CUST.EMAIL / REG_ADDR / ADDR / CUSTOMER_TYPE */
  email?: string
  regAddress?: string
  address?: string
  customerType?: '1' | '2' | '3'
  /** 企业所在省/市/县，对应 CUST.PRO / CITY / COUNTY */
  pro?: string
  city?: string
  county?: string
}

export const memberAuthApi = {
  searchUnits: (keyword: string) =>
    request<UnitOption[]>(`/public/member/auth/units?keyword=${encodeURIComponent(keyword)}`),
  sendCode: (phone: string, scene: 'login' | 'register') =>
    request<SmsCodeResult>('/public/member/auth/sms-code', {
      method: 'POST',
      body: JSON.stringify({ phone, scene })
    }),
  login: (account: string, password: string) =>
    request<MemberLoginResult>('/public/member/auth/login', {
      method: 'POST',
      body: JSON.stringify({ account, password })
    }),
  smsLogin: (phone: string, code: string) =>
    request<MemberLoginResult>('/public/member/auth/sms-login', {
      method: 'POST',
      body: JSON.stringify({ phone, code })
    }),
  register: (payload: RegisterPayload) =>
    request<MemberLoginResult>('/public/member/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  me: () => request<MemberUser>('/public/member/auth/me'),
  logout: () => request<void>('/public/member/auth/logout', { method: 'POST' })
}

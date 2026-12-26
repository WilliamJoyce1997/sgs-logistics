export interface PageResult<T> {
  total: number
  list: T[]
}

export interface UserInfo {
  userId: number
  username: string
  nickname?: string
  avatar?: string
  platform: string
  orgId?: number
  orgName?: string
  userType: string
  deptName?: string
  roles: string[]
  permissions: string[]
  mfaBound: boolean
  mfaEnabled?: boolean
  passwordExpired: boolean
  lastLoginTime?: string
  lastLoginIp?: string
}

export interface RouterVO {
  id: number
  name: string
  path: string
  component?: string
  menuType: string
  meta: {
    title: string
    icon?: string
    hidden?: boolean
    perms?: string
  }
  children?: RouterVO[]
}

export interface CaptchaVO {
  uuid: string
  image: string
}

export interface LoginVO {
  token?: string
  tokenName?: string
  mfaRequired: boolean
  ticket?: string
  passwordExpired: boolean
}

export interface MfaSecretVO {
  secret: string
  otpauth: string
}

export interface RecoveryCodesVO {
  codes: string[]
  remaining: number
}

export interface RecoveryStatusVO {
  remaining: number
}

export interface AuditVerifyVO {
  total: number
  valid: boolean
  brokenId?: number
  message: string
}

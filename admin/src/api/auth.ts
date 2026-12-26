import { get, post, put } from './http'
import type { CaptchaVO, LoginVO, MfaSecretVO, RecoveryCodesVO, RecoveryStatusVO, RouterVO, UserInfo } from '@/types'

export const getCaptcha = () => get<CaptchaVO>('/admin/auth/captcha')

export const login = (data: { username: string; password: string; captchaUuid?: string; captchaCode?: string }) =>
  post<LoginVO>('/admin/auth/login', data)

export const mfaVerify = (data: { ticket: string; code: string }) =>
  post<LoginVO>('/admin/auth/mfa/verify', data)

export const recoveryLogin = (data: { ticket: string; code: string }) =>
  post<LoginVO>('/admin/auth/mfa/recovery', data)

export const generateRecoveryCodes = (password: string, code?: string) =>
  post<RecoveryCodesVO>('/admin/auth/mfa/recovery/generate', { password, code })

export const getRecoveryStatus = () => get<RecoveryStatusVO>('/admin/auth/mfa/recovery/status')

export const logout = () => post<void>('/admin/auth/logout')

export const getMe = () => get<UserInfo>('/admin/auth/me')

export const getRouters = () => get<RouterVO[]>('/admin/auth/routers')

export const getMfaSecret = () => get<MfaSecretVO>('/admin/auth/mfa/secret')

export const bindMfa = (code: string) => post<void>('/admin/auth/mfa/bind', { code })

export const unbindMfa = (password: string, code: string) =>
  post<void>('/admin/auth/mfa/unbind', { password, code })

export const changePassword = (oldPassword: string, newPassword: string) =>
  put<void>('/admin/auth/password', { oldPassword, newPassword })

import { del, get, post, put } from './http'
import type { PageResult } from '@/types'

export interface SortItem {
  id: number
  sort: number
}

export type MegaScope = 'service' | 'industry' | 'resource'

export interface PortalNavNode {
  id: number
  parentId: number
  menuType: string
  label: string
  href?: string
  megaSource?: string
  hot?: string
  linkTarget?: string
  sort: number
  visible?: string
  status?: string
  remark?: string
  children: PortalNavNode[]
}

export interface PortalMegaLink {
  id: number
  sectionId: number
  label: string
  href?: string
  hot?: string
  sort: number
  status: string
}

export interface PortalMegaSection {
  id: number
  categoryId: number
  title: string
  sort: number
  status: string
  links: PortalMegaLink[]
}

export interface PortalMegaPromo {
  id: number
  categoryId: number
  kicker?: string
  title?: string
  description?: string
  image?: string
  href?: string
  sort: number
  status: string
}

export interface PortalMegaCategory {
  id: number
  scopeType: string
  name: string
  href?: string
  sort: number
  status: string
  remark?: string
  sections: PortalMegaSection[]
  promos: PortalMegaPromo[]
}

export interface PortalBanner {
  id: number
  bannerPosition: string
  kicker?: string
  title?: string
  titleAccent?: string
  subTitle?: string
  ctaText?: string
  image?: string
  href?: string
  sort: number
  status: string
  startTime?: string
  endTime?: string
  remark?: string
}

export interface PortalPageBlock {
  id: number
  pageKey: string
  blockKey: string
  blockTitle?: string
  content: unknown
  sort: number
  status: string
  remark?: string
}

export interface PortalAboutProfile {
  id?: number
  pageTitle?: string
  pageSubtitle?: string
  introHtml?: string
  quoteText?: string
  quoteAuthor?: string
  quoteTitle?: string
  quoteImage?: string
  videoSource?: string
  videoUrl?: string
  videoProvider?: string
  videoId?: string
  videoCover?: string
  serviceMode?: string
  industryMode?: string
  status?: string
  remark?: string
}

export interface PortalAboutStat {
  id: number
  statValue?: string
  statLabel?: string
  sort: number
  status: string
}

export interface PortalAboutLink {
  id: number
  groupCode?: string
  label?: string
  href?: string
  sort: number
  status: string
}

export interface PortalAbout {
  profile: PortalAboutProfile | null
  stats: PortalAboutStat[]
  links: PortalAboutLink[]
}

export const portalNavApi = {
  list: () => get<PortalNavNode[]>('/admin/portal/nav'),
  create: (data: Record<string, unknown>) => post<number>('/admin/portal/nav', data),
  update: (data: Record<string, unknown>) => put<void>('/admin/portal/nav', data),
  remove: (id: number) => del<void>(`/admin/portal/nav/${id}`),
  sort: (items: SortItem[]) => put<void>('/admin/portal/nav/sort', { items })
}

export const portalMegaApi = {
  list: (scope: MegaScope) => get<PortalMegaCategory[]>('/admin/portal/mega', { scope }),
  createCategory: (data: Record<string, unknown>) => post<number>('/admin/portal/mega/category', data),
  updateCategory: (data: Record<string, unknown>) => put<void>('/admin/portal/mega/category', data),
  removeCategory: (id: number) => del<void>(`/admin/portal/mega/category/${id}`),
  createSection: (data: Record<string, unknown>) => post<number>('/admin/portal/mega/section', data),
  updateSection: (data: Record<string, unknown>) => put<void>('/admin/portal/mega/section', data),
  removeSection: (id: number) => del<void>(`/admin/portal/mega/section/${id}`),
  createLink: (data: Record<string, unknown>) => post<number>('/admin/portal/mega/link', data),
  updateLink: (data: Record<string, unknown>) => put<void>('/admin/portal/mega/link', data),
  removeLink: (id: number) => del<void>(`/admin/portal/mega/link/${id}`),
  createPromo: (data: Record<string, unknown>) => post<number>('/admin/portal/mega/promo', data),
  updatePromo: (data: Record<string, unknown>) => put<void>('/admin/portal/mega/promo', data),
  removePromo: (id: number) => del<void>(`/admin/portal/mega/promo/${id}`),
  sort: (type: 'category' | 'section' | 'link' | 'promo', items: SortItem[]) =>
    put<void>('/admin/portal/mega/sort', { type, items })
}

export const portalBannerApi = {
  list: (position?: string) => get<PortalBanner[]>('/admin/portal/banner', { position }),
  create: (data: Record<string, unknown>) => post<number>('/admin/portal/banner', data),
  update: (data: Record<string, unknown>) => put<void>('/admin/portal/banner', data),
  remove: (id: number) => del<void>(`/admin/portal/banner/${id}`),
  sort: (items: SortItem[]) => put<void>('/admin/portal/banner/sort', { items })
}

export const portalPageApi = {
  blocks: (pageKey: string) => get<PortalPageBlock[]>(`/admin/portal/page/${pageKey}`),
  save: (data: Record<string, unknown>) => put<void>('/admin/portal/page', data)
}

export interface PortalOperLog {
  id: number
  userId?: number | null
  username?: string | null
  realName?: string | null
  userType?: string | null
  orgId?: number | null
  orgName?: string | null
  module?: string | null
  action?: string | null
  requestUri?: string | null
  requestMethod?: string | null
  status: string
  errorMsg?: string | null
  costTime?: number | null
  operIp?: string | null
  userAgent?: string | null
  operTime: string
}

export const portalLogApi = {
  page: (params: Record<string, unknown>) =>
    get<PageResult<PortalOperLog>>('/admin/portal/log/page', params)
}

export const portalAboutApi = {
  detail: () => get<PortalAbout>('/admin/portal/about'),
  saveProfile: (data: Record<string, unknown>) => put<void>('/admin/portal/about/profile', data),
  createStat: (data: Record<string, unknown>) => post<number>('/admin/portal/about/stat', data),
  updateStat: (data: Record<string, unknown>) => put<void>('/admin/portal/about/stat', data),
  removeStat: (id: number) => del<void>(`/admin/portal/about/stat/${id}`),
  createLink: (data: Record<string, unknown>) => post<number>('/admin/portal/about/link', data),
  updateLink: (data: Record<string, unknown>) => put<void>('/admin/portal/about/link', data),
  removeLink: (id: number) => del<void>(`/admin/portal/about/link/${id}`),
  sort: (type: 'stat' | 'link', items: SortItem[]) => put<void>('/admin/portal/about/sort', { type, items })
}

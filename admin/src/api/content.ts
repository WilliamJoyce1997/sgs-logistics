import { del, get, post, put } from './http'
import type { PageResult } from '@/types'

export interface ContentCategory {
  id: number
  channel: string
  parentId: number
  categoryName: string
  sort: number
  status: string
  remark?: string
  children?: ContentCategory[]
}

export interface ContentArticle {
  publicationSource?: string
  miniVisible?: boolean
  attachments?: {id:string;name:string;body:string}[]
  id: number
  channel: string
  categoryId?: number
  categoryName?: string
  title: string
  summary?: string
  cover?: string
  tags?: string
  author?: string
  sourceName?: string
  content?: string
  readMinutes?: number
  topFlag?: string
  guestVisible?: string
  status: string
  publishTime?: string
  sort?: number
  viewCount?: number
  securityLevel?: string
  remark?: string
}

export interface ContentDownload {
  id: number
  title: string
  categoryName?: string
  fileFormat?: string
  fileSize?: string
  fileId?: number
  fileUrl?: string
  versionNo?: string
  description?: string
  downloadCount?: number
  guestVisible?: string
  status: string
  sort?: number
  updateTime?: string
}

export interface ContentResourceItem {
  id: number
  itemType: string
  title: string
  description?: string
  cover?: string
  linkUrl?: string
  startTime?: string
  endTime?: string
  city?: string
  tagText?: string
  sort?: number
  guestVisible?: string
  status: string
}

export interface MediaProbeResult {
  available: boolean
  httpStatus?: number
  contentType?: string
  contentLength?: number
  elapsedMs?: number
  message: string
}

export interface ContentLesson {
  id: number
  courseId: number
  chapterId?: number
  lessonTitle: string
  lessonType: string
  durationSeconds?: number
  videoSource: string
  videoProvider?: string
  videoId?: string
  playUrl?: string
  embedUrl?: string
  playerType: string
  freePreview?: string
  videoFileId?: number
  videoStatus?: string
  sort?: number
  status?: string
}

export interface ContentChapter {
  id: number
  courseId: number
  chapterTitle: string
  sort?: number
  status?: string
  lessons?: ContentLesson[]
}

export interface ContentCourse {
  id: number
  courseCode?: string
  title: string
  subTitle?: string
  categoryName?: string
  levelLabel?: string
  formatLabel?: string
  durationMinutes?: number
  cover?: string
  intro?: string
  price?: number
  isFree?: string
  lecturerId?: number
  lecturerName?: string
  guestVisible?: string
  status: string
  sort?: number
  publishTime?: string
  chapters?: ContentChapter[]
  lessons?: ContentLesson[]
}

export interface ContentLecturer {
  id: number
  lecturerName: string
  avatar?: string
  titleText?: string
  orgName?: string
  bio?: string
  expertise?: string
  sort?: number
  status?: string
}

export interface ContentSchedule {
  id: number
  title: string
  courseId?: number
  scheduleType: string
  city?: string
  startTime?: string
  endTime?: string
  capacity?: number
  signupDeadline?: string
  replayUrl?: string
  status: string
  sort?: number
}

export interface ContentProductOption {
  id?: number
  groupName?: string
  optionLabel: string
  price?: number
  checkedDefault?: string
  sort?: number
  status?: string
}

export interface ContentProductPackageItem {
  id?: number
  standItemId: number | string | string
  standItemName: string
  standItemCode?: string
  sopId?: number | string
  sopName?: string
  price?: number
  sort?: number
}

export interface ContentProductPackage {
  standardId?: string
  version?: string
  id?: number
  packageName: string
  discountRate?: number
  originalPrice?: number
  salePrice?: number
  checkedDefault?: string
  sort?: number
  status?: string
  items: ContentProductPackageItem[]
}

export interface ContentStandItem {
  id: number | string
  standItemName: string
  standItemCode?: string
  itemType?: string
  price?: number
  methodShort?: string
  sopId?: number | string
  testId?: number | string
  sopName?: string
}

export interface ContentProduct {
  inspectionIds?: string[]
  id: number
  productCode?: string
  productName: string
  categoryId?: number
  categoryName?: string
  description?: string
  price?: number
  unit?: string
  salesText?: string
  badge?: string
  cover?: string
  detailHtml?: string
  status: string
  sort?: number
  sourceType?: string
  externalId?: string
  externalVersion?: string
  syncStatus?: string
  syncTime?: string
  options?: ContentProductOption[]
  packages?: ContentProductPackage[]
}

export interface ContentServiceItem {
  id: number
  groupId: number
  itemName: string
  itemDesc?: string
  hot?: string
  image?: string
  sort?: number
  status?: string
}

export interface ContentServiceGroup {
  id: number
  pageKey: string
  groupTitle: string
  groupDesc?: string
  sort?: number
  status?: string
  items?: ContentServiceItem[]
}

export interface ContentServiceBlock {
  id: number
  pageKey: string
  blockType: string
  content?: unknown
  sort?: number
  status?: string
}

export interface ContentServicePage {
  id: number
  pageKey: string
  kicker?: string
  pageTitle?: string
  description?: string
  badge?: string
  image?: string
  stats?: Array<Record<string, unknown>>
  showCourses?: string
  status?: string
  groups?: ContentServiceGroup[]
  blocks?: ContentServiceBlock[]
}

export const contentCategoryApi = {
  tree: (channel: string) => get<ContentCategory[]>('/admin/content/category', { channel }),
  create: (data: Record<string, unknown>) => post<number>('/admin/content/category', data),
  update: (data: Record<string, unknown>) => put<void>('/admin/content/category', data),
  remove: (id: number) => del<void>(`/admin/content/category/${id}`)
}

export const contentArticleApi = {
  page: (channel: string, params: Record<string, unknown>) =>
    get<PageResult<ContentArticle>>(`/admin/content/${channel}/page`, params),
  detail: (channel: string, id: number) => get<ContentArticle>(`/admin/content/${channel}/${id}`),
  create: (channel: string, data: Record<string, unknown>) => post<number>(`/admin/content/${channel}`, data),
  update: (channel: string, data: Record<string, unknown>) => put<void>(`/admin/content/${channel}`, data),
  remove: (channel: string, id: number) => del<void>(`/admin/content/${channel}/${id}`),
  changeStatus: (channel: string, id: number, status: string) =>
    put<void>(`/admin/content/${channel}/${id}/status`, { status })
}

export const contentDownloadApi = {
  page: (params: Record<string, unknown>) => get<PageResult<ContentDownload>>('/admin/content/download/page', params),
  create: (data: Record<string, unknown>) => post<number>('/admin/content/download', data),
  update: (data: Record<string, unknown>) => put<void>('/admin/content/download', data),
  remove: (id: number) => del<void>(`/admin/content/download/${id}`),
  changeStatus: (id: number, status: string) => put<void>(`/admin/content/download/${id}/status`, { status })
}

export const contentResourceApi = {
  list: (params: Record<string, unknown>) => get<ContentResourceItem[]>('/admin/content/resource', params),
  create: (data: Record<string, unknown>) => post<number>('/admin/content/resource', data),
  update: (data: Record<string, unknown>) => put<void>('/admin/content/resource', data),
  remove: (id: number) => del<void>(`/admin/content/resource/${id}`),
  changeStatus: (id: number, status: string) => put<void>(`/admin/content/resource/${id}/status`, { status })
}

export const contentCourseApi = {
  page: (params: Record<string, unknown>) => get<PageResult<ContentCourse>>('/admin/content/course/page', params),
  detail: (id: number) => get<ContentCourse>(`/admin/content/course/${id}`),
  create: (data: Record<string, unknown>) => post<number>('/admin/content/course', data),
  update: (data: Record<string, unknown>) => put<void>('/admin/content/course', data),
  remove: (id: number) => del<void>(`/admin/content/course/${id}`),
  changeStatus: (id: number, status: string) => put<void>(`/admin/content/course/${id}/status`, { status }),
  chapters: (id: number) => get<ContentChapter[]>(`/admin/content/course/${id}/chapter`),
  createChapter: (data: Record<string, unknown>) => post<number>('/admin/content/course/chapter', data),
  updateChapter: (data: Record<string, unknown>) => put<void>('/admin/content/course/chapter', data),
  removeChapter: (id: number) => del<void>(`/admin/content/course/chapter/${id}`),
  createLesson: (data: Record<string, unknown>) => post<number>('/admin/content/course/lesson', data),
  probeLesson: (data: { playUrl?: string; embedUrl?: string; playerType?: string }) =>
    post<MediaProbeResult>('/admin/content/course/lesson/probe', data),
  updateLesson: (data: Record<string, unknown>) => put<void>('/admin/content/course/lesson', data),
  removeLesson: (id: number) => del<void>(`/admin/content/course/lesson/${id}`),
  lecturers: () => get<ContentLecturer[]>('/admin/content/course/lecturer'),
  createLecturer: (data: Record<string, unknown>) => post<number>('/admin/content/course/lecturer', data),
  updateLecturer: (data: Record<string, unknown>) => put<void>('/admin/content/course/lecturer', data),
  removeLecturer: (id: number) => del<void>(`/admin/content/course/lecturer/${id}`),
  schedules: (params: Record<string, unknown>) => get<ContentSchedule[]>('/admin/content/course/schedule', params),
  createSchedule: (data: Record<string, unknown>) => post<number>('/admin/content/course/schedule', data),
  updateSchedule: (data: Record<string, unknown>) => put<void>('/admin/content/course/schedule', data),
  removeSchedule: (id: number) => del<void>(`/admin/content/course/schedule/${id}`),
  changeScheduleStatus: (id: number, status: string) =>
    put<void>(`/admin/content/course/schedule/${id}/status`, { status })
}

export const contentProductApi = {
  page: (params: Record<string, unknown>) => get<PageResult<ContentProduct>>('/admin/content/product/page', params),
  detail: (id: number) => get<ContentProduct>(`/admin/content/product/${id}`),
  create: (data: Record<string, unknown>) => post<number>('/admin/content/product', data),
  update: (data: Record<string, unknown>) => put<void>('/admin/content/product', data),
  remove: (id: number) => del<void>(`/admin/content/product/${id}`),
  changeStatus: (id: number, status: string) => put<void>(`/admin/content/product/${id}/status`, { status }),
  limsStandItems: (params: Record<string, unknown>) =>
    get<PageResult<ContentStandItem>>('/admin/content/product/lims-stand-items', params)
}

export const contentServiceApi = {
  pages: () => get<ContentServicePage[]>('/admin/content/service'),
  detail: (pageKey: string) => get<ContentServicePage>(`/admin/content/service/${pageKey}`),
  savePage: (data: Record<string, unknown>) => put<number>('/admin/content/service/page', data),
  createGroup: (data: Record<string, unknown>) => post<number>('/admin/content/service/group', data),
  updateGroup: (data: Record<string, unknown>) => put<void>('/admin/content/service/group', data),
  removeGroup: (id: number) => del<void>(`/admin/content/service/group/${id}`),
  createItem: (data: Record<string, unknown>) => post<number>('/admin/content/service/item', data),
  updateItem: (data: Record<string, unknown>) => put<void>('/admin/content/service/item', data),
  removeItem: (id: number) => del<void>(`/admin/content/service/item/${id}`),
  createBlock: (data: Record<string, unknown>) => post<number>('/admin/content/service/block', data),
  updateBlock: (data: Record<string, unknown>) => put<void>('/admin/content/service/block', data),
  removeBlock: (id: number) => del<void>(`/admin/content/service/block/${id}`)
}

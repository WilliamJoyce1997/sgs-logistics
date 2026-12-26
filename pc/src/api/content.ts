/**
 * 门户内容公开接口：新闻、技术文章、资料、资源专区、课程、商品、服务目录。
 */
import { request } from './http'

export interface PageResult<T> {
  total: number
  list: T[]
}

export interface ApiArticle {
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
  status: string
  publishTime?: string
  viewCount?: number
}

export interface ApiCategory {
  id: number
  channel?: string
  parentId?: number
  categoryName: string
  sort?: number
  status?: string
  children?: ApiCategory[]
}

export interface ApiDownload {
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
}

export interface ApiResourceItem {
  id: number
  itemType: 'tool' | 'regulation' | 'standard' | 'event' | 'video'
  title: string
  description?: string
  cover?: string
  linkUrl?: string
  startTime?: string
  endTime?: string
  city?: string
  tagText?: string
}

export interface ApiLesson {
  id: number
  chapterId?: number
  lessonTitle: string
  lessonType: string
  durationSeconds?: number
  videoSource?: string
  playUrl?: string
  embedUrl?: string
  playerType?: string
  freePreview?: string
}

export interface ApiLessonPlay {
  id: number
  lessonTitle?: string
  playerType?: string
  playUrl?: string
  embedUrl?: string
  freePreview?: string
  locked: boolean
  message?: string
}

export interface ApiChapter {
  id: number
  chapterTitle: string
  lessons?: ApiLesson[]
}

export interface ApiCourse {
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
  lecturerName?: string
  lecturerTitle?: string
  lecturerAvatar?: string
  status: string
  publishTime?: string
  chapters?: ApiChapter[]
  lessons?: ApiLesson[]
}

export interface ApiProductOption {
  id: number
  groupName?: string
  optionLabel: string
  price?: number
  checkedDefault?: string
}

export interface ApiProductPackageItem {
  id?: number
  standItemId: number
  standItemName: string
  standItemCode?: string
  sopId?: number
  sopName?: string
  price?: number
}

export interface ApiProductStandItem {
  id: number
  standItemName: string
  standItemCode?: string
  price?: number
  sopId?: number
  sopName?: string
  testId?: number
}

export interface ApiProductPackage {
  standardId: string
  id?: number
  packageName: string
  discountRate?: number
  originalPrice?: number
  salePrice?: number
  checkedDefault?: string
  status?: string
  items?: ApiProductPackageItem[]
}

export interface ApiProduct {
  businessType?: string
  inspectionIds?: string[]
  id: number
  productCode?: string
  productName: string
  categoryName?: string
  description?: string
  price?: number
  unit?: string
  salesText?: string
  badge?: string
  cover?: string
  detailHtml?: string
  options?: ApiProductOption[]
  packages?: ApiProductPackage[]
  standItems?: ApiProductStandItem[]
}

export interface ApiServiceItem {
  id: number
  groupId: number
  itemName: string
  itemDesc?: string
  hot?: string
  image?: string
}

export interface ApiServiceGroup {
  id: number
  groupTitle: string
  groupDesc?: string
  items: ApiServiceItem[]
}

export interface ApiServiceBlock {
  id: number
  blockType: string
  content?: unknown
}

export interface ApiServicePage {
  id: number
  pageKey: string
  kicker?: string
  pageTitle?: string
  description?: string
  badge?: string
  image?: string
  stats?: Array<Record<string, unknown>>
  showCourses?: string
  groups: ApiServiceGroup[]
  blocks: ApiServiceBlock[]
}

export interface ApiSchedule {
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
}

const query = (params: Record<string, unknown>) => {
  const search = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value))
    }
  })
  const text = search.toString()
  return text ? `?${text}` : ''
}

export const contentApi = {
  categories: (channel: string) => request<ApiCategory[]>(`/public/content/categories${query({ channel })}`),
  newsPage: (params: { pageNum?: number; pageSize?: number; category?: string; keyword?: string }) =>
    request<PageResult<ApiArticle>>(`/public/content/news/page${query(params)}`),
  newsDetail: (id: number) => request<ApiArticle>(`/public/content/news/${id}`),
  articlePage: (params: { pageNum?: number; pageSize?: number; category?: string; keyword?: string }) =>
    request<PageResult<ApiArticle>>(`/public/content/article/page${query(params)}`),
  articleDetail: (id: number) => request<ApiArticle>(`/public/content/article/${id}`),
  downloads: (params: { category?: string; keyword?: string } = {}) =>
    request<ApiDownload[]>(`/public/content/downloads${query(params)}`),
  resources: (type?: string) => request<ApiResourceItem[]>(`/public/content/resources${query({ type })}`),
  courses: (params: { category?: string; keyword?: string } = {}) =>
    request<ApiCourse[]>(`/public/content/courses${query(params)}`),
  courseDetail: (id: number) => request<ApiCourse>(`/public/content/courses/${id}`),
  lessonPlay: (id: number) => request<ApiLessonPlay>(`/public/content/lessons/${id}/play`),
  schedules: () => request<ApiSchedule[]>('/public/content/schedules'),
  products: (params: { pageNum?: number; pageSize?: number; category?: string; keyword?: string }) =>
    request<PageResult<ApiProduct>>(`/public/content/products/page${query(params)}`),
  productDetail: (id: number) => request<ApiProduct>(`/public/content/products/${id}`),
  servicePage: (pageKey: string) => request<ApiServicePage>(`/public/content/service/${pageKey}`)
}

/**
 * 价格查询问卷 - 类型定义
 *
 * 字段命名对齐已观测接口 catagory/qryUse 的响应结构，
 * 后续接入真实后端时只需替换 src/data/quote/api.ts。
 */

/** 类目树节点（对齐 catagory/qryUse 单条返回） */
export interface CategoryNode {
  catagoryId: number
  parentId: number
  catagoryName: string
  catagoryLevel: number
  isEnd: boolean
  catagoryPath: string
  questionId: number | null
  sortShow: number
  isHide: boolean
  isActive: boolean
  children?: CategoryNode[]
}

/** 用户已选类目路径上的一层 */
export interface CategoryPathNode {
  catagoryId: number
  catagoryName: string
  catagoryLevel: number
  isEnd: boolean
  questionId: number | null
}

/** 动态问题控件类型 */
export type QuestionControl = 'radio' | 'checkbox' | 'text' | 'textarea' | 'upload'

export interface QuestionOption {
  label: string
  value: string
  /** 参数解释（页面上的 ? 图标） */
  tooltip?: string
  /** SGS推荐 标记 */
  recommended?: boolean
  /** 兜底项：不清楚，后续确认 */
  fallback?: boolean
}

/** 条件子组（勾选某个选项后展开的嵌套问题） */
export interface QuestionConditionalGroup {
  /** 触发展开的父选项 label */
  triggerOption: string
  id: string
  label: string
  type: 'checkbox'
  required?: boolean
  collapsible?: boolean
  options: QuestionOption[]
}

/** 单个动态问题 */
export interface QuestionConfig {
  id: string
  label: string
  type: QuestionControl
  required?: boolean
  options?: QuestionOption[]
  placeholder?: string
  maxlength?: number
  tooltip?: string
  /** 是否在问题右上角展示「清空」 */
  clearable?: boolean
  /** 文本域 + 上传 附件组合 */
  withUpload?: boolean
  /** 条件子组 */
  conditional?: QuestionConditionalGroup
}

/** 第 2 步测试项目 */
export interface TestItem {
  itemId: string
  itemName: string
  badge?: string
  /** 详情弹窗小标题，如「接触食物」 */
  memoTitle?: string
  /** 详情弹窗描述正文 */
  memoDesc?: string
  /** 该项目自己的问题组 */
  questions: QuestionConfig[]
}

/** 第 2 步测试大类 */
export interface TestGroup {
  groupId: string
  groupName: string
  memo?: string
  items: TestItem[]
}

/** 第 2 步目录接口返回 */
export interface TestCatalog {
  questionId: number
  groups: TestGroup[]
  /** 未适配的类目返回占位目录，页面需提示 */
  isFallback?: boolean
}

/** 需求清单条目 */
export interface SelectedItem {
  key: string
  groupId: string
  groupName: string
  itemId: string
  itemName: string
  answers: Record<string, AnswerValue>
  uploadNames: Record<string, string[]>
}

export type AnswerValue = string | string[]

/** 联系信息 */
export interface ContactInfo {
  name: string
  gender: string
  company: string
  region: string[]
  email: string
  phone: string
  captcha: string
  agreed: boolean
}

/** 地区级联数据 */
export interface RegionNode {
  label: string
  value: string
  children?: RegionNode[]
}

/** 类目附加问题（第 1 步） */
export type ExtraQuestionMap = Record<number, QuestionConfig[]>

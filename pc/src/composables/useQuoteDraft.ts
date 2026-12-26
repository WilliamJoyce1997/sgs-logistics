import { computed, reactive, watch } from 'vue'
import type { AnswerValue, CategoryPathNode, ContactInfo, SelectedItem } from '../data/quote/types'

/**
 * 价格查询草稿状态
 *
 * 与项目现有约定一致（参考 composables/useAuth.ts）：模块级响应式对象 +
 * useXxx() 导出，不引入额外状态库；草稿写入 sessionStorage，刷新不丢。
 */

const STORAGE_KEY = 'sgs-quote-draft'

export interface QuoteDraftState {
  /** 当前选中的类目路径（叶子在最后一位） */
  category: CategoryPathNode[]
  /** 最近一次「下一步」确认过的类目路径，用于取消修改时回滚 */
  committedCategory: CategoryPathNode[]
  questionId: number | null
  step1Answers: Record<string, AnswerValue>
  items: SelectedItem[]
  step3Answers: Record<string, AnswerValue>
  step3Uploads: Record<string, string[]>
  contact: ContactInfo
  /** 已到达的最远步骤，用于进度条回跳 */
  answeredStep: number
}

function emptyContact(): ContactInfo {
  return {
    name: '',
    gender: '',
    company: '',
    region: [],
    email: '',
    phone: '',
    captcha: '',
    agreed: false
  }
}

function emptyState(): QuoteDraftState {
  return {
    category: [],
    committedCategory: [],
    questionId: null,
    step1Answers: {},
    items: [],
    step3Answers: {},
    step3Uploads: {},
    contact: emptyContact(),
    answeredStep: 1
  }
}

function loadState(): QuoteDraftState {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return emptyState()
    const parsed = JSON.parse(raw) as Partial<QuoteDraftState>
    return {
      ...emptyState(),
      ...parsed,
      contact: { ...emptyContact(), ...parsed.contact }
    }
  } catch {
    return emptyState()
  }
}

const state = reactive<QuoteDraftState>(loadState())

watch(
  state,
  (value) => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(value))
    } catch {
      // 存储不可用时仅保留内存状态
    }
  },
  { deep: true }
)

const leafCategory = computed(() => state.category[state.category.length - 1] ?? null)

const categoryText = computed(() => state.category.map((node) => node.catagoryName).join(' >> '))

const selectedCount = computed(() => state.items.length)

/** 是否已有后续步骤内容（改类目时需要二次确认） */
function hasDownstream(): boolean {
  return state.items.length > 0 || state.answeredStep > 1 || Object.keys(state.step3Answers).length > 0
}

/** 设置类目（不清空后续内容，等用户确认） */
function setCategory(path: CategoryPathNode[]) {
  const prevQuestionId = state.questionId
  state.category = path.map((node) => ({ ...node }))
  state.questionId = path[path.length - 1]?.questionId ?? null
  if (prevQuestionId !== state.questionId) {
    state.step1Answers = {}
  }
}

/** 回滚到已确认的类目（用户取消修改） */
function revertCategory() {
  state.category = state.committedCategory.map((node) => ({ ...node }))
  state.questionId = state.committedCategory[state.committedCategory.length - 1]?.questionId ?? null
}

function commitCategory() {
  state.committedCategory = state.category.map((node) => ({ ...node }))
}

/** 改类目确认后：清空后续已填内容 */
function resetDownstream() {
  state.items = []
  state.step3Answers = {}
  state.step3Uploads = {}
  state.answeredStep = 1
}

function addItem(item: SelectedItem) {
  const index = state.items.findIndex((entry) => entry.key === item.key)
  if (index >= 0) {
    state.items[index] = item
  } else {
    state.items.push(item)
  }
}

function removeItem(key: string) {
  state.items = state.items.filter((entry) => entry.key !== key)
}

function findItem(key: string) {
  return state.items.find((entry) => entry.key === key) ?? null
}

function hasItem(key: string) {
  return state.items.some((entry) => entry.key === key)
}

function resetAll() {
  Object.assign(state, emptyState())
  try {
    sessionStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignore
  }
}

export function useQuoteDraft() {
  return {
    state,
    leafCategory,
    categoryText,
    selectedCount,
    hasDownstream,
    setCategory,
    revertCategory,
    commitCategory,
    resetDownstream,
    addItem,
    removeItem,
    findItem,
    hasItem,
    resetAll
  }
}

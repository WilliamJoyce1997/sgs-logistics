<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { qryUse } from '../../data/quote/api'
import type { CategoryNode, CategoryPathNode } from '../../data/quote/types'
import BaseModal from './BaseModal.vue'

/**
 * 产品类别级联选择
 * - 一级/二级来自接口，三级/四级在逐级展开时通过 qryUse({ parentId }) 动态拉取
 * - 支持关键词搜索（命中叶子后自动回溯完整路径）
 */

const props = defineProps<{
  open: boolean
  value: CategoryPathNode[]
}>()

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void
  (e: 'confirm', path: CategoryPathNode[]): void
}>()

const columns = ref<CategoryNode[][]>([])
const selectedIds = ref<(number | null)[]>([])
const loadingColumn = ref(-1)
const keyword = ref('')
const results = ref<CategoryNode[]>([])
const searching = ref(false)
const pickedSearch = ref<{ node: CategoryNode; path: CategoryPathNode[] } | null>(null)
/** 弹窗重置/选列共用的时序令牌：异步返回晚于用户操作时直接丢弃，避免覆盖已选列 */
let seq = 0

function toPathNode(node: CategoryNode): CategoryPathNode {
  return {
    catagoryId: node.catagoryId,
    catagoryName: node.catagoryName,
    catagoryLevel: node.catagoryLevel,
    isEnd: node.isEnd,
    questionId: node.questionId
  }
}

function close() {
  emit('update:open', false)
}

async function restore(path: CategoryPathNode[], token: number) {
  const rows: CategoryNode[][] = []
  const ids: (number | null)[] = []
  let parentId = 0
  for (const node of path) {
    const res = await qryUse({ parentId })
    if (token !== seq) return
    rows.push(res.data)
    ids.push(node.catagoryId)
    parentId = node.catagoryId
  }
  const last = path[path.length - 1]
  if (last && !last.isEnd) {
    const res = await qryUse({ parentId: last.catagoryId })
    if (token !== seq) return
    if (res.data.length) {
      rows.push(res.data)
      ids.push(null)
    }
  }
  columns.value = rows
  selectedIds.value = ids
}

async function reset() {
  const token = ++seq
  keyword.value = ''
  results.value = []
  pickedSearch.value = null
  loadingColumn.value = 0
  const res = await qryUse({ parentId: 0 })
  if (token !== seq) return
  columns.value = [res.data]
  selectedIds.value = [null]
  loadingColumn.value = -1
  if (props.value.length) await restore(props.value, token)
}

watch(
  () => props.open,
  (open) => {
    if (open) void reset()
  }
)

async function selectNode(columnIndex: number, node: CategoryNode) {
  const token = ++seq
  pickedSearch.value = null
  selectedIds.value[columnIndex] = node.catagoryId
  selectedIds.value = selectedIds.value.slice(0, columnIndex + 1)
  columns.value = columns.value.slice(0, columnIndex + 1)

  if (!node.isEnd) {
    loadingColumn.value = columnIndex + 1
    const res = await qryUse({ parentId: node.catagoryId })
    if (token !== seq) return
    columns.value.push(res.data)
    selectedIds.value.push(null)
    loadingColumn.value = -1
  }
}

const chain = computed<CategoryNode[]>(() => {
  const nodes: CategoryNode[] = []
  for (let index = 0; index < columns.value.length; index += 1) {
    const id = selectedIds.value[index]
    if (id == null) break
    const node = columns.value[index].find((item) => item.catagoryId === id)
    if (!node) break
    nodes.push(node)
  }
  return nodes
})

const previewPath = computed<CategoryPathNode[]>(() => {
  if (pickedSearch.value) return pickedSearch.value.path
  return chain.value.map(toPathNode)
})

const previewText = computed(() => previewPath.value.map((node) => node.catagoryName).join(' >> '))

const canConfirm = computed(() => {
  if (pickedSearch.value) return true
  const last = chain.value[chain.value.length - 1]
  return Boolean(last?.isEnd)
})

async function search() {
  const term = keyword.value.trim()
  pickedSearch.value = null
  if (!term) {
    results.value = []
    return
  }
  searching.value = true
  const res = await qryUse({ keyword: term })
  results.value = res.data
  searching.value = false
}

async function resolvePath(node: CategoryNode): Promise<CategoryPathNode[]> {
  const nodes: CategoryNode[] = [node]
  let current = node
  while (current.parentId) {
    const res = await qryUse({ catagoryId: current.parentId })
    const parent = res.data[0]
    if (!parent) break
    nodes.unshift(parent)
    current = parent
  }
  return nodes.map(toPathNode)
}

async function pickResult(node: CategoryNode) {
  const path = await resolvePath(node)
  pickedSearch.value = { node, path }
}

function confirm() {
  if (!canConfirm.value) return
  emit('confirm', previewPath.value)
  close()
}
</script>

<template>
  <BaseModal
    :open="open"
    title="请选择产品或服务类别"
    width="full"
    :close-on-overlay="false"
    @update:open="emit('update:open', $event)"
  >
    <div class="flex flex-wrap items-center gap-2">
      <input
        v-model="keyword"
        type="text"
        placeholder="请输入关键词搜索，如钢板、PVC等"
        class="h-9 min-w-[240px] flex-1 rounded-[3px] border border-brand-line px-3 text-[12px] outline-none transition placeholder:text-ink-faint focus:border-brand/50"
        @keyup.enter="search"
      />
      <button
        type="button"
        class="rounded-[3px] bg-brand px-4 py-2 text-[12px] text-white transition hover:bg-brand-dark"
        @click="search"
      >
        搜索
      </button>
      <a
        href="https://www.sgsonline.com.cn/baojia"
        target="_blank"
        rel="noreferrer"
        class="ml-auto text-[11px] text-brand underline underline-offset-2"
      >
        找不到需求的产品，点击这里咨询
      </a>
    </div>

    <!-- 搜索结果 -->
    <div v-if="keyword.trim()" class="mt-3 min-h-[300px] rounded-[4px] border border-brand-line">
      <p v-if="searching" class="px-4 py-8 text-center text-[12px] text-ink-faint">搜索中…</p>
      <p v-else-if="!results.length" class="px-4 py-8 text-center text-[12px] text-ink-faint">
        未找到相关类别，可点击右上角「找不到需求的产品」咨询。
      </p>
      <ul v-else class="max-h-[320px] divide-y divide-brand-line/60 overflow-y-auto">
        <li v-for="node in results" :key="node.catagoryId">
          <button
            type="button"
            class="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-[12px] transition hover:bg-brand-soft"
            :class="pickedSearch?.node.catagoryId === node.catagoryId ? 'bg-brand-soft text-brand' : 'text-ink-soft'"
            @click="pickResult(node)"
          >
            <span>{{ node.catagoryPath }}</span>
            <span class="shrink-0 text-[10px] text-ink-faint">选择</span>
          </button>
        </li>
      </ul>
    </div>

    <!-- 级联列 -->
    <div v-else class="mt-3 flex min-h-[300px] overflow-x-auto rounded-[4px] border border-brand-line">
      <div
        v-for="(column, columnIndex) in columns"
        :key="columnIndex"
        class="max-h-[320px] min-w-[190px] flex-1 overflow-y-auto border-r border-brand-line/70 last:border-r-0"
      >
        <p v-if="loadingColumn === columnIndex" class="px-4 py-6 text-center text-[11px] text-ink-faint">加载中…</p>
        <p v-else-if="!column.length" class="px-4 py-6 text-center text-[11px] text-ink-faint">暂无可选项</p>
        <button
          v-for="node in column"
          :key="node.catagoryId"
          type="button"
          class="flex w-full items-center justify-between gap-2 px-4 py-2.5 text-left text-[12px] transition hover:bg-brand-soft"
          :class="selectedIds[columnIndex] === node.catagoryId ? 'bg-brand-soft font-medium text-brand' : 'text-ink-soft'"
          @click="selectNode(columnIndex, node)"
        >
          <span class="leading-5">{{ node.catagoryName }}</span>
          <span class="shrink-0 text-[10px] text-ink-faint">
            {{ node.isEnd ? '可选' : '›' }}
          </span>
        </button>
      </div>
      <p v-if="loadingColumn === 0" class="flex-1 px-4 py-6 text-center text-[11px] text-ink-faint">加载中…</p>
    </div>

    <template #footer>
      <div class="flex flex-wrap items-center justify-between gap-3">
        <p class="text-[11.5px] text-ink-soft">
          您当前选择的是：
          <span v-if="previewText" class="font-medium text-brand">{{ previewText }}</span>
          <span v-else class="text-ink-faint">请选择到最末级类别</span>
        </p>
        <div class="flex items-center gap-3">
          <button
            type="button"
            class="rounded-[3px] border border-brand-line bg-white px-5 py-2 text-[12.5px] text-ink-soft transition hover:border-brand/40 hover:text-brand"
            @click="close"
          >
            取消
          </button>
          <button
            type="button"
            class="rounded-[3px] px-5 py-2 text-[12.5px] font-medium text-white transition"
            :class="canConfirm ? 'bg-brand hover:bg-brand-dark' : 'cursor-not-allowed bg-brand/30'"
            :disabled="!canConfirm"
            @click="confirm"
          >
            确定
          </button>
        </div>
      </div>
    </template>
  </BaseModal>
</template>

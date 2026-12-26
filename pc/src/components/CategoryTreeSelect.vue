<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import { ChevronDown, ChevronRight, Search } from '@lucide/vue'

export interface CategoryTreeOption {
  id: number | string
  parentId: number | string
  categoryName: string
  level: number
  status?: string
  leaf: boolean
}

interface TreeNode extends CategoryTreeOption {
  children: TreeNode[]
}

const props = withDefaults(
  defineProps<{
    modelValue: number | string | ''
    categories: CategoryTreeOption[]
    placeholder?: string
    searchPlaceholder?: string
    emptyText?: string
    disabled?: boolean
  }>(),
  {
    placeholder: '请选择',
    searchPlaceholder: '搜索名称',
    emptyText: '没有匹配项',
    disabled: false
  }
)

const emit = defineEmits<{ (e: 'update:modelValue', value: number | string | ''): void }>()

const open = ref(false)
const keyword = ref('')
const collapsed = ref<Record<string, boolean>>({})
const triggerRef = ref<HTMLElement | null>(null)
const panelRef = ref<HTMLElement | null>(null)
const position = ref({ left: 0, top: 0, width: 260 })

const byId = computed(() => {
  const map = new Map<string, CategoryTreeOption>()
  props.categories.forEach((item) => map.set(String(item.id), item))
  return map
})

/** 扁平类型按 parentId 组装为树，后端 options 已按层级顺序返回 */
const tree = computed<TreeNode[]>(() => {
  const nodes = new Map<string, TreeNode>()
  props.categories.forEach((item) => nodes.set(String(item.id), { ...item, children: [] }))
  const roots: TreeNode[] = []
  nodes.forEach((node) => {
    const parentId = String(node.parentId ?? '0')
    const parent = parentId !== '0' ? nodes.get(parentId) : undefined
    if (parent && parent !== node) {
      parent.children.push(node)
    } else {
      roots.push(node)
    }
  })
  return roots
})

const filteredTree = computed<TreeNode[]>(() => {
  const text = keyword.value.trim().toLowerCase()
  if (!text) return tree.value
  const filter = (nodes: TreeNode[]): TreeNode[] => {
    const result: TreeNode[] = []
    nodes.forEach((node) => {
      const children = filter(node.children)
      const hit = node.categoryName.toLowerCase().includes(text)
      if (hit || children.length) result.push({ ...node, children })
    })
    return result
  }
  return filter(tree.value)
})

interface TreeRow {
  node: TreeNode
  depth: number
}

const rows = computed<TreeRow[]>(() => {
  const result: TreeRow[] = []
  const searching = Boolean(keyword.value.trim())
  const walk = (nodes: TreeNode[], depth: number) => {
    nodes.forEach((node) => {
      result.push({ node, depth })
      if (node.children.length && (searching || !collapsed.value[String(node.id)])) {
        walk(node.children, depth + 1)
      }
    })
  }
  walk(filteredTree.value, 0)
  return result
})

const selectedPath = computed(() => {
  const id = String(props.modelValue ?? '')
  if (!id) return ''
  const names: string[] = []
  const visited = new Set<string>()
  let current = byId.value.get(id)
  while (current && !visited.has(String(current.id))) {
    names.unshift(current.categoryName)
    visited.add(String(current.id))
    const parentId = String(current.parentId ?? '0')
    current = parentId !== '0' ? byId.value.get(parentId) : undefined
  }
  return names.join(' / ')
})

function expandToSelected() {
  let current = byId.value.get(String(props.modelValue ?? ''))
  const visited = new Set<string>()
  while (current && !visited.has(String(current.id))) {
    visited.add(String(current.id))
    const parentId = String(current.parentId ?? '0')
    const parent = parentId !== '0' ? byId.value.get(parentId) : undefined
    if (!parent) break
    collapsed.value[String(parent.id)] = false
    current = parent
  }
}

function updatePosition() {
  const rect = triggerRef.value?.getBoundingClientRect()
  if (!rect) return
  const width = Math.max(rect.width, 260)
  const panelHeight = Math.min(panelRef.value?.offsetHeight || 320, 320)
  const openUp = rect.bottom + panelHeight + 8 > window.innerHeight && rect.top > panelHeight + 8
  position.value = {
    left: Math.max(8, Math.min(rect.left, window.innerWidth - width - 8)),
    top: openUp ? rect.top - panelHeight - 4 : rect.bottom + 4,
    width
  }
}

function onDocumentMouseDown(event: MouseEvent) {
  const target = event.target as Node
  if (triggerRef.value?.contains(target) || panelRef.value?.contains(target)) return
  close()
}

function onScroll(event: Event) {
  if (panelRef.value && event.target instanceof Node && panelRef.value.contains(event.target)) return
  close()
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') close()
}

async function openPanel() {
  if (props.disabled || open.value) return
  keyword.value = ''
  expandToSelected()
  open.value = true
  document.addEventListener('mousedown', onDocumentMouseDown, true)
  document.addEventListener('keydown', onKeydown)
  window.addEventListener('scroll', onScroll, true)
  window.addEventListener('resize', close)
  await nextTick()
  updatePosition()
}

function close() {
  if (!open.value) return
  open.value = false
  document.removeEventListener('mousedown', onDocumentMouseDown, true)
  document.removeEventListener('keydown', onKeydown)
  window.removeEventListener('scroll', onScroll, true)
  window.removeEventListener('resize', close)
}

function toggleOpen() {
  if (open.value) close()
  else void openPanel()
}

function toggleNode(node: TreeNode) {
  collapsed.value[String(node.id)] = !collapsed.value[String(node.id)]
}

function isDisabled(node: TreeNode) {
  return node.status != null && node.status !== '0'
}

function onNodeClick(node: TreeNode) {
  if (node.children.length) {
    toggleNode(node)
    return
  }
  if (!node.leaf || isDisabled(node)) return
  emit('update:modelValue', node.id)
  close()
}

function isSelected(node: TreeNode) {
  return String(node.id) === String(props.modelValue ?? '')
}

onBeforeUnmount(close)
</script>

<template>
  <div ref="triggerRef" class="relative mt-1">
    <button
      type="button"
      class="flex w-full items-center gap-1 rounded-[3px] border bg-white px-2 py-1.5 text-left text-[11px] outline-none transition disabled:cursor-not-allowed disabled:bg-[#FAF8F6]"
      :class="open ? 'border-brand' : 'border-brand-line'"
      :disabled="disabled"
      @click="toggleOpen"
    >
      <span class="flex-1 truncate" :class="selectedPath ? 'text-ink' : 'text-ink-faint'">
        {{ selectedPath || placeholder }}
      </span>
      <ChevronDown :size="12" class="shrink-0 text-ink-faint transition" :class="open ? 'rotate-180' : ''" />
    </button>

    <Teleport to="body">
      <div
        v-if="open"
        ref="panelRef"
        class="fixed z-[200] overflow-hidden rounded-[4px] border border-brand-line bg-white shadow-[0_16px_40px_-12px_rgba(0,0,0,.28)]"
        :style="{ left: `${position.left}px`, top: `${position.top}px`, width: `${position.width}px` }"
      >
        <div class="border-b border-brand-line p-2">
          <label class="flex items-center gap-1.5 rounded-[3px] border border-brand-line px-2 py-1">
            <Search :size="12" class="shrink-0 text-ink-faint" />
            <input
              v-model="keyword"
              class="w-full bg-transparent text-[11px] outline-none"
              :placeholder="searchPlaceholder"
            />
          </label>
        </div>
        <ul class="max-h-[260px] overflow-y-auto py-1 text-[11px]">
          <li v-for="row in rows" :key="row.node.id">
            <button
              type="button"
              class="flex w-full items-center gap-1 py-1.5 pr-2 text-left transition"
              :class="[
                isSelected(row.node) ? 'bg-brand-soft/70 text-brand' : 'text-ink-soft hover:bg-[#FCFAF8]',
                isDisabled(row.node) ? 'cursor-not-allowed opacity-50' : ''
              ]"
              :style="{ paddingLeft: `${8 + row.depth * 14}px` }"
              :disabled="isDisabled(row.node)"
              @click="onNodeClick(row.node)"
            >
              <span class="flex h-4 w-4 shrink-0 items-center justify-center text-ink-faint">
                <template v-if="row.node.children.length">
                  <ChevronDown v-if="keyword.trim() || !collapsed[String(row.node.id)]" :size="12" />
                  <ChevronRight v-else :size="12" />
                </template>
              </span>
              <span
                class="truncate"
                :class="row.node.leaf ? (isSelected(row.node) ? 'font-medium' : 'text-ink') : 'font-medium'"
              >
                {{ row.node.categoryName }}
              </span>
              <span
                v-if="isSelected(row.node)"
                class="ml-auto shrink-0 rounded-[2px] bg-brand px-1.5 py-[1px] text-[9px] text-white"
              >
                已选
              </span>
              <span
                v-else-if="row.node.leaf"
                class="ml-auto shrink-0 rounded-[2px] border border-brand-line px-1.5 py-[1px] text-[9px] text-ink-faint"
              >
                末级
              </span>
            </button>
          </li>
          <li v-if="!rows.length" class="px-3 py-6 text-center text-ink-faint">{{ emptyText }}</li>
        </ul>
      </div>
    </Teleport>
  </div>
</template>

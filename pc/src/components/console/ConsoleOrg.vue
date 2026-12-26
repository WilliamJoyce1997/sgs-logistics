<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import {
  AlertTriangle,
  Building2,
  CircleCheck,
  ChevronDown,
  ChevronRight,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Power,
  Trash2,
  Users
} from '@lucide/vue'
import BaseModal from '../quote/BaseModal.vue'
import { ApiError } from '../../api/http'
import { enterpriseDeptApi, type DeptSavePayload, type EnterpriseDept } from '../../api/enterprise'
import { useEnterpriseAuth } from '../../composables/useEnterpriseAuth'

const { can, permissions } = useEnterpriseAuth()

/** 未取到菜单权限时不做前端隐藏，后端仍会拦截无权限操作 */
function allow(perm: string) {
  return permissions.value.length === 0 || can(perm)
}
const canAdd = computed(() => allow('enterprise:dept:add'))
const canEdit = computed(() => allow('enterprise:dept:edit'))
const canRemove = computed(() => allow('enterprise:dept:remove'))

function errMessage(e: unknown, fallback: string) {
  if (e instanceof ApiError) return e.message
  if (e instanceof Error) return e.message
  return fallback
}

const loading = ref(false)
const error = ref('')
const feedback = ref('')
let feedbackTimer: number | undefined
function notify(message: string) {
  feedback.value = message
  window.clearTimeout(feedbackTimer)
  feedbackTimer = window.setTimeout(() => {
    feedback.value = ''
  }, 2600)
}

const tree = ref<EnterpriseDept[]>([])
const expanded = ref<string[]>([])
const selectedId = ref('')
const detail = ref<EnterpriseDept | null>(null)
const detailLoading = ref(false)

interface DeptRow {
  dept: EnterpriseDept
  level: number
  hasChildren: boolean
}

function flattenAll(nodes: EnterpriseDept[], level = 1): DeptRow[] {
  return nodes.flatMap((node) => {
    const hasChildren = (node.children?.length ?? 0) > 0
    return [{ dept: node, level, hasChildren }, ...flattenAll(node.children || [], level + 1)]
  })
}

const allRows = computed(() => flattenAll(tree.value))
const nodeMap = computed(() => new Map(allRows.value.map((row) => [String(row.dept.id), row])))

const rows = computed(() => {
  const result: DeptRow[] = []
  const walk = (nodes: EnterpriseDept[], level: number) => {
    nodes.forEach((node) => {
      const hasChildren = (node.children?.length ?? 0) > 0
      result.push({ dept: node, level, hasChildren })
      if (hasChildren && expanded.value.includes(String(node.id))) {
        walk(node.children, level + 1)
      }
    })
  }
  walk(tree.value, 1)
  return result
})

const parentName = computed(() => {
  const parentId = detail.value?.parentId
  if (parentId === null || parentId === undefined || String(parentId) === '0') return '—'
  return nodeMap.value.get(String(parentId))?.dept.deptName ?? '—'
})

function toggleExpand(id: string) {
  expanded.value = expanded.value.includes(id)
    ? expanded.value.filter((item) => item !== id)
    : [...expanded.value, id]
}

async function loadDetail(id: string) {
  if (!id) {
    detail.value = null
    return
  }
  detailLoading.value = true
  try {
    detail.value = await enterpriseDeptApi.detail(id)
  } catch (e) {
    detail.value = null
    error.value = errMessage(e, '部门详情加载失败')
  } finally {
    detailLoading.value = false
  }
}

async function selectDept(row: DeptRow) {
  selectedId.value = String(row.dept.id)
  await loadDetail(selectedId.value)
}

async function loadAll() {
  loading.value = true
  error.value = ''
  try {
    tree.value = await enterpriseDeptApi.tree()
    const withChildren = flattenAll(tree.value).filter((row) => row.hasChildren)
    expanded.value = withChildren.map((row) => String(row.dept.id))
    const ids = flattenAll(tree.value).map((row) => String(row.dept.id))
    if (!ids.includes(selectedId.value)) {
      selectedId.value = ids[0] ?? ''
    }
    await loadDetail(selectedId.value)
  } catch (e) {
    error.value = errMessage(e, '组织架构加载失败')
  } finally {
    loading.value = false
  }
}

/* ---------------- 部门表单 ---------------- */
interface DeptForm {
  parentId: string
  deptName: string
  deptCode: string
  leader: string
  phone: string
  sort: string
  status: string
}

function emptyDeptForm(): DeptForm {
  return { parentId: '', deptName: '', deptCode: '', leader: '', phone: '', sort: '', status: '0' }
}

const formOpen = ref(false)
const editingId = ref<string | null>(null)
const deptForm = ref<DeptForm>(emptyDeptForm())
const formError = ref('')
const saving = ref(false)

const formTitle = computed(() =>
  editingId.value === null
    ? deptForm.value.parentId
      ? '新增下级部门'
      : '新增一级部门'
    : '编辑部门'
)

const parentOptions = computed(() =>
  allRows.value
    .filter((row) => {
      if (editingId.value === null) return true
      if (String(row.dept.id) === editingId.value) return false
      const tokens = (row.dept.ancestors ?? '').split(',').map((token) => token.trim())
      return !tokens.includes(editingId.value)
    })
    .map((row) => ({ id: String(row.dept.id), name: row.dept.deptName, level: row.level }))
)

function openCreate(parent: EnterpriseDept | null) {
  editingId.value = null
  deptForm.value = { ...emptyDeptForm(), parentId: parent ? String(parent.id) : '' }
  formError.value = ''
  formOpen.value = true
}

async function openEdit() {
  if (!detail.value) return
  editingId.value = selectedId.value
  deptForm.value = {
    parentId:
      detail.value.parentId !== null && String(detail.value.parentId) !== '0' ? String(detail.value.parentId) : '',
    deptName: detail.value.deptName,
    deptCode: detail.value.deptCode ?? '',
    leader: detail.value.leader ?? '',
    phone: detail.value.phone ?? '',
    sort: detail.value.sort === null || detail.value.sort === undefined ? '' : String(detail.value.sort),
    status: detail.value.status
  }
  formError.value = ''
  formOpen.value = true
}

function toPayload(): DeptSavePayload {
  const form = deptForm.value
  return {
    id: editingId.value ?? undefined,
    parentId: form.parentId ? form.parentId : 0,
    deptName: form.deptName.trim(),
    deptCode: form.deptCode.trim() || null,
    leader: form.leader.trim() || null,
    phone: form.phone.trim() || null,
    sort: form.sort === '' ? null : Number(form.sort),
    status: form.status
  }
}

async function submitDept() {
  const name = deptForm.value.deptName.trim()
  if (!name) {
    formError.value = '请填写部门名称'
    return
  }
  if (deptForm.value.sort && Number.isNaN(Number(deptForm.value.sort))) {
    formError.value = '排序必须是数字'
    return
  }
  saving.value = true
  formError.value = ''
  try {
    if (editingId.value) {
      await enterpriseDeptApi.update(toPayload())
      formOpen.value = false
      await loadAll()
      notify(`部门「${name}」已更新`)
    } else {
      const newId = await enterpriseDeptApi.create(toPayload())
      formOpen.value = false
      selectedId.value = String(newId)
      await loadAll()
      notify(`部门「${name}」已新增`)
    }
  } catch (e) {
    formError.value = errMessage(e, '部门保存失败')
  } finally {
    saving.value = false
  }
}

async function toggleStatus() {
  if (!detail.value) return
  const target = detail.value.status === '0' ? '1' : '0'
  const label = target === '0' ? '启用' : '停用'
  if (target === '1' && !window.confirm(`确定停用部门「${detail.value.deptName}」？停用后不可作为上级部门挂接。`)) return
  try {
    await enterpriseDeptApi.changeStatus(selectedId.value, target)
    await loadAll()
    notify(`部门已${label}`)
  } catch (e) {
    error.value = errMessage(e, `部门${label}失败`)
  }
}

async function removeDept() {
  if (!detail.value) return
  if (!window.confirm(`确定删除部门「${detail.value.deptName}」？删除后不可恢复。`)) return
  try {
    await enterpriseDeptApi.remove(selectedId.value)
    selectedId.value = ''
    await loadAll()
    notify('部门已删除')
  } catch (e) {
    error.value = errMessage(e, '部门删除失败')
  }
}

onMounted(loadAll)
</script>

<template>
  <div class="space-y-3">
    <div v-if="error" class="flex items-center gap-2 border border-[#F5C6C6] bg-[#FDF3F3] px-4 py-2 text-[11px] text-[#C0362C]">
      <AlertTriangle :size="13" class="shrink-0" />{{ error }}
      <button class="ml-auto text-brand hover:underline" @click="loadAll">重试</button>
    </div>

    <div class="grid grid-cols-1 gap-3 lg:grid-cols-[236px_minmax(0,1fr)] lg:items-start">
      <!-- 部门树 -->
      <section class="border border-[#E7E3DE] bg-white">
        <header class="flex items-center gap-2 border-b border-[#EDE9E4] px-4 py-3">
          <span class="h-3 w-[2px] bg-brand" />
          <p class="font-serif text-[13px] font-bold text-ink">组织架构</p>
          <button
            v-if="canAdd"
            class="ml-auto flex items-center gap-1 text-[10px] text-brand hover:underline"
            @click="openCreate(null)"
          >
            <Plus :size="11" />一级部门
          </button>
        </header>

        <div v-if="loading" class="flex items-center justify-center gap-2 px-4 py-10 text-[11px] text-ink-faint">
          <Loader2 :size="14" class="animate-spin" />部门加载中…
        </div>
        <div v-else-if="!rows.length" class="px-4 py-10 text-center text-[11px] text-ink-faint">
          暂无部门，点击右上角新增一级部门
        </div>
        <div v-else class="py-1.5">
          <div
            v-for="row in rows"
            :key="row.dept.id"
            class="group flex items-center gap-1 pr-2 transition hover:bg-[#FAFAFA]"
            :class="String(row.dept.id) === selectedId ? 'bg-brand-soft/50' : ''"
          >
            <button
              class="flex h-6 w-5 shrink-0 items-center justify-center text-ink-faint hover:text-brand"
              :style="{ marginLeft: `${(row.level - 1) * 12}px` }"
              :aria-label="row.hasChildren ? '展开/收起' : ''"
              @click="row.hasChildren && toggleExpand(String(row.dept.id))"
            >
              <ChevronDown v-if="row.hasChildren && expanded.includes(String(row.dept.id))" :size="12" />
              <ChevronRight v-else-if="row.hasChildren" :size="12" />
              <span v-else class="h-1 w-1 rounded-full bg-[#C9C4BF]" />
            </button>
            <button class="flex min-w-0 flex-1 items-center gap-1.5 py-1.5 text-left" @click="selectDept(row)">
              <span
                class="truncate text-[11.5px]"
                :class="String(row.dept.id) === selectedId ? 'font-medium text-brand' : row.dept.status === '1' ? 'text-ink-faint line-through' : 'text-ink'"
              >
                {{ row.dept.deptName }}
              </span>
              <span class="ml-auto shrink-0 text-[9.5px] text-ink-faint">{{ row.dept.memberCount }}</span>
            </button>
          </div>
        </div>
        <footer class="flex items-center gap-1 border-t border-[#EDE9E4] px-4 py-2 text-[9.5px] text-ink-faint">
          <Users :size="11" />数字为该部门直属成员数
        </footer>
      </section>

      <!-- 部门详情 -->
      <section class="border border-[#E7E3DE] bg-white">
        <div v-if="detailLoading" class="flex items-center justify-center gap-2 px-5 py-16 text-[11px] text-ink-faint">
          <Loader2 :size="14" class="animate-spin" />部门详情加载中…
        </div>
        <div v-else-if="!detail" class="px-5 py-16 text-center text-[11px] text-ink-faint">
          请选择左侧部门查看详情
        </div>
        <template v-else>
          <header class="flex flex-wrap items-center gap-2 border-b border-[#EDE9E4] px-5 py-3">
            <span class="flex h-7 w-7 items-center justify-center rounded-[2px] bg-brand-soft text-brand"><Building2 :size="14" /></span>
            <p class="font-serif text-[14px] font-bold text-ink">{{ detail.deptName }}</p>
            <span
              class="rounded-sm border px-1.5 py-0.5 text-[9px]"
              :class="detail.status === '0' ? 'border-[#C8E6C9] bg-[#E8F5E9] text-[#2E7D32]' : 'border-[#E7E3DE] bg-[#FAFAFA] text-ink-faint'"
            >
              {{ detail.status === '0' ? '启用' : '停用' }}
            </span>
            <span v-if="feedback" class="flex items-center gap-1 text-[10px] text-[#2E7D32]">
              <CircleCheck :size="12" />{{ feedback }}
            </span>
            <div class="ml-auto flex flex-wrap items-center gap-2">
              <button class="flex items-center gap-1 border border-[#E7E3DE] px-2.5 py-1 text-[10.5px] text-ink-soft transition hover:border-brand hover:text-brand" @click="loadAll">
                <RefreshCw :size="11" />刷新
              </button>
              <button v-if="canAdd" class="flex items-center gap-1 border border-[#E7E3DE] px-2.5 py-1 text-[10.5px] text-ink-soft transition hover:border-brand hover:text-brand" @click="openCreate(detail)">
                <Plus :size="11" />下级部门
              </button>
              <button v-if="canEdit" class="flex items-center gap-1 border border-[#E7E3DE] px-2.5 py-1 text-[10.5px] text-ink-soft transition hover:border-brand hover:text-brand" @click="openEdit">
                <Pencil :size="11" />编辑
              </button>
              <button v-if="canEdit" class="flex items-center gap-1 border border-[#E7E3DE] px-2.5 py-1 text-[10.5px] text-ink-soft transition hover:border-brand hover:text-brand" @click="toggleStatus">
                <Power :size="11" />{{ detail.status === '0' ? '停用' : '启用' }}
              </button>
              <button v-if="canRemove" class="flex items-center gap-1 border border-[#E7E3DE] px-2.5 py-1 text-[10.5px] text-ink-faint transition hover:border-brand hover:text-brand" @click="removeDept">
                <Trash2 :size="11" />删除
              </button>
            </div>
          </header>

          <dl class="grid grid-cols-1 gap-x-6 gap-y-4 px-5 py-5 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <dt class="text-[10px] text-ink-faint">部门名称</dt>
              <dd class="mt-1 text-[12px] text-ink">{{ detail.deptName }}</dd>
            </div>
            <div>
              <dt class="text-[10px] text-ink-faint">部门编码</dt>
              <dd class="mt-1 font-serif text-[12px] text-ink">{{ detail.deptCode || '—' }}</dd>
            </div>
            <div>
              <dt class="text-[10px] text-ink-faint">负责人</dt>
              <dd class="mt-1 text-[12px] text-ink">{{ detail.leader || '—' }}</dd>
            </div>
            <div>
              <dt class="text-[10px] text-ink-faint">联系电话</dt>
              <dd class="mt-1 text-[12px] text-ink">{{ detail.phone || '—' }}</dd>
            </div>
            <div>
              <dt class="text-[10px] text-ink-faint">状态</dt>
              <dd class="mt-1 text-[12px]" :class="detail.status === '0' ? 'text-[#2E7D32]' : 'text-ink-faint'">
                {{ detail.status === '0' ? '启用' : '停用' }}
              </dd>
            </div>
            <div>
              <dt class="text-[10px] text-ink-faint">成员数</dt>
              <dd class="mt-1 text-[12px] text-ink">{{ detail.memberCount ?? 0 }} 人</dd>
            </div>
            <div>
              <dt class="text-[10px] text-ink-faint">上级部门</dt>
              <dd class="mt-1 text-[12px] text-ink">{{ parentName }}</dd>
            </div>
            <div>
              <dt class="text-[10px] text-ink-faint">排序</dt>
              <dd class="mt-1 text-[12px] text-ink">{{ detail.sort ?? 0 }}</dd>
            </div>
          </dl>

          <div class="border-t border-[#EDE9E4] px-5 py-3 text-[10px] leading-5 text-ink-faint">
            停用或删除前请确认：存在下级部门、员工或设备引用的部门不能删除，后端会返回具体原因。
          </div>
        </template>
      </section>
    </div>

    <!-- 部门表单 -->
    <BaseModal v-model:open="formOpen" :title="formTitle" width="md" :close-on-overlay="false">
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <p v-if="formError" class="border border-[#F5C6C6] bg-[#FDF3F3] px-3 py-2 text-[10.5px] text-[#C0362C] sm:col-span-2">{{ formError }}</p>
        <label class="block">
          <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>部门名称</span>
          <input v-model="deptForm.deptName" type="text" placeholder="如：质量管理部" class="h-9 w-full border border-[#E7E3DE] px-3 text-[11.5px] outline-none transition focus:border-brand/50" />
        </label>
        <label class="block">
          <span class="mb-1.5 text-[11px] text-ink">上级部门</span>
          <select v-model="deptForm.parentId" class="h-9 w-full border border-[#E7E3DE] bg-white px-2 text-[11.5px] text-ink outline-none transition focus:border-brand/50">
            <option value="">无（作为一级部门）</option>
            <option v-for="opt in parentOptions" :key="opt.id" :value="opt.id">{{ '　'.repeat(Math.max(opt.level - 1, 0)) }}{{ opt.name }}</option>
          </select>
        </label>
        <label class="block">
          <span class="mb-1.5 text-[11px] text-ink">部门编码</span>
          <input v-model="deptForm.deptCode" type="text" placeholder="如：QA" class="h-9 w-full border border-[#E7E3DE] px-3 text-[11.5px] outline-none transition focus:border-brand/50" />
        </label>
        <label class="block">
          <span class="mb-1.5 text-[11px] text-ink">负责人</span>
          <input v-model="deptForm.leader" type="text" placeholder="须为本企业启用状态员工的姓名" class="h-9 w-full border border-[#E7E3DE] px-3 text-[11.5px] outline-none transition focus:border-brand/50" />
        </label>
        <label class="block">
          <span class="mb-1.5 text-[11px] text-ink">联系电话</span>
          <input v-model="deptForm.phone" type="text" placeholder="如：0873-1234567" class="h-9 w-full border border-[#E7E3DE] px-3 text-[11.5px] outline-none transition focus:border-brand/50" />
        </label>
        <label class="block">
          <span class="mb-1.5 text-[11px] text-ink">排序</span>
          <input v-model="deptForm.sort" type="number" min="0" placeholder="数值越小越靠前" class="h-9 w-full border border-[#E7E3DE] px-3 text-[11.5px] outline-none transition focus:border-brand/50" />
        </label>
        <label class="block">
          <span class="mb-1.5 text-[11px] text-ink">状态</span>
          <select v-model="deptForm.status" class="h-9 w-full border border-[#E7E3DE] bg-white px-2 text-[11.5px] text-ink outline-none transition focus:border-brand/50">
            <option value="0">启用</option>
            <option value="1">停用</option>
          </select>
        </label>
      </div>
      <template #footer>
        <div class="flex items-center justify-end gap-2">
          <button type="button" class="border border-[#E7E3DE] bg-white px-4 py-1.5 text-[11.5px] text-ink-soft transition hover:border-brand/40 hover:text-brand" @click="formOpen = false">取消</button>
          <button type="button" :disabled="saving" class="bg-brand px-5 py-1.5 text-[11.5px] font-medium text-white transition hover:bg-brand-dark disabled:opacity-60" @click="submitDept">
            {{ saving ? '保存中…' : '保存部门' }}
          </button>
        </div>
      </template>
    </BaseModal>
  </div>
</template>

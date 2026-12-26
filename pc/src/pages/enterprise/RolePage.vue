<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { ChevronDown, ChevronRight, Plus, RefreshCw, Search, ShieldCheck, X } from '@lucide/vue'
import {
  enterpriseRoleApi,
  type EnterpriseRole,
  type RoleMenuNode,
  type RoleSavePayload
} from '../../api/enterprise'
import { useEnterpriseAuth } from '../../composables/useEnterpriseAuth'

const { can } = useEnterpriseAuth()

const DATA_SCOPE_LABELS: Record<string, string> = {
  self: '仅本人',
  dept: '本部门',
  dept_and_below: '本部门及下级',
  org: '全企业'
}
const MENU_TYPE_LABELS: Record<string, string> = { M: '目录', C: '菜单', B: '按钮' }

const canAdd = computed(() => can('enterprise:role:add'))
const canEdit = computed(() => can('enterprise:role:edit'))
const canRemove = computed(() => can('enterprise:role:remove'))
const canAssign = computed(() => can('enterprise:role:assign'))

const list = ref<EnterpriseRole[]>([])
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(10)
const loading = ref(false)
const error = ref('')
const notice = ref('')

const filters = reactive({ keyword: '', status: '' })

async function loadList() {
  loading.value = true
  error.value = ''
  try {
    const data = await enterpriseRoleApi.page({
      pageNum: pageNum.value,
      pageSize: pageSize.value,
      keyword: filters.keyword.trim() || undefined,
      status: filters.status || undefined
    })
    list.value = data.list
    total.value = data.total
  } catch (err) {
    error.value = err instanceof Error ? err.message : '加载角色列表失败'
  } finally {
    loading.value = false
  }
}

function search() {
  pageNum.value = 1
  void loadList()
}

function resetFilters() {
  filters.keyword = ''
  filters.status = ''
  search()
}

const totalPages = computed(() => Math.max(Math.ceil(total.value / pageSize.value), 1))
const hasCustomRole = computed(() => list.value.some((role) => !isBuiltIn(role)))

function changePage(delta: number) {
  const next = pageNum.value + delta
  if (next < 1 || next > totalPages.value) return
  pageNum.value = next
  void loadList()
}

function changePageSize() {
  pageNum.value = 1
  void loadList()
}

function isBuiltIn(role: EnterpriseRole) {
  return role.builtIn === '1'
}

function scopeLabel(scope: string | null) {
  return scope ? DATA_SCOPE_LABELS[scope] || scope : '—'
}

function formatTime(value: string | null) {
  if (!value) return '—'
  return value.replace('T', ' ').slice(0, 16)
}

/* ===== 新增 / 编辑抽屉 ===== */
const formOpen = ref(false)
const formError = ref('')
const saving = ref(false)
const editing = ref<EnterpriseRole | null>(null)
const form = reactive({
  roleKey: '',
  roleName: '',
  dataScope: 'self',
  sort: 0,
  status: '0',
  remark: ''
})

const readOnlyBasics = computed(() => Boolean(editing.value && isBuiltIn(editing.value)))
const dialogTitle = computed(() => (editing.value ? '编辑角色' : '新增角色'))

function openCreate() {
  editing.value = null
  Object.assign(form, { roleKey: '', roleName: '', dataScope: 'self', sort: 0, status: '0', remark: '' })
  formError.value = ''
  notice.value = ''
  formOpen.value = true
}

async function openEdit(role: EnterpriseRole) {
  editing.value = role
  formError.value = ''
  notice.value = ''
  form.roleKey = role.roleKey
  form.roleName = role.roleName
  form.dataScope = role.dataScope || 'self'
  form.sort = role.sort ?? 0
  form.status = role.status
  form.remark = role.remark || ''
  formOpen.value = true
}

async function submit() {
  formError.value = ''
  if (!form.roleName.trim()) {
    formError.value = '请填写角色名称'
    return
  }
  if (!editing.value && !/^[a-zA-Z][a-zA-Z0-9_]{2,63}$/.test(form.roleKey.trim())) {
    formError.value = '角色标识需以字母开头，可包含字母、数字、下划线，长度 3-64 位'
    return
  }
  const payload: RoleSavePayload = {
    id: editing.value?.id,
    roleKey: form.roleKey.trim(),
    roleName: form.roleName.trim(),
    dataScope: form.dataScope,
    sort: Number(form.sort) || 0,
    status: form.status,
    remark: form.remark.trim() || null
  }
  saving.value = true
  try {
    if (editing.value) {
      await enterpriseRoleApi.update(payload)
      notice.value = '角色已更新'
      formOpen.value = false
      await loadList()
    } else {
      const newId = await enterpriseRoleApi.create(payload)
      formOpen.value = false
      await loadList()
      const created = list.value.find((item) => String(item.id) === String(newId))
      if (created) {
        notice.value = '角色已创建，请勾选菜单权限后保存'
        await openAssign(created)
      } else {
        notice.value = '角色已创建，请在操作列点击「菜单授权」分配菜单'
      }
    }
  } catch (err) {
    formError.value = err instanceof Error ? err.message : '保存失败'
  } finally {
    saving.value = false
  }
}

async function remove(role: EnterpriseRole) {
  if (!window.confirm(`确定删除角色「${role.roleName}」？`)) return
  try {
    await enterpriseRoleApi.remove(role.id)
    notice.value = '角色已删除'
    await loadList()
  } catch (err) {
    error.value = err instanceof Error ? err.message : '删除失败'
  }
}

/* ===== 菜单授权 ===== */
interface MenuRow {
  node: RoleMenuNode
  depth: number
}

const assignOpen = ref(false)
const assignTarget = ref<EnterpriseRole | null>(null)
const menuTreeNodes = ref<RoleMenuNode[]>([])
const menuRows = ref<MenuRow[]>([])
const menuLoading = ref(false)
const menuError = ref('')
const assignSaving = ref(false)
const selected = ref<Set<string>>(new Set())
const parentMap = new Map<string, string | null>()
const collapsed = reactive<Record<string, boolean>>({})

const visibleMenuRows = computed<MenuRow[]>(() => {
  const result: MenuRow[] = []
  const walk = (nodes: RoleMenuNode[], depth: number) => {
    for (const node of nodes) {
      result.push({ node, depth })
      if (node.children?.length && !collapsed[String(node.id)]) {
        walk(node.children, depth + 1)
      }
    }
  }
  walk(menuTreeNodes.value, 0)
  return result
})

function flattenMenus(nodes: RoleMenuNode[], depth = 0, result: MenuRow[] = []) {
  for (const node of nodes) {
    result.push({ node, depth })
    parentMap.set(String(node.id), node.parentId === null ? null : String(node.parentId))
    if (node.children?.length) flattenMenus(node.children, depth + 1, result)
  }
  return result
}

function descendantsOf(node: RoleMenuNode): string[] {
  const ids: string[] = []
  const walk = (nodes: RoleMenuNode[]) => {
    for (const item of nodes) {
      ids.push(String(item.id))
      if (item.children?.length) walk(item.children)
    }
  }
  walk(node.children || [])
  return ids
}

function isChecked(node: RoleMenuNode) {
  return selected.value.has(String(node.id))
}

function toggleMenu(node: RoleMenuNode) {
  const ids = [String(node.id), ...descendantsOf(node)]
  if (selected.value.has(String(node.id))) {
    ids.forEach((id) => selected.value.delete(id))
  } else {
    ids.forEach((id) => selected.value.add(id))
  }
}

function toggleCollapse(node: RoleMenuNode) {
  collapsed[String(node.id)] = !collapsed[String(node.id)]
}

const selectedCount = computed(() => selected.value.size)

async function loadMenuTree() {
  menuLoading.value = true
  menuError.value = ''
  try {
    const tree = await enterpriseRoleApi.menuTree()
    menuTreeNodes.value = tree
    parentMap.clear()
    menuRows.value = flattenMenus(tree)
    collapsedKeysReset()
  } catch (err) {
    menuError.value = err instanceof Error ? err.message : '加载菜单权限失败'
  } finally {
    menuLoading.value = false
  }
}

function collapsedKeysReset() {
  Object.keys(collapsed).forEach((key) => delete collapsed[key])
}

async function openAssign(role: EnterpriseRole) {
  assignTarget.value = role
  selected.value = new Set()
  assignOpen.value = true
  if (!menuRows.value.length) await loadMenuTree()
  else collapsedKeysReset()
  try {
    const ids = await enterpriseRoleApi.menus(role.id)
    const set = new Set(ids.map((id) => String(id)))
    ids.forEach((id) => {
      let parent = parentMap.get(String(id))
      while (parent && parent !== '0') {
        set.add(parent)
        parent = parentMap.get(parent)
      }
    })
    selected.value = set
  } catch (err) {
    menuError.value = err instanceof Error ? err.message : '加载角色权限失败'
  }
}

async function submitAssign() {
  if (!assignTarget.value) return
  assignSaving.value = true
  menuError.value = ''
  try {
    const ids = Array.from(selected.value)
    await enterpriseRoleApi.assignMenus(assignTarget.value.id, ids)
    notice.value = `「${assignTarget.value.roleName}」的菜单权限已更新，该角色下的账号重新登录后左侧菜单与页面可见性同步生效`
    assignOpen.value = false
    await loadList()
  } catch (err) {
    menuError.value = err instanceof Error ? err.message : '授权失败'
  } finally {
    assignSaving.value = false
  }
}

onMounted(loadList)
</script>

<template>
  <div class="space-y-4">
    <section class="rounded-card border border-brand-line bg-white p-4 shadow-card sm:p-5">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 class="font-serif text-[18px] font-bold text-ink">角色管理</h1>
          <p class="mt-1 text-[10.5px] text-ink-faint">
            维护企业内自建角色并分配菜单权限，授权范围不能超过当前账号自身权限。
          </p>
        </div>
        <div class="flex items-center gap-2">
          <button
            class="flex items-center gap-1 rounded-[3px] border border-brand-line px-3 py-1.5 text-[11px] text-ink-soft transition hover:border-brand hover:text-brand"
            :disabled="loading"
            @click="loadList"
          >
            <RefreshCw :size="12" />刷新
          </button>
          <button
            v-if="canAdd"
            class="flex items-center gap-1 rounded-[3px] bg-brand px-3 py-1.5 text-[11px] font-medium text-white transition hover:bg-brand/90"
            @click="openCreate"
          >
            <Plus :size="13" />新增角色
          </button>
        </div>
      </div>

      <p v-if="error" class="mt-3 rounded-[3px] border border-brand/30 bg-brand-soft px-3 py-2 text-[10.5px] text-brand">
        {{ error }}
      </p>
      <p v-if="notice" class="mt-3 rounded-[3px] border border-gold/40 bg-[#FBF7F0] px-3 py-2 text-[10.5px] text-[#8A6A3B]">
        {{ notice }}
      </p>
    </section>

    <section class="rounded-card border border-brand-line bg-white p-3 shadow-card sm:p-4">
      <div class="flex flex-wrap items-end gap-2">
        <label class="flex flex-col gap-1">
          <span class="text-[9.5px] text-ink-faint">关键字</span>
          <input
            v-model="filters.keyword"
            class="w-[180px] rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand"
            placeholder="角色名称 / 标识"
            @keyup.enter="search"
          />
        </label>
        <label class="flex flex-col gap-1">
          <span class="text-[9.5px] text-ink-faint">状态</span>
          <select
            v-model="filters.status"
            class="w-[110px] rounded-[3px] border border-brand-line bg-white px-2 py-1.5 text-[11px] outline-none focus:border-brand"
          >
            <option value="">全部</option>
            <option value="0">启用</option>
            <option value="1">停用</option>
          </select>
        </label>
        <button
          class="flex items-center gap-1 rounded-[3px] bg-brand px-3 py-1.5 text-[11px] font-medium text-white hover:bg-brand/90"
          @click="search"
        >
          <Search :size="12" />查询
        </button>
        <button
          class="rounded-[3px] border border-brand-line px-3 py-1.5 text-[11px] text-ink-soft hover:border-brand hover:text-brand"
          @click="resetFilters"
        >
          重置
        </button>
      </div>
    </section>

    <section class="overflow-hidden rounded-card border border-brand-line bg-white shadow-card">
      <p
        v-if="!loading && !hasCustomRole"
        class="flex items-start gap-2 border-b border-brand-line bg-[#FBF7F0] px-4 py-2.5 text-[10.5px] leading-5 text-[#8A6A3B]"
      >
        <ShieldCheck :size="13" class="mt-0.5 shrink-0" />
        <span>
          当前仅有内置「企业管理员」角色，其菜单权限由系统固定、不可修改。请先点击右上角「新增角色」，
          创建后会自动打开菜单授权，勾选该角色登录后可见的菜单。
        </span>
      </p>
      <div class="overflow-x-auto">
        <table class="w-full min-w-[940px] border-collapse text-left">
          <thead>
            <tr class="border-b border-brand-line bg-[#FAF8F6] text-[10px] uppercase tracking-wider text-ink-faint">
              <th class="px-4 py-2.5 font-medium">角色名称</th>
              <th class="px-3 py-2.5 font-medium">角色标识</th>
              <th class="px-3 py-2.5 font-medium">数据范围</th>
              <th class="px-3 py-2.5 font-medium">员工数</th>
              <th class="px-3 py-2.5 font-medium">状态</th>
              <th class="px-3 py-2.5 font-medium">创建时间</th>
              <th class="px-4 py-2.5 text-right font-medium">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="7" class="px-4 py-10 text-center text-[11px] text-ink-faint">正在加载角色…</td>
            </tr>
            <tr v-else-if="!list.length">
              <td colspan="7" class="px-4 py-10 text-center text-[11px] text-ink-faint">暂无角色数据</td>
            </tr>
            <tr
              v-for="role in list"
              v-else
              :key="role.id"
              class="border-b border-[#F1EDE8] text-[11.5px] transition hover:bg-[#FCFAF8]"
            >
              <td class="px-4 py-2.5">
                <div class="flex items-center gap-1.5">
                  <span class="font-medium text-ink">{{ role.roleName }}</span>
                  <span
                    v-if="isBuiltIn(role)"
                    class="rounded-[2px] border border-gold/40 bg-[#FBF7F0] px-1.5 py-[1px] text-[9px] text-[#8A6A3B]"
                  >
                    内置
                  </span>
                </div>
                <p v-if="role.remark" class="text-[9.5px] text-ink-faint">{{ role.remark }}</p>
              </td>
              <td class="px-3 py-2.5 font-mono text-[10.5px] text-ink-soft">{{ role.roleKey }}</td>
              <td class="px-3 py-2.5 text-ink-soft">{{ scopeLabel(role.dataScope) }}</td>
              <td class="px-3 py-2.5 text-ink-soft">{{ role.employeeCount }}</td>
              <td class="px-3 py-2.5">
                <span
                  class="rounded-[2px] px-1.5 py-[1px] text-[9.5px]"
                  :class="role.status === '0' ? 'bg-[#EDF7EF] text-[#3F7A4B]' : 'bg-[#F5F1EE] text-ink-faint'"
                >
                  {{ role.status === '0' ? '启用' : '停用' }}
                </span>
              </td>
              <td class="px-3 py-2.5 text-ink-soft">{{ formatTime(role.createTime) }}</td>
              <td class="px-4 py-2.5">
                <div class="flex items-center justify-end gap-2.5 whitespace-nowrap">
                  <span
                    v-if="isBuiltIn(role)"
                    class="cursor-not-allowed rounded-[2px] border border-brand-line px-2 py-1 text-[10.5px] text-ink-faint/70"
                    title="内置角色的菜单权限固定为全部企业端菜单，不允许修改"
                  >
                    菜单授权
                  </span>
                  <button
                    v-else-if="canAssign"
                    class="rounded-[2px] border border-brand/40 bg-brand-soft px-2 py-1 text-[10.5px] font-medium text-brand transition hover:bg-brand hover:text-white"
                    @click="openAssign(role)"
                  >
                    菜单授权
                  </button>
                  <button
                    v-if="canEdit"
                    class="rounded-[2px] px-1 py-1 text-[10.5px] text-ink-soft transition hover:text-brand"
                    @click="openEdit(role)"
                  >
                    编辑
                  </button>
                  <button
                    v-if="canRemove && !isBuiltIn(role)"
                    class="rounded-[2px] px-1 py-1 text-[10.5px] text-ink-soft transition hover:text-brand"
                    @click="remove(role)"
                  >
                    删除
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="flex flex-wrap items-center justify-between gap-2 border-t border-brand-line px-4 py-2.5 text-[10.5px] text-ink-faint">
        <div class="flex items-center gap-2">
          <span>共 {{ total }} 条</span>
          <select
            v-model.number="pageSize"
            class="rounded-[2px] border border-brand-line bg-white px-1.5 py-1 text-[10.5px]"
            @change="changePageSize"
          >
            <option :value="10">10 条/页</option>
            <option :value="20">20 条/页</option>
            <option :value="50">50 条/页</option>
          </select>
        </div>
        <div class="flex items-center gap-2">
          <button
            class="rounded-[2px] border border-brand-line px-2 py-1 disabled:opacity-40"
            :disabled="pageNum <= 1"
            @click="changePage(-1)"
          >
            上一页
          </button>
          <span>{{ pageNum }} / {{ totalPages }}</span>
          <button
            class="rounded-[2px] border border-brand-line px-2 py-1 disabled:opacity-40"
            :disabled="pageNum >= totalPages"
            @click="changePage(1)"
          >
            下一页
          </button>
        </div>
      </div>
    </section>

    <!-- 新增 / 编辑抽屉 -->
    <div v-if="formOpen" class="fixed inset-0 z-40 flex justify-end">
      <div class="absolute inset-0 bg-black/30" @click="formOpen = false" />
      <aside class="relative flex h-full w-full max-w-[440px] flex-col bg-white shadow-xl">
        <header class="flex items-center justify-between border-b border-brand-line px-4 py-3">
          <h2 class="font-serif text-[14px] font-bold text-ink">{{ dialogTitle }}</h2>
          <button class="p-1 text-ink-faint hover:text-brand" @click="formOpen = false"><X :size="15" /></button>
        </header>
        <div class="flex-1 space-y-3 overflow-y-auto px-4 py-4">
          <label class="block">
            <span class="text-[10.5px] text-ink-faint">角色名称 *</span>
            <input
              v-model="form.roleName"
              class="mt-1 w-full rounded-[3px] border border-brand-line px-2.5 py-1.5 text-[11.5px] text-ink outline-none focus:border-brand"
              placeholder="如 质量管理员"
            />
          </label>
          <label class="block">
            <span class="text-[10.5px] text-ink-faint">角色标识 *</span>
            <input
              v-model="form.roleKey"
              :disabled="readOnlyBasics"
              class="mt-1 w-full rounded-[3px] border border-brand-line px-2.5 py-1.5 text-[11.5px] text-ink outline-none focus:border-brand disabled:bg-[#F5F1EE] disabled:text-ink-faint"
              placeholder="字母开头，如 quality_admin"
            />
          </label>
          <label class="block">
            <span class="text-[10.5px] text-ink-faint">数据范围</span>
            <select
              v-model="form.dataScope"
              :disabled="readOnlyBasics"
              class="mt-1 w-full rounded-[3px] border border-brand-line bg-white px-2.5 py-1.5 text-[11.5px] text-ink outline-none focus:border-brand disabled:bg-[#F5F1EE] disabled:text-ink-faint"
            >
              <option v-for="(label, value) in DATA_SCOPE_LABELS" :key="value" :value="value">{{ label }}</option>
            </select>
          </label>
          <label class="block">
            <span class="text-[10.5px] text-ink-faint">排序值（越小越靠前）</span>
            <input
              v-model.number="form.sort"
              type="number"
              class="mt-1 w-full rounded-[3px] border border-brand-line px-2.5 py-1.5 text-[11.5px] text-ink outline-none focus:border-brand"
            />
          </label>
          <label class="block">
            <span class="text-[10.5px] text-ink-faint">状态</span>
            <select
              v-model="form.status"
              :disabled="readOnlyBasics"
              class="mt-1 w-full rounded-[3px] border border-brand-line bg-white px-2.5 py-1.5 text-[11.5px] text-ink outline-none focus:border-brand disabled:bg-[#F5F1EE] disabled:text-ink-faint"
            >
              <option value="0">启用</option>
              <option value="1">停用</option>
            </select>
          </label>
          <label class="block">
            <span class="text-[10.5px] text-ink-faint">备注</span>
            <textarea
              v-model="form.remark"
              rows="3"
              class="mt-1 w-full rounded-[3px] border border-brand-line px-2.5 py-1.5 text-[11.5px] text-ink outline-none focus:border-brand"
              placeholder="选填"
            />
          </label>
          <p v-if="readOnlyBasics" class="rounded-[3px] border border-gold/40 bg-[#FBF7F0] px-2.5 py-1.5 text-[10px] text-[#8A6A3B]">
            内置角色的标识、数据范围、状态与菜单权限由系统固定，仅可修改名称与备注。
          </p>
          <p v-else class="rounded-[3px] bg-[#FAF8F6] px-2.5 py-1.5 text-[10px] text-ink-faint">
            角色创建后请在列表中点击「菜单授权」为其分配可访问的功能菜单。
          </p>
          <p v-if="formError" class="rounded-[3px] bg-brand-soft px-2.5 py-1.5 text-[10.5px] text-brand">
            {{ formError }}
          </p>
        </div>
        <footer class="flex justify-end gap-2 border-t border-brand-line px-4 py-3">
          <button
            class="rounded-[3px] border border-brand-line px-3 py-1.5 text-[11px] text-ink-soft hover:border-brand hover:text-brand"
            @click="formOpen = false"
          >
            取消
          </button>
          <button
            class="rounded-[3px] bg-brand px-3 py-1.5 text-[11px] font-medium text-white disabled:opacity-60"
            :disabled="saving"
            @click="submit"
          >
            {{ saving ? '保存中…' : '保存' }}
          </button>
        </footer>
      </aside>
    </div>

    <!-- 菜单授权抽屉 -->
    <div v-if="assignOpen && assignTarget" class="fixed inset-0 z-40 flex justify-end">
      <div class="absolute inset-0 bg-black/30" @click="assignOpen = false" />
      <aside class="relative flex h-full w-full max-w-[460px] flex-col bg-white shadow-xl">
        <header class="flex items-center justify-between border-b border-brand-line px-4 py-3">
          <div>
            <h2 class="font-serif text-[14px] font-bold text-ink">菜单授权</h2>
            <p class="mt-0.5 text-[10px] text-ink-faint">
              {{ assignTarget.roleName }}（{{ assignTarget.roleKey }}）· 已选 {{ selectedCount }} 项
            </p>
          </div>
          <button class="p-1 text-ink-faint hover:text-brand" @click="assignOpen = false"><X :size="15" /></button>
        </header>
        <div class="flex-1 overflow-y-auto px-4 py-3">
          <p class="mb-2 rounded-[3px] bg-[#FAF8F6] px-2.5 py-1.5 text-[10px] leading-5 text-ink-faint">
            勾选的菜单决定该角色账号登录后左侧可见的菜单；未勾选的页面即使直接输入地址也会被拦截。
          </p>
          <p v-if="menuLoading" class="py-8 text-center text-[11px] text-ink-faint">正在加载菜单权限…</p>
          <p v-else-if="menuError" class="rounded-[3px] bg-brand-soft px-2.5 py-1.5 text-[10.5px] text-brand">
            {{ menuError }}
          </p>
          <div v-else class="space-y-0.5">
            <div
              v-for="row in visibleMenuRows"
              :key="row.node.id"
              class="flex items-center gap-1.5 rounded-[2px] px-1 py-1 text-[11px] hover:bg-[#FCFAF8]"
              :style="{ paddingLeft: `${row.depth * 16 + 4}px` }"
            >
              <button
                v-if="row.node.children?.length"
                class="flex h-4 w-4 shrink-0 items-center justify-center text-ink-faint hover:text-brand"
                @click="toggleCollapse(row.node)"
              >
                <ChevronDown v-if="!collapsed[String(row.node.id)]" :size="12" />
                <ChevronRight v-else :size="12" />
              </button>
              <span v-else class="inline-block h-4 w-4 shrink-0" />
              <input
                type="checkbox"
                class="accent-[#8A1C24]"
                :checked="isChecked(row.node)"
                @change="toggleMenu(row.node)"
              />
              <span
                class="text-ink"
                :class="row.node.menuType === 'B' ? 'text-ink-soft' : 'font-medium'"
              >
                {{ row.node.menuName }}
              </span>
              <span
                class="rounded-[2px] px-1.5 py-[1px] text-[9px]"
                :class="
                  row.node.menuType === 'B'
                    ? 'bg-[#F5F1EE] text-ink-faint'
                    : 'border border-brand-line bg-brand-soft/60 text-brand'
                "
              >
                {{ MENU_TYPE_LABELS[row.node.menuType] || row.node.menuType }}
              </span>
              <span v-if="row.node.perms" class="truncate font-mono text-[9px] text-ink-faint">
                {{ row.node.perms }}
              </span>
            </div>
            <p v-if="!visibleMenuRows.length" class="py-8 text-center text-[11px] text-ink-faint">
              暂无可授权的菜单
            </p>
          </div>
        </div>
        <footer class="flex justify-end gap-2 border-t border-brand-line px-4 py-3">
          <button
            class="rounded-[3px] border border-brand-line px-3 py-1.5 text-[11px] text-ink-soft hover:border-brand hover:text-brand"
            @click="assignOpen = false"
          >
            取消
          </button>
          <button
            class="rounded-[3px] bg-brand px-3 py-1.5 text-[11px] font-medium text-white disabled:opacity-60"
            :disabled="assignSaving || menuLoading"
            @click="submitAssign"
          >
            {{ assignSaving ? '保存中…' : '保存授权' }}
          </button>
        </footer>
      </aside>
    </div>
  </div>
</template>

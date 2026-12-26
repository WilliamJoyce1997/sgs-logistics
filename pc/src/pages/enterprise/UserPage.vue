<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { KeyRound, Pencil, Plus, RefreshCw, Search, ShieldCheck, Trash2, UserCog, X } from '@lucide/vue'
import {
  enterpriseDeptApi,
  enterpriseRoleApi,
  enterpriseUserApi,
  type EnterpriseDept,
  type EnterpriseRole,
  type EnterpriseStaff,
  type StaffSavePayload
} from '../../api/enterprise'
import { useEnterpriseAuth } from '../../composables/useEnterpriseAuth'

const { can, user: currentUser } = useEnterpriseAuth()

const canAdd = computed(() => can('enterprise:user:add'))
const canEdit = computed(() => can('enterprise:user:edit'))
const canRemove = computed(() => can('enterprise:user:remove'))
const canStatus = computed(() => can('enterprise:user:status'))
const canResetPwd = computed(() => can('enterprise:user:resetPwd'))
const canAssignRole = computed(() => can('enterprise:user:assignRole'))

interface DeptOption {
  id: number | string
  deptName: string
  depth: number
  status: string
}

const deptTree = ref<EnterpriseDept[]>([])
const roles = ref<EnterpriseRole[]>([])
const list = ref<EnterpriseStaff[]>([])
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(10)
const loading = ref(false)
const error = ref('')
const notice = ref('')
const tempPassword = ref('')

const filters = reactive({
  keyword: '',
  deptId: '' as number | string | '',
  includeSubDept: true,
  roleId: '' as number | string | '',
  status: ''
})

function flatten(nodes: EnterpriseDept[], depth = 0, result: DeptOption[] = []) {
  for (const node of nodes) {
    result.push({ id: node.id, deptName: node.deptName, depth, status: node.status })
    if (node.children?.length) flatten(node.children, depth + 1, result)
  }
  return result
}

const deptOptions = computed(() => flatten(deptTree.value))
const enabledDeptOptions = computed(() => deptOptions.value.filter((item) => item.status === '0'))
const enabledRoles = computed(() => roles.value.filter((item) => item.status === '0'))

function indented(name: string, depth: number) {
  return `${'　'.repeat(Math.max(depth, 0))}${name}`
}

async function loadOptions() {
  const [deptResult, roleResult] = await Promise.allSettled([
    enterpriseDeptApi.tree(),
    enterpriseRoleApi.list()
  ])
  if (deptResult.status === 'fulfilled') {
    deptTree.value = deptResult.value
  }
  if (roleResult.status === 'fulfilled') {
    roles.value = roleResult.value
  }
}

async function loadList() {
  loading.value = true
  error.value = ''
  try {
    const data = await enterpriseUserApi.page({
      pageNum: pageNum.value,
      pageSize: pageSize.value,
      keyword: filters.keyword.trim() || undefined,
      deptId: filters.deptId || undefined,
      includeSubDept: filters.includeSubDept,
      roleId: filters.roleId || undefined,
      status: filters.status || undefined
    })
    list.value = data.list
    total.value = data.total
  } catch (err) {
    error.value = err instanceof Error ? err.message : '加载员工列表失败'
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
  filters.deptId = ''
  filters.includeSubDept = true
  filters.roleId = ''
  filters.status = ''
  search()
}

const totalPages = computed(() => Math.max(Math.ceil(total.value / pageSize.value), 1))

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

function formatTime(value: string | null) {
  if (!value) return '—'
  return value.replace('T', ' ').slice(0, 16)
}

function isSelf(row: EnterpriseStaff) {
  return currentUser.value?.userId != null && String(currentUser.value.userId) === String(row.id)
}

/* ===== 新增 / 编辑抽屉 ===== */
const formOpen = ref(false)
const formError = ref('')
const saving = ref(false)
const editingId = ref<number | string | null>(null)
const form = reactive({
  nickname: '',
  username: '',
  phone: '',
  email: '',
  deptId: '' as number | string | '',
  empNo: '',
  jobTitle: '',
  status: '0',
  password: '',
  roleIds: [] as (number | string)[]
})

const dialogTitle = computed(() => (editingId.value ? '编辑员工' : '新增员工'))

function resetForm() {
  editingId.value = null
  Object.assign(form, {
    nickname: '',
    username: '',
    phone: '',
    email: '',
    deptId: '',
    empNo: '',
    jobTitle: '',
    status: '0',
    password: '',
    roleIds: []
  })
  formError.value = ''
}

function openCreate() {
  resetForm()
  notice.value = ''
  tempPassword.value = ''
  formOpen.value = true
}

async function openEdit(row: EnterpriseStaff) {
  resetForm()
  editingId.value = row.id
  notice.value = ''
  try {
    const detail = await enterpriseUserApi.detail(row.id)
    Object.assign(form, {
      nickname: detail.nickname,
      username: detail.username,
      phone: detail.phone || '',
      email: detail.email || '',
      deptId: detail.deptId ?? '',
      empNo: detail.empNo || '',
      jobTitle: detail.jobTitle || '',
      status: detail.status,
      password: '',
      roleIds: [...(detail.roleIds || [])]
    })
    formOpen.value = true
  } catch (err) {
    error.value = err instanceof Error ? err.message : '加载员工详情失败'
  }
}

function toggleFormRole(id: number | string) {
  const index = form.roleIds.findIndex((item) => String(item) === String(id))
  if (index >= 0) {
    form.roleIds.splice(index, 1)
  } else {
    form.roleIds.push(id)
  }
}

async function submit() {
  formError.value = ''
  if (!form.nickname.trim()) {
    formError.value = '请填写员工姓名'
    return
  }
  if (!/^1[3-9]\d{9}$/.test(form.phone.trim())) {
    formError.value = '请输入正确的手机号'
    return
  }
  if (!form.deptId) {
    formError.value = '请选择所属部门'
    return
  }
  if (!editingId.value && form.username.trim() && form.username.trim().length < 3) {
    formError.value = '登录名长度需在 3-32 位之间'
    return
  }
  const payload: StaffSavePayload = {
    id: editingId.value ?? undefined,
    username: editingId.value ? null : form.username.trim() || null,
    password: editingId.value ? null : form.password.trim() || null,
    nickname: form.nickname.trim(),
    phone: form.phone.trim(),
    email: form.email.trim() || null,
    deptId: form.deptId,
    empNo: form.empNo.trim() || null,
    jobTitle: form.jobTitle.trim() || null,
    status: form.status,
    roleIds: form.roleIds
  }
  saving.value = true
  try {
    if (editingId.value) {
      await enterpriseUserApi.update(payload)
      notice.value = '员工信息已更新'
      tempPassword.value = ''
    } else {
      const result = await enterpriseUserApi.create(payload)
      notice.value = '员工已创建'
      tempPassword.value = result.password || ''
    }
    formOpen.value = false
    await loadList()
  } catch (err) {
    formError.value = err instanceof Error ? err.message : '保存失败'
  } finally {
    saving.value = false
  }
}

/* ===== 分配角色 ===== */
const roleOpen = ref(false)
const roleTarget = ref<EnterpriseStaff | null>(null)
const roleSelection = ref<(number | string)[]>([])
const roleSaving = ref(false)
const roleError = ref('')

function openRole(row: EnterpriseStaff) {
  roleTarget.value = row
  roleSelection.value = [...(row.roleIds || [])]
  roleError.value = ''
  roleOpen.value = true
}

function toggleRole(id: number | string) {
  const index = roleSelection.value.findIndex((item) => String(item) === String(id))
  if (index >= 0) {
    roleSelection.value.splice(index, 1)
  } else {
    roleSelection.value.push(id)
  }
}

async function submitRoles() {
  if (!roleTarget.value) return
  roleSaving.value = true
  roleError.value = ''
  try {
    await enterpriseUserApi.assignRoles(roleTarget.value.id, roleSelection.value)
    notice.value = '角色已更新'
    roleOpen.value = false
    await loadList()
  } catch (err) {
    roleError.value = err instanceof Error ? err.message : '分配角色失败'
  } finally {
    roleSaving.value = false
  }
}

async function toggleStatus(row: EnterpriseStaff) {
  const target = row.status === '0' ? '1' : '0'
  if (!window.confirm(`确定${target === '0' ? '启用' : '停用'}员工「${row.nickname}」？`)) return
  try {
    await enterpriseUserApi.changeStatus(row.id, target)
    notice.value = target === '0' ? '员工已启用' : '员工已停用'
    await loadList()
  } catch (err) {
    error.value = err instanceof Error ? err.message : '状态变更失败'
  }
}

async function resetPassword(row: EnterpriseStaff) {
  if (!window.confirm(`确定重置员工「${row.nickname}」的登录密码？重置后需使用新密码登录。`)) return
  try {
    const result = await enterpriseUserApi.resetPassword(row.id)
    notice.value = `已重置「${row.nickname}」的登录密码，首次登录需修改密码`
    tempPassword.value = result.password || ''
  } catch (err) {
    error.value = err instanceof Error ? err.message : '重置密码失败'
  }
}

async function remove(row: EnterpriseStaff) {
  if (!window.confirm(`确定删除员工「${row.nickname}」？`)) return
  try {
    await enterpriseUserApi.remove(row.id)
    notice.value = '员工已删除'
    await loadList()
  } catch (err) {
    error.value = err instanceof Error ? err.message : '删除失败'
  }
}

onMounted(async () => {
  await loadOptions()
  await loadList()
})
</script>

<template>
  <div class="space-y-4">
    <section class="rounded-card border border-brand-line bg-white p-4 shadow-card sm:p-5">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 class="font-serif text-[18px] font-bold text-ink">员工管理</h1>
          <p class="mt-1 text-[10.5px] text-ink-faint">
            维护企业员工账号、所属部门与角色权限，列表按当前账号数据范围展示。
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
            <Plus :size="13" />新增员工
          </button>
        </div>
      </div>

      <p v-if="error" class="mt-3 rounded-[3px] border border-brand/30 bg-brand-soft px-3 py-2 text-[10.5px] text-brand">
        {{ error }}
      </p>
      <p v-if="notice" class="mt-3 rounded-[3px] border border-gold/40 bg-[#FBF7F0] px-3 py-2 text-[10.5px] text-[#8A6A3B]">
        {{ notice }}
      </p>
      <p v-if="tempPassword" class="mt-2 rounded-[3px] border border-gold/40 bg-[#FBF7F0] px-3 py-2 text-[10.5px] text-[#8A6A3B]">
        临时密码：<span class="font-mono text-[11.5px] font-bold text-ink">{{ tempPassword }}</span>
        <span class="ml-1 text-[9.5px]">（仅本次展示，请及时告知员工并提醒其登录后修改）</span>
      </p>
    </section>

    <section class="rounded-card border border-brand-line bg-white p-3 shadow-card sm:p-4">
      <div class="flex flex-wrap items-end gap-2">
        <label class="flex flex-col gap-1">
          <span class="text-[9.5px] text-ink-faint">关键字</span>
          <input
            v-model="filters.keyword"
            class="w-[160px] rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand"
            placeholder="姓名 / 登录名 / 手机"
            @keyup.enter="search"
          />
        </label>
        <label class="flex flex-col gap-1">
          <span class="text-[9.5px] text-ink-faint">所属部门</span>
          <select
            v-model="filters.deptId"
            class="w-[170px] rounded-[3px] border border-brand-line bg-white px-2 py-1.5 text-[11px] outline-none focus:border-brand"
          >
            <option value="">全部部门</option>
            <option v-for="item in deptOptions" :key="item.id" :value="item.id">
              {{ indented(item.deptName, item.depth) }}
            </option>
          </select>
        </label>
        <label class="flex items-center gap-1.5 pb-1.5 text-[10.5px] text-ink-soft">
          <input v-model="filters.includeSubDept" type="checkbox" class="accent-[#8A1C24]" />含下级部门
        </label>
        <label class="flex flex-col gap-1">
          <span class="text-[9.5px] text-ink-faint">角色</span>
          <select
            v-model="filters.roleId"
            class="w-[140px] rounded-[3px] border border-brand-line bg-white px-2 py-1.5 text-[11px] outline-none focus:border-brand"
          >
            <option value="">全部角色</option>
            <option v-for="item in roles" :key="item.id" :value="item.id">{{ item.roleName }}</option>
          </select>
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
      <div class="overflow-x-auto">
        <table class="w-full min-w-[980px] border-collapse text-left">
          <thead>
            <tr class="border-b border-brand-line bg-[#FAF8F6] text-[10px] uppercase tracking-wider text-ink-faint">
              <th class="px-4 py-2.5 font-medium">员工</th>
              <th class="px-3 py-2.5 font-medium">手机号</th>
              <th class="px-3 py-2.5 font-medium">所属部门</th>
              <th class="px-3 py-2.5 font-medium">职务</th>
              <th class="px-3 py-2.5 font-medium">角色</th>
              <th class="px-3 py-2.5 font-medium">状态</th>
              <th class="px-3 py-2.5 font-medium">最近登录</th>
              <th class="px-4 py-2.5 text-right font-medium">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="8" class="px-4 py-10 text-center text-[11px] text-ink-faint">正在加载员工…</td>
            </tr>
            <tr v-else-if="!list.length">
              <td colspan="8" class="px-4 py-10 text-center text-[11px] text-ink-faint">暂无员工数据</td>
            </tr>
            <tr
              v-for="row in list"
              v-else
              :key="row.id"
              class="border-b border-[#F1EDE8] text-[11.5px] transition hover:bg-[#FCFAF8]"
            >
              <td class="px-4 py-2.5">
                <p class="font-medium text-ink">
                  {{ row.nickname }}
                  <span v-if="isSelf(row)" class="ml-1 rounded-[2px] bg-brand-soft px-1.5 py-[1px] text-[9px] text-brand">本人</span>
                </p>
                <p class="font-mono text-[9.5px] text-ink-faint">{{ row.username }}</p>
              </td>
              <td class="px-3 py-2.5 text-ink-soft">{{ row.phone || '—' }}</td>
              <td class="px-3 py-2.5 text-ink-soft">{{ row.deptName || '—' }}</td>
              <td class="px-3 py-2.5">
                <p class="text-ink-soft">{{ row.jobTitle || '—' }}</p>
                <p class="text-[9.5px] text-ink-faint">{{ row.empNo ? `工号 ${row.empNo}` : '' }}</p>
              </td>
              <td class="px-3 py-2.5">
                <div class="flex flex-wrap gap-1">
                  <span
                    v-for="name in row.roleNames"
                    :key="name"
                    class="rounded-[2px] border border-brand-line bg-brand-soft/60 px-1.5 py-[1px] text-[9.5px] text-brand"
                  >
                    {{ name }}
                  </span>
                  <span v-if="!row.roleNames?.length" class="text-ink-faint">—</span>
                </div>
              </td>
              <td class="px-3 py-2.5">
                <span
                  class="rounded-[2px] px-1.5 py-[1px] text-[9.5px]"
                  :class="row.status === '0' ? 'bg-[#EDF7EF] text-[#3F7A4B]' : 'bg-[#F5F1EE] text-ink-faint'"
                >
                  {{ row.status === '0' ? '启用' : '停用' }}
                </span>
                <span v-if="row.passwordExpired" class="ml-1 text-[9px] text-[#B4692A]">待改密</span>
              </td>
              <td class="px-3 py-2.5 text-ink-soft">{{ formatTime(row.lastLoginTime) }}</td>
              <td class="px-4 py-2.5">
                <div class="flex items-center justify-end gap-1">
                  <button
                    v-if="canEdit"
                    class="rounded-[2px] p-1 text-ink-faint hover:bg-brand-soft hover:text-brand"
                    title="编辑"
                    @click="openEdit(row)"
                  >
                    <Pencil :size="13" />
                  </button>
                  <button
                    v-if="canAssignRole"
                    class="rounded-[2px] p-1 text-ink-faint hover:bg-brand-soft hover:text-brand"
                    title="分配角色"
                    @click="openRole(row)"
                  >
                    <ShieldCheck :size="13" />
                  </button>
                  <button
                    v-if="canResetPwd"
                    class="rounded-[2px] p-1 text-ink-faint hover:bg-brand-soft hover:text-brand"
                    title="重置密码"
                    @click="resetPassword(row)"
                  >
                    <KeyRound :size="13" />
                  </button>
                  <button
                    v-if="canStatus && !isSelf(row)"
                    class="rounded-[2px] border border-brand-line px-2 py-0.5 text-[10px] text-ink-soft hover:border-brand hover:text-brand"
                    @click="toggleStatus(row)"
                  >
                    {{ row.status === '0' ? '停用' : '启用' }}
                  </button>
                  <button
                    v-if="canRemove && !isSelf(row)"
                    class="rounded-[2px] p-1 text-ink-faint hover:bg-brand-soft hover:text-brand"
                    title="删除"
                    @click="remove(row)"
                  >
                    <Trash2 :size="13" />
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
      <aside class="relative flex h-full w-full max-w-[520px] flex-col bg-white shadow-xl">
        <header class="flex items-center justify-between border-b border-brand-line px-4 py-3">
          <h2 class="font-serif text-[14px] font-bold text-ink">{{ dialogTitle }}</h2>
          <button class="p-1 text-ink-faint hover:text-brand" @click="formOpen = false"><X :size="15" /></button>
        </header>
        <div class="flex-1 space-y-4 overflow-y-auto px-4 py-4">
          <div>
            <p class="mb-2 flex items-center gap-1 text-[11px] font-semibold text-ink"><span class="h-3 w-[2px] bg-gold" />账号信息</p>
            <div class="grid grid-cols-2 gap-2.5">
              <label class="block">
                <span class="text-[10px] text-ink-faint">姓名 *</span>
                <input v-model="form.nickname" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">手机号 *</span>
                <input v-model="form.phone" maxlength="11" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">登录名{{ editingId ? '' : '（留空默认用手机号）' }}</span>
                <input
                  v-model="form.username"
                  :disabled="Boolean(editingId)"
                  class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand disabled:bg-[#F5F1EE] disabled:text-ink-faint"
                />
              </label>
              <label v-if="!editingId" class="block">
                <span class="text-[10px] text-ink-faint">初始密码（留空自动生成）</span>
                <input v-model="form.password" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" placeholder="留空则生成随机密码" />
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">邮箱</span>
                <input v-model="form.email" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">状态</span>
                <select v-model="form.status" class="mt-1 w-full rounded-[3px] border border-brand-line bg-white px-2 py-1.5 text-[11px] outline-none focus:border-brand">
                  <option value="0">启用</option>
                  <option value="1">停用</option>
                </select>
              </label>
            </div>
          </div>

          <div>
            <p class="mb-2 flex items-center gap-1 text-[11px] font-semibold text-ink"><span class="h-3 w-[2px] bg-gold" />任职信息</p>
            <div class="grid grid-cols-2 gap-2.5">
              <label class="block">
                <span class="text-[10px] text-ink-faint">所属部门 *</span>
                <select v-model="form.deptId" class="mt-1 w-full rounded-[3px] border border-brand-line bg-white px-2 py-1.5 text-[11px] outline-none focus:border-brand">
                  <option value="">请选择部门</option>
                  <option v-for="item in enabledDeptOptions" :key="item.id" :value="item.id">
                    {{ indented(item.deptName, item.depth) }}
                  </option>
                </select>
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">工号</span>
                <input v-model="form.empNo" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
              <label class="block">
                <span class="text-[10px] text-ink-faint">职务</span>
                <input v-model="form.jobTitle" class="mt-1 w-full rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] outline-none focus:border-brand" />
              </label>
            </div>
          </div>

          <div>
            <p class="mb-2 flex items-center gap-1 text-[11px] font-semibold text-ink"><span class="h-3 w-[2px] bg-gold" />角色</p>
            <div class="flex flex-wrap gap-1.5">
              <button
                v-for="role in enabledRoles"
                :key="role.id"
                class="rounded-[2px] border px-2 py-1 text-[10.5px] transition"
                :class="
                  form.roleIds.some((item) => String(item) === String(role.id))
                    ? 'border-brand bg-brand-soft text-brand'
                    : 'border-brand-line text-ink-soft hover:border-brand/50'
                "
                @click="toggleFormRole(role.id)"
              >
                {{ role.roleName }}
              </button>
              <span v-if="!enabledRoles.length" class="text-[10.5px] text-ink-faint">暂无可分配角色</span>
            </div>
          </div>

          <p v-if="formError" class="rounded-[3px] bg-brand-soft px-2.5 py-1.5 text-[10.5px] text-brand">{{ formError }}</p>
        </div>
        <footer class="flex justify-end gap-2 border-t border-brand-line px-4 py-3">
          <button class="rounded-[3px] border border-brand-line px-3 py-1.5 text-[11px] text-ink-soft hover:border-brand hover:text-brand" @click="formOpen = false">取消</button>
          <button class="rounded-[3px] bg-brand px-3 py-1.5 text-[11px] font-medium text-white disabled:opacity-60" :disabled="saving" @click="submit">
            {{ saving ? '保存中…' : '保存' }}
          </button>
        </footer>
      </aside>
    </div>

    <!-- 分配角色弹窗 -->
    <div v-if="roleOpen && roleTarget" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/30" @click="roleOpen = false" />
      <div class="relative w-[400px] rounded-card border border-brand-line bg-white p-4 shadow-xl">
        <h2 class="flex items-center gap-1.5 font-serif text-[14px] font-bold text-ink">
          <UserCog :size="14" class="text-brand" />分配角色
        </h2>
        <p class="mt-1 text-[10.5px] text-ink-faint">{{ roleTarget.nickname }}（{{ roleTarget.username }}）</p>
        <div class="mt-3 max-h-[260px] space-y-1.5 overflow-y-auto">
          <label
            v-for="role in roles"
            :key="role.id"
            class="flex cursor-pointer items-center gap-2 rounded-[3px] border border-brand-line px-2.5 py-1.5 text-[11px] hover:border-brand/50"
            :class="
              roleSelection.some((item) => String(item) === String(role.id))
                ? 'border-brand bg-brand-soft/50 text-brand'
                : 'text-ink-soft'
            "
          >
            <input
              type="checkbox"
              class="accent-[#8A1C24]"
              :checked="roleSelection.some((item) => String(item) === String(role.id))"
              :disabled="role.status !== '0'"
              @change="toggleRole(role.id)"
            />
            {{ role.roleName }}
            <span v-if="role.builtIn === '1'" class="ml-auto text-[9px] text-ink-faint">内置</span>
            <span v-else-if="role.status !== '0'" class="ml-auto text-[9px] text-ink-faint">已停用</span>
          </label>
          <p v-if="!roles.length" class="py-4 text-center text-[10.5px] text-ink-faint">暂无可分配角色</p>
        </div>
        <p v-if="roleError" class="mt-2 rounded-[3px] bg-brand-soft px-2.5 py-1.5 text-[10.5px] text-brand">{{ roleError }}</p>
        <div class="mt-4 flex justify-end gap-2">
          <button class="rounded-[3px] border border-brand-line px-3 py-1.5 text-[11px] text-ink-soft hover:border-brand hover:text-brand" @click="roleOpen = false">取消</button>
          <button
            class="rounded-[3px] bg-brand px-3 py-1.5 text-[11px] font-medium text-white disabled:opacity-60"
            :disabled="roleSaving"
            @click="submitRoles"
          >
            {{ roleSaving ? '保存中…' : '保存' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

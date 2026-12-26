<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import {
  AlertTriangle,
  CircleCheck,
  Filter,
  KeyRound,
  Loader2,
  Pencil,
  RefreshCw,
  Search,
  Trash2,
  UserPlus
} from '@lucide/vue'
import BaseModal from '../quote/BaseModal.vue'
import { ApiError } from '../../api/http'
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

const { can, permissions } = useEnterpriseAuth()

/** 未取到菜单权限时不做前端隐藏，后端仍会拦截无权限操作 */
function allow(perm: string) {
  return permissions.value.length === 0 || can(perm)
}
const canAdd = computed(() => allow('enterprise:user:add'))
const canEdit = computed(() => allow('enterprise:user:edit'))
const canRemove = computed(() => allow('enterprise:user:remove'))
const canStatus = computed(() => allow('enterprise:user:status'))
const canReset = computed(() => allow('enterprise:user:resetPwd'))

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

/* ---------------- 部门 / 角色选项 ---------------- */
const depts = ref<EnterpriseDept[]>([])
const roles = ref<EnterpriseRole[]>([])

interface DeptRow {
  id: string
  name: string
  level: number
  status: string
}

function flattenDept(nodes: EnterpriseDept[], level = 1): DeptRow[] {
  return nodes.flatMap((node) => [
    { id: String(node.id), name: node.deptName, level, status: node.status },
    ...flattenDept(node.children || [], level + 1)
  ])
}

const deptRows = computed(() => flattenDept(depts.value))
const formDeptOptions = computed(() => deptRows.value.filter((item) => item.status === '0'))
const roleOptions = computed(() => roles.value.filter((item) => item.status === '0'))

function indent(level: number) {
  return '　'.repeat(Math.max(level - 1, 0))
}

async function loadOptions() {
  try {
    const [deptTree, roleList] = await Promise.all([enterpriseDeptApi.tree(), enterpriseRoleApi.list()])
    depts.value = deptTree
    roles.value = roleList
  } catch (e) {
    error.value = errMessage(e, '部门或角色选项加载失败')
  }
}

/* ---------------- 列表 ---------------- */
const list = ref<EnterpriseStaff[]>([])
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(10)
const filters = ref({ keyword: '', deptId: '', status: '' })

const totalPages = computed(() => Math.max(Math.ceil(total.value / pageSize.value), 1))

async function loadList() {
  loading.value = true
  error.value = ''
  try {
    const data = await enterpriseUserApi.page({
      pageNum: pageNum.value,
      pageSize: pageSize.value,
      keyword: filters.value.keyword.trim() || undefined,
      deptId: filters.value.deptId || undefined,
      includeSubDept: true,
      status: filters.value.status || undefined
    })
    list.value = data.list
    total.value = data.total
  } catch (e) {
    error.value = errMessage(e, '员工列表加载失败')
  } finally {
    loading.value = false
  }
}

function search() {
  pageNum.value = 1
  void loadList()
}

function resetFilters() {
  filters.value = { keyword: '', deptId: '', status: '' }
  search()
}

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

async function loadAll() {
  await loadOptions()
  await loadList()
}

function lastLoginLabel(value: string | null) {
  if (!value) return '—'
  const text = value.replace('T', ' ')
  return text.length >= 16 ? text.slice(0, 16) : text
}

function statusClass(status: string) {
  return status === '0'
    ? 'border-[#C8E6C9] bg-[#E8F5E9] text-[#2E7D32]'
    : 'border-[#E7E3DE] bg-[#FAFAFA] text-ink-faint'
}

/* ---------------- 新增 / 编辑 ---------------- */
interface StaffForm {
  nickname: string
  phone: string
  empNo: string
  jobTitle: string
  email: string
  deptId: string
  roleIds: string[]
  status: string
}

function emptyStaffForm(): StaffForm {
  return { nickname: '', phone: '', empNo: '', jobTitle: '', email: '', deptId: '', roleIds: [], status: '0' }
}

const formOpen = ref(false)
const editingId = ref<string | null>(null)
const staffForm = ref<StaffForm>(emptyStaffForm())
const formError = ref('')
const saving = ref(false)

const formTitle = computed(() => (editingId.value ? '编辑员工' : '新增员工'))

function openCreate() {
  editingId.value = null
  staffForm.value = emptyStaffForm()
  formError.value = ''
  formOpen.value = true
}

async function openEdit(staff: EnterpriseStaff) {
  formError.value = ''
  try {
    const detail = await enterpriseUserApi.detail(staff.id)
    editingId.value = String(staff.id)
    staffForm.value = {
      nickname: detail.nickname,
      phone: detail.phone ?? '',
      empNo: detail.empNo ?? '',
      jobTitle: detail.jobTitle ?? '',
      email: detail.email ?? '',
      deptId: detail.deptId === null || detail.deptId === undefined ? '' : String(detail.deptId),
      roleIds: (detail.roleIds || []).map((id) => String(id)),
      status: detail.status
    }
    formOpen.value = true
  } catch (e) {
    error.value = errMessage(e, '员工详情加载失败')
  }
}

function toggleRole(id: string) {
  const current = staffForm.value.roleIds
  staffForm.value.roleIds = current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
}

async function submitStaff() {
  const form = staffForm.value
  const nickname = form.nickname.trim()
  const phone = form.phone.trim()
  if (!nickname) {
    formError.value = '请填写员工姓名'
    return
  }
  if (!/^1[3-9]\d{9}$/.test(phone)) {
    formError.value = '请填写正确的手机号'
    return
  }
  if (!form.deptId) {
    formError.value = '请选择所属部门'
    return
  }
  if (!form.roleIds.length) {
    formError.value = '请至少选择一个角色'
    return
  }
  const payload: StaffSavePayload = {
    id: editingId.value ?? undefined,
    nickname,
    phone,
    empNo: form.empNo.trim() || null,
    jobTitle: form.jobTitle.trim() || null,
    email: form.email.trim() || null,
    deptId: form.deptId,
    roleIds: form.roleIds,
    status: form.status
  }
  saving.value = true
  formError.value = ''
  try {
    if (editingId.value) {
      await enterpriseUserApi.update(payload)
      formOpen.value = false
      await loadAll()
      notify(`员工「${nickname}」已更新`)
    } else {
      const result = await enterpriseUserApi.create(payload)
      formOpen.value = false
      await loadAll()
      if (result?.password) {
        showPassword('员工已新增', nickname, result.password)
      } else {
        notify(`员工「${nickname}」已新增`)
      }
    }
  } catch (e) {
    formError.value = errMessage(e, '员工保存失败')
  } finally {
    saving.value = false
  }
}

/* ---------------- 启停 / 重置密码 / 删除 ---------------- */
async function toggleStatus(staff: EnterpriseStaff) {
  const target = staff.status === '0' ? '1' : '0'
  const label = target === '0' ? '启用' : '停用'
  if (target === '1' && !window.confirm(`确定停用员工「${staff.nickname}」？停用后该账号将立即退出登录。`)) return
  try {
    await enterpriseUserApi.changeStatus(staff.id, target)
    await loadList()
    notify(`员工「${staff.nickname}」已${label}`)
  } catch (e) {
    error.value = errMessage(e, `员工${label}失败`)
  }
}

const passwordOpen = ref(false)
const passwordTitle = ref('')
const passwordValue = ref('')
const passwordTarget = ref('')

function showPassword(title: string, target: string, password: string) {
  passwordTitle.value = title
  passwordTarget.value = target
  passwordValue.value = password
  passwordOpen.value = true
}

async function resetPassword(staff: EnterpriseStaff) {
  if (!window.confirm(`确定重置员工「${staff.nickname}」的登录密码？重置后该账号需重新登录。`)) return
  try {
    const result = await enterpriseUserApi.resetPassword(staff.id)
    showPassword('重置密码成功', staff.nickname, result?.password ?? '')
  } catch (e) {
    error.value = errMessage(e, '重置密码失败')
  }
}

async function removeStaff(staff: EnterpriseStaff) {
  if (!window.confirm(`确定删除员工「${staff.nickname}」？删除后不可恢复。`)) return
  try {
    await enterpriseUserApi.remove(staff.id)
    await loadList()
    notify(`员工「${staff.nickname}」已删除`)
  } catch (e) {
    error.value = errMessage(e, '员工删除失败')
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

    <!-- 筛选 -->
    <section class="flex flex-wrap items-center gap-2 border border-[#E7E3DE] bg-white px-4 py-3">
      <div class="flex items-center gap-2 border border-[#E7E3DE] px-3 py-1.5">
        <Search :size="13" class="text-ink-faint" />
        <input
          v-model="filters.keyword"
          type="text"
          placeholder="姓名 / 工号 / 手机号"
          class="h-6 w-44 border-0 bg-transparent text-[11.5px] text-ink outline-none placeholder:text-ink-faint"
          @keyup.enter="search"
        />
      </div>
      <div class="relative">
        <select
          v-model="filters.deptId"
          class="h-[30px] appearance-none border border-[#E7E3DE] bg-white px-3 pr-7 text-[11.5px] text-ink outline-none focus:border-brand/50"
        >
          <option value="">全部部门（含下级）</option>
          <option v-for="item in deptRows" :key="item.id" :value="item.id">{{ indent(item.level) }}{{ item.name }}</option>
        </select>
        <Filter :size="12" class="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-ink-faint" />
      </div>
      <select
        v-model="filters.status"
        class="h-[30px] border border-[#E7E3DE] bg-white px-3 text-[11.5px] text-ink outline-none focus:border-brand/50"
      >
        <option value="">全部状态</option>
        <option value="0">启用</option>
        <option value="1">停用</option>
      </select>
      <button class="border border-brand bg-brand px-4 py-1.5 text-[11.5px] font-medium text-white transition hover:bg-brand-dark" @click="search">
        查询
      </button>
      <button class="border border-[#E7E3DE] bg-white px-3 py-1.5 text-[11.5px] text-ink-soft transition hover:border-brand/40 hover:text-brand" @click="resetFilters">
        重置
      </button>
      <span v-if="feedback" class="flex items-center gap-1 text-[10px] text-[#2E7D32]"><CircleCheck :size="12" />{{ feedback }}</span>
      <div class="ml-auto flex items-center gap-2">
        <button class="flex items-center gap-1 border border-[#E7E3DE] bg-white px-3 py-1.5 text-[11.5px] text-ink-soft transition hover:border-brand/40 hover:text-brand" @click="loadAll">
          <RefreshCw :size="12" />刷新
        </button>
        <button v-if="canAdd" class="flex items-center gap-1.5 border border-brand bg-brand px-4 py-1.5 text-[11.5px] font-medium text-white transition hover:bg-brand-dark" @click="openCreate">
          <UserPlus :size="13" />新增员工
        </button>
      </div>
    </section>

    <!-- 列表 -->
    <section class="border border-[#E7E3DE] bg-white">
      <div class="hidden grid-cols-[minmax(120px,1.2fr)_90px_110px_minmax(110px,1fr)_minmax(110px,1fr)_70px_120px_190px] gap-3 border-b border-[#EDE9E4] bg-[#FAFAFA] px-5 py-2.5 text-[11px] text-ink-faint xl:grid">
        <span>姓名</span><span>工号</span><span>手机号</span><span>部门</span><span>角色</span><span>状态</span><span>最后登录</span><span class="text-right">操作</span>
      </div>

      <div v-if="loading" class="flex items-center justify-center gap-2 px-5 py-10 text-[11px] text-ink-faint">
        <Loader2 :size="14" class="animate-spin" />员工数据加载中…
      </div>
      <p v-else-if="!list.length" class="px-5 py-10 text-center text-[11px] text-ink-faint">
        暂无员工数据{{ filters.keyword || filters.deptId || filters.status ? '，请调整筛选条件' : '，点击右上角新增员工' }}
      </p>
      <template v-else>
        <div
          v-for="staff in list"
          :key="staff.id"
          class="grid grid-cols-1 gap-2 border-b border-[#F0EDE9] px-5 py-3.5 transition hover:bg-[#FAFAFA] xl:grid-cols-[minmax(120px,1.2fr)_90px_110px_minmax(110px,1fr)_minmax(110px,1fr)_70px_120px_190px] xl:items-center xl:gap-3"
        >
          <div class="min-w-0">
            <p class="truncate text-[12.5px] font-medium text-ink">{{ staff.nickname }}</p>
            <p class="mt-0.5 truncate text-[10px] text-ink-faint">{{ staff.jobTitle || staff.username }}</p>
          </div>
          <span class="font-serif text-[11px] text-ink-soft">{{ staff.empNo || '—' }}</span>
          <span class="text-[11.5px] text-ink-soft">{{ staff.phone || '—' }}</span>
          <span class="truncate text-[11.5px] text-ink-soft">{{ staff.deptName || '—' }}</span>
          <span class="truncate text-[11px] text-ink-soft">{{ staff.roleNames?.length ? staff.roleNames.join('、') : '—' }}</span>
          <span class="inline-flex w-fit items-center rounded-sm border px-2 py-0.5 text-[10px]" :class="statusClass(staff.status)">
            {{ staff.status === '0' ? '启用' : '停用' }}
          </span>
          <span class="text-[11px] text-ink-faint">{{ lastLoginLabel(staff.lastLoginTime) }}</span>
          <div class="flex flex-wrap items-center gap-2 xl:justify-end">
            <button v-if="canEdit" class="flex items-center gap-0.5 text-[10.5px] text-brand hover:underline" @click="openEdit(staff)">
              <Pencil :size="10" />编辑
            </button>
            <button v-if="canStatus" class="text-[10.5px] text-ink-soft hover:text-brand" @click="toggleStatus(staff)">
              {{ staff.status === '0' ? '停用' : '启用' }}
            </button>
            <button v-if="canReset" class="flex items-center gap-0.5 text-[10.5px] text-ink-soft hover:text-brand" @click="resetPassword(staff)">
              <KeyRound :size="10" />重置密码
            </button>
            <button v-if="canRemove" class="flex items-center gap-0.5 text-[10.5px] text-ink-faint hover:text-brand" @click="removeStaff(staff)">
              <Trash2 :size="10" />删除
            </button>
          </div>
        </div>
      </template>

      <div class="flex flex-wrap items-center justify-between gap-2 border-t border-[#EDE9E4] px-5 py-2.5 text-[10.5px] text-ink-faint">
        <div class="flex items-center gap-2">
          <span>共 {{ total }} 条</span>
          <select v-model.number="pageSize" class="border border-[#E7E3DE] bg-white px-1.5 py-1 text-[10.5px]" @change="changePageSize">
            <option :value="10">10 条/页</option>
            <option :value="20">20 条/页</option>
            <option :value="50">50 条/页</option>
          </select>
        </div>
        <div class="flex items-center gap-2">
          <button class="border border-[#E7E3DE] px-2 py-1 transition disabled:opacity-40" :disabled="pageNum <= 1" @click="changePage(-1)">上一页</button>
          <span>{{ pageNum }} / {{ totalPages }}</span>
          <button class="border border-[#E7E3DE] px-2 py-1 transition disabled:opacity-40" :disabled="pageNum >= totalPages" @click="changePage(1)">下一页</button>
        </div>
      </div>
    </section>

    <!-- 员工表单 -->
    <BaseModal v-model:open="formOpen" :title="formTitle" width="lg" :close-on-overlay="false">
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <p v-if="formError" class="border border-[#F5C6C6] bg-[#FDF3F3] px-3 py-2 text-[10.5px] text-[#C0362C] sm:col-span-2">{{ formError }}</p>
        <label class="block">
          <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>姓名</span>
          <input v-model="staffForm.nickname" type="text" placeholder="如：张三" class="h-9 w-full border border-[#E7E3DE] px-3 text-[11.5px] outline-none transition focus:border-brand/50" />
        </label>
        <label class="block">
          <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>手机号</span>
          <input v-model="staffForm.phone" type="tel" maxlength="11" placeholder="用于登录，11 位手机号" class="h-9 w-full border border-[#E7E3DE] px-3 text-[11.5px] outline-none transition focus:border-brand/50" />
        </label>
        <label class="block">
          <span class="mb-1.5 text-[11px] text-ink">工号</span>
          <input v-model="staffForm.empNo" type="text" placeholder="企业内部工号" class="h-9 w-full border border-[#E7E3DE] px-3 text-[11.5px] outline-none transition focus:border-brand/50" />
        </label>
        <label class="block">
          <span class="mb-1.5 text-[11px] text-ink">职务</span>
          <input v-model="staffForm.jobTitle" type="text" placeholder="如：质量主管" class="h-9 w-full border border-[#E7E3DE] px-3 text-[11.5px] outline-none transition focus:border-brand/50" />
        </label>
        <label class="block">
          <span class="mb-1.5 text-[11px] text-ink">邮箱</span>
          <input v-model="staffForm.email" type="email" placeholder="选填" class="h-9 w-full border border-[#E7E3DE] px-3 text-[11.5px] outline-none transition focus:border-brand/50" />
        </label>
        <label class="block">
          <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>所属部门</span>
          <select v-model="staffForm.deptId" class="h-9 w-full border border-[#E7E3DE] bg-white px-2 text-[11.5px] text-ink outline-none transition focus:border-brand/50">
            <option value="" disabled>请选择部门</option>
            <option v-for="item in formDeptOptions" :key="item.id" :value="item.id">{{ indent(item.level) }}{{ item.name }}</option>
          </select>
        </label>
        <div class="block sm:col-span-2">
          <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>角色（可多选）</span>
          <div class="max-h-[120px] overflow-y-auto border border-[#E7E3DE] px-3 py-1.5">
            <label
              v-for="role in roleOptions"
              :key="role.id"
              class="flex cursor-pointer items-center gap-2 py-1 text-[11px] text-ink-soft hover:text-brand"
            >
              <input
                type="checkbox"
                class="accent-[#8A1C24]"
                :checked="staffForm.roleIds.includes(String(role.id))"
                @change="toggleRole(String(role.id))"
              />
              {{ role.roleName }}
              <span class="text-[9.5px] text-ink-faint">{{ role.roleKey }}</span>
            </label>
            <p v-if="!roleOptions.length" class="py-2 text-[10.5px] text-ink-faint">暂无可选角色，请先在角色管理中创建并启用角色</p>
          </div>
        </div>
        <label class="block">
          <span class="mb-1.5 text-[11px] text-ink">状态</span>
          <select v-model="staffForm.status" class="h-9 w-full border border-[#E7E3DE] bg-white px-2 text-[11.5px] text-ink outline-none transition focus:border-brand/50">
            <option value="0">启用</option>
            <option value="1">停用</option>
          </select>
        </label>
        <p class="text-[10px] leading-5 text-ink-faint sm:col-span-2">
          新增员工的登录名为手机号，系统将生成临时密码；该密码仅在保存后展示一次。
        </p>
      </div>
      <template #footer>
        <div class="flex items-center justify-end gap-2">
          <button type="button" class="border border-[#E7E3DE] bg-white px-4 py-1.5 text-[11.5px] text-ink-soft transition hover:border-brand/40 hover:text-brand" @click="formOpen = false">取消</button>
          <button type="button" :disabled="saving" class="bg-brand px-5 py-1.5 text-[11.5px] font-medium text-white transition hover:bg-brand-dark disabled:opacity-60" @click="submitStaff">
            {{ saving ? '保存中…' : '保存员工' }}
          </button>
        </div>
      </template>
    </BaseModal>

    <!-- 临时密码 -->
    <BaseModal v-model:open="passwordOpen" :title="passwordTitle" width="md" :close-on-overlay="false">
      <div class="space-y-3">
        <p class="text-[11.5px] leading-6 text-ink-soft">
          员工「{{ passwordTarget }}」的临时密码如下，请立即转交本人。此密码仅展示一次，关闭后无法再次查看。
        </p>
        <div class="flex items-center justify-center border border-dashed border-brand/40 bg-brand-soft/40 px-4 py-4">
          <span class="select-all font-mono text-[16px] font-bold tracking-wider text-brand">{{ passwordValue || '—' }}</span>
        </div>
        <p class="flex items-center gap-1 text-[10px] text-ink-faint"><CircleCheck :size="11" />员工首次登录后需修改密码</p>
      </div>
      <template #footer>
        <div class="flex items-center justify-end gap-2">
          <button type="button" class="bg-brand px-5 py-1.5 text-[11.5px] font-medium text-white transition hover:bg-brand-dark" @click="passwordOpen = false">我已记录</button>
        </div>
      </template>
    </BaseModal>
  </div>
</template>

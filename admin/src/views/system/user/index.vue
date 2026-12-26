<template>
  <div>
    <div class="page-card p-4">
      <el-form :inline="true" :model="query" @submit.prevent>
        <el-form-item label="登录名">
          <el-input v-model="query.username" clearable placeholder="登录名" class="!w-40" />
        </el-form-item>
        <el-form-item label="姓名">
          <el-input v-model="query.nickname" clearable placeholder="姓名" class="!w-36" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="query.status" clearable placeholder="全部" class="!w-28">
            <el-option label="正常" value="0" />
            <el-option label="停用" value="1" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="load(1)">查询</el-button>
          <el-button @click="reset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="page-card p-4">
      <div class="table-toolbar">
        <el-button v-hasPermi="'system:user:add'" type="primary" @click="openCreate">新增管理员</el-button>
        <span class="text-xs text-ink-faint">账号首次登录或重置密码后必须修改密码</span>
      </div>
      <el-table v-loading="loading" :data="rows" border stripe>
        <el-table-column prop="username" label="登录名" min-width="120" />
        <el-table-column prop="nickname" label="姓名" min-width="100" />
        <el-table-column prop="phone" label="手机号" min-width="130" />
        <el-table-column label="部门" min-width="120">
          <template #default="{ row }">{{ deptName(row.deptId) }}</template>
        </el-table-column>
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.status === '0' ? 'success' : 'danger'" size="small">
              {{ row.status === '0' ? '正常' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="lastLoginTime" label="最近登录" min-width="160" />
        <el-table-column prop="lastLoginIp" label="最近 IP" min-width="130" />
        <el-table-column label="操作" width="330" fixed="right">
          <template #default="{ row }">
            <el-button v-hasPermi="'system:user:edit'" text type="primary" @click="openEdit(row)">编辑</el-button>
            <el-button v-hasPermi="'system:user:resetPwd'" text type="warning" @click="resetPwd(row)">重置密码</el-button>
            <el-button v-hasPermi="'system:user:assign'" text @click="openRoles(row)">角色</el-button>
            <el-button v-hasPermi="'system:user:remove'" text type="danger" @click="remove(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination">
        <el-pagination
          v-model:current-page="query.pageNum"
          v-model:page-size="query.pageSize"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next"
          @current-change="load()"
          @size-change="load(1)"
        />
      </div>
    </div>

    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑管理员' : '新增管理员'" width="620px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="登录名" prop="username">
          <el-input v-model="form.username" :disabled="!!form.id" maxlength="32" />
        </el-form-item>
        <el-form-item label="姓名" prop="nickname">
          <el-input v-model="form.nickname" maxlength="64" />
        </el-form-item>
        <el-form-item v-if="!form.id" label="初始密码">
          <el-input v-model="form.password" type="password" show-password placeholder="留空则使用系统初始密码" />
        </el-form-item>
        <el-form-item label="手机号">
          <el-input v-model="form.phone" maxlength="32" />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="form.email" maxlength="128" />
        </el-form-item>
        <el-form-item label="部门">
          <el-tree-select
            v-model="form.deptId"
            :data="deptTree"
            :props="{ label: 'deptName', value: 'id', children: 'children' }"
            check-strictly
            clearable
            placeholder="选择部门"
            class="w-full"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio value="0">正常</el-radio>
            <el-radio value="1">停用</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="数据分级">
          <el-select v-model="form.securityLevel" class="w-full">
            <el-option label="L1 公开" value="L1" />
            <el-option label="L2 内部" value="L2" />
            <el-option label="L3 敏感" value="L3" />
          </el-select>
        </el-form-item>
        <el-form-item label="角色">
          <el-select v-model="form.roleIds" multiple collapse-tags class="w-full" placeholder="选择角色">
            <el-option v-for="role in roles" :key="role.id" :label="role.roleName" :value="role.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" :rows="2" maxlength="255" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submit">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="roleVisible" title="分配角色" width="420px">
      <el-select v-model="assignRoleIds" multiple class="w-full" placeholder="选择角色">
        <el-option v-for="role in roles" :key="role.id" :label="role.roleName" :value="role.id" />
      </el-select>
      <template #footer>
        <el-button @click="roleVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submitRoles">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { deptApi, roleApi, userApi } from '@/api/system'

const loading = ref(false)
const saving = ref(false)
const rows = ref<any[]>([])
const total = ref(0)
const roles = ref<any[]>([])
const depts = ref<any[]>([])
const deptTree = ref<any[]>([])
const query = reactive({ pageNum: 1, pageSize: 10, username: '', nickname: '', status: '' })

const dialogVisible = ref(false)
const formRef = ref()
const form = reactive<any>({})
const rules = {
  username: [{ required: true, message: '请输入登录名', trigger: 'blur' }],
  nickname: [{ required: true, message: '请输入姓名', trigger: 'blur' }]
}

const roleVisible = ref(false)
const assignRoleIds = ref<number[]>([])
const assignUserId = ref<number>()

function deptName(id?: number) {
  if (!id) return '-'
  return depts.value.find((item) => item.id === id)?.deptName || '-'
}

function buildTree(list: any[], parentId = 0): any[] {
  return list
    .filter((item) => (item.parentId ?? 0) === parentId)
    .map((item) => ({ ...item, children: buildTree(list, item.id) }))
}

async function load(page = query.pageNum) {
  query.pageNum = page
  loading.value = true
  try {
    const data = await userApi.page(query)
    rows.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

function reset() {
  query.username = ''
  query.nickname = ''
  query.status = ''
  load(1)
}

function openCreate() {
  Object.assign(form, {
    id: undefined,
    username: '',
    nickname: '',
    password: '',
    phone: '',
    email: '',
    deptId: undefined,
    status: '0',
    securityLevel: 'L3',
    roleIds: [],
    remark: ''
  })
  dialogVisible.value = true
}

async function openEdit(row: any) {
  const data = await userApi.detail(row.id)
  const roleIds = await userApi.roles(row.id)
  Object.assign(form, { ...data, roleIds })
  dialogVisible.value = true
}

async function submit() {
  await formRef.value?.validate()
  saving.value = true
  try {
    if (form.id) {
      await userApi.update(form)
      ElMessage.success('已保存')
    } else {
      await userApi.create(form)
      ElMessage.success('已新增')
    }
    dialogVisible.value = false
    load()
  } finally {
    saving.value = false
  }
}

async function resetPwd(row: any) {
  const { value } = await ElMessageBox.prompt(
    `为「${row.username}」设置新密码，留空则使用系统初始密码；重置后首次登录必须修改密码。`,
    '重置密码',
    { inputType: 'password', inputPlaceholder: '新密码（可留空）', confirmButtonText: '确定', cancelButtonText: '取消' }
  )
  await userApi.resetPwd(row.id, value || undefined)
  ElMessage.success('密码已重置')
}

async function openRoles(row: any) {
  assignUserId.value = row.id
  assignRoleIds.value = await userApi.roles(row.id)
  roleVisible.value = true
}

async function submitRoles() {
  saving.value = true
  try {
    await userApi.assignRoles(assignUserId.value as number, assignRoleIds.value)
    ElMessage.success('角色已更新')
    roleVisible.value = false
    load()
  } finally {
    saving.value = false
  }
}

async function remove(row: any) {
  await ElMessageBox.confirm(`确定删除账号「${row.username}」吗？`, '删除确认', { type: 'warning' })
  await userApi.remove([row.id])
  ElMessage.success('已删除')
  load()
}

onMounted(async () => {
  const [roleList, deptList] = await Promise.all([roleApi.list(), deptApi.list()])
  roles.value = roleList
  depts.value = deptList
  deptTree.value = buildTree(deptList)
  load()
})
</script>

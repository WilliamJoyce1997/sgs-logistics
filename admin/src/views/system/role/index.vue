<template>
  <div>
    <div class="page-card p-4">
      <el-form :inline="true" :model="query" @submit.prevent>
        <el-form-item label="角色标识">
          <el-input v-model="query.roleKey" clearable class="!w-40" />
        </el-form-item>
        <el-form-item label="角色名称">
          <el-input v-model="query.roleName" clearable class="!w-40" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="query.status" clearable class="!w-28" placeholder="全部">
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
        <el-button v-hasPermi="'system:role:add'" type="primary" @click="openCreate">新增角色</el-button>
        <span class="text-xs text-ink-faint">内置三权分立角色不可删除，角色标识不可修改</span>
      </div>
      <el-table v-loading="loading" :data="rows" border stripe>
        <el-table-column prop="roleName" label="角色名称" min-width="130" />
        <el-table-column prop="roleKey" label="角色标识" min-width="150" />
        <el-table-column label="范围" width="110">
          <template #default="{ row }">{{ scopeLabel(row.roleScope) }}</template>
        </el-table-column>
        <el-table-column prop="sort" label="排序" width="80" />
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.status === '0' ? 'success' : 'danger'" size="small">
              {{ row.status === '0' ? '正常' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" min-width="160" show-overflow-tooltip />
        <el-table-column label="操作" width="260" fixed="right">
          <template #default="{ row }">
            <el-button v-hasPermi="'system:role:edit'" text type="primary" @click="openEdit(row)">编辑</el-button>
            <el-button v-hasPermi="'system:role:assign'" text @click="openMenus(row)">菜单权限</el-button>
            <el-button v-hasPermi="'system:role:remove'" text type="danger" @click="remove(row)">删除</el-button>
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

    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑角色' : '新增角色'" width="520px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="角色名称" prop="roleName">
          <el-input v-model="form.roleName" maxlength="64" />
        </el-form-item>
        <el-form-item label="角色标识" prop="roleKey">
          <el-input v-model="form.roleKey" maxlength="64" placeholder="如 content_editor" />
        </el-form-item>
        <el-form-item label="角色范围">
          <el-select v-model="form.roleScope" class="w-full">
            <el-option label="业务角色" value="business" />
            <el-option label="系统管理" value="system" />
            <el-option label="安全管理" value="security" />
            <el-option label="审计管理" value="audit" />
          </el-select>
        </el-form-item>
        <el-form-item label="数据范围">
          <el-select v-model="form.dataScope" class="w-full">
            <el-option label="全部数据" value="all" />
            <el-option label="本组织" value="org" />
            <el-option label="仅本人" value="self" />
          </el-select>
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="form.sort" :min="0" :max="9999" />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio value="0">正常</el-radio>
            <el-radio value="1">停用</el-radio>
          </el-radio-group>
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

    <el-dialog v-model="menuVisible" title="分配菜单权限" width="560px">
      <el-alert
        type="info"
        :closable="false"
        title="请同时勾选上级目录，否则子菜单不会出现在导航中"
        class="mb-3"
      />
      <el-tree
        ref="treeRef"
        :data="menuTree"
        node-key="id"
        show-checkbox
        check-strictly
        default-expand-all
        :props="{ label: 'menuName', children: 'children' }"
        class="max-h-[420px] overflow-y-auto"
      >
        <template #default="{ data }">
          <span class="flex items-center gap-2">
            <span>{{ data.menuName }}</span>
            <el-tag size="small" type="info">{{ typeLabel(data.menuType) }}</el-tag>
          </span>
        </template>
      </el-tree>
      <template #footer>
        <el-button @click="menuVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submitMenus">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { menuApi, roleApi } from '@/api/system'

const loading = ref(false)
const saving = ref(false)
const rows = ref<any[]>([])
const total = ref(0)
const query = reactive({ pageNum: 1, pageSize: 10, roleKey: '', roleName: '', status: '' })

const dialogVisible = ref(false)
const formRef = ref()
const form = reactive<any>({})
const rules = {
  roleName: [{ required: true, message: '请输入角色名称', trigger: 'blur' }],
  roleKey: [{ required: true, message: '请输入角色标识', trigger: 'blur' }]
}

const menuVisible = ref(false)
const treeRef = ref()
const menuTree = ref<any[]>([])
const currentRoleId = ref<number>()

const scopeMap: Record<string, string> = {
  business: '业务角色',
  system: '系统管理',
  security: '安全管理',
  audit: '审计管理',
  enterprise: '企业角色'
}

function scopeLabel(value?: string) {
  return value ? scopeMap[value] || value : '-'
}

function typeLabel(type: string) {
  return type === 'M' ? '目录' : type === 'C' ? '菜单' : '按钮'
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
    const data = await roleApi.page(query)
    rows.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

function reset() {
  query.roleKey = ''
  query.roleName = ''
  query.status = ''
  load(1)
}

function openCreate() {
  Object.assign(form, {
    id: undefined,
    roleName: '',
    roleKey: '',
    roleScope: 'business',
    dataScope: 'all',
    sort: 10,
    status: '0',
    remark: ''
  })
  dialogVisible.value = true
}

async function openEdit(row: any) {
  const data = await roleApi.detail(row.id)
  Object.assign(form, data)
  dialogVisible.value = true
}

async function submit() {
  await formRef.value?.validate()
  saving.value = true
  try {
    if (form.id) {
      await roleApi.update(form)
      ElMessage.success('已保存')
    } else {
      await roleApi.create(form)
      ElMessage.success('已新增')
    }
    dialogVisible.value = false
    load()
  } finally {
    saving.value = false
  }
}

async function remove(row: any) {
  await ElMessageBox.confirm(`确定删除角色「${row.roleName}」吗？`, '删除确认', { type: 'warning' })
  await roleApi.remove([row.id])
  ElMessage.success('已删除')
  load()
}

async function openMenus(row: any) {
  currentRoleId.value = row.id
  if (!menuTree.value.length) {
    menuTree.value = buildTree(await menuApi.list())
  }
  const checked = await roleApi.menus(row.id)
  menuVisible.value = true
  await new Promise((resolve) => setTimeout(resolve, 0))
  treeRef.value?.setCheckedKeys(checked)
}

async function submitMenus() {
  saving.value = true
  try {
    const checked = treeRef.value?.getCheckedKeys() || []
    await roleApi.assignMenus(currentRoleId.value as number, checked)
    ElMessage.success('菜单权限已更新，相关账号重新登录后生效')
    menuVisible.value = false
  } finally {
    saving.value = false
  }
}

onMounted(() => load())
</script>

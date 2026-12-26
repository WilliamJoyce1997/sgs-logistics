<template>
  <div>
    <div class="page-card p-4">
      <div class="table-toolbar">
        <el-button v-hasPermi="'system:dept:add'" type="primary" @click="openCreate">新增部门</el-button>
        <span class="text-xs text-ink-faint">平台端部门树；企业端为单层组织，不使用部门</span>
      </div>
      <el-table
        v-loading="loading"
        :data="treeRows"
        row-key="id"
        :tree-props="{ children: 'children' }"
        default-expand-all
        border
      >
        <el-table-column prop="deptName" label="部门名称" min-width="200" />
        <el-table-column prop="leader" label="负责人" min-width="110" />
        <el-table-column prop="phone" label="联系电话" min-width="130" />
        <el-table-column prop="sort" label="排序" width="80" />
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.status === '0' ? 'success' : 'danger'" size="small">
              {{ row.status === '0' ? '正常' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="260" fixed="right">
          <template #default="{ row }">
            <el-button v-hasPermi="'system:dept:add'" text type="primary" @click="openCreate(row)">新增下级</el-button>
            <el-button v-hasPermi="'system:dept:edit'" text @click="openEdit(row)">编辑</el-button>
            <el-button v-hasPermi="'system:dept:remove'" text type="danger" @click="remove(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑部门' : '新增部门'" width="520px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="上级部门">
          <el-tree-select
            v-model="form.parentId"
            :data="parentOptions"
            :props="{ label: 'deptName', value: 'id', children: 'children' }"
            check-strictly
            class="w-full"
          />
        </el-form-item>
        <el-form-item label="部门名称" prop="deptName">
          <el-input v-model="form.deptName" maxlength="64" />
        </el-form-item>
        <el-form-item label="负责人">
          <el-input v-model="form.leader" maxlength="64" />
        </el-form-item>
        <el-form-item label="联系电话">
          <el-input v-model="form.phone" maxlength="32" />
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
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { deptApi } from '@/api/system'

const loading = ref(false)
const saving = ref(false)
const rows = ref<any[]>([])
const dialogVisible = ref(false)
const formRef = ref()
const form = reactive<any>({})
const rules = {
  deptName: [{ required: true, message: '请输入部门名称', trigger: 'blur' }]
}

function buildTree(list: any[], parentId = 0): any[] {
  return list
    .filter((item) => (item.parentId ?? 0) === parentId)
    .map((item) => ({ ...item, children: buildTree(list, item.id) }))
}

const treeRows = computed(() => buildTree(rows.value))
const parentOptions = computed(() => [{ id: 0, deptName: '顶级部门', children: treeRows.value }])

async function load() {
  loading.value = true
  try {
    rows.value = await deptApi.list()
  } finally {
    loading.value = false
  }
}

function openCreate(parent?: any) {
  Object.assign(form, {
    id: undefined,
    parentId: parent ? parent.id : 0,
    deptName: '',
    leader: '',
    phone: '',
    sort: 1,
    status: '0'
  })
  dialogVisible.value = true
}

function openEdit(row: any) {
  Object.assign(form, row)
  dialogVisible.value = true
}

async function submit() {
  await formRef.value?.validate()
  saving.value = true
  try {
    if (form.id) {
      await deptApi.update(form)
      ElMessage.success('已保存')
    } else {
      await deptApi.create(form)
      ElMessage.success('已新增')
    }
    dialogVisible.value = false
    load()
  } finally {
    saving.value = false
  }
}

async function remove(row: any) {
  await ElMessageBox.confirm(`确定删除部门「${row.deptName}」吗？`, '删除确认', { type: 'warning' })
  await deptApi.remove(row.id)
  ElMessage.success('已删除')
  load()
}

onMounted(load)
</script>

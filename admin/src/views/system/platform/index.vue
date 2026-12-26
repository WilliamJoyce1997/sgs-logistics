<template>
  <div class="page-card p-4">
    <div class="table-toolbar">
      <el-button v-hasPermi="'system:platform:add'" type="primary" @click="openCreate">新增平台</el-button>
      <span class="text-xs text-ink-faint">内置平台（检测院、企业）编码不可修改、不可删除</span>
    </div>
    <el-table v-loading="loading" :data="rows" border stripe>
      <el-table-column prop="platformCode" label="平台编码" min-width="120" />
      <el-table-column prop="platformName" label="平台名称" min-width="160" />
      <el-table-column prop="loginPath" label="登录入口" min-width="120" />
      <el-table-column label="状态" width="90">
        <template #default="{ row }">
          <el-tag :type="row.status === '0' ? 'success' : 'danger'" size="small">
            {{ row.status === '0' ? '正常' : '停用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="remark" label="备注" min-width="180" show-overflow-tooltip />
      <el-table-column label="操作" width="160" fixed="right">
        <template #default="{ row }">
          <el-button v-hasPermi="'system:platform:edit'" text type="primary" @click="openEdit(row)">编辑</el-button>
          <el-button v-hasPermi="'system:platform:remove'" text type="danger" @click="remove(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑平台' : '新增平台'" width="500px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="平台编码" prop="platformCode">
          <el-input v-model="form.platformCode" maxlength="32" />
        </el-form-item>
        <el-form-item label="平台名称" prop="platformName">
          <el-input v-model="form.platformName" maxlength="64" />
        </el-form-item>
        <el-form-item label="登录入口">
          <el-input v-model="form.loginPath" maxlength="128" placeholder="如 /admin" />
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
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { platformApi } from '@/api/system'

const loading = ref(false)
const saving = ref(false)
const rows = ref<any[]>([])
const dialogVisible = ref(false)
const formRef = ref()
const form = reactive<any>({})
const rules = {
  platformCode: [{ required: true, message: '请输入平台编码', trigger: 'blur' }],
  platformName: [{ required: true, message: '请输入平台名称', trigger: 'blur' }]
}

async function load() {
  loading.value = true
  try {
    rows.value = await platformApi.list()
  } finally {
    loading.value = false
  }
}

function openCreate() {
  Object.assign(form, {
    id: undefined,
    platformCode: '',
    platformName: '',
    loginPath: '',
    status: '0',
    remark: ''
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
      await platformApi.update(form)
      ElMessage.success('已保存')
    } else {
      await platformApi.create(form)
      ElMessage.success('已新增')
    }
    dialogVisible.value = false
    load()
  } finally {
    saving.value = false
  }
}

async function remove(row: any) {
  await ElMessageBox.confirm(`确定删除平台「${row.platformName}」吗？`, '删除确认', { type: 'warning' })
  await platformApi.remove(row.id)
  ElMessage.success('已删除')
  load()
}

onMounted(load)
</script>

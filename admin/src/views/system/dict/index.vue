<template>
  <div class="grid gap-4 xl:grid-cols-[1.1fr_1fr]">
    <div class="page-card p-4">
      <div class="table-toolbar">
        <el-button v-hasPermi="'system:dict:add'" type="primary" @click="openTypeCreate">新增字典</el-button>
        <el-input v-model="typeQuery.dictName" clearable placeholder="字典名称" class="!w-40" @keyup.enter="loadTypes(1)" />
        <el-button @click="loadTypes(1)">查询</el-button>
      </div>
      <el-table
        v-loading="typeLoading"
        :data="types"
        border
        highlight-current-row
        @current-change="selectType"
      >
        <el-table-column prop="dictName" label="字典名称" min-width="130" />
        <el-table-column prop="dictType" label="字典编码" min-width="170" />
        <el-table-column label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === '0' ? 'success' : 'danger'" size="small">
              {{ row.status === '0' ? '正常' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="160">
          <template #default="{ row }">
            <el-button v-hasPermi="'system:dict:edit'" text type="primary" @click.stop="openTypeEdit(row)">编辑</el-button>
            <el-button v-hasPermi="'system:dict:remove'" text type="danger" @click.stop="removeType(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination">
        <el-pagination
          v-model:current-page="typeQuery.pageNum"
          v-model:page-size="typeQuery.pageSize"
          :total="typeTotal"
          layout="total, prev, pager, next"
          @current-change="loadTypes()"
        />
      </div>
    </div>

    <div class="page-card p-4">
      <div class="table-toolbar justify-between">
        <div class="text-sm font-medium text-ink">
          字典数据
          <span v-if="currentType" class="ml-2 text-xs font-normal text-ink-faint">{{ currentType.dictName }}</span>
        </div>
        <el-button
          v-hasPermi="'system:dict:add'"
          type="primary"
          :disabled="!currentType"
          @click="openDataCreate"
        >
          新增数据
        </el-button>
      </div>
      <el-table v-loading="dataLoading" :data="dataRows" border>
        <el-table-column prop="dictLabel" label="标签" min-width="110" />
        <el-table-column prop="dictValue" label="值" min-width="120" />
        <el-table-column prop="dictSort" label="排序" width="70" />
        <el-table-column label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === '0' ? 'success' : 'danger'" size="small">
              {{ row.status === '0' ? '正常' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="160">
          <template #default="{ row }">
            <el-button v-hasPermi="'system:dict:edit'" text type="primary" @click="openDataEdit(row)">编辑</el-button>
            <el-button v-hasPermi="'system:dict:remove'" text type="danger" @click="removeData(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog v-model="typeVisible" :title="typeForm.id ? '编辑字典' : '新增字典'" width="480px" destroy-on-close>
      <el-form ref="typeFormRef" :model="typeForm" :rules="typeRules" label-width="90px">
        <el-form-item label="字典名称" prop="dictName">
          <el-input v-model="typeForm.dictName" maxlength="64" />
        </el-form-item>
        <el-form-item label="字典编码" prop="dictType">
          <el-input v-model="typeForm.dictType" maxlength="100" placeholder="如 sys_org_type" />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="typeForm.status">
            <el-radio value="0">正常</el-radio>
            <el-radio value="1">停用</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="typeForm.remark" type="textarea" :rows="2" maxlength="255" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="typeVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submitType">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="dataVisible" :title="dataForm.id ? '编辑字典数据' : '新增字典数据'" width="480px" destroy-on-close>
      <el-form ref="dataFormRef" :model="dataForm" :rules="dataRules" label-width="90px">
        <el-form-item label="字典标签" prop="dictLabel">
          <el-input v-model="dataForm.dictLabel" maxlength="100" />
        </el-form-item>
        <el-form-item label="字典值" prop="dictValue">
          <el-input v-model="dataForm.dictValue" maxlength="100" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="dataForm.dictSort" :min="0" :max="9999" />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="dataForm.status">
            <el-radio value="0">正常</el-radio>
            <el-radio value="1">停用</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="dataForm.remark" type="textarea" :rows="2" maxlength="255" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dataVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submitData">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { dictApi } from '@/api/system'

const typeLoading = ref(false)
const dataLoading = ref(false)
const saving = ref(false)
const types = ref<any[]>([])
const typeTotal = ref(0)
const typeQuery = reactive({ pageNum: 1, pageSize: 10, dictName: '' })
const currentType = ref<any>()

const dataRows = ref<any[]>([])
const typeVisible = ref(false)
const typeFormRef = ref()
const typeForm = reactive<any>({})
const typeRules = {
  dictName: [{ required: true, message: '请输入字典名称', trigger: 'blur' }],
  dictType: [{ required: true, message: '请输入字典编码', trigger: 'blur' }]
}

const dataVisible = ref(false)
const dataFormRef = ref()
const dataForm = reactive<any>({})
const dataRules = {
  dictLabel: [{ required: true, message: '请输入字典标签', trigger: 'blur' }],
  dictValue: [{ required: true, message: '请输入字典值', trigger: 'blur' }]
}

async function loadTypes(page = typeQuery.pageNum) {
  typeQuery.pageNum = page
  typeLoading.value = true
  try {
    const data = await dictApi.typePage(typeQuery)
    types.value = data.list
    typeTotal.value = data.total
    if (!currentType.value && data.list.length) {
      selectType(data.list[0])
    }
  } finally {
    typeLoading.value = false
  }
}

async function selectType(row: any) {
  if (!row) return
  currentType.value = row
  await loadData()
}

async function loadData() {
  if (!currentType.value) return
  dataLoading.value = true
  try {
    dataRows.value = await dictApi.dataList(currentType.value.dictType)
  } finally {
    dataLoading.value = false
  }
}

function openTypeCreate() {
  Object.assign(typeForm, { id: undefined, dictName: '', dictType: '', status: '0', remark: '' })
  typeVisible.value = true
}

function openTypeEdit(row: any) {
  Object.assign(typeForm, row)
  typeVisible.value = true
}

async function submitType() {
  await typeFormRef.value?.validate()
  saving.value = true
  try {
    if (typeForm.id) {
      await dictApi.updateType(typeForm)
      ElMessage.success('已保存')
    } else {
      await dictApi.createType(typeForm)
      ElMessage.success('已新增')
    }
    typeVisible.value = false
    loadTypes()
  } finally {
    saving.value = false
  }
}

async function removeType(row: any) {
  await ElMessageBox.confirm(`删除字典「${row.dictName}」将同时删除其字典数据，确定继续？`, '删除确认', {
    type: 'warning'
  })
  await dictApi.removeType(row.id)
  ElMessage.success('已删除')
  if (currentType.value?.id === row.id) {
    currentType.value = undefined
    dataRows.value = []
  }
  loadTypes()
}

function openDataCreate() {
  Object.assign(dataForm, {
    id: undefined,
    dictType: currentType.value.dictType,
    dictLabel: '',
    dictValue: '',
    dictSort: 1,
    status: '0',
    remark: ''
  })
  dataVisible.value = true
}

function openDataEdit(row: any) {
  Object.assign(dataForm, row)
  dataVisible.value = true
}

async function submitData() {
  await dataFormRef.value?.validate()
  saving.value = true
  try {
    if (dataForm.id) {
      await dictApi.updateData(dataForm)
      ElMessage.success('已保存')
    } else {
      await dictApi.createData(dataForm)
      ElMessage.success('已新增')
    }
    dataVisible.value = false
    loadData()
  } finally {
    saving.value = false
  }
}

async function removeData(row: any) {
  await ElMessageBox.confirm(`确定删除字典数据「${row.dictLabel}」吗？`, '删除确认', { type: 'warning' })
  await dictApi.removeData(row.id)
  ElMessage.success('已删除')
  loadData()
}

onMounted(() => loadTypes(1))
</script>

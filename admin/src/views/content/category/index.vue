<template>
  <div class="page-card p-4">
    <el-tabs v-model="channel" @tab-change="load">
      <el-tab-pane v-for="tab in tabs" :key="tab.value" :label="tab.label" :name="tab.value" />
    </el-tabs>
    <div class="mb-3 flex items-center gap-2">
      <el-button v-hasPermi="'content:category:edit'" type="primary" @click="openCreate(undefined)">新增栏目</el-button>
      <el-button @click="load">刷新</el-button>
      <span class="text-xs text-ink-faint">栏目按频道隔离，可维护两级结构</span>
    </div>

    <el-table v-loading="loading" :data="rows" row-key="id" border default-expand-all>
      <el-table-column prop="categoryName" label="栏目名称" min-width="220" />
      <el-table-column prop="sort" label="排序" width="90" />
      <el-table-column label="状态" width="90">
        <template #default="{ row }">
          <el-tag :type="row.status === '0' ? 'success' : 'danger'" size="small">
            {{ row.status === '0' ? '正常' : '停用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="remark" label="备注" min-width="200" />
      <el-table-column label="操作" width="260" fixed="right">
        <template #default="{ row }">
          <el-button v-hasPermi="'content:category:edit'" text type="primary" @click="openCreate(row)">新增下级</el-button>
          <el-button v-hasPermi="'content:category:edit'" text @click="openEdit(row)">编辑</el-button>
          <el-button v-hasPermi="'content:category:edit'" text type="danger" @click="remove(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑栏目' : '新增栏目'" width="520px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="频道">
          <el-select v-model="form.channel" class="w-full">
            <el-option v-for="tab in tabs" :key="tab.value" :label="tab.label" :value="tab.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="上级栏目">
          <el-select v-model="form.parentId" class="w-full">
            <el-option label="顶级栏目" :value="0" />
            <el-option v-for="item in rows" :key="item.id" :label="item.categoryName" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="栏目名称" prop="categoryName">
          <el-input v-model="form.categoryName" maxlength="64" />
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
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { contentCategoryApi, type ContentCategory } from '@/api/content'

const tabs = [
  { label: '新闻', value: 'news' },
  { label: '技术文章', value: 'article' },
  { label: '资料下载', value: 'download' },
  { label: '资源专区', value: 'resource' },
  { label: '在线讲堂', value: 'course' },
  { label: '商城商品', value: 'product' },
  { label: '服务目录', value: 'service' }
]

const channel = ref('news')
const loading = ref(false)
const saving = ref(false)
const rows = ref<ContentCategory[]>([])
const dialogVisible = ref(false)
const formRef = ref()

const form = reactive({
  id: undefined as number | undefined,
  channel: 'news',
  parentId: 0,
  categoryName: '',
  sort: 0,
  status: '0',
  remark: ''
})

const rules = { categoryName: [{ required: true, message: '请输入栏目名称', trigger: 'blur' }] }

async function load() {
  loading.value = true
  try {
    rows.value = await contentCategoryApi.tree(channel.value)
  } finally {
    loading.value = false
  }
}

function openCreate(parent?: ContentCategory) {
  Object.assign(form, {
    id: undefined,
    channel: channel.value,
    parentId: parent?.id || 0,
    categoryName: '',
    sort: 0,
    status: '0',
    remark: ''
  })
  dialogVisible.value = true
}

function openEdit(row: ContentCategory) {
  Object.assign(form, {
    id: row.id,
    channel: row.channel,
    parentId: row.parentId || 0,
    categoryName: row.categoryName,
    sort: row.sort || 0,
    status: row.status || '0',
    remark: row.remark || ''
  })
  dialogVisible.value = true
}

async function submit() {
  await formRef.value?.validate()
  saving.value = true
  try {
    if (form.id) {
      await contentCategoryApi.update({ ...form })
      ElMessage.success('已保存')
    } else {
      await contentCategoryApi.create({ ...form })
      ElMessage.success('已新增')
    }
    dialogVisible.value = false
    await load()
  } finally {
    saving.value = false
  }
}

async function remove(row: ContentCategory) {
  await ElMessageBox.confirm(`确定删除栏目「${row.categoryName}」吗？`, '删除确认', { type: 'warning' })
  await contentCategoryApi.remove(row.id)
  ElMessage.success('已删除')
  await load()
}

onMounted(load)
</script>

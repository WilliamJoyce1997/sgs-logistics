<template>
  <div class="page-card p-4">
    <div class="mb-3 flex flex-wrap items-center gap-2">
      <el-input v-model="query.keyword" placeholder="搜索资料名称" clearable class="!w-56" @keyup.enter="search" />
      <el-input v-model="query.categoryName" placeholder="分类" clearable class="!w-40" />
      <el-select v-model="query.status" placeholder="全部状态" clearable class="!w-36">
        <el-option label="草稿" value="draft" />
        <el-option label="已发布" value="published" />
        <el-option label="已下线" value="offline" />
      </el-select>
      <el-button type="primary" @click="search">查询</el-button>
      <el-button @click="reset">重置</el-button>
      <div class="flex-1" />
      <el-button v-hasPermi="'content:download:add'" type="primary" @click="openCreate">新增资料</el-button>
    </div>

    <el-table v-loading="loading" :data="rows" border stripe>
      <el-table-column prop="title" label="资料名称" min-width="240" show-overflow-tooltip />
      <el-table-column prop="categoryName" label="分类" width="130" />
      <el-table-column prop="fileFormat" label="格式" width="90" />
      <el-table-column prop="fileSize" label="大小" width="100" />
      <el-table-column prop="versionNo" label="版本" width="90" />
      <el-table-column label="附件" min-width="200">
        <template #default="{ row }">
          <el-link v-if="row.fileUrl" :href="row.fileUrl" target="_blank" type="primary">{{ row.fileUrl }}</el-link>
          <span v-else class="text-xs text-ink-faint">未上传</span>
        </template>
      </el-table-column>
      <el-table-column label="状态" width="90">
        <template #default="{ row }">
          <el-tag :type="row.status === 'published' ? 'success' : row.status === 'offline' ? 'info' : 'warning'" size="small">
            {{ statusLabel(row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="downloadCount" label="下载" width="70" />
      <el-table-column prop="sort" label="排序" width="70" />
      <el-table-column label="操作" width="230" fixed="right">
        <template #default="{ row }">
          <el-button v-hasPermi="'content:download:edit'" text type="primary" @click="openEdit(row)">编辑</el-button>
          <el-button v-hasPermi="'content:download:publish'" text :type="row.status === 'published' ? 'warning' : 'success'" @click="toggle(row)">
            {{ row.status === 'published' ? '下线' : '发布' }}
          </el-button>
          <el-button v-hasPermi="'content:download:remove'" text type="danger" @click="remove(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <div class="mt-3 flex justify-end">
      <el-pagination
        v-model:current-page="query.pageNum"
        v-model:page-size="query.pageSize"
        :total="total"
        layout="total, prev, pager, next"
        @current-change="load"
      />
    </div>

    <el-drawer v-model="dialogVisible" :title="form.id ? '编辑资料' : '新增资料'" size="720px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="资料名称" prop="title">
          <el-input v-model="form.title" maxlength="255" />
        </el-form-item>
        <el-form-item label="分类">
          <el-input v-model="form.categoryName" maxlength="64" placeholder="如 标准规范 / 技术白皮书" />
        </el-form-item>
        <el-form-item label="附件">
          <div class="flex w-full items-center gap-2">
            <el-input v-model="form.fileUrl" placeholder="可粘贴文件服务地址，或直接上传" />
            <el-upload :show-file-list="false" :http-request="uploadFile">
              <el-button>上传附件</el-button>
            </el-upload>
          </div>
        </el-form-item>
        <el-row :gutter="12">
          <el-col :span="8">
            <el-form-item label="格式">
              <el-input v-model="form.fileFormat" maxlength="16" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="大小">
              <el-input v-model="form.fileSize" maxlength="32" placeholder="如 2.4 MB" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="版本">
              <el-input v-model="form.versionNo" maxlength="32" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="说明">
          <el-input v-model="form.description" type="textarea" :rows="3" maxlength="1000" />
        </el-form-item>
        <el-row :gutter="12">
          <el-col :span="8">
            <el-form-item label="排序">
              <el-input-number v-model="form.sort" :min="0" :max="9999" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="游客可见">
              <el-switch v-model="form.guestVisible" active-value="1" inactive-value="0" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="状态">
              <el-select v-model="form.status" class="w-full">
                <el-option label="草稿" value="draft" />
                <el-option label="已发布" value="published" />
                <el-option label="已下线" value="offline" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="数据分级">
              <el-select v-model="form.securityLevel" class="w-full">
                <el-option label="L1 公开" value="L1" />
                <el-option label="L2 内部" value="L2" />
                <el-option label="L3 敏感" value="L3" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submit">保存</el-button>
      </template>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox, type UploadRequestOptions } from 'element-plus'
import { contentDownloadApi, type ContentDownload } from '@/api/content'
import { fileApi } from '@/api/system'

const loading = ref(false)
const saving = ref(false)
const rows = ref<ContentDownload[]>([])
const total = ref(0)
const dialogVisible = ref(false)
const formRef = ref()

const query = reactive({ pageNum: 1, pageSize: 10, keyword: '', categoryName: '', status: '' })

const form = reactive({
  id: undefined as number | undefined,
  title: '',
  categoryName: '',
  fileFormat: '',
  fileSize: '',
  fileId: undefined as number | undefined,
  fileUrl: '',
  versionNo: '',
  description: '',
  downloadCount: 0,
  guestVisible: '1',
  status: 'published',
  sort: 0,
  securityLevel: 'L1'
})

const rules = { title: [{ required: true, message: '请输入资料名称', trigger: 'blur' }] }

const statusLabel = (status: string) => ({ draft: '草稿', published: '已发布', offline: '已下线' }[status] || status)

async function load() {
  loading.value = true
  try {
    const data = await contentDownloadApi.page({
      pageNum: query.pageNum,
      pageSize: query.pageSize,
      keyword: query.keyword || undefined,
      categoryName: query.categoryName || undefined,
      status: query.status || undefined
    })
    rows.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

function search() {
  query.pageNum = 1
  load()
}

function reset() {
  query.keyword = ''
  query.categoryName = ''
  query.status = ''
  search()
}

function openCreate() {
  Object.assign(form, {
    id: undefined,
    title: '',
    categoryName: '',
    fileFormat: '',
    fileSize: '',
    fileId: undefined,
    fileUrl: '',
    versionNo: '',
    description: '',
    downloadCount: 0,
    guestVisible: '1',
    status: 'published',
    sort: 0,
    securityLevel: 'L1'
  })
  dialogVisible.value = true
}

function openEdit(row: ContentDownload) {
  Object.assign(form, {
    id: row.id,
    title: row.title,
    categoryName: row.categoryName || '',
    fileFormat: row.fileFormat || '',
    fileSize: row.fileSize || '',
    fileId: row.fileId,
    fileUrl: row.fileUrl || '',
    versionNo: row.versionNo || '',
    description: row.description || '',
    downloadCount: row.downloadCount || 0,
    guestVisible: row.guestVisible || '1',
    status: row.status,
    sort: row.sort || 0,
    securityLevel: (row as any).securityLevel || 'L1'
  })
  dialogVisible.value = true
}

async function submit() {
  await formRef.value?.validate()
  saving.value = true
  try {
    if (form.id) {
      await contentDownloadApi.update({ ...form })
      ElMessage.success('已保存')
    } else {
      await contentDownloadApi.create({ ...form })
      ElMessage.success('已新增')
    }
    dialogVisible.value = false
    await load()
  } finally {
    saving.value = false
  }
}

async function toggle(row: ContentDownload) {
  await contentDownloadApi.changeStatus(row.id, row.status === 'published' ? 'offline' : 'published')
  ElMessage.success('状态已更新')
  await load()
}

async function remove(row: ContentDownload) {
  await ElMessageBox.confirm(`确定删除「${row.title}」吗？`, '删除确认', { type: 'warning' })
  await contentDownloadApi.remove(row.id)
  ElMessage.success('已删除')
  await load()
}

async function uploadFile(options: UploadRequestOptions) {
  const file = await fileApi.upload(options.file, 'download')
  form.fileId = file.id
  form.fileUrl = file.url || ''
  const name = (options.file.name || '').split('.')
  form.fileFormat = name.length > 1 ? name.pop()!.toUpperCase() : ''
  const size = options.file.size || 0
  form.fileSize = size > 1024 * 1024 ? `${(size / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(size / 1024))} KB`
  ElMessage.success('附件已上传')
}

onMounted(load)
</script>

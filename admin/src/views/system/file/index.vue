<template>
  <div>
    <div class="page-card p-4">
      <div class="table-toolbar">
        <el-upload :show-file-list="false" :http-request="doUpload">
          <el-button v-hasPermi="'system:file:upload'" type="primary" :loading="uploading">上传文件</el-button>
        </el-upload>
        <el-input v-model="query.originalName" clearable placeholder="文件名" class="!w-48" @keyup.enter="load(1)" />
        <el-button @click="load(1)">查询</el-button>
        <span class="text-xs text-ink-faint">单文件不超过 50MB，下载需登录鉴权</span>
      </div>
      <el-table v-loading="loading" :data="rows" border stripe>
        <el-table-column prop="originalName" label="文件名" min-width="220" show-overflow-tooltip />
        <el-table-column label="大小" width="100">
          <template #default="{ row }">{{ formatSize(row.fileSize) }}</template>
        </el-table-column>
        <el-table-column prop="mime" label="类型" min-width="150" />
        <el-table-column prop="bizType" label="业务类型" width="110" />
        <el-table-column prop="createTime" label="上传时间" min-width="160" />
        <el-table-column label="操作" width="260" fixed="right">
          <template #default="{ row }">
            <el-button text type="primary" @click="download(row)">下载</el-button>
            <el-button text type="primary" @click="checkRefs(row)">引用检查</el-button>
            <el-button v-hasPermi="'system:file:remove'" text type="danger" @click="remove(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination">
        <el-pagination
          v-model:current-page="query.pageNum"
          v-model:page-size="query.pageSize"
          :total="total"
          layout="total, prev, pager, next"
          @current-change="load()"
        />
      </div>
    </div>

    <el-dialog v-model="refVisible" title="文件引用检查" width="640px" destroy-on-close>
      <div class="mb-3 text-xs text-ink-soft">
        文件：{{ refData?.fileName || '-' }}
        <span class="ml-3">引用合计：{{ refData?.total || 0 }} 处</span>
      </div>
      <el-table v-loading="refLoading" :data="refData?.references || []" border size="small">
        <el-table-column prop="label" label="业务模块" min-width="180" />
        <el-table-column prop="tableName" label="数据表" min-width="170" />
        <el-table-column prop="columnName" label="字段" min-width="130" />
        <el-table-column prop="count" label="引用数" width="80" />
      </el-table>
      <el-empty v-if="!refLoading && refData && refData.total === 0" description="暂无业务引用，可安全删除" :image-size="64" />
      <template #footer>
        <el-button @click="refVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { fileApi } from '@/api/system'
import type { FileReference } from '@/api/system'

const loading = ref(false)
const uploading = ref(false)
const rows = ref<any[]>([])
const total = ref(0)
const query = reactive({ pageNum: 1, pageSize: 10, originalName: '' })
const refVisible = ref(false)
const refLoading = ref(false)
const refData = ref<FileReference | null>(null)

function formatSize(size?: number) {
  if (!size) return '-'
  if (size < 1024) return `${size} B`
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`
  return `${(size / 1024 / 1024).toFixed(1)} MB`
}

async function load(page = query.pageNum) {
  query.pageNum = page
  loading.value = true
  try {
    const data = await fileApi.page(query)
    rows.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

async function doUpload(options: any) {
  uploading.value = true
  try {
    await fileApi.upload(options.file)
    ElMessage.success('上传成功')
    load(1)
  } finally {
    uploading.value = false
  }
}

async function download(row: any) {
  await fileApi.download(row.id, row.originalName)
}

async function checkRefs(row: any) {
  refData.value = null
  refVisible.value = true
  refLoading.value = true
  try {
    refData.value = await fileApi.references(row.id)
  } finally {
    refLoading.value = false
  }
}

async function remove(row: any) {
  const refs = await fileApi.references(row.id)
  if (refs.total > 0) {
    const detail = refs.references.map((item) => `${item.label} ${item.count} 处`).join('；')
    await ElMessageBox.alert(detail, `文件已被引用（共 ${refs.total} 处），请先解除引用`, {
      type: 'warning',
      confirmButtonText: '知道了'
    })
    return
  }
  await ElMessageBox.confirm(`确定删除文件「${row.originalName}」吗？`, '删除确认', { type: 'warning' })
  await fileApi.remove([row.id])
  ElMessage.success('已删除')
  load()
}

onMounted(() => load())
</script>

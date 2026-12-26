<template>
  <div>
    <div class="page-card p-4">
      <el-form :inline="true" :model="query" @submit.prevent>
        <el-form-item label="导出类型">
          <el-select v-model="query.exportType" clearable class="!w-36" placeholder="全部">
            <el-option label="登录日志" value="login_log" />
            <el-option label="操作日志" value="oper_log" />
            <el-option label="审计日志" value="audit_log" />
            <el-option label="账号复核" value="review" />
          </el-select>
        </el-form-item>
        <el-form-item label="审批状态">
          <el-select v-model="query.status" clearable class="!w-32" placeholder="全部">
            <el-option label="待审批" value="PENDING" />
            <el-option label="已通过" value="APPROVED" />
            <el-option label="已驳回" value="REJECTED" />
            <el-option label="已下载" value="USED" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="search">查询</el-button>
          <el-button @click="reset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="page-card p-4">
      <el-table v-loading="loading" :data="rows" border stripe>
        <el-table-column prop="id" label="申请编号" width="180" />
        <el-table-column label="导出类型" width="110">
          <template #default="{ row }">{{ typeLabel(row.exportType) }}</template>
        </el-table-column>
        <el-table-column label="筛选条件" min-width="200">
          <template #default="{ row }">
            <span class="text-xs text-ink-soft">{{ paramText(row.params) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="reason" label="申请原因" min-width="180" show-overflow-tooltip />
        <el-table-column prop="requesterName" label="申请人" width="110" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusType(row.status)" size="small">{{ statusLabel(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="approverName" label="审批人" width="110" />
        <el-table-column prop="createTime" label="申请时间" width="165" />
        <el-table-column prop="expireTime" label="下载截止" width="165" />
        <el-table-column label="操作" width="230" fixed="right">
          <template #default="{ row }">
            <template v-if="row.status === 'PENDING'">
              <el-button v-hasPermi="'system:export:approve'" text type="primary" @click="approve(row)">通过</el-button>
              <el-button v-hasPermi="'system:export:approve'" text type="danger" @click="openReject(row)">驳回</el-button>
            </template>
            <el-button
              v-if="row.status === 'APPROVED'"
              v-hasPermi="'system:export:download'"
              text
              type="primary"
              @click="download(row)"
            >
              下载
            </el-button>
            <span v-if="row.status === 'REJECTED'" class="text-xs text-red-500">{{ row.rejectReason }}</span>
            <span v-if="row.status === 'USED'" class="text-xs text-ink-faint">{{ row.downloadTime }}</span>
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

    <el-dialog v-model="rejectVisible" title="驳回导出申请" width="480px" destroy-on-close>
      <el-form label-width="90px">
        <el-form-item label="驳回原因">
          <el-input v-model="rejectReason" type="textarea" :rows="3" maxlength="255" show-word-limit />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="rejectVisible = false">取消</el-button>
        <el-button type="danger" :loading="rejecting" @click="submitReject">确认驳回</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { exportApi } from '@/api/system'
import type { ExportRequestRow } from '@/api/system'

const loading = ref(false)
const rows = ref<ExportRequestRow[]>([])
const total = ref(0)
const query = reactive({ pageNum: 1, pageSize: 10, status: '', exportType: '' })
const rejectVisible = ref(false)
const rejecting = ref(false)
const rejectReason = ref('')
const rejectRow = ref<ExportRequestRow | null>(null)

const typeMap: Record<string, string> = {
  login_log: '登录日志',
  oper_log: '操作日志',
  audit_log: '审计日志',
  review: '账号复核'
}
const statusMap: Record<string, string> = {
  PENDING: '待审批',
  APPROVED: '已通过',
  REJECTED: '已驳回',
  USED: '已下载'
}

function typeLabel(type: string) {
  return typeMap[type] || type
}

function statusLabel(status: string) {
  return statusMap[status] || status
}

function statusType(status: string) {
  if (status === 'APPROVED') return 'success'
  if (status === 'REJECTED') return 'danger'
  if (status === 'USED') return 'info'
  return 'warning'
}

function paramText(params?: string) {
  if (!params) return '全部数据'
  try {
    const obj = JSON.parse(params) as Record<string, string>
    const entries = Object.entries(obj).filter(([, value]) => value)
    return entries.length ? entries.map(([key, value]) => `${key}=${value}`).join('，') : '全部数据'
  } catch (error) {
    return params
  }
}

async function load(page = query.pageNum) {
  query.pageNum = page
  loading.value = true
  try {
    const data = await exportApi.page({ ...query })
    rows.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

function search() {
  load(1)
}

function reset() {
  query.status = ''
  query.exportType = ''
  load(1)
}

async function approve(row: ExportRequestRow) {
  await ElMessageBox.confirm(`确认通过申请「${typeLabel(row.exportType)}」？通过后 24 小时内可下载一次。`, '审批确认')
  await exportApi.approve(row.id)
  ElMessage.success('已通过')
  load()
}

function openReject(row: ExportRequestRow) {
  rejectRow.value = row
  rejectReason.value = ''
  rejectVisible.value = true
}

async function submitReject() {
  if (!rejectReason.value.trim()) {
    ElMessage.warning('请填写驳回原因')
    return
  }
  if (!rejectRow.value) return
  rejecting.value = true
  try {
    await exportApi.reject(rejectRow.value.id, rejectReason.value.trim())
    ElMessage.success('已驳回')
    rejectVisible.value = false
    load()
  } finally {
    rejecting.value = false
  }
}

async function download(row: ExportRequestRow) {
  await exportApi.download(row.id)
  ElMessage.success('已开始下载')
  load()
}

onMounted(() => load())
</script>

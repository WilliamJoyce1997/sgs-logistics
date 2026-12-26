<template>
  <div v-hasPermi="'portal:log:list'">
    <div class="page-card p-4">
      <el-form :inline="true" :model="query" @submit.prevent>
        <el-form-item label="操作人">
          <el-input
            v-model="query.keyword"
            clearable
            class="!w-40"
            placeholder="账号 / 姓名 / 企业"
          />
        </el-form-item>
        <el-form-item label="功能模块">
          <el-input v-model="query.module" clearable class="!w-32" placeholder="全部" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="query.status" clearable class="!w-28" placeholder="全部">
            <el-option label="成功" value="0" />
            <el-option label="失败" value="1" />
          </el-select>
        </el-form-item>
        <el-form-item label="时间">
          <el-date-picker
            v-model="range"
            type="daterange"
            value-format="YYYY-MM-DD"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            class="!w-64"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="load(1)">查询</el-button>
          <el-button @click="reset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="page-card p-4">
      <el-table v-loading="loading" :data="rows" border stripe>
        <el-table-column prop="operTime" label="操作时间" width="170" />
        <el-table-column label="操作人" min-width="150">
          <template #default="{ row }">
            <div class="leading-5">
              <p>{{ row.realName || '-' }}</p>
              <p class="text-xs text-ink-faint">{{ row.username || '-' }}</p>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="所属企业" min-width="180" show-overflow-tooltip>
          <template #default="{ row }">{{ row.orgName || userTypeLabel(row) }}</template>
        </el-table-column>
        <el-table-column prop="module" label="功能模块" width="120" />
        <el-table-column prop="action" label="操作功能" min-width="140" show-overflow-tooltip />
        <el-table-column label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === '0' ? 'success' : 'danger'" size="small">
              {{ row.status === '0' ? '成功' : '失败' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="operIp" label="IP" width="130" />
        <el-table-column prop="costTime" label="耗时(ms)" width="90" />
        <el-table-column label="详情" width="80">
          <template #default="{ row }">
            <el-button text type="primary" @click="showDetail(row)">查看</el-button>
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

    <el-dialog v-model="detailVisible" title="操作详情" width="640px">
      <el-descriptions :column="1" border>
        <el-descriptions-item label="操作人">
          {{ detail.realName || '-' }}（{{ detail.username || '-' }}）
        </el-descriptions-item>
        <el-descriptions-item label="所属企业">{{ detail.orgName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="功能模块">{{ detail.module }}</el-descriptions-item>
        <el-descriptions-item label="操作功能">{{ detail.action }}</el-descriptions-item>
        <el-descriptions-item label="请求">
          {{ detail.requestMethod }} {{ detail.requestUri }}
        </el-descriptions-item>
        <el-descriptions-item label="IP">{{ detail.operIp }}</el-descriptions-item>
        <el-descriptions-item v-if="detail.errorMsg" label="失败原因">{{ detail.errorMsg }}</el-descriptions-item>
        <el-descriptions-item label="User-Agent">
          <span class="break-all text-xs">{{ detail.userAgent || '-' }}</span>
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { portalLogApi, type PortalOperLog } from '@/api/portal'

const loading = ref(false)
const rows = ref<PortalOperLog[]>([])
const total = ref(0)
const range = ref<string[]>([])
const query = reactive({ pageNum: 1, pageSize: 10, keyword: '', module: '', status: '' })
const detailVisible = ref(false)
const detail = reactive<Partial<PortalOperLog>>({})

function params() {
  return {
    ...query,
    beginTime: range.value?.[0] || undefined,
    endTime: range.value?.[1] || undefined
  }
}

async function load(page = query.pageNum) {
  query.pageNum = page
  loading.value = true
  try {
    const data = await portalLogApi.page(params())
    rows.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

function reset() {
  query.keyword = ''
  query.module = ''
  query.status = ''
  range.value = []
  load(1)
}

function userTypeLabel(row: PortalOperLog) {
  if (row.orgId) {
    return row.userType === 'enterprise_admin' ? '企业管理员' : '企业员工'
  }
  return '个人会员'
}

function showDetail(row: PortalOperLog) {
  Object.assign(detail, row)
  detailVisible.value = true
}

onMounted(() => load())
</script>

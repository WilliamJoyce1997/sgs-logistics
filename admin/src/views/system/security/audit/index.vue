<template>
  <div>
    <div class="page-card p-4">
      <el-form :inline="true" :model="query" @submit.prevent>
        <el-form-item label="事件类型">
          <el-input v-model="query.eventType" clearable class="!w-40" placeholder="如 LOGIN" />
        </el-form-item>
        <el-form-item label="操作人">
          <el-input v-model="query.username" clearable class="!w-32" />
        </el-form-item>
        <el-form-item label="结果">
          <el-select v-model="query.result" clearable class="!w-28" placeholder="全部">
            <el-option label="成功" value="success" />
            <el-option label="失败" value="fail" />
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
          <el-button v-hasPermi="'system:security:audit:verify'" type="warning" plain @click="verify">
            哈希链校验
          </el-button>
          <ExportRequestButton
            export-type="audit_log"
            :params="{
              eventType: query.eventType,
              username: query.username,
              result: query.result,
              beginTime: range?.[0],
              endTime: range?.[1]
            }"
            permission="system:security:audit:export"
          />
        </el-form-item>
      </el-form>
    </div>

    <div class="page-card p-4">
      <el-table v-loading="loading" :data="rows" border stripe>
        <el-table-column prop="id" label="记录 ID" width="170" />
        <el-table-column prop="username" label="操作人" width="110" />
        <el-table-column prop="eventType" label="事件类型" width="140" />
        <el-table-column prop="eventResource" label="资源" min-width="150" />
        <el-table-column prop="eventAction" label="动作" width="100" />
        <el-table-column label="结果" width="80">
          <template #default="{ row }">
            <el-tag :type="row.eventResult === 'success' ? 'success' : 'danger'" size="small">
              {{ row.eventResult === 'success' ? '成功' : '失败' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="ip" label="IP" width="130" />
        <el-table-column prop="eventTime" label="事件时间" min-width="160" />
        <el-table-column prop="detail" label="详情" min-width="160" show-overflow-tooltip />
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

    <el-dialog v-model="verifyVisible" title="审计哈希链校验" width="480px">
      <el-result
        :icon="verifyResult.valid ? 'success' : 'error'"
        :title="verifyResult.valid ? '哈希链完整' : '哈希链校验失败'"
        :sub-title="verifyResult.message"
      />
      <p v-if="verifyResult.brokenId" class="text-center text-xs text-ink-faint">
        异常记录 ID：{{ verifyResult.brokenId }}
      </p>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { securityApi } from '@/api/system'
import type { AuditVerifyVO } from '@/types'
import ExportRequestButton from '@/components/ExportRequestButton.vue'

const loading = ref(false)
const rows = ref<any[]>([])
const total = ref(0)
const range = ref<string[]>([])
const query = reactive({ pageNum: 1, pageSize: 10, eventType: '', username: '', result: '' })
const verifyVisible = ref(false)
const verifyResult = reactive<AuditVerifyVO>({ total: 0, valid: true, message: '' })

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
    const data = await securityApi.auditPage(params())
    rows.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

function reset() {
  query.eventType = ''
  query.username = ''
  query.result = ''
  range.value = []
  load(1)
}

async function verify() {
  const data = await securityApi.verifyAudit()
  Object.assign(verifyResult, data)
  verifyVisible.value = true
}

onMounted(() => load())
</script>

<template>
  <div>
    <div class="page-card p-4">
      <el-form :inline="true" :model="query" @submit.prevent>
        <el-form-item label="模块">
          <el-input v-model="query.title" clearable class="!w-36" />
        </el-form-item>
        <el-form-item label="操作人">
          <el-input v-model="query.operName" clearable class="!w-32" />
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
          <ExportRequestButton
            export-type="oper_log"
            :params="{
              title: query.title,
              operName: query.operName,
              status: query.status,
              beginTime: range?.[0],
              endTime: range?.[1]
            }"
            permission="system:log:oper:export"
          />
        </el-form-item>
      </el-form>
    </div>

    <div class="page-card p-4">
      <el-table v-loading="loading" :data="rows" border stripe>
        <el-table-column prop="title" label="模块" width="110" />
        <el-table-column prop="businessType" label="类型" width="100" />
        <el-table-column prop="operName" label="操作人" width="110" />
        <el-table-column prop="requestMethod" label="请求方式" width="90" />
        <el-table-column prop="requestUri" label="请求地址" min-width="200" show-overflow-tooltip />
        <el-table-column label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === '0' ? 'success' : 'danger'" size="small">
              {{ row.status === '0' ? '成功' : '失败' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="costTime" label="耗时(ms)" width="90" />
        <el-table-column prop="operIp" label="IP" width="130" />
        <el-table-column prop="operTime" label="操作时间" min-width="160" />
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

    <el-dialog v-model="detailVisible" title="操作详情" width="680px">
      <el-descriptions :column="1" border>
        <el-descriptions-item label="方法">{{ detail.methodName }}</el-descriptions-item>
        <el-descriptions-item label="请求">{{ detail.requestMethod }} {{ detail.requestUri }}</el-descriptions-item>
        <el-descriptions-item label="参数">
          <pre class="max-h-40 overflow-auto whitespace-pre-wrap break-all text-xs">{{ detail.operParam }}</pre>
        </el-descriptions-item>
        <el-descriptions-item label="结果">
          <pre class="max-h-40 overflow-auto whitespace-pre-wrap break-all text-xs">{{ detail.jsonResult }}</pre>
        </el-descriptions-item>
        <el-descriptions-item v-if="detail.errorMsg" label="错误">{{ detail.errorMsg }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { logApi } from '@/api/system'
import ExportRequestButton from '@/components/ExportRequestButton.vue'

const loading = ref(false)
const rows = ref<any[]>([])
const total = ref(0)
const range = ref<string[]>([])
const query = reactive({ pageNum: 1, pageSize: 10, title: '', operName: '', status: '' })
const detailVisible = ref(false)
const detail = reactive<any>({})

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
    const data = await logApi.operPage(params())
    rows.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

function reset() {
  query.title = ''
  query.operName = ''
  query.status = ''
  range.value = []
  load(1)
}

function showDetail(row: any) {
  Object.assign(detail, row)
  detailVisible.value = true
}

onMounted(() => load())
</script>

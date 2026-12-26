<template>
  <div>
    <div class="page-card p-4">
      <el-form :inline="true" :model="query" @submit.prevent>
        <el-form-item label="登录名">
          <el-input v-model="query.username" clearable class="!w-36" />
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
            export-type="login_log"
            :params="{ username: query.username, status: query.status, beginTime: range?.[0], endTime: range?.[1] }"
            permission="system:log:login:export"
          />
        </el-form-item>
      </el-form>
    </div>

    <div class="page-card p-4">
      <el-table v-loading="loading" :data="rows" border stripe>
        <el-table-column prop="username" label="登录名" min-width="120" />
        <el-table-column prop="ip" label="IP" min-width="130" />
        <el-table-column prop="browser" label="浏览器" min-width="120" />
        <el-table-column prop="osName" label="操作系统" min-width="120" />
        <el-table-column label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === '0' ? 'success' : 'danger'" size="small">
              {{ row.status === '0' ? '成功' : '失败' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="msg" label="提示信息" min-width="200" show-overflow-tooltip />
        <el-table-column prop="loginTime" label="登录时间" min-width="160" />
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
const query = reactive({ pageNum: 1, pageSize: 10, username: '', status: '' })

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
    const data = await logApi.loginPage(params())
    rows.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

function reset() {
  query.username = ''
  query.status = ''
  range.value = []
  load(1)
}

onMounted(() => load())
</script>

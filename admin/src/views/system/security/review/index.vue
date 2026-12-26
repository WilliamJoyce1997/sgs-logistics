<template>
  <div>
    <div class="page-card p-4">
      <el-form :inline="true" :model="query" @submit.prevent>
        <el-form-item label="关键字">
          <el-input v-model="query.keyword" clearable class="!w-44" placeholder="登录名 / 姓名" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="query.status" clearable class="!w-28" placeholder="全部">
            <el-option label="正常" value="0" />
            <el-option label="停用" value="1" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="load(1)">查询</el-button>
          <el-button @click="reset">重置</el-button>
          <ExportRequestButton
            export-type="review"
            :params="{ keyword: query.keyword, status: query.status }"
            permission="system:security:review:export"
          />
        </el-form-item>
      </el-form>
    </div>

    <div class="page-card p-4">
      <el-table v-loading="loading" :data="rows" border stripe>
        <el-table-column prop="username" label="登录名" min-width="120" />
        <el-table-column prop="nickname" label="姓名" min-width="100" />
        <el-table-column prop="userType" label="类型" width="150" />
        <el-table-column label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === '0' ? 'success' : 'danger'" size="small">
              {{ row.status === '0' ? '正常' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="双因子" width="90">
          <template #default="{ row }">
            <el-tag :type="row.mfaBound ? 'success' : 'warning'" size="small">
              {{ row.mfaBound ? '已绑定' : '未绑定' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="passwordUpdateTime" label="密码更新时间" min-width="160" />
        <el-table-column prop="lastLoginTime" label="最近登录" min-width="160" />
        <el-table-column prop="lastLoginIp" label="最近 IP" min-width="130" />
        <el-table-column prop="lockUntil" label="锁定截止" min-width="160" />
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
import { securityApi } from '@/api/system'
import ExportRequestButton from '@/components/ExportRequestButton.vue'

const loading = ref(false)
const rows = ref<any[]>([])
const total = ref(0)
const query = reactive({ pageNum: 1, pageSize: 10, keyword: '', status: '' })

async function load(page = query.pageNum) {
  query.pageNum = page
  loading.value = true
  try {
    const data = await securityApi.review(query)
    rows.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

function reset() {
  query.keyword = ''
  query.status = ''
  load(1)
}

onMounted(() => load())
</script>

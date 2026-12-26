<template>
  <div class="page-card p-4">
    <div class="mb-4">
      <h3 class="text-sm font-semibold text-ink">密钥元数据</h3>
      <p class="mt-1 text-xs text-ink-faint">
        仅记录密钥标识、版本与轮换时间，密钥本体由环境变量或 KMS 管理，不写入数据库与日志。
      </p>
    </div>
    <el-table v-loading="loading" :data="rows" border stripe>
      <el-table-column prop="keyId" label="密钥标识" min-width="180" />
      <el-table-column prop="keyType" label="类型" width="120" />
      <el-table-column prop="keyVersion" label="版本" width="80" />
      <el-table-column prop="provider" label="提供方" width="120" />
      <el-table-column label="状态" width="90">
        <template #default="{ row }">
          <el-tag :type="row.status === '0' ? 'success' : 'info'" size="small">
            {{ row.status === '0' ? '启用' : '停用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="rotateTime" label="轮换时间" min-width="160" />
      <el-table-column prop="remark" label="备注" min-width="200" show-overflow-tooltip />
      <el-table-column label="操作" width="120" fixed="right">
        <template #default="{ row }">
          <el-button
            v-if="row.status === '0'"
            v-hasPermi="'system:security:key:rotate'"
            text
            type="warning"
            @click="rotate(row)"
          >
            轮换
          </el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { securityApi } from '@/api/system'

const loading = ref(false)
const rows = ref<any[]>([])

async function load() {
  loading.value = true
  try {
    rows.value = await securityApi.keys()
  } finally {
    loading.value = false
  }
}

async function rotate(row: any) {
  await ElMessageBox.confirm(
    `确定轮换密钥「${row.keyId}」吗？旧版本将停用，需同步更新使用该密钥的配置。`,
    '密钥轮换',
    { type: 'warning' }
  )
  await securityApi.rotateKey(row.id)
  ElMessage.success('密钥已轮换')
  load()
}

onMounted(load)
</script>

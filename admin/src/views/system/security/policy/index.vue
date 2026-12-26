<template>
  <div class="page-card p-4">
    <div class="mb-4 flex items-start justify-between gap-4">
      <div>
        <h3 class="text-sm font-semibold text-ink">安全策略</h3>
        <p class="mt-1 text-xs text-ink-faint">策略修改立即生效并写入审计日志；请评估影响后再调整。</p>
      </div>
      <el-button v-hasPermi="'system:security:policy:edit'" type="primary" :loading="saving" @click="save">
        保存修改
      </el-button>
    </div>

    <el-table v-loading="loading" :data="rows" border>
      <el-table-column prop="policyName" label="策略名称" min-width="180" />
      <el-table-column prop="policyKey" label="策略键" min-width="220" />
      <el-table-column label="策略值" min-width="220">
        <template #default="{ row }">
          <el-select v-if="row.valueType === 'bool'" v-model="values[row.policyKey]" :disabled="!canEdit">
            <el-option label="开启" value="true" />
            <el-option label="关闭" value="false" />
          </el-select>
          <el-input-number
            v-else-if="row.valueType === 'int'"
            v-model="intValues[row.policyKey]"
            :min="0"
            :max="99999"
            :disabled="!canEdit"
          />
          <el-input v-else v-model="values[row.policyKey]" :disabled="!canEdit" />
        </template>
      </el-table-column>
      <el-table-column prop="remark" label="说明" min-width="260" show-overflow-tooltip />
    </el-table>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { securityApi } from '@/api/system'
import { useUserStore } from '@/stores/user'

const store = useUserStore()
const loading = ref(false)
const saving = ref(false)
const rows = ref<any[]>([])
const values = reactive<Record<string, string>>({})
const intValues = reactive<Record<string, number>>({})
const canEdit = computed(() => store.hasPermission('system:security:policy:edit'))

async function load() {
  loading.value = true
  try {
    rows.value = await securityApi.policies()
    rows.value.forEach((row) => {
      if (row.valueType === 'int') {
        intValues[row.policyKey] = Number(row.policyValue || 0)
      } else {
        values[row.policyKey] = row.policyValue ?? ''
      }
    })
  } finally {
    loading.value = false
  }
}

async function save() {
  const items = rows.value.map((row) => ({
    policyKey: row.policyKey,
    policyValue:
      row.valueType === 'int' ? String(intValues[row.policyKey] ?? 0) : values[row.policyKey] ?? ''
  }))
  saving.value = true
  try {
    await securityApi.updatePolicy(items)
    ElMessage.success('安全策略已更新')
    load()
  } finally {
    saving.value = false
  }
}

onMounted(load)
</script>

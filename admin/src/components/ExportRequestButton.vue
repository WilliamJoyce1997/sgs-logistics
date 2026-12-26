<template>
  <el-button v-hasPermi="permission" @click="open">申请导出</el-button>
  <el-dialog v-model="visible" title="申请导出" width="520px" destroy-on-close>
    <el-alert
      type="info"
      :closable="false"
      title="敏感数据导出需审批，审批通过后 24 小时内可在「系统管理 - 导出审批」下载一次"
      class="mb-4"
    />
    <el-form label-width="90px">
      <el-form-item label="导出内容">
        <span class="text-sm text-ink">{{ typeLabel }}</span>
      </el-form-item>
      <el-form-item label="筛选条件">
        <span class="text-xs text-ink-soft">{{ conditionText }}</span>
      </el-form-item>
      <el-form-item label="申请原因">
        <el-input v-model="reason" type="textarea" :rows="3" maxlength="255" show-word-limit placeholder="请说明导出用途" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" :loading="saving" @click="submit">提交申请</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { exportApi } from '@/api/system'

const props = defineProps<{
  exportType: string
  params: Record<string, unknown>
  permission: string
}>()

const typeLabels: Record<string, string> = {
  login_log: '登录日志',
  oper_log: '操作日志',
  audit_log: '审计日志',
  review: '账号复核'
}
const visible = ref(false)
const saving = ref(false)
const reason = ref('')
const typeLabel = computed(() => typeLabels[props.exportType] || props.exportType)
const conditionText = computed(() => {
  const entries = Object.entries(props.params).filter(([, value]) =>
    value !== undefined && value !== null && String(value).trim() !== ''
  )
  if (!entries.length) return '全部数据'
  return entries.map(([key, value]) => `${key}=${value}`).join('，')
})

function open() {
  reason.value = ''
  visible.value = true
}

async function submit() {
  if (!reason.value.trim()) {
    ElMessage.warning('请填写申请原因')
    return
  }
  saving.value = true
  try {
    await exportApi.create({
      exportType: props.exportType,
      reason: reason.value.trim(),
      params: Object.fromEntries(
        Object.entries(props.params).filter(([, value]) =>
          value !== undefined && value !== null && String(value).trim() !== ''
        )
      )
    })
    ElMessage.success('申请已提交，审批通过后可在「导出审批」下载')
    visible.value = false
  } finally {
    saving.value = false
  }
}
</script>

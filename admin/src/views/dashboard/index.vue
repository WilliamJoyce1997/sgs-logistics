<template>
  <div class="space-y-4"><ShippingOverview admin/>
    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div v-for="card in cards" :key="card.label" class="page-card p-5">
        <div class="flex items-start justify-between">
          <div>
            <div class="text-xs text-ink-faint">{{ card.label }}</div>
            <div class="mt-2 text-2xl font-semibold text-ink">{{ card.value }}</div>
            <div class="mt-1 text-[11px] text-ink-faint">{{ card.hint }}</div>
          </div>
          <div class="flex h-10 w-10 items-center justify-center rounded bg-brand-soft text-brand">
            <el-icon :size="20"><component :is="card.icon" /></el-icon>
          </div>
        </div>
      </div>
    </div>

    <div class="grid gap-4 xl:grid-cols-2">
      <div class="page-card p-5">
        <div class="mb-4 flex items-center justify-between">
          <h3 class="text-sm font-semibold text-ink">最近登录</h3>
          <el-button text type="primary" @click="router.push('/system/log/login')">查看全部</el-button>
        </div>
        <el-table :data="stats.recentLogins || []" size="small">
          <el-table-column prop="username" label="登录名" width="120" />
          <el-table-column prop="ip" label="IP" width="130" />
          <el-table-column label="结果" width="80">
            <template #default="{ row }">
              <el-tag :type="row.status === '0' ? 'success' : 'danger'" size="small">
                {{ row.status === '0' ? '成功' : '失败' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="loginTime" label="时间" />
        </el-table>
      </div>

      <div class="page-card p-5">
        <div class="mb-4 flex items-center justify-between">
          <h3 class="text-sm font-semibold text-ink">最近操作</h3>
          <el-button text type="primary" @click="router.push('/system/log/oper')">查看全部</el-button>
        </div>
        <el-table :data="stats.recentOperations || []" size="small">
          <el-table-column prop="title" label="模块" width="110" />
          <el-table-column prop="operName" label="操作人" width="100" />
          <el-table-column label="状态" width="80">
            <template #default="{ row }">
              <el-tag :type="row.status === '0' ? 'success' : 'danger'" size="small">
                {{ row.status === '0' ? '成功' : '失败' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="operIp" label="IP" width="120" />
          <el-table-column prop="operTime" label="时间" />
        </el-table>
      </div>
    </div>

    <div class="page-card p-5">
      <h3 class="mb-2 text-sm font-semibold text-ink">安全提示</h3>
      <ul class="list-disc space-y-1 pl-5 text-xs leading-6 text-ink-soft">
        <li>管理员使用账号密码 + 图形验证码登录，登录行为全部记录审计。</li>
        <li>密码 90 天过期，且不能与前 5 次使用过的密码重复。</li>
        <li>敏感操作（权限变更、密钥轮换、数据导出）全部写入只追加审计日志，可通过哈希链校验完整性。</li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import ShippingOverview from "../../../../shared/Overview.vue"
import { onMounted, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { dashboardApi } from '@/api/system'

const router = useRouter()
const stats = reactive<Record<string, any>>({})
const cards = reactive([
  { label: '平台账号', value: '-', hint: '含系统 / 安全 / 审计管理员', icon: 'User' },
  { label: '角色数量', value: '-', hint: '平台端角色', icon: 'Avatar' },
  { label: '企业租户', value: '-', hint: '审核通过', icon: 'OfficeBuilding' },
  { label: '今日成功登录', value: '-', hint: '0 点至今', icon: 'DataLine' }
])

onMounted(async () => {
  const data = await dashboardApi.stats()
  Object.assign(stats, data)
  cards[0].value = String(data.userCount ?? 0)
  cards[1].value = String(data.roleCount ?? 0)
  cards[2].value = String(data.orgCount ?? 0)
  cards[3].value = String(data.todayLoginCount ?? 0)
})
</script>

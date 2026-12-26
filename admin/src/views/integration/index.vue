<template>
  <div class="page-card p-4">
    <el-tabs v-model="active" @tab-change="onTabChange">
      <el-tab-pane label="渠道配置" name="channel">
        <div class="mb-3 flex flex-wrap items-center gap-2">
          <el-input v-model="channelQuery.keyword" placeholder="渠道编码 / 名称" clearable class="!w-56" @keyup.enter="loadChannels" />
          <el-select v-model="channelQuery.status" placeholder="状态" clearable class="!w-28">
            <el-option label="启用" value="0" />
            <el-option label="停用" value="1" />
          </el-select>
          <el-button type="primary" @click="loadChannels">查询</el-button>
          <el-button v-hasPermi="'integration:channel:edit'" @click="openChannel()">新增渠道</el-button>
          <span class="text-xs text-ink-faint">出站凭证 AES 加密保存，列表不回显密钥</span>
        </div>
        <el-table v-loading="loading.channel" :data="channels" border>
          <el-table-column prop="channelCode" label="渠道编码" width="150" />
          <el-table-column prop="channelName" label="渠道名称" min-width="150" />
          <el-table-column prop="baseUrl" label="接口地址" min-width="220" show-overflow-tooltip />
          <el-table-column prop="authType" label="鉴权" width="100" />
          <el-table-column label="凭证" width="90">
            <template #default="{ row }">
              <el-tag :type="row.secretConfigured ? 'success' : 'info'" size="small">
                {{ row.secretConfigured ? '已配置' : '未配置' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="timeoutMs" label="超时(ms)" width="100" />
          <el-table-column label="状态" width="90">
            <template #default="{ row }">
              <el-tag :type="row.status === '0' ? 'success' : 'danger'" size="small">
                {{ row.status === '0' ? '启用' : '停用' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="updateTime" label="更新时间" width="170" />
          <el-table-column label="操作" width="230" fixed="right">
            <template #default="{ row }">
              <el-button text type="primary" @click="testChannel(row)">校验</el-button>
              <el-button v-hasPermi="'integration:channel:edit'" text @click="openChannel(row)">编辑</el-button>
              <el-button v-hasPermi="'integration:channel:edit'" text type="danger" @click="removeChannel(row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
        <el-pagination
          v-model:current-page="channelQuery.pageNum"
          v-model:page-size="channelQuery.pageSize"
          class="mt-3 justify-end"
          layout="total, prev, pager, next"
          :total="channelTotal"
          @current-change="loadChannels"
        />
      </el-tab-pane>

      <el-tab-pane label="字段映射" name="mapping">
        <div class="mb-3 flex flex-wrap items-center gap-2">
          <el-input v-model="mappingQuery.bizType" placeholder="业务类型，如 product" clearable class="!w-56" @keyup.enter="loadMappings" />
          <el-input v-model="mappingQuery.keyword" placeholder="外部 / 内部字段" clearable class="!w-56" @keyup.enter="loadMappings" />
          <el-button type="primary" @click="loadMappings">查询</el-button>
          <el-button v-hasPermi="'integration:mapping:edit'" @click="openMapping()">新增映射</el-button>
        </div>
        <el-table v-loading="loading.mapping" :data="mappings" border>
          <el-table-column prop="bizType" label="业务类型" width="130" />
          <el-table-column prop="direction" label="方向" width="80" />
          <el-table-column prop="externalField" label="第三方字段" min-width="180" />
          <el-table-column prop="internalField" label="内部字段" min-width="180" />
          <el-table-column prop="transformRule" label="转换规则" min-width="200" show-overflow-tooltip />
          <el-table-column prop="dictType" label="字典对照" width="140" />
          <el-table-column label="状态" width="90">
            <template #default="{ row }">
              <el-tag :type="row.status === '0' ? 'success' : 'info'" size="small">
                {{ row.status === '0' ? '启用' : '停用' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="160" fixed="right">
            <template #default="{ row }">
              <el-button v-hasPermi="'integration:mapping:edit'" text @click="openMapping(row)">编辑</el-button>
              <el-button v-hasPermi="'integration:mapping:edit'" text type="danger" @click="removeMapping(row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
        <el-pagination
          v-model:current-page="mappingQuery.pageNum"
          v-model:page-size="mappingQuery.pageSize"
          class="mt-3 justify-end"
          layout="total, prev, pager, next"
          :total="mappingTotal"
          @current-change="loadMappings"
        />
      </el-tab-pane>

      <el-tab-pane label="同步任务" name="sync">
        <div class="mb-3 flex items-center gap-2">
          <el-button v-hasPermi="'integration:sync:trigger'" type="primary" @click="triggerVisible = true">触发同步</el-button>
          <el-button @click="loadSyncTasks">刷新</el-button>
          <span class="text-xs text-ink-faint">P3 仅登记任务，真实同步待第三方接口接入后执行</span>
        </div>
        <el-table v-loading="loading.sync" :data="syncTasks" border>
          <el-table-column prop="bizType" label="业务类型" width="130" />
          <el-table-column prop="syncMode" label="方式" width="90" />
          <el-table-column label="状态" width="110">
            <template #default="{ row }">
              <el-tag :type="syncTag(row.status)" size="small">{{ syncLabel(row.status) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="totalCount" label="总数" width="80" />
          <el-table-column prop="successCount" label="成功" width="80" />
          <el-table-column prop="failCount" label="失败" width="80" />
          <el-table-column prop="triggerType" label="触发" width="90" />
          <el-table-column prop="createTime" label="创建时间" width="170" />
          <el-table-column prop="remark" label="备注" min-width="220" show-overflow-tooltip />
        </el-table>
        <el-pagination
          v-model:current-page="syncQuery.pageNum"
          v-model:page-size="syncQuery.pageSize"
          class="mt-3 justify-end"
          layout="total, prev, pager, next"
          :total="syncTotal"
          @current-change="loadSyncTasks"
        />
      </el-tab-pane>

      <el-tab-pane label="调用日志" name="log">
        <div class="mb-3 flex items-center gap-2">
          <el-input v-model="logQuery.apiCode" placeholder="接口编码" clearable class="!w-56" @keyup.enter="loadLogs" />
          <el-button type="primary" @click="loadLogs">查询</el-button>
        </div>
        <el-table v-loading="loading.log" :data="logs" border>
          <el-table-column prop="createTime" label="时间" width="170" />
          <el-table-column prop="direction" label="方向" width="90" />
          <el-table-column prop="apiCode" label="接口" width="140" />
          <el-table-column prop="httpMethod" label="方法" width="80" />
          <el-table-column prop="url" label="地址" min-width="240" show-overflow-tooltip />
          <el-table-column prop="httpStatus" label="状态码" width="90" />
          <el-table-column prop="costTime" label="耗时(ms)" width="100" />
          <el-table-column prop="errorMsg" label="错误" min-width="200" show-overflow-tooltip />
          <el-table-column label="操作" width="90" fixed="right">
            <template #default="{ row }">
              <el-button text type="primary" @click="openLogDetail(row)">详情</el-button>
            </template>
          </el-table-column>
        </el-table>
        <el-pagination
          v-model:current-page="logQuery.pageNum"
          v-model:page-size="logQuery.pageSize"
          class="mt-3 justify-end"
          layout="total, prev, pager, next"
          :total="logTotal"
          @current-change="loadLogs"
        />
      </el-tab-pane>
    </el-tabs>

    <el-drawer v-model="channelVisible" :title="channelForm.id ? '编辑渠道' : '新增渠道'" size="700px" destroy-on-close>
      <el-form ref="channelFormRef" :model="channelForm" :rules="channelRules" label-width="110px">
        <el-form-item label="渠道编码" prop="channelCode">
          <el-input v-model="channelForm.channelCode" maxlength="64" />
        </el-form-item>
        <el-form-item label="渠道名称" prop="channelName">
          <el-input v-model="channelForm.channelName" maxlength="128" />
        </el-form-item>
        <el-form-item label="接口地址">
          <el-input v-model="channelForm.baseUrl" placeholder="http://网关IP:8000（只填网关地址，不带 /api）" maxlength="255" />
        </el-form-item>
        <el-form-item label="鉴权方式">
          <el-select v-model="channelForm.authType" class="w-full">
            <el-option label="无鉴权" value="none" />
            <el-option label="appKey" value="app_key" />
            <el-option label="im-auth 签名（易检测）" value="im_auth" />
            <el-option label="Bearer token" value="bearer" />
            <el-option label="OAuth2" value="oauth2" />
          </el-select>
        </el-form-item>
        <el-form-item label="appKey">
          <el-input v-model="channelForm.appKey" maxlength="128" />
        </el-form-item>
        <el-form-item label="appSecret">
          <el-input v-model="channelForm.appSecret" type="password" show-password maxlength="255"
            :placeholder="channelForm.secretConfigured ? '已配置，留空表示不修改' : '未配置'" />
        </el-form-item>
        <el-form-item label="token 缓存键">
          <el-input v-model="channelForm.tokenCacheKey" placeholder="如 sgs:intf:token:product" maxlength="128" />
        </el-form-item>
        <el-form-item label="超时(ms)">
          <el-input-number v-model="channelForm.timeoutMs" :min="1000" :max="120000" :step="1000" />
        </el-form-item>
        <el-form-item label="重试策略">
          <el-input v-model="channelForm.retryPolicy" placeholder="maxAttempts=2;backoffMs=300" maxlength="255" />
        </el-form-item>
        <el-form-item label="回调地址">
          <el-input v-model="channelForm.callbackUrl" maxlength="255" />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="channelForm.status">
            <el-radio value="0">启用</el-radio>
            <el-radio value="1">停用</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="channelForm.remark" type="textarea" :rows="2" maxlength="255" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="channelVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submitChannel">保存</el-button>
      </template>
    </el-drawer>

    <el-dialog v-model="mappingVisible" :title="mappingForm.id ? '编辑字段映射' : '新增字段映射'" width="560px" destroy-on-close>
      <el-form ref="mappingFormRef" :model="mappingForm" :rules="mappingRules" label-width="100px">
        <el-form-item label="业务类型" prop="bizType">
          <el-input v-model="mappingForm.bizType" placeholder="product / category / quote" maxlength="32" />
        </el-form-item>
        <el-form-item label="方向">
          <el-radio-group v-model="mappingForm.direction">
            <el-radio value="in">第三方 → 我方</el-radio>
            <el-radio value="out">我方 → 第三方</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="第三方字段">
          <el-input v-model="mappingForm.externalField" maxlength="128" />
        </el-form-item>
        <el-form-item label="内部字段">
          <el-input v-model="mappingForm.internalField" maxlength="128" />
        </el-form-item>
        <el-form-item label="转换规则">
          <el-input v-model="mappingForm.transformRule" placeholder="如 date:yyyy-MM-dd / dict:sys_status" maxlength="255" />
        </el-form-item>
        <el-form-item label="字典对照">
          <el-input v-model="mappingForm.dictType" maxlength="64" />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="mappingForm.status">
            <el-radio value="0">启用</el-radio>
            <el-radio value="1">停用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="mappingVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submitMapping">保存</el-button>
      </template>
    </el-dialog>

    <el-drawer v-model="logDetailVisible" title="调用日志详情" size="760px" destroy-on-close>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="时间">{{ logDetail.createTime || '-' }}</el-descriptions-item>
        <el-descriptions-item label="方向">{{ logDetail.direction ? (logDetail.direction === 'in' ? '入站' : '出站') : '-' }}</el-descriptions-item>
        <el-descriptions-item label="接口编码">{{ logDetail.apiCode || '-' }}</el-descriptions-item>
        <el-descriptions-item label="请求 ID">{{ logDetail.requestId || '-' }}</el-descriptions-item>
        <el-descriptions-item label="方法">{{ logDetail.httpMethod || '-' }}</el-descriptions-item>
        <el-descriptions-item label="状态码">{{ logDetail.httpStatus ?? '-' }}</el-descriptions-item>
        <el-descriptions-item label="耗时">{{ logDetail.costTime != null ? `${logDetail.costTime} ms` : '-' }}</el-descriptions-item>
        <el-descriptions-item label="渠道 ID">{{ logDetail.channelId ?? '-' }}</el-descriptions-item>
        <el-descriptions-item label="地址" :span="2">{{ logDetail.url || '-' }}</el-descriptions-item>
        <el-descriptions-item v-if="logDetail.errorMsg" label="错误" :span="2">{{ logDetail.errorMsg }}</el-descriptions-item>
      </el-descriptions>
      <div class="mt-4">
        <div class="mb-2 text-sm font-medium">入参</div>
        <pre class="max-h-80 overflow-auto whitespace-pre-wrap break-all rounded bg-[#F7F8FA] p-3 text-xs">{{ prettyJson(logDetail.requestBody) }}</pre>
      </div>
      <div class="mt-4">
        <div class="mb-2 text-sm font-medium">返回数据</div>
        <pre class="max-h-80 overflow-auto whitespace-pre-wrap break-all rounded bg-[#F7F8FA] p-3 text-xs">{{ prettyJson(logDetail.responseBody) }}</pre>
      </div>
    </el-drawer>

    <el-dialog v-model="triggerVisible" title="触发同步任务" width="520px" destroy-on-close>
      <el-form :model="triggerForm" label-width="100px">
        <el-form-item label="业务类型" required>
          <el-select v-model="triggerForm.bizType" class="w-full" allow-create filterable>
            <el-option label="商品" value="product" />
            <el-option label="报价类目" value="category" />
            <el-option label="报价单" value="quote" />
          </el-select>
        </el-form-item>
        <el-form-item label="同步方式">
          <el-radio-group v-model="triggerForm.syncMode">
            <el-radio value="incr">增量</el-radio>
            <el-radio value="full">全量</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="triggerForm.remark" type="textarea" :rows="2" maxlength="255" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="triggerVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submitTrigger">登记任务</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  integrationChannelApi,
  integrationLogApi,
  integrationMappingApi,
  integrationSyncApi,
  type IntfApiLog,
  type IntfChannel,
  type IntfFieldMapping,
  type IntfSyncTask
} from '@/api/integration'

const active = ref('channel')
const loading = reactive({ channel: false, mapping: false, sync: false, log: false })
const saving = ref(false)

const channelQuery = reactive({ pageNum: 1, pageSize: 10, keyword: '', status: '' })
const channels = ref<IntfChannel[]>([])
const channelTotal = ref(0)
const channelVisible = ref(false)
const channelFormRef = ref()
const channelForm = ref({
  id: undefined as number | undefined,
  channelCode: '',
  channelName: '',
  baseUrl: '',
  authType: 'none',
  appKey: '',
  appSecret: '',
  secretConfigured: false,
  tokenCacheKey: '',
  timeoutMs: 10000,
  retryPolicy: 'maxAttempts=2;backoffMs=300',
  callbackUrl: '',
  status: '0',
  remark: ''
})
const channelRules = {
  channelCode: [{ required: true, message: '请输入渠道编码', trigger: 'blur' }],
  channelName: [{ required: true, message: '请输入渠道名称', trigger: 'blur' }]
}

const mappingQuery = reactive({ pageNum: 1, pageSize: 10, bizType: '', keyword: '' })
const mappings = ref<IntfFieldMapping[]>([])
const mappingTotal = ref(0)
const mappingVisible = ref(false)
const mappingFormRef = ref()
const mappingForm = ref({
  id: undefined as number | undefined,
  bizType: '',
  direction: 'in',
  externalField: '',
  internalField: '',
  transformRule: '',
  dictType: '',
  status: '0'
})
const mappingRules = { bizType: [{ required: true, message: '请输入业务类型', trigger: 'blur' }] }

const syncQuery = reactive({ pageNum: 1, pageSize: 10 })
const syncTasks = ref<IntfSyncTask[]>([])
const syncTotal = ref(0)
const triggerVisible = ref(false)
const triggerForm = ref({ bizType: 'product', syncMode: 'incr', remark: '' })

const logQuery = reactive({ pageNum: 1, pageSize: 10, apiCode: '' })
const logs = ref<IntfApiLog[]>([])
const logTotal = ref(0)
const logDetailVisible = ref(false)
const logDetail = ref<Partial<IntfApiLog>>({})

async function loadChannels() {
  loading.channel = true
  try {
    const data = await integrationChannelApi.page({ ...channelQuery })
    channels.value = data.list
    channelTotal.value = data.total
  } finally {
    loading.channel = false
  }
}

async function loadMappings() {
  loading.mapping = true
  try {
    const data = await integrationMappingApi.page({ ...mappingQuery })
    mappings.value = data.list
    mappingTotal.value = data.total
  } finally {
    loading.mapping = false
  }
}

async function loadSyncTasks() {
  loading.sync = true
  try {
    const data = await integrationSyncApi.page({ ...syncQuery })
    syncTasks.value = data.list
    syncTotal.value = data.total
  } finally {
    loading.sync = false
  }
}

async function loadLogs() {
  loading.log = true
  try {
    const data = await integrationLogApi.page({ ...logQuery })
    logs.value = data.list
    logTotal.value = data.total
  } finally {
    loading.log = false
  }
}

async function openLogDetail(row: IntfApiLog) {
  logDetail.value = { ...row }
  logDetailVisible.value = true
  logDetail.value = await integrationLogApi.detail(row.id)
}

function prettyJson(value?: string) {
  if (!value) return '-'
  try {
    return JSON.stringify(JSON.parse(value), null, 2)
  } catch {
    return value
  }
}

function onTabChange(name: string) {
  if (name === 'channel') loadChannels()
  if (name === 'mapping') loadMappings()
  if (name === 'sync') loadSyncTasks()
  if (name === 'log') loadLogs()
}

function openChannel(row?: IntfChannel) {
  Object.assign(channelForm.value, {
    id: row?.id,
    channelCode: row?.channelCode || '',
    channelName: row?.channelName || '',
    baseUrl: row?.baseUrl || '',
    authType: row?.authType || 'none',
    appKey: row?.appKey || '',
    appSecret: '',
    secretConfigured: row?.secretConfigured || false,
    tokenCacheKey: row?.tokenCacheKey || '',
    timeoutMs: row?.timeoutMs || 10000,
    retryPolicy: row?.retryPolicy || 'maxAttempts=2;backoffMs=300',
    callbackUrl: row?.callbackUrl || '',
    status: row?.status || '0',
    remark: row?.remark || ''
  })
  channelVisible.value = true
}

async function submitChannel() {
  await channelFormRef.value?.validate()
  saving.value = true
  try {
    const payload = { ...channelForm.value }
    if (channelForm.value.id) {
      await integrationChannelApi.update(payload)
    } else {
      await integrationChannelApi.create(payload)
    }
    ElMessage.success('已保存')
    channelVisible.value = false
    await loadChannels()
  } finally {
    saving.value = false
  }
}

async function testChannel(row: IntfChannel) {
  const result = await integrationChannelApi.test(row.id)
  ElMessage[result.ready ? 'success' : 'warning'](`${result.summary}（${result.note}）`)
}

async function removeChannel(row: IntfChannel) {
  await ElMessageBox.confirm(`确定删除渠道「${row.channelName}」？`, '提示', { type: 'warning' })
  await integrationChannelApi.remove(row.id)
  ElMessage.success('已删除')
  await loadChannels()
}

function openMapping(row?: IntfFieldMapping) {
  Object.assign(mappingForm.value, {
    id: row?.id,
    bizType: row?.bizType || '',
    direction: row?.direction || 'in',
    externalField: row?.externalField || '',
    internalField: row?.internalField || '',
    transformRule: row?.transformRule || '',
    dictType: row?.dictType || '',
    status: row?.status || '0'
  })
  mappingVisible.value = true
}

async function submitMapping() {
  await mappingFormRef.value?.validate()
  saving.value = true
  try {
    if (mappingForm.value.id) {
      await integrationMappingApi.update({ ...mappingForm.value })
    } else {
      await integrationMappingApi.create({ ...mappingForm.value })
    }
    ElMessage.success('已保存')
    mappingVisible.value = false
    await loadMappings()
  } finally {
    saving.value = false
  }
}

async function removeMapping(row: IntfFieldMapping) {
  await ElMessageBox.confirm('确定删除该字段映射？', '提示', { type: 'warning' })
  await integrationMappingApi.remove(row.id)
  ElMessage.success('已删除')
  await loadMappings()
}

async function submitTrigger() {
  saving.value = true
  try {
    await integrationSyncApi.trigger({ ...triggerForm.value })
    ElMessage.success('同步任务已登记')
    triggerVisible.value = false
    await loadSyncTasks()
  } finally {
    saving.value = false
  }
}

function syncLabel(status?: string) {
  const map: Record<string, string> = {
    pending: '待执行', running: '执行中', success: '成功', failed: '失败', partial: '部分成功'
  }
  return map[status || ''] || status || '-'
}

function syncTag(status?: string) {
  if (status === 'success') return 'success'
  if (status === 'failed') return 'danger'
  if (status === 'running') return 'warning'
  return 'info'
}

onMounted(loadChannels)
</script>

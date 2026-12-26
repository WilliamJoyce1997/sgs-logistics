<template>
  <div>
    <div class="page-card p-4">
      <el-form :inline="true" :model="query" @submit.prevent>
        <el-form-item label="单位名称">
          <el-input v-model="query.orgName" clearable class="!w-48" />
        </el-form-item>
        <el-form-item label="单位类型">
          <el-select v-model="query.orgType" clearable class="!w-36" placeholder="全部">
            <el-option v-for="item in orgTypes" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="审核状态">
          <el-select v-model="query.auditStatus" clearable class="!w-32" placeholder="全部">
            <el-option label="待审核" value="pending" />
            <el-option label="已通过" value="approved" />
            <el-option label="已驳回" value="rejected" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="load(1)">查询</el-button>
          <el-button @click="reset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="page-card p-4">
      <div class="table-toolbar">
        <el-button v-hasPermi="'system:org:add'" type="primary" @click="openCreate">新增企业</el-button>
        <span class="text-xs text-ink-faint">维修、维保公司注册与资质审核在二期开放，本期已预留类型与字段</span>
      </div>
      <el-table v-loading="loading" :data="rows" border stripe>
        <el-table-column prop="orgCode" label="单位编码" min-width="120" />
        <el-table-column prop="orgName" label="单位全称" min-width="180" />
        <el-table-column label="类型" width="120">
          <template #default="{ row }">{{ typeLabel(row.orgType) }}</template>
        </el-table-column>
        <el-table-column prop="contactName" label="联系人" width="100" />
        <el-table-column prop="contactPhone" label="联系电话" min-width="130" />
        <el-table-column label="审核状态" width="100">
          <template #default="{ row }">
            <el-tag :type="auditTag(row.auditStatus)" size="small">{{ auditLabel(row.auditStatus) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === '0' ? 'success' : 'danger'" size="small">
              {{ row.status === '0' ? '正常' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" min-width="160" />
        <el-table-column label="操作" width="230" fixed="right">
          <template #default="{ row }">
            <el-button v-hasPermi="'system:org:edit'" text type="primary" @click="openEdit(row)">编辑</el-button>
            <el-button
              v-if="row.auditStatus !== 'approved'"
              v-hasPermi="'system:org:edit'"
              text
              type="warning"
              @click="openAudit(row)"
            >
              审核
            </el-button>
            <el-button v-hasPermi="'system:org:remove'" text type="danger" @click="remove(row)">删除</el-button>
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

    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑企业' : '新增企业'" width="680px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <div class="grid gap-x-4 md:grid-cols-2">
          <el-form-item label="单位编码" prop="orgCode">
            <el-input v-model="form.orgCode" maxlength="64" />
          </el-form-item>
          <el-form-item label="单位全称" prop="orgName">
            <el-input v-model="form.orgName" maxlength="128" />
          </el-form-item>
          <el-form-item label="单位类型" prop="orgType">
            <el-select v-model="form.orgType" class="w-full">
              <el-option v-for="item in orgTypes" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
          <el-form-item label="服务范围">
            <el-input v-model="form.serviceScope" maxlength="64" placeholder="如 maintenance,upkeep" />
          </el-form-item>
          <el-form-item label="信用代码">
            <el-input v-model="form.creditCode" maxlength="64" />
          </el-form-item>
          <el-form-item label="区划编码">
            <el-input v-model="form.regionCode" maxlength="32" />
          </el-form-item>
          <el-form-item label="联系人">
            <el-input v-model="form.contactName" maxlength="64" />
          </el-form-item>
          <el-form-item label="联系电话">
            <el-input v-model="form.contactPhone" maxlength="32" />
          </el-form-item>
          <el-form-item label="联系邮箱">
            <el-input v-model="form.contactEmail" maxlength="128" />
          </el-form-item>
          <el-form-item label="数据分级">
            <el-select v-model="form.securityLevel" class="w-full">
              <el-option label="L1 公开" value="L1" />
              <el-option label="L2 内部" value="L2" />
              <el-option label="L3 敏感" value="L3" />
            </el-select>
          </el-form-item>
        </div>
        <el-form-item label="地址">
          <el-input v-model="form.address" maxlength="255" />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio value="0">正常</el-radio>
            <el-radio value="1">停用</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" :rows="2" maxlength="500" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submit">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="auditVisible" title="企业审核" width="460px">
      <el-form label-width="90px">
        <el-form-item label="单位名称">{{ auditRow?.orgName }}</el-form-item>
        <el-form-item label="审核结果">
          <el-radio-group v-model="auditStatus">
            <el-radio value="approved">通过</el-radio>
            <el-radio value="rejected">驳回</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="auditStatus === 'rejected'" label="驳回原因">
          <el-input v-model="rejectReason" type="textarea" :rows="3" maxlength="500" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="auditVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submitAudit">提交</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { orgApi } from '@/api/system'

const orgTypes = [
  { label: '企业客户', value: 'enterprise_customer' },
  { label: '维修公司', value: 'maintenance' },
  { label: '维保公司', value: 'upkeep' },
  { label: '维修兼维保', value: 'maintenance_upkeep' }
]

const loading = ref(false)
const saving = ref(false)
const rows = ref<any[]>([])
const total = ref(0)
const query = reactive({ pageNum: 1, pageSize: 10, orgName: '', orgType: '', auditStatus: '' })

const dialogVisible = ref(false)
const formRef = ref()
const form = reactive<any>({})
const rules = {
  orgCode: [{ required: true, message: '请输入单位编码', trigger: 'blur' }],
  orgName: [{ required: true, message: '请输入单位全称', trigger: 'blur' }],
  orgType: [{ required: true, message: '请选择单位类型', trigger: 'change' }]
}

const auditVisible = ref(false)
const auditRow = ref<any>()
const auditStatus = ref('approved')
const rejectReason = ref('')

function typeLabel(type: string) {
  return orgTypes.find((item) => item.value === type)?.label || type
}

function auditLabel(status: string) {
  return status === 'approved' ? '已通过' : status === 'rejected' ? '已驳回' : '待审核'
}

function auditTag(status: string) {
  return status === 'approved' ? 'success' : status === 'rejected' ? 'danger' : 'warning'
}

async function load(page = query.pageNum) {
  query.pageNum = page
  loading.value = true
  try {
    const data = await orgApi.page(query)
    rows.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

function reset() {
  query.orgName = ''
  query.orgType = ''
  query.auditStatus = ''
  load(1)
}

function openCreate() {
  Object.assign(form, {
    id: undefined,
    orgCode: '',
    orgName: '',
    orgType: 'enterprise_customer',
    serviceScope: '',
    creditCode: '',
    regionCode: '',
    address: '',
    contactName: '',
    contactPhone: '',
    contactEmail: '',
    securityLevel: 'L2',
    status: '0',
    remark: ''
  })
  dialogVisible.value = true
}

function openEdit(row: any) {
  Object.assign(form, row)
  dialogVisible.value = true
}

async function submit() {
  await formRef.value?.validate()
  saving.value = true
  try {
    if (form.id) {
      await orgApi.update(form)
      ElMessage.success('已保存')
    } else {
      await orgApi.create(form)
      ElMessage.success('已新增')
    }
    dialogVisible.value = false
    load()
  } finally {
    saving.value = false
  }
}

function openAudit(row: any) {
  auditRow.value = row
  auditStatus.value = 'approved'
  rejectReason.value = ''
  auditVisible.value = true
}

async function submitAudit() {
  if (auditStatus.value === 'rejected' && !rejectReason.value) {
    ElMessage.warning('驳回时必须填写原因')
    return
  }
  saving.value = true
  try {
    await orgApi.audit(auditRow.value.id, auditStatus.value, rejectReason.value)
    ElMessage.success('审核已提交')
    auditVisible.value = false
    load()
  } finally {
    saving.value = false
  }
}

async function remove(row: any) {
  await ElMessageBox.confirm(`确定删除企业「${row.orgName}」吗？`, '删除确认', { type: 'warning' })
  await orgApi.remove(row.id)
  ElMessage.success('已删除')
  load()
}

onMounted(() => load())
</script>

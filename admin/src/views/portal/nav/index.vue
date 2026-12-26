<template>
  <div class="page-card p-4">
    <div class="table-toolbar">
      <el-button v-hasPermi="'portal:nav:edit'" type="primary" @click="openCreate()">新增顶级导航</el-button>
      <span class="text-xs text-ink-faint">类型 M 目录 / G 分组 / L 链接；删除目录会级联删除其下级</span>
    </div>
    <el-table
      v-loading="loading"
      :data="rows"
      row-key="id"
      :tree-props="{ children: 'children' }"
      default-expand-all
      border
    >
      <el-table-column prop="label" label="名称" min-width="180" />
      <el-table-column label="类型" width="90">
        <template #default="{ row }">
          <el-tag size="small" :type="row.menuType === 'M' ? 'warning' : row.menuType === 'G' ? 'success' : 'info'">
            {{ typeLabel(row.menuType) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="href" label="链接" min-width="150" />
      <el-table-column label="Mega 数据域" width="110">
        <template #default="{ row }">{{ sourceLabel(row.megaSource) }}</template>
      </el-table-column>
      <el-table-column label="热点" width="70">
        <template #default="{ row }">
          <el-tag v-if="row.hot === '1'" size="small" type="danger">热点</el-tag>
          <span v-else class="text-xs text-ink-faint">-</span>
        </template>
      </el-table-column>
      <el-table-column label="显示" width="80">
        <template #default="{ row }">
          <el-tag :type="row.visible === '0' ? 'success' : 'info'" size="small">
            {{ row.visible === '0' ? '显示' : '隐藏' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="sort" label="排序" width="70" />
      <el-table-column label="状态" width="80">
        <template #default="{ row }">
          <el-tag :type="row.status === '0' ? 'success' : 'danger'" size="small">
            {{ row.status === '0' ? '正常' : '停用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="260" fixed="right">
        <template #default="{ row }">
          <el-button v-hasPermi="'portal:nav:edit'" text type="primary" @click="openCreate(row)">新增子项</el-button>
          <el-button v-hasPermi="'portal:nav:edit'" text @click="openEdit(row)">编辑</el-button>
          <el-button v-hasPermi="'portal:nav:edit'" text type="danger" @click="remove(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-drawer v-model="dialogVisible" :title="form.id ? '编辑导航' : '新增导航'" size="680px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="上级导航">
          <el-tree-select
            v-model="form.parentId"
            :data="parentOptions"
            :props="{ label: 'label', value: 'id', children: 'children' }"
            check-strictly
            default-expand-all
            class="w-full"
          />
        </el-form-item>
        <el-form-item label="类型">
          <el-radio-group v-model="form.menuType">
            <el-radio value="M">M 目录</el-radio>
            <el-radio value="G">G 分组</el-radio>
            <el-radio value="L">L 链接</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="名称" prop="label">
          <el-input v-model="form.label" maxlength="64" />
        </el-form-item>
        <el-form-item label="链接" prop="href">
          <el-input v-model="form.href" maxlength="255" placeholder="站内路径 /xxx、http(s) 地址或 #" />
        </el-form-item>
        <el-form-item label="Mega 数据域">
          <el-select v-model="form.megaSource" clearable placeholder="不使用 Mega 面板" class="w-full">
            <el-option label="我们的服务（services）" value="services" />
            <el-option label="行业与产业（industry）" value="industry" />
            <el-option label="资源中心（resources）" value="resources" />
          </el-select>
        </el-form-item>
        <el-form-item label="热点">
          <el-switch v-model="form.hot" active-value="1" inactive-value="0" />
        </el-form-item>
        <el-form-item label="打开方式">
          <el-radio-group v-model="form.linkTarget">
            <el-radio value="_self">当前窗口</el-radio>
            <el-radio value="_blank">新窗口</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="form.sort" :min="0" :max="9999" />
        </el-form-item>
        <el-form-item label="显示">
          <el-radio-group v-model="form.visible">
            <el-radio value="0">显示</el-radio>
            <el-radio value="1">隐藏</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio value="0">正常</el-radio>
            <el-radio value="1">停用</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" :rows="2" maxlength="255" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submit">保存</el-button>
      </template>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { portalNavApi, type PortalNavNode } from '@/api/portal'

const loading = ref(false)
const saving = ref(false)
const rows = ref<PortalNavNode[]>([])
const dialogVisible = ref(false)
const formRef = ref()

interface NavForm {
  id?: number
  parentId: number
  menuType: string
  label: string
  href: string
  megaSource: string
  hot: string
  linkTarget: string
  sort: number
  visible: string
  status: string
  remark: string
}

const form = reactive<NavForm>({
  parentId: 0,
  menuType: 'L',
  label: '',
  href: '',
  megaSource: '',
  hot: '0',
  linkTarget: '_self',
  sort: 1,
  visible: '0',
  status: '0',
  remark: ''
})

const hrefPattern = /^(\/|https?:\/\/|#)/

const rules = {
  label: [{ required: true, message: '请输入导航名称', trigger: 'blur' }],
  href: [
    {
      validator: (_rule: unknown, value: string, callback: (error?: Error) => void) => {
        if (value && !hrefPattern.test(value.trim())) {
          callback(new Error('链接需以 /、http://、https:// 或 # 开头'))
          return
        }
        callback()
      },
      trigger: 'blur'
    }
  ]
}

const parentOptions = computed(() => [
  { id: 0, label: '顶级导航', children: pruneTree(rows.value, form.id) }
])

function pruneTree(nodes: PortalNavNode[], excludeId?: number): Array<Record<string, unknown>> {
  return nodes
    .filter((node) => !excludeId || node.id !== excludeId)
    .map((node) => ({ ...node, children: pruneTree(node.children || [], excludeId) }))
}

function typeLabel(type: string) {
  if (type === 'M') return 'M 目录'
  if (type === 'G') return 'G 分组'
  if (type === 'L') return 'L 链接'
  return type || '-'
}

function sourceLabel(source?: string) {
  if (source === 'services') return '我们的服务'
  if (source === 'industry') return '行业与产业'
  if (source === 'resources') return '资源中心'
  return '-'
}

async function load() {
  loading.value = true
  try {
    rows.value = await portalNavApi.list()
  } finally {
    loading.value = false
  }
}

function fill(data: Record<string, unknown>) {
  Object.assign(form, {
    id: undefined,
    parentId: 0,
    menuType: 'L',
    label: '',
    href: '',
    megaSource: '',
    hot: '0',
    linkTarget: '_self',
    sort: 1,
    visible: '0',
    status: '0',
    remark: '',
    ...data
  })
}

function openCreate(parent?: PortalNavNode) {
  fill({
    parentId: parent ? parent.id : 0,
    menuType: parent ? 'L' : 'G'
  })
  dialogVisible.value = true
}

function openEdit(row: PortalNavNode) {
  const { children: _children, ...rest } = row
  fill({ ...rest, parentId: rest.parentId ?? 0, megaSource: rest.megaSource || '' })
  dialogVisible.value = true
}

async function submit() {
  await formRef.value?.validate()
  saving.value = true
  try {
    const payload = { ...form }
    if (form.id) {
      await portalNavApi.update(payload)
      ElMessage.success('已保存')
    } else {
      await portalNavApi.create(payload)
      ElMessage.success('已新增')
    }
    dialogVisible.value = false
    load()
  } finally {
    saving.value = false
  }
}

async function remove(row: PortalNavNode) {
  await ElMessageBox.confirm(`删除导航「${row.label}」将同时删除全部下级，确定继续？`, '删除确认', {
    type: 'warning'
  })
  await portalNavApi.remove(row.id)
  ElMessage.success('已删除')
  load()
}

onMounted(load)
</script>

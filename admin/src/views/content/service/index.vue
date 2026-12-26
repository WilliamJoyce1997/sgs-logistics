<template>
  <div class="page-card p-4">
    <div class="mb-3 flex flex-wrap items-center gap-2">
      <el-radio-group v-model="pageKey" @change="load">
        <el-radio-button v-for="item in pageOptions" :key="item.value" :value="item.value">{{ item.label }}</el-radio-button>
      </el-radio-group>
      <el-button @click="load">刷新</el-button>
    </div>

    <el-empty v-if="!page" description="该服务页尚未配置，保存页头后即可创建分组与内容" />
    <template v-else>
      <el-form label-width="90px">
        <el-row :gutter="12">
          <el-col :span="8">
            <el-form-item label="眉标">
              <el-input v-model="pageForm.kicker" maxlength="64" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="页面标题">
              <el-input v-model="pageForm.pageTitle" maxlength="255" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="标签">
              <el-input v-model="pageForm.badge" maxlength="64" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="页面描述">
              <el-input v-model="pageForm.description" type="textarea" :rows="2" maxlength="1000" />
            </el-form-item>
          </el-col>
          <el-col :span="16">
            <el-form-item label="页头配图">
              <el-input v-model="pageForm.image" placeholder="可粘贴文件服务地址" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="展示课程">
              <el-switch v-model="pageForm.showCourses" active-value="1" inactive-value="0" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="数据条">
          <div class="w-full">
            <div v-for="(stat, index) in pageForm.stats" :key="index" class="mb-2 flex items-center gap-2">
              <el-input v-model="stat.value" placeholder="数值，如 42" class="!w-40" />
              <el-input v-model="stat.label" placeholder="说明，如 认可检测能力领域" class="!w-64" />
              <el-button text type="danger" @click="pageForm.stats.splice(index, 1)">删除</el-button>
            </div>
            <el-button text type="primary" @click="pageForm.stats.push({ value: '', label: '' })">新增数据条</el-button>
          </div>
        </el-form-item>
        <el-form-item>
          <el-button v-hasPermi="'content:service:edit'" type="primary" :loading="saving" @click="savePage">保存页头</el-button>
        </el-form-item>
      </el-form>

      <el-divider content-position="left">服务分组</el-divider>
      <div class="mb-2">
        <el-button v-hasPermi="'content:service:edit'" type="primary" plain @click="openGroupCreate">新增分组</el-button>
      </div>
      <div v-for="group in page.groups || []" :key="group.id" class="mb-3 rounded border p-3" style="border-color: var(--el-border-color)">
        <div class="mb-2 flex flex-wrap items-center gap-2">
          <strong class="text-sm">{{ group.groupTitle }}</strong>
          <span class="text-xs text-ink-faint">{{ group.groupDesc }}</span>
          <div class="flex-1" />
          <el-button v-hasPermi="'content:service:edit'" text type="primary" @click="openItemCreate(group)">新增条目</el-button>
          <el-button v-hasPermi="'content:service:edit'" text @click="openGroupEdit(group)">编辑分组</el-button>
          <el-button v-hasPermi="'content:service:edit'" text type="danger" @click="removeGroup(group)">删除分组</el-button>
        </div>
        <el-table :data="group.items || []" size="small" border>
          <el-table-column prop="itemName" label="条目名称" min-width="200" />
          <el-table-column prop="itemDesc" label="说明" min-width="260" />
          <el-table-column label="热点" width="80">
            <template #default="{ row }">{{ row.hot === '1' ? '是' : '否' }}</template>
          </el-table-column>
          <el-table-column prop="sort" label="排序" width="80" />
          <el-table-column label="操作" width="160">
            <template #default="{ row }">
              <el-button v-hasPermi="'content:service:edit'" text type="primary" @click="openItemEdit(row, group)">编辑</el-button>
              <el-button v-hasPermi="'content:service:edit'" text type="danger" @click="removeItem(row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <el-divider content-position="left">流程 / FAQ / 关联链接</el-divider>
      <el-tabs v-model="blockType">
        <el-tab-pane label="服务流程" name="process">
          <div v-for="(row, index) in processRows" :key="index" class="mb-2 flex items-center gap-2">
            <el-input v-model="row.no" placeholder="序号" class="!w-24" />
            <el-input v-model="row.title" placeholder="标题" class="!w-56" />
            <el-input v-model="row.desc" placeholder="说明" />
            <el-button text type="danger" @click="processRows.splice(index, 1)">删除</el-button>
          </div>
          <el-button text type="primary" @click="processRows.push({ no: '', title: '', desc: '' })">新增流程</el-button>
          <el-button v-hasPermi="'content:service:edit'" type="primary" :loading="saving" @click="saveBlock('process')">保存流程</el-button>
        </el-tab-pane>
        <el-tab-pane label="常见问题" name="faq">
          <div v-for="(row, index) in faqRows" :key="index" class="mb-2 flex items-start gap-2">
            <el-input v-model="row.q" placeholder="问题" class="!w-72" />
            <el-input v-model="row.a" type="textarea" :rows="1" placeholder="回答" />
            <el-button text type="danger" @click="faqRows.splice(index, 1)">删除</el-button>
          </div>
          <el-button text type="primary" @click="faqRows.push({ q: '', a: '' })">新增 FAQ</el-button>
          <el-button v-hasPermi="'content:service:edit'" type="primary" :loading="saving" @click="saveBlock('faq')">保存 FAQ</el-button>
        </el-tab-pane>
        <el-tab-pane label="关联链接" name="link">
          <div v-for="(row, index) in linkRows" :key="index" class="mb-2 flex items-center gap-2">
            <el-input v-model="row.label" placeholder="链接文字" class="!w-56" />
            <el-input v-model="row.href" placeholder="跳转地址" />
            <el-button text type="danger" @click="linkRows.splice(index, 1)">删除</el-button>
          </div>
          <el-button text type="primary" @click="linkRows.push({ label: '', href: '' })">新增链接</el-button>
          <el-button v-hasPermi="'content:service:edit'" type="primary" :loading="saving" @click="saveBlock('link')">保存链接</el-button>
        </el-tab-pane>
      </el-tabs>
    </template>

    <el-dialog v-model="groupDialog" :title="groupForm.id ? '编辑分组' : '新增分组'" width="520px" destroy-on-close>
      <el-form label-width="90px">
        <el-form-item label="分组标题">
          <el-input v-model="groupForm.groupTitle" maxlength="128" />
        </el-form-item>
        <el-form-item label="分组说明">
          <el-input v-model="groupForm.groupDesc" type="textarea" :rows="2" maxlength="500" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="groupForm.sort" :min="0" :max="9999" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="groupDialog = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submitGroup">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="itemDialog" :title="itemForm.id ? '编辑条目' : '新增条目'" width="560px" destroy-on-close>
      <el-form label-width="90px">
        <el-form-item label="条目名称">
          <el-input v-model="itemForm.itemName" maxlength="255" />
        </el-form-item>
        <el-form-item label="条目说明">
          <el-input v-model="itemForm.itemDesc" type="textarea" :rows="2" maxlength="1000" />
        </el-form-item>
        <el-form-item label="热点">
          <el-switch v-model="itemForm.hot" active-value="1" inactive-value="0" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="itemForm.sort" :min="0" :max="9999" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="itemDialog = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submitItem">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  contentServiceApi,
  type ContentServiceBlock,
  type ContentServiceGroup,
  type ContentServiceItem,
  type ContentServicePage
} from '@/api/content'

const pageOptions = [
  { label: '分析测试', value: 'testing' },
  { label: '现场检验', value: 'inspection' },
  { label: '体系认证', value: 'certification' },
  { label: '培训服务', value: 'training' },
  { label: '环境健康安全', value: 'ehs' }
]

const pageKey = ref('testing')
const page = ref<ContentServicePage | null>(null)
const saving = ref(false)
const blockType = ref('process')

const pageForm = reactive({
  id: undefined as number | undefined,
  kicker: '',
  pageTitle: '',
  description: '',
  badge: '',
  image: '',
  showCourses: '0',
  stats: [] as Array<{ value: string; label: string }>
})

const processRows = ref<Array<{ no: string; title: string; desc: string }>>([])
const faqRows = ref<Array<{ q: string; a: string }>>([])
const linkRows = ref<Array<{ label: string; href: string }>>([])
const blockIds = reactive<Record<string, number | undefined>>({ process: undefined, faq: undefined, link: undefined })

const groupDialog = ref(false)
const groupForm = reactive({ id: undefined as number | undefined, groupTitle: '', groupDesc: '', sort: 0 })
const itemDialog = ref(false)
const itemForm = reactive({
  id: undefined as number | undefined,
  groupId: undefined as number | undefined,
  itemName: '',
  itemDesc: '',
  hot: '0',
  sort: 0
})

async function load() {
  const detail = await contentServiceApi.detail(pageKey.value)
  page.value = detail
  if (!detail) return
  Object.assign(pageForm, {
    id: detail.id,
    kicker: detail.kicker || '',
    pageTitle: detail.pageTitle || '',
    description: detail.description || '',
    badge: detail.badge || '',
    image: detail.image || '',
    showCourses: detail.showCourses || '0',
    stats: (detail.stats || []).map((row) => ({ value: String(row.value ?? ''), label: String(row.label ?? '') }))
  })
  const blocks = detail.blocks || []
  bindBlock(blocks, 'process', processRows)
  bindBlock(blocks, 'faq', faqRows)
  bindBlock(blocks, 'link', linkRows)
}

function bindBlock(blocks: ContentServiceBlock[], type: string, target: { value: any[] }) {
  const block = blocks.find((row) => row.blockType === type)
  blockIds[type] = block?.id
  target.value = Array.isArray(block?.content) ? (block!.content as any[]).map((row) => ({ ...row })) : []
}

async function savePage() {
  saving.value = true
  try {
    await contentServiceApi.savePage({
      id: pageForm.id,
      pageKey: pageKey.value,
      kicker: pageForm.kicker,
      pageTitle: pageForm.pageTitle,
      description: pageForm.description,
      badge: pageForm.badge,
      image: pageForm.image,
      showCourses: pageForm.showCourses,
      stats: pageForm.stats
    })
    ElMessage.success('页头已保存')
    await load()
  } finally {
    saving.value = false
  }
}

async function saveBlock(type: 'process' | 'faq' | 'link') {
  saving.value = true
  try {
    const content = type === 'process' ? processRows.value : type === 'faq' ? faqRows.value : linkRows.value
    const payload = { id: blockIds[type], pageKey: pageKey.value, blockType: type, content }
    if (blockIds[type]) {
      await contentServiceApi.updateBlock(payload)
    } else {
      await contentServiceApi.createBlock(payload)
    }
    ElMessage.success('区块已保存')
    await load()
  } finally {
    saving.value = false
  }
}

function openGroupCreate() {
  Object.assign(groupForm, { id: undefined, groupTitle: '', groupDesc: '', sort: (page.value?.groups?.length || 0) + 1 })
  groupDialog.value = true
}

function openGroupEdit(group: ContentServiceGroup) {
  Object.assign(groupForm, {
    id: group.id,
    groupTitle: group.groupTitle,
    groupDesc: group.groupDesc || '',
    sort: group.sort || 0
  })
  groupDialog.value = true
}

async function submitGroup() {
  saving.value = true
  try {
    const payload = { ...groupForm, pageKey: pageKey.value }
    if (groupForm.id) {
      await contentServiceApi.updateGroup(payload)
    } else {
      await contentServiceApi.createGroup(payload)
    }
    ElMessage.success('已保存')
    groupDialog.value = false
    await load()
  } finally {
    saving.value = false
  }
}

async function removeGroup(group: ContentServiceGroup) {
  await ElMessageBox.confirm(`删除分组「${group.groupTitle}」将同时删除其下条目，是否继续？`, '删除确认', { type: 'warning' })
  await contentServiceApi.removeGroup(group.id)
  ElMessage.success('已删除')
  await load()
}

function openItemCreate(group: ContentServiceGroup) {
  Object.assign(itemForm, {
    id: undefined,
    groupId: group.id,
    itemName: '',
    itemDesc: '',
    hot: '0',
    sort: (group.items?.length || 0) + 1
  })
  itemDialog.value = true
}

function openItemEdit(item: ContentServiceItem, group: ContentServiceGroup) {
  Object.assign(itemForm, {
    id: item.id,
    groupId: group.id,
    itemName: item.itemName,
    itemDesc: item.itemDesc || '',
    hot: item.hot || '0',
    sort: item.sort || 0
  })
  itemDialog.value = true
}

async function submitItem() {
  saving.value = true
  try {
    const payload = { ...itemForm, pageKey: pageKey.value }
    if (itemForm.id) {
      await contentServiceApi.updateItem(payload)
    } else {
      await contentServiceApi.createItem(payload)
    }
    ElMessage.success('已保存')
    itemDialog.value = false
    await load()
  } finally {
    saving.value = false
  }
}

async function removeItem(item: ContentServiceItem) {
  await ElMessageBox.confirm(`确定删除条目「${item.itemName}」吗？`, '删除确认', { type: 'warning' })
  await contentServiceApi.removeItem(item.id)
  ElMessage.success('已删除')
  await load()
}

onMounted(load)
</script>

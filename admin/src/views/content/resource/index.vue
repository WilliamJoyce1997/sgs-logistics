<template>
  <div class="page-card p-4">
    <el-tabs v-model="itemType" @tab-change="load">
      <el-tab-pane v-for="tab in tabs" :key="tab.value" :label="tab.label" :name="tab.value" />
    </el-tabs>
    <div class="mb-3 flex flex-wrap items-center gap-2">
      <el-input v-model="keyword" placeholder="搜索标题" clearable class="!w-56" @keyup.enter="load" />
      <el-button type="primary" @click="load">查询</el-button>
      <div class="flex-1" />
      <el-button v-hasPermi="'content:resource:add'" type="primary" @click="openCreate">新增{{ currentLabel }}</el-button>
    </div>

    <el-table v-loading="loading" :data="rows" border stripe>
      <el-table-column label="封面" width="100">
        <template #default="{ row }">
          <el-image v-if="row.cover" :src="row.cover" fit="cover" class="h-9 w-16 rounded bg-brand-soft" />
          <span v-else class="text-xs text-ink-faint">-</span>
        </template>
      </el-table-column>
      <el-table-column prop="title" label="标题" min-width="240" show-overflow-tooltip />
      <el-table-column prop="description" label="描述" min-width="260" show-overflow-tooltip />
      <el-table-column prop="tagText" label="标签" width="110" />
      <el-table-column v-if="itemType === 'event'" label="活动时间" min-width="190">
        <template #default="{ row }">
          <span class="text-xs text-ink-soft">{{ row.startTime || '-' }} ~ {{ row.endTime || '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column v-if="itemType === 'event'" prop="city" label="城市" width="100" />
      <el-table-column label="链接" min-width="160">
        <template #default="{ row }">
          <el-link v-if="row.linkUrl" :href="row.linkUrl" target="_blank" type="primary">{{ row.linkUrl }}</el-link>
          <span v-else class="text-xs text-ink-faint">-</span>
        </template>
      </el-table-column>
      <el-table-column label="状态" width="90">
        <template #default="{ row }">
          <el-tag :type="row.status === 'published' ? 'success' : row.status === 'offline' ? 'info' : 'warning'" size="small">
            {{ statusLabel(row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="sort" label="排序" width="70" />
      <el-table-column label="操作" width="230" fixed="right">
        <template #default="{ row }">
          <el-button v-hasPermi="'content:resource:edit'" text type="primary" @click="openEdit(row)">编辑</el-button>
          <el-button v-hasPermi="'content:resource:publish'" text :type="row.status === 'published' ? 'warning' : 'success'" @click="toggle(row)">
            {{ row.status === 'published' ? '下线' : '发布' }}
          </el-button>
          <el-button v-hasPermi="'content:resource:remove'" text type="danger" @click="remove(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="dialogVisible" :title="form.id ? `编辑${currentLabel}` : `新增${currentLabel}`" width="680px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="类型">
          <el-select v-model="form.itemType" class="w-full">
            <el-option v-for="tab in tabs" :key="tab.value" :label="tab.label" :value="tab.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="标题" prop="title">
          <el-input v-model="form.title" maxlength="255" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="form.description" type="textarea" :rows="3" maxlength="1000" />
        </el-form-item>
        <el-form-item label="封面">
          <div class="flex w-full items-center gap-2">
            <el-input v-model="form.cover" placeholder="可粘贴文件服务地址" />
            <el-upload :show-file-list="false" :http-request="uploadCover" accept="image/*">
              <el-button>上传</el-button>
            </el-upload>
          </div>
        </el-form-item>
        <el-form-item label="链接地址">
          <el-input v-model="form.linkUrl" placeholder="工具入口 / 视频播放地址 / 法规原文地址" />
        </el-form-item>
        <el-row :gutter="12">
          <el-col v-if="form.itemType === 'event'" :span="12">
            <el-form-item label="开始时间">
              <el-date-picker v-model="form.startTime" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" class="w-full" />
            </el-form-item>
          </el-col>
          <el-col v-if="form.itemType === 'event'" :span="12">
            <el-form-item label="结束时间">
              <el-date-picker v-model="form.endTime" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" class="w-full" />
            </el-form-item>
          </el-col>
          <el-col v-if="form.itemType === 'event'" :span="12">
            <el-form-item label="城市">
              <el-input v-model="form.city" maxlength="64" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="标签">
              <el-input v-model="form.tagText" maxlength="64" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="排序">
              <el-input-number v-model="form.sort" :min="0" :max="9999" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="游客可见">
              <el-switch v-model="form.guestVisible" active-value="1" inactive-value="0" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态">
              <el-select v-model="form.status" class="w-full">
                <el-option label="草稿" value="draft" />
                <el-option label="已发布" value="published" />
                <el-option label="已下线" value="offline" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox, type UploadRequestOptions } from 'element-plus'
import { contentResourceApi, type ContentResourceItem } from '@/api/content'
import { fileApi } from '@/api/system'

const tabs = [
  { label: '免费工具', value: 'tool' },
  { label: '法规解读', value: 'regulation' },
  { label: '标准更新', value: 'standard' },
  { label: '活动', value: 'event' },
  { label: '视频', value: 'video' }
]

const itemType = ref('tool')
const keyword = ref('')
const loading = ref(false)
const saving = ref(false)
const rows = ref<ContentResourceItem[]>([])
const dialogVisible = ref(false)
const formRef = ref()

const currentLabel = computed(() => tabs.find((tab) => tab.value === itemType.value)?.label || '')

const form = reactive({
  id: undefined as number | undefined,
  itemType: 'tool',
  title: '',
  description: '',
  cover: '',
  linkUrl: '',
  startTime: '',
  endTime: '',
  city: '',
  tagText: '',
  sort: 0,
  guestVisible: '1',
  status: 'published'
})

const rules = { title: [{ required: true, message: '请输入标题', trigger: 'blur' }] }
const statusLabel = (status: string) => ({ draft: '草稿', published: '已发布', offline: '已下线' }[status] || status)

async function load() {
  loading.value = true
  try {
    rows.value = await contentResourceApi.list({
      itemType: itemType.value,
      keyword: keyword.value || undefined
    })
  } finally {
    loading.value = false
  }
}

function openCreate() {
  Object.assign(form, {
    id: undefined,
    itemType: itemType.value,
    title: '',
    description: '',
    cover: '',
    linkUrl: '',
    startTime: '',
    endTime: '',
    city: '',
    tagText: '',
    sort: 0,
    guestVisible: '1',
    status: 'published'
  })
  dialogVisible.value = true
}

function openEdit(row: ContentResourceItem) {
  Object.assign(form, {
    id: row.id,
    itemType: row.itemType,
    title: row.title,
    description: row.description || '',
    cover: row.cover || '',
    linkUrl: row.linkUrl || '',
    startTime: row.startTime || '',
    endTime: row.endTime || '',
    city: row.city || '',
    tagText: row.tagText || '',
    sort: row.sort || 0,
    guestVisible: row.guestVisible || '1',
    status: row.status
  })
  dialogVisible.value = true
}

async function submit() {
  await formRef.value?.validate()
  saving.value = true
  try {
    const payload = {
      ...form,
      startTime: form.startTime || null,
      endTime: form.endTime || null
    }
    if (form.id) {
      await contentResourceApi.update(payload)
      ElMessage.success('已保存')
    } else {
      await contentResourceApi.create(payload)
      ElMessage.success('已新增')
    }
    dialogVisible.value = false
    await load()
  } finally {
    saving.value = false
  }
}

async function toggle(row: ContentResourceItem) {
  await contentResourceApi.changeStatus(row.id, row.status === 'published' ? 'offline' : 'published')
  ElMessage.success('状态已更新')
  await load()
}

async function remove(row: ContentResourceItem) {
  await ElMessageBox.confirm(`确定删除「${row.title}」吗？`, '删除确认', { type: 'warning' })
  await contentResourceApi.remove(row.id)
  ElMessage.success('已删除')
  await load()
}

async function uploadCover(options: UploadRequestOptions) {
  const file = await fileApi.upload(options.file, 'content')
  form.cover = file.url || ''
  ElMessage.success('图片已上传')
}

onMounted(load)
</script>

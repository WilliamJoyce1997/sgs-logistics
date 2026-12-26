<template>
  <div v-hasPermi="'portal:banner:list'" class="page-card p-4">
    <el-tabs v-model="position" @tab-change="load()">
      <el-tab-pane v-for="tab in tabs" :key="tab.value" :label="tab.label" :name="tab.value" />
    </el-tabs>
    <div class="table-toolbar">
      <el-button v-hasPermi="'portal:banner:add'" type="primary" @click="openCreate">新增轮播</el-button>
      <span class="text-xs text-ink-faint">当前位置：{{ positionLabel }}；列表按排序值升序展示</span>
    </div>
    <el-table v-loading="loading" :data="rows" border stripe>
      <el-table-column label="缩略图" width="110">
        <template #default="{ row }">
          <el-image
            v-if="row.image"
            :src="row.image"
            :preview-src-list="[row.image]"
            preview-teleported
            fit="cover"
            class="h-9 w-16 rounded bg-brand-soft"
          >
            <template #error>
              <div class="flex h-full w-full items-center justify-center bg-brand-soft text-[10px] text-ink-faint">无图</div>
            </template>
          </el-image>
          <div v-else class="flex h-9 w-16 items-center justify-center rounded bg-brand-soft text-[10px] text-ink-faint">占位</div>
        </template>
      </el-table-column>
      <el-table-column label="标题" min-width="200">
        <template #default="{ row }">
          <p class="text-sm text-ink">{{ row.title || '-' }}</p>
          <p v-if="row.titleAccent" class="text-xs text-brand">{{ row.titleAccent }}</p>
        </template>
      </el-table-column>
      <el-table-column label="副标题 / 强调" min-width="200">
        <template #default="{ row }">
          <p class="text-xs text-ink-soft">{{ row.subTitle || '-' }}</p>
          <p class="text-xs text-ink-faint">{{ row.kicker || '无眉标' }}</p>
        </template>
      </el-table-column>
      <el-table-column prop="ctaText" label="按钮文字" width="130" />
      <el-table-column prop="href" label="链接" min-width="150" />
      <el-table-column prop="sort" label="排序" width="70" />
      <el-table-column label="状态" width="80">
        <template #default="{ row }">
          <el-tag :type="row.status === '0' ? 'success' : 'danger'" size="small">
            {{ row.status === '0' ? '正常' : '停用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="生效时间" min-width="200">
        <template #default="{ row }">
          <span class="text-xs text-ink-soft">{{ row.startTime || '不限' }} ~ {{ row.endTime || '不限' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="300" fixed="right">
        <template #default="{ row, $index }">
          <el-button v-hasPermi="'portal:banner:edit'" text type="primary" @click="openEdit(row)">编辑</el-button>
          <el-button v-hasPermi="'portal:banner:edit'" text :disabled="$index === 0" @click="move($index, -1)">上移</el-button>
          <el-button
            v-hasPermi="'portal:banner:edit'"
            text
            :disabled="$index === rows.length - 1"
            @click="move($index, 1)"
          >
            下移
          </el-button>
          <el-button v-hasPermi="'portal:banner:remove'" text type="danger" @click="remove(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-drawer v-model="dialogVisible" :title="form.id ? '编辑轮播' : '新增轮播'" size="700px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="位置" prop="bannerPosition">
          <el-select v-model="form.bannerPosition" class="w-full">
            <el-option v-for="tab in tabs" :key="tab.value" :label="tab.label" :value="tab.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="眉标">
          <el-input v-model="form.kicker" maxlength="128" placeholder="如 STANDARD UPDATE / 标准速递" />
        </el-form-item>
        <el-form-item label="主标题" prop="title">
          <el-input v-model="form.title" maxlength="255" />
        </el-form-item>
        <el-form-item label="强调标题">
          <el-input v-model="form.titleAccent" maxlength="255" />
        </el-form-item>
        <el-form-item label="副标题">
          <el-input v-model="form.subTitle" type="textarea" :rows="2" maxlength="500" />
        </el-form-item>
        <el-form-item label="按钮文字">
          <el-input v-model="form.ctaText" maxlength="64" />
        </el-form-item>
        <el-form-item label="图片地址">
          <el-input v-model="form.image" placeholder="可粘贴文件服务地址，如 /upload/xxx.jpg" />
          <el-image v-if="form.image" :src="form.image" fit="cover" class="mt-2 h-20 w-40 rounded bg-brand-soft">
            <template #error>
              <div class="flex h-full w-full items-center justify-center bg-brand-soft text-xs text-ink-faint">图片无法加载</div>
            </template>
          </el-image>
        </el-form-item>
        <el-form-item label="链接" prop="href">
          <el-input v-model="form.href" maxlength="255" placeholder="站内路径 /xxx、http(s) 地址或 #" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="form.sort" :min="0" :max="9999" />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio value="0">正常</el-radio>
            <el-radio value="1">停用</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="生效时间">
          <el-date-picker
            v-model="form.startTime"
            type="datetime"
            value-format="YYYY-MM-DD HH:mm:ss"
            placeholder="留空表示立即生效"
            class="w-full"
          />
        </el-form-item>
        <el-form-item label="失效时间">
          <el-date-picker
            v-model="form.endTime"
            type="datetime"
            value-format="YYYY-MM-DD HH:mm:ss"
            placeholder="留空表示长期有效"
            class="w-full"
          />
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
import { portalBannerApi, type PortalBanner, type SortItem } from '@/api/portal'

interface BannerForm {
  id?: number
  bannerPosition: string
  kicker: string
  title: string
  titleAccent: string
  subTitle: string
  ctaText: string
  image: string
  href: string
  sort: number
  status: string
  startTime: string
  endTime: string
  remark: string
}

const tabs = [
  { label: '首页 Hero', value: 'hero' },
  { label: 'Mega 默认轮播', value: 'mega' },
  { label: '首页促销位', value: 'home' }
]

const position = ref('hero')
const loading = ref(false)
const saving = ref(false)
const rows = ref<PortalBanner[]>([])
const dialogVisible = ref(false)
const formRef = ref()

const positionLabel = computed(() => tabs.find((tab) => tab.value === position.value)?.label || position.value)

const hrefPattern = /^(\/|https?:\/\/|#)/

const form = reactive<BannerForm>({
  bannerPosition: 'hero',
  kicker: '',
  title: '',
  titleAccent: '',
  subTitle: '',
  ctaText: '',
  image: '',
  href: '',
  sort: 1,
  status: '0',
  startTime: '',
  endTime: '',
  remark: ''
})

const rules = {
  bannerPosition: [{ required: true, message: '请选择轮播位置', trigger: 'change' }],
  title: [{ required: true, message: '请输入主标题', trigger: 'blur' }],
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

async function load() {
  loading.value = true
  try {
    rows.value = await portalBannerApi.list(position.value)
  } finally {
    loading.value = false
  }
}

function openCreate() {
  Object.assign(form, {
    id: undefined,
    bannerPosition: position.value,
    kicker: '',
    title: '',
    titleAccent: '',
    subTitle: '',
    ctaText: '',
    image: '',
    href: '',
    sort: rows.value.length + 1,
    status: '0',
    startTime: '',
    endTime: '',
    remark: ''
  })
  dialogVisible.value = true
}

function openEdit(row: PortalBanner) {
  Object.assign(form, {
    id: row.id,
    bannerPosition: row.bannerPosition,
    kicker: row.kicker || '',
    title: row.title || '',
    titleAccent: row.titleAccent || '',
    subTitle: row.subTitle || '',
    ctaText: row.ctaText || '',
    image: row.image || '',
    href: row.href || '',
    sort: row.sort ?? 1,
    status: row.status || '0',
    startTime: row.startTime || '',
    endTime: row.endTime || '',
    remark: row.remark || ''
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
      await portalBannerApi.update(payload)
      ElMessage.success('已保存')
    } else {
      await portalBannerApi.create(payload)
      ElMessage.success('已新增')
    }
    dialogVisible.value = false
    await load()
  } finally {
    saving.value = false
  }
}

async function remove(row: PortalBanner) {
  await ElMessageBox.confirm(`确定删除轮播「${row.title || row.id}」吗？`, '删除确认', { type: 'warning' })
  await portalBannerApi.remove(row.id)
  ElMessage.success('已删除')
  await load()
}

async function move(index: number, delta: number) {
  const target = index + delta
  if (target < 0 || target >= rows.value.length) return
  const next = rows.value.slice()
  const [moved] = next.splice(index, 1)
  next.splice(target, 0, moved)
  const items: SortItem[] = next.map((item, i) => ({ id: item.id, sort: i + 1 }))
  await portalBannerApi.sort(items)
  ElMessage.success('排序已更新')
  await load()
}

onMounted(load)
</script>

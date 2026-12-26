<template>
  <div v-hasPermi="'portal:footer:view'" class="grid gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
    <div class="page-card p-4">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="页脚快捷入口" name="footer_quick">
          <div class="table-toolbar justify-between">
            <div>
              <p class="text-sm font-medium text-ink">快捷入口</p>
              <p class="text-xs text-ink-faint">页脚顶部一行快捷链接，字段：文字 label、链接 href。</p>
            </div>
            <div class="flex items-center gap-2">
              <el-button v-hasPermi="'portal:footer:edit'" @click="quickLinks.push({ label: '', href: '' })">新增链接</el-button>
              <el-button v-hasPermi="'portal:footer:edit'" type="primary" :loading="saving" @click="saveQuick">保存</el-button>
            </div>
          </div>
          <el-table :data="quickLinks" border stripe>
            <el-table-column type="index" label="#" width="55" />
            <el-table-column label="文字" min-width="180">
              <template #default="{ row }">
                <el-input v-model="row.label" size="small" placeholder="如 价格查询" />
              </template>
            </el-table-column>
            <el-table-column label="链接" min-width="200">
              <template #default="{ row }">
                <el-input v-model="row.href" size="small" placeholder="站内路径 /xxx、http(s) 地址或 #" />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="90">
              <template #default="{ $index }">
                <el-button v-hasPermi="'portal:footer:edit'" text type="danger" @click="removeItem(quickLinks, $index)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="页脚栏目" name="footer_columns">
          <div class="table-toolbar justify-between">
            <div>
              <p class="text-sm font-medium text-ink">页脚栏目</p>
              <p class="text-xs text-ink-faint">每个栏目含标题与链接列表，可增删栏目与链接。</p>
            </div>
            <div class="flex items-center gap-2">
              <el-button v-hasPermi="'portal:footer:edit'" @click="addColumn">新增栏目</el-button>
              <el-button v-hasPermi="'portal:footer:edit'" type="primary" :loading="saving" @click="saveColumns">保存</el-button>
            </div>
          </div>
          <div class="flex flex-col gap-3">
            <div v-for="(column, ci) in columns" :key="ci" class="rounded border border-gray-200 p-3">
              <div class="flex items-center gap-2">
                <el-input v-model="column.title" size="small" placeholder="栏目标题" class="!w-56" />
                <el-button v-hasPermi="'portal:footer:edit'" text type="primary" size="small" @click="column.links.push({ label: '', href: '' })">
                  新增链接
                </el-button>
                <el-button v-hasPermi="'portal:footer:edit'" text type="danger" size="small" @click="removeColumn(ci)">删除栏目</el-button>
              </div>
              <el-table :data="column.links" size="small" border class="mt-2">
                <el-table-column label="文字" min-width="160">
                  <template #default="{ row }">
                    <el-input v-model="row.label" size="small" placeholder="链接文字" />
                  </template>
                </el-table-column>
                <el-table-column label="链接" min-width="180">
                  <template #default="{ row }">
                    <el-input v-model="row.href" size="small" placeholder="站内路径 /xxx、http(s) 地址或 #" />
                  </template>
                </el-table-column>
                <el-table-column label="操作" width="90">
                  <template #default="{ $index }">
                    <el-button v-hasPermi="'portal:footer:edit'" text type="danger" @click="removeItem(column.links, $index)">删除</el-button>
                  </template>
                </el-table-column>
              </el-table>
              <p v-if="!column.links.length" class="mt-1 text-xs text-ink-faint">暂无链接</p>
            </div>
            <el-empty v-if="!columns.length" description="暂无栏目" :image-size="56" />
          </div>
        </el-tab-pane>

        <el-tab-pane label="品牌信息" name="footer_brand">
          <div class="table-toolbar justify-between">
            <div>
              <p class="text-sm font-medium text-ink">品牌信息</p>
              <p class="text-xs text-ink-faint">页脚底部品牌与备案信息。</p>
            </div>
            <el-button v-hasPermi="'portal:footer:edit'" type="primary" :loading="saving" @click="saveBrand">保存</el-button>
          </div>
          <el-form label-width="110px">
            <el-form-item label="简介">
              <el-input v-model="brand.description" type="textarea" :rows="3" maxlength="500" />
            </el-form-item>
            <el-form-item label="热线说明">
              <el-input v-model="brand.hotlineLabel" maxlength="128" placeholder="如 官方热线 · 全国业务 · 快速受理" />
            </el-form-item>
            <el-form-item label="热线电话">
              <el-input v-model="brand.hotline" maxlength="64" />
            </el-form-item>
            <el-form-item label="服务时间">
              <el-input v-model="brand.serviceHours" maxlength="128" />
            </el-form-item>
            <el-form-item label="地址">
              <el-input v-model="brand.address" maxlength="255" />
            </el-form-item>
            <el-form-item label="投诉信息">
              <el-input v-model="brand.complaint" maxlength="255" />
            </el-form-item>
            <el-form-item label="版权信息">
              <el-input v-model="brand.copyright" maxlength="255" />
            </el-form-item>
            <el-form-item label="备案链接">
              <div class="w-full">
                <div v-for="(link, index) in brand.legalLinks" :key="index" class="mb-2 flex items-center gap-2">
                  <el-input v-model="link.label" placeholder="文字" class="!w-52" />
                  <el-input v-model="link.href" placeholder="站内路径 /xxx、http(s) 地址或 #" />
                  <el-button v-hasPermi="'portal:footer:edit'" text type="danger" @click="removeItem(brand.legalLinks, index)">
                    删除
                  </el-button>
                </div>
                <el-button v-hasPermi="'portal:footer:edit'" @click="brand.legalLinks.push({ label: '', href: '' })">新增备案链接</el-button>
              </div>
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>
    </div>

    <div class="page-card !mt-0 p-4">
      <p class="mb-3 text-sm font-medium text-ink">页脚预览</p>
      <div v-loading="loading" class="rounded-md bg-[#2A2320] p-4 text-white">
        <div class="flex flex-wrap gap-x-5 gap-y-1 border-b border-white/15 pb-3">
          <span v-for="(link, index) in quickLinks" :key="index" class="text-[11px] text-white/75">
            {{ link.label || '未命名' }}
          </span>
        </div>
        <div class="mt-3 grid grid-cols-3 gap-3">
          <div v-for="(column, ci) in columns" :key="ci">
            <p class="text-xs font-semibold">{{ column.title || '栏目' }}</p>
            <p v-for="(link, li) in column.links" :key="li" class="mt-1 truncate text-[11px] text-white/60">
              {{ link.label || '未命名' }}
            </p>
          </div>
        </div>
        <div class="mt-4 border-t border-white/15 pt-3">
          <p class="text-[11px] leading-5 text-white/70">{{ brand.description }}</p>
          <p class="mt-2 text-[11px] text-white/60">{{ brand.hotlineLabel }}</p>
          <p class="text-lg font-bold">{{ brand.hotline }}</p>
          <p class="mt-1 text-[11px] text-white/60">{{ brand.serviceHours }}</p>
          <p class="text-[11px] text-white/60">{{ brand.address }}</p>
          <p class="mt-1 text-[11px] text-white/60">{{ brand.complaint }}</p>
          <div class="mt-2 flex flex-wrap gap-x-4 gap-y-1">
            <span v-for="(link, index) in brand.legalLinks" :key="index" class="text-[11px] text-white/60">
              {{ link.label || '未命名' }}
            </span>
          </div>
          <p class="mt-2 text-[11px] text-white/45">{{ brand.copyright }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { portalPageApi } from '@/api/portal'

interface FooterLink {
  label: string
  href: string
}

interface FooterColumn {
  title: string
  links: FooterLink[]
}

interface BrandInfo {
  description: string
  hotlineLabel: string
  hotline: string
  serviceHours: string
  address: string
  complaint: string
  copyright: string
  legalLinks: FooterLink[]
}

const loading = ref(false)
const saving = ref(false)
const activeTab = ref('footer_quick')
const quickLinks = ref<FooterLink[]>([])
const columns = ref<FooterColumn[]>([])
const brand = reactive<BrandInfo>({
  description: '',
  hotlineLabel: '',
  hotline: '',
  serviceHours: '',
  address: '',
  complaint: '',
  copyright: '',
  legalLinks: []
})

function toLinks(content: unknown): FooterLink[] {
  if (!Array.isArray(content)) return []
  return content.map((item) => {
    const record = (item || {}) as Record<string, unknown>
    return {
      label: record.label == null ? '' : String(record.label),
      href: record.href == null ? '' : String(record.href)
    }
  })
}

async function load() {
  loading.value = true
  try {
    const blocks = await portalPageApi.blocks('footer')
    const quick = blocks.find((block) => block.blockKey === 'footer_quick')
    const cols = blocks.find((block) => block.blockKey === 'footer_columns')
    const brandBlock = blocks.find((block) => block.blockKey === 'footer_brand')
    quickLinks.value = toLinks(quick?.content)
    const rawColumns = Array.isArray(cols?.content) ? (cols?.content as Array<Record<string, unknown>>) : []
    columns.value = rawColumns.map((item) => ({
      title: item.title == null ? '' : String(item.title),
      links: toLinks(item.links)
    }))
    const info = (brandBlock?.content || {}) as Record<string, unknown>
    Object.assign(brand, {
      description: info.description ? String(info.description) : '',
      hotlineLabel: info.hotlineLabel ? String(info.hotlineLabel) : '',
      hotline: info.hotline ? String(info.hotline) : '',
      serviceHours: info.serviceHours ? String(info.serviceHours) : '',
      address: info.address ? String(info.address) : '',
      complaint: info.complaint ? String(info.complaint) : '',
      copyright: info.copyright ? String(info.copyright) : '',
      legalLinks: toLinks(info.legalLinks)
    })
  } finally {
    loading.value = false
  }
}

async function saveBlock(blockKey: string, blockTitle: string, content: unknown) {
  saving.value = true
  try {
    await portalPageApi.save({ pageKey: 'footer', blockKey, blockTitle, content, status: '0' })
    ElMessage.success('已保存')
    await load()
  } finally {
    saving.value = false
  }
}

function saveQuick() {
  saveBlock('footer_quick', '页脚快捷入口', quickLinks.value)
}

function saveColumns() {
  saveBlock('footer_columns', '页脚栏目', columns.value)
}

function saveBrand() {
  saveBlock('footer_brand', '页脚品牌信息', { ...brand })
}

function addColumn() {
  columns.value.push({ title: '', links: [] })
}

async function removeColumn(index: number) {
  await ElMessageBox.confirm('确定删除该栏目及其全部链接吗？', '删除确认', { type: 'warning' })
  columns.value.splice(index, 1)
}

async function removeItem(list: FooterLink[], index: number) {
  await ElMessageBox.confirm('确定删除该链接吗？删除后需点击保存才会生效。', '删除确认', { type: 'warning' })
  list.splice(index, 1)
}

onMounted(load)
</script>

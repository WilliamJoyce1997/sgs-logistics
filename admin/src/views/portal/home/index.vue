<template>
  <div v-hasPermi="'portal:home:view'" class="grid gap-4 xl:grid-cols-[250px_minmax(0,1fr)]">
    <div class="page-card p-4">
      <p class="mb-3 text-sm font-medium text-ink">首页区块</p>
      <div v-loading="loading" class="flex flex-col gap-2">
        <div
          v-for="def in blockDefs"
          :key="def.key"
          class="cursor-pointer rounded border px-3 py-2 transition"
          :class="
            def.key === activeKey ? 'border-brand bg-brand-soft' : 'border-gray-200 hover:border-brand-line'
          "
          @click="selectBlock(def.key)"
        >
          <div class="flex items-center justify-between gap-1">
            <span class="truncate text-sm" :class="def.key === activeKey ? 'font-medium text-brand' : 'text-ink'">
              {{ def.title }}
            </span>
            <el-tag v-if="blockOf(def.key)?.status === '1'" size="small" type="danger">停用</el-tag>
          </div>
          <p class="mt-0.5 text-xs text-ink-faint">{{ def.key }} · {{ blockCount(def.key) }} 项</p>
        </div>
      </div>
      <p class="mt-3 text-xs text-ink-faint">区块内容以 JSON 数组存储，保存后门户前台实时生效。</p>
    </div>

    <div class="page-card !mt-0 p-4">
      <div class="table-toolbar justify-between">
        <div>
          <p class="text-sm font-medium text-ink">{{ currentDef.title }}</p>
          <p class="text-xs text-ink-faint">pageKey: home / blockKey: {{ currentDef.key }}</p>
        </div>
        <div class="flex items-center gap-2">
          <el-button v-hasPermi="'portal:home:edit'" @click="addRow">新增行</el-button>
          <el-button v-hasPermi="'portal:home:edit'" type="primary" :loading="saving" @click="save">保存</el-button>
        </div>
      </div>
      <el-table :data="rows" border stripe row-key="__rowKey">
        <el-table-column type="index" label="#" width="55" />
        <el-table-column
          v-for="col in currentDef.columns"
          :key="col.prop"
          :label="col.label"
          :min-width="col.width || 160"
        >
          <template #default="{ row }">
            <el-input v-model="row[col.prop]" size="small" :placeholder="col.label" />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="90" fixed="right">
          <template #default="{ $index }">
            <el-button v-hasPermi="'portal:home:edit'" text type="danger" @click="removeRow($index)">删除</el-button>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="暂无数据，点击新增行开始编辑" :image-size="60" />
        </template>
      </el-table>
      <p class="mt-3 text-xs text-ink-faint">{{ currentDef.hint }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { portalPageApi, type PortalPageBlock } from '@/api/portal'

interface BlockColumn {
  prop: string
  label: string
  width?: number
}

interface BlockDef {
  key: string
  title: string
  blockTitle: string
  hint: string
  columns: BlockColumn[]
}

type Row = Record<string, string>

const blockDefs: BlockDef[] = [
  {
    key: 'quick_links',
    title: '快捷入口',
    blockTitle: '首页快捷入口',
    hint: '首页顶部快捷入口图标卡，字段：文字 label、图标 icon、链接 href。',
    columns: [
      { prop: 'label', label: '文字', width: 150 },
      { prop: 'icon', label: '图标', width: 150 },
      { prop: 'href', label: '链接' }
    ]
  },
  {
    key: 'tools_links',
    title: '工具入口',
    blockTitle: '首页工具入口',
    hint: '首页工具入口，字段：文字 label、图标 icon、链接 href。',
    columns: [
      { prop: 'label', label: '文字', width: 150 },
      { prop: 'icon', label: '图标', width: 150 },
      { prop: 'href', label: '链接' }
    ]
  },
  {
    key: 'hot_news',
    title: '热门资讯',
    blockTitle: '首页热门资讯',
    hint: '首页热门资讯列表，字段：日期 date、标题 title、链接 href。',
    columns: [
      { prop: 'date', label: '日期', width: 110 },
      { prop: 'title', label: '标题' },
      { prop: 'href', label: '链接', width: 160 }
    ]
  },
  {
    key: 'trust_marks',
    title: '信任标识',
    blockTitle: '信任标识',
    hint: '信任标识为纯字符串数组，每行一个标识。',
    columns: [{ prop: 'text', label: '标识文本' }]
  },
  {
    key: 'value_props',
    title: '价值主张',
    blockTitle: '价值主张',
    hint: '价值主张卡片，字段：图标 icon、标题 title、说明 text。',
    columns: [
      { prop: 'icon', label: '图标', width: 120 },
      { prop: 'title', label: '标题', width: 180 },
      { prop: 'text', label: '说明' }
    ]
  },
  {
    key: 'stats',
    title: '统计数字',
    blockTitle: '统计数字',
    hint: '统计数字，字段：数值 value、标签 label、英文说明 sub。',
    columns: [
      { prop: 'value', label: '数值', width: 130 },
      { prop: 'label', label: '标签', width: 180 },
      { prop: 'sub', label: '英文说明' }
    ]
  }
]

const loading = ref(false)
const saving = ref(false)
const blocks = ref<PortalPageBlock[]>([])
const activeKey = ref('quick_links')
const rows = ref<Row[]>([])
let rowKeySeed = 0

const currentDef = computed(() => blockDefs.find((def) => def.key === activeKey.value) || blockDefs[0])

function blockOf(key: string) {
  return blocks.value.find((block) => block.blockKey === key)
}

function blockCount(key: string) {
  const content = blockOf(key)?.content
  return Array.isArray(content) ? content.length : 0
}

function toRows(content: unknown, blockKey: string): Row[] {
  if (!Array.isArray(content)) return []
  return content.map((item) => {
    const row: Row = { __rowKey: String(++rowKeySeed) }
    if (blockKey === 'trust_marks') {
      row.text = typeof item === 'string' ? item : ''
      return row
    }
    if (item && typeof item === 'object') {
      for (const [key, value] of Object.entries(item as Record<string, unknown>)) {
        row[key] = value == null ? '' : String(value)
      }
    }
    return row
  })
}

function syncRows() {
  rows.value = toRows(blockOf(activeKey.value)?.content, activeKey.value)
}

async function loadBlocks() {
  loading.value = true
  try {
    blocks.value = await portalPageApi.blocks('home')
    syncRows()
  } finally {
    loading.value = false
  }
}

function selectBlock(key: string) {
  activeKey.value = key
  syncRows()
}

function addRow() {
  const row: Row = { __rowKey: String(++rowKeySeed) }
  currentDef.value.columns.forEach((col) => {
    row[col.prop] = ''
  })
  rows.value.push(row)
}

async function removeRow(index: number) {
  await ElMessageBox.confirm('确定删除该行吗？删除后需点击保存才会生效。', '删除确认', { type: 'warning' })
  rows.value.splice(index, 1)
}

async function save() {
  const def = currentDef.value
  const content =
    def.key === 'trust_marks'
      ? rows.value.map((row) => (row.text || '').trim()).filter((text) => text.length > 0)
      : rows.value.map((row) => {
          const item: Record<string, string> = {}
          def.columns.forEach((col) => {
            item[col.prop] = row[col.prop] || ''
          })
          return item
        })
  saving.value = true
  try {
    await portalPageApi.save({
      pageKey: 'home',
      blockKey: def.key,
      blockTitle: blockOf(def.key)?.blockTitle || def.blockTitle,
      content,
      status: '0'
    })
    ElMessage.success('已保存')
    await loadBlocks()
  } finally {
    saving.value = false
  }
}

onMounted(loadBlocks)
</script>

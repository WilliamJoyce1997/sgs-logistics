<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ChevronDown, ChevronRight, RefreshCw, Search } from '@lucide/vue'
import { enterpriseDeviceCategoryApi, type DeviceCategory } from '../../api/enterprise'

const router = useRouter()

const tree = ref<DeviceCategory[]>([])
const loading = ref(false)
const error = ref('')
const keyword = ref('')
const collapsed = reactive<Record<string, boolean>>({})

const filteredTree = computed<DeviceCategory[]>(() => {
  const text = keyword.value.trim().toLowerCase()
  if (!text) return tree.value
  const filter = (nodes: DeviceCategory[]): DeviceCategory[] => {
    const result: DeviceCategory[] = []
    for (const node of nodes) {
      const children = filter(node.children || [])
      const hit = `${node.categoryName || ''} ${node.categoryCode || ''}`.toLowerCase().includes(text)
      if (hit || children.length) result.push({ ...node, children })
    }
    return result
  }
  return filter(tree.value)
})

interface FlatRow {
  node: DeviceCategory
  depth: number
}

const rows = computed<FlatRow[]>(() => {
  const result: FlatRow[] = []
  const walk = (nodes: DeviceCategory[], depth: number) => {
    for (const node of nodes) {
      result.push({ node, depth })
      if (node.children?.length && !collapsed[String(node.id)]) {
        walk(node.children, depth + 1)
      }
    }
  }
  walk(filteredTree.value, 0)
  return result
})

function toggle(node: DeviceCategory) {
  collapsed[String(node.id)] = !collapsed[String(node.id)]
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    tree.value = await enterpriseDeviceCategoryApi.tree()
  } catch (err) {
    error.value = err instanceof Error ? err.message : '加载设备类型失败'
  } finally {
    loading.value = false
  }
}

function gotoDevices(node: DeviceCategory) {
  void router.push({ path: '/enterprise/device', query: { categoryId: node.id } })
}

onMounted(load)
</script>

<template>
  <div class="space-y-4">
    <section class="rounded-card border border-brand-line bg-white p-4 shadow-card sm:p-5">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 class="font-serif text-[18px] font-bold text-ink">设备类型</h1>
          <p class="mt-1 text-[10.5px] text-ink-faint">
            设备类型由 LIMS 统一维护，此处仅供查看与选择；平台标准类型带「标准」标签。
          </p>
        </div>
        <div class="flex items-center gap-2">
          <label class="flex items-center gap-1 rounded-[3px] border border-brand-line px-2 py-1.5 text-[11px] text-ink-soft">
            <Search :size="12" class="text-ink-faint" />
            <input
              v-model="keyword"
              class="w-[150px] bg-transparent text-[11px] outline-none"
              placeholder="名称 / 编号"
            />
          </label>
          <button
            class="flex items-center gap-1 rounded-[3px] border border-brand-line px-3 py-1.5 text-[11px] text-ink-soft transition hover:border-brand hover:text-brand"
            :disabled="loading"
            @click="load"
          >
            <RefreshCw :size="12" />刷新
          </button>
        </div>
      </div>

      <p class="mt-3 rounded-[3px] border border-gold/40 bg-[#FBF7F0] px-3 py-2 text-[10.5px] text-[#8A6A3B]">
        本页为只读：不支持新增、修改、删除或停用类型。如需调整类型，请联系平台维护人员在 LIMS 中处理。
      </p>
      <p v-if="error" class="mt-3 rounded-[3px] border border-brand/30 bg-brand-soft px-3 py-2 text-[10.5px] text-brand">
        {{ error }}
      </p>
    </section>

    <section class="overflow-hidden rounded-card border border-brand-line bg-white shadow-card">
      <div class="overflow-x-auto">
        <table class="w-full min-w-[760px] border-collapse text-left">
          <thead>
            <tr class="border-b border-brand-line bg-[#FAF8F6] text-[10px] uppercase tracking-wider text-ink-faint">
              <th class="px-4 py-2.5 font-medium">类型名称</th>
              <th class="px-3 py-2.5 font-medium">类型编号</th>
              <th class="px-3 py-2.5 font-medium">层级</th>
              <th class="px-3 py-2.5 font-medium">来源</th>
              <th class="px-3 py-2.5 font-medium">描述</th>
              <th class="px-3 py-2.5 font-medium">设备数</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="6" class="px-4 py-10 text-center text-[11px] text-ink-faint">正在加载设备类型…</td>
            </tr>
            <tr v-else-if="!rows.length">
              <td colspan="6" class="px-4 py-10 text-center text-[11px] text-ink-faint">
                {{ keyword ? '没有匹配的类型' : '暂无可用设备类型，请联系平台维护' }}
              </td>
            </tr>
            <tr
              v-for="row in rows"
              v-else
              :key="row.node.id"
              class="border-b border-[#F1EDE8] text-[11.5px] transition hover:bg-[#FCFAF8]"
            >
              <td class="px-4 py-2.5">
                <div class="flex items-center gap-1" :style="{ paddingLeft: `${row.depth * 18}px` }">
                  <button
                    v-if="row.node.children?.length"
                    class="flex h-4 w-4 items-center justify-center text-ink-faint hover:text-brand"
                    @click="toggle(row.node)"
                  >
                    <ChevronDown v-if="!collapsed[String(row.node.id)]" :size="12" />
                    <ChevronRight v-else :size="12" />
                  </button>
                  <span v-else class="inline-block h-4 w-4" />
                  <span class="font-medium text-ink">{{ row.node.categoryName }}</span>
                  <span
                    v-if="row.node.standard"
                    class="ml-1 rounded-[2px] border border-gold/40 bg-[#FBF7F0] px-1.5 py-[1px] text-[9px] text-[#8A6A3B]"
                  >
                    标准
                  </span>
                  <span
                    v-if="row.node.leaf"
                    class="ml-1 rounded-[2px] border border-brand-line bg-brand-soft/60 px-1.5 py-[1px] text-[9px] text-brand"
                  >
                    末级
                  </span>
                </div>
              </td>
              <td class="px-3 py-2.5 font-mono text-[10.5px] text-ink-soft">{{ row.node.categoryCode || '—' }}</td>
              <td class="px-3 py-2.5 text-ink-soft">L{{ row.node.level }}</td>
              <td class="px-3 py-2.5 text-ink-soft">{{ row.node.standard ? '平台标准' : '企业类型' }}</td>
              <td class="max-w-[240px] truncate px-3 py-2.5 text-ink-soft" :title="row.node.remark || ''">
                {{ row.node.remark || '—' }}
              </td>
              <td class="px-3 py-2.5">
                <button class="text-brand hover:underline" @click="gotoDevices(row.node)">
                  {{ row.node.deviceCount }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

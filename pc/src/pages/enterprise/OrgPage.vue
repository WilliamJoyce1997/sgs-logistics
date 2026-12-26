<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import {
  ChevronDown,
  ChevronRight,
  FolderPlus,
  Pencil,
  Plus,
  Power,
  RefreshCw,
  Trash2,
  UsersRound,
  X
} from '@lucide/vue'
import { enterpriseDeptApi, type DeptSavePayload, type EnterpriseDept } from '../../api/enterprise'
import { useEnterpriseAuth } from '../../composables/useEnterpriseAuth'

const { can } = useEnterpriseAuth()

const MAX_LEVEL = 5

const tree = ref<EnterpriseDept[]>([])
const loading = ref(false)
const error = ref('')
const notice = ref('')
const collapsed = reactive<Record<string, boolean>>({})

const canAdd = computed(() => can('enterprise:dept:add'))
const canEdit = computed(() => can('enterprise:dept:edit'))
const canRemove = computed(() => can('enterprise:dept:remove'))

interface FlatRow {
  node: EnterpriseDept
  depth: number
}

const rows = computed<FlatRow[]>(() => {
  const result: FlatRow[] = []
  const walk = (nodes: EnterpriseDept[], depth: number) => {
    for (const node of nodes) {
      result.push({ node, depth })
      if (node.children?.length && !collapsed[String(node.id)]) {
        walk(node.children, depth + 1)
      }
    }
  }
  walk(tree.value, 0)
  return result
})

const deptTotal = computed(() => rows.value.length)
const memberTotal = computed(() =>
  rows.value.reduce((sum, row) => sum + (row.node.memberCount || 0), 0)
)

function toggle(node: EnterpriseDept) {
  collapsed[String(node.id)] = !collapsed[String(node.id)]
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    tree.value = await enterpriseDeptApi.tree()
  } catch (err) {
    error.value = err instanceof Error ? err.message : '加载组织架构失败'
  } finally {
    loading.value = false
  }
}

/* ===== 新增 / 编辑抽屉 ===== */
const formOpen = ref(false)
const editing = ref<EnterpriseDept | null>(null)
const parentNode = ref<EnterpriseDept | null>(null)
const saving = ref(false)
const formError = ref('')
const form = reactive({
  deptName: '',
  deptCode: '',
  leader: '',
  phone: '',
  sort: 0,
  status: '0'
})

const dialogTitle = computed(() => {
  if (editing.value) return '编辑部门'
  if (parentNode.value) return `在「${parentNode.value.deptName}」下新增部门`
  return '新增一级部门'
})

function openCreate(parent: EnterpriseDept | null) {
  editing.value = null
  parentNode.value = parent
  form.deptName = ''
  form.deptCode = ''
  form.leader = ''
  form.phone = ''
  form.sort = 0
  form.status = '0'
  formError.value = ''
  formOpen.value = true
}

function openEdit(node: EnterpriseDept) {
  editing.value = node
  parentNode.value = null
  form.deptName = node.deptName
  form.deptCode = node.deptCode || ''
  form.leader = node.leader || ''
  form.phone = node.phone || ''
  form.sort = node.sort ?? 0
  form.status = node.status
  formError.value = ''
  formOpen.value = true
}

async function submit() {
  formError.value = ''
  if (!form.deptName.trim()) {
    formError.value = '请填写部门名称'
    return
  }
  const payload: DeptSavePayload = {
    deptName: form.deptName.trim(),
    deptCode: form.deptCode.trim() || null,
    leader: form.leader.trim() || null,
    phone: form.phone.trim() || null,
    sort: Number(form.sort) || 0,
    status: form.status
  }
  saving.value = true
  try {
    if (editing.value) {
      await enterpriseDeptApi.update({ ...payload, id: editing.value.id })
      notice.value = '部门已更新'
    } else {
      await enterpriseDeptApi.create({ ...payload, parentId: parentNode.value?.id ?? 0 })
      notice.value = '部门已创建'
    }
    formOpen.value = false
    await load()
  } catch (err) {
    formError.value = err instanceof Error ? err.message : '保存失败'
  } finally {
    saving.value = false
  }
}

async function toggleStatus(node: EnterpriseDept) {
  const target = node.status === '0' ? '1' : '0'
  try {
    await enterpriseDeptApi.changeStatus(node.id, target)
    notice.value = target === '0' ? '部门已启用' : '部门已停用'
    await load()
  } catch (err) {
    error.value = err instanceof Error ? err.message : '状态变更失败'
  }
}

async function remove(node: EnterpriseDept) {
  if (!window.confirm(`确定删除部门「${node.deptName}」？`)) return
  try {
    await enterpriseDeptApi.remove(node.id)
    notice.value = '部门已删除'
    await load()
  } catch (err) {
    error.value = err instanceof Error ? err.message : '删除失败'
  }
}

onMounted(load)
</script>

<template>
  <div class="space-y-4">
    <section class="rounded-card border border-brand-line bg-white p-4 shadow-card sm:p-5">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="font-serif text-[18px] font-bold text-ink">组织架构</h1>
          <p class="mt-1 text-[10.5px] text-ink-faint">
            维护企业内部部门层级，最多 5 级；部门下存在下级部门、员工或设备时不可删除。
          </p>
        </div>
        <div class="flex items-center gap-2">
          <button
            class="flex items-center gap-1 rounded-[3px] border border-brand-line px-3 py-1.5 text-[11px] text-ink-soft transition hover:border-brand hover:text-brand"
            :disabled="loading"
            @click="load"
          >
            <RefreshCw :size="12" />刷新
          </button>
          <button
            v-if="canAdd"
            class="flex items-center gap-1 rounded-[3px] bg-brand px-3 py-1.5 text-[11px] font-medium text-white transition hover:bg-brand/90"
            @click="openCreate(null)"
          >
            <Plus :size="13" />新增一级部门
          </button>
        </div>
      </div>

      <div class="mt-4 flex flex-wrap items-center gap-4 text-[10.5px] text-ink-soft">
        <span>共 <b class="font-serif text-[13px] text-ink">{{ deptTotal }}</b> 个部门</span>
        <span>在册员工 <b class="font-serif text-[13px] text-ink">{{ memberTotal }}</b> 人</span>
      </div>

      <p v-if="error" class="mt-3 rounded-[3px] border border-brand/30 bg-brand-soft px-3 py-2 text-[10.5px] text-brand">
        {{ error }}
      </p>
      <p v-if="notice" class="mt-3 rounded-[3px] border border-gold/40 bg-[#FBF7F0] px-3 py-2 text-[10.5px] text-[#8A6A3B]">
        {{ notice }}
      </p>
    </section>

    <section class="overflow-hidden rounded-card border border-brand-line bg-white shadow-card">
      <div class="overflow-x-auto">
        <table class="w-full min-w-[880px] border-collapse text-left">
          <thead>
            <tr class="border-b border-brand-line bg-[#FAF8F6] text-[10px] uppercase tracking-wider text-ink-faint">
              <th class="px-4 py-2.5 font-medium">部门名称</th>
              <th class="px-3 py-2.5 font-medium">部门编码</th>
              <th class="px-3 py-2.5 font-medium">负责人</th>
              <th class="px-3 py-2.5 font-medium">联系电话</th>
              <th class="px-3 py-2.5 font-medium">成员数</th>
              <th class="px-3 py-2.5 font-medium">状态</th>
              <th class="px-4 py-2.5 text-right font-medium">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="7" class="px-4 py-10 text-center text-[11px] text-ink-faint">正在加载组织架构…</td>
            </tr>
            <tr v-else-if="!rows.length">
              <td colspan="7" class="px-4 py-10 text-center text-[11px] text-ink-faint">暂无部门，请先新增一级部门</td>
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
                  <span class="font-medium text-ink">{{ row.node.deptName }}</span>
                </div>
              </td>
              <td class="px-3 py-2.5 font-mono text-[10.5px] text-ink-soft">{{ row.node.deptCode || '—' }}</td>
              <td class="px-3 py-2.5 text-ink-soft">{{ row.node.leader || '—' }}</td>
              <td class="px-3 py-2.5 text-ink-soft">{{ row.node.phone || '—' }}</td>
              <td class="px-3 py-2.5">
                <span class="inline-flex items-center gap-1 text-ink-soft">
                  <UsersRound :size="11" class="text-ink-faint" />{{ row.node.memberCount }}
                </span>
              </td>
              <td class="px-3 py-2.5">
                <span
                  class="rounded-[2px] px-1.5 py-[1px] text-[9.5px]"
                  :class="row.node.status === '0' ? 'bg-[#EDF7EF] text-[#3F7A4B]' : 'bg-[#F5F1EE] text-ink-faint'"
                >
                  {{ row.node.status === '0' ? '启用' : '停用' }}
                </span>
              </td>
              <td class="px-4 py-2.5">
                <div class="flex items-center justify-end gap-1">
                  <button
                    v-if="canAdd && row.depth + 1 < MAX_LEVEL"
                    class="rounded-[2px] p-1 text-ink-faint transition hover:bg-brand-soft hover:text-brand"
                    title="新增下级"
                    @click="openCreate(row.node)"
                  >
                    <FolderPlus :size="13" />
                  </button>
                  <button
                    v-if="canEdit"
                    class="rounded-[2px] p-1 text-ink-faint transition hover:bg-brand-soft hover:text-brand"
                    title="编辑"
                    @click="openEdit(row.node)"
                  >
                    <Pencil :size="13" />
                  </button>
                  <button
                    v-if="canEdit"
                    class="rounded-[2px] p-1 text-ink-faint transition hover:bg-brand-soft hover:text-brand"
                    :title="row.node.status === '0' ? '停用' : '启用'"
                    @click="toggleStatus(row.node)"
                  >
                    <Power :size="13" />
                  </button>
                  <button
                    v-if="canRemove"
                    class="rounded-[2px] p-1 text-ink-faint transition hover:bg-brand-soft hover:text-brand"
                    title="删除"
                    @click="remove(row.node)"
                  >
                    <Trash2 :size="13" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- 部门抽屉 -->
    <div v-if="formOpen" class="fixed inset-0 z-40 flex justify-end">
      <div class="absolute inset-0 bg-black/30" @click="formOpen = false" />
      <aside class="relative flex h-full w-full max-w-[420px] flex-col bg-white shadow-xl">
        <header class="flex items-center justify-between border-b border-brand-line px-4 py-3">
          <h2 class="font-serif text-[14px] font-bold text-ink">{{ dialogTitle }}</h2>
          <button class="p-1 text-ink-faint hover:text-brand" @click="formOpen = false"><X :size="15" /></button>
        </header>
        <div class="flex-1 space-y-3 overflow-y-auto px-4 py-4">
          <label class="block">
            <span class="text-[10.5px] text-ink-faint">部门名称 *</span>
            <input
              v-model="form.deptName"
              class="mt-1 w-full rounded-[3px] border border-brand-line px-2.5 py-1.5 text-[11.5px] text-ink outline-none focus:border-brand"
              placeholder="如 质量安全部"
            />
          </label>
          <label class="block">
            <span class="text-[10.5px] text-ink-faint">部门编码</span>
            <input
              v-model="form.deptCode"
              class="mt-1 w-full rounded-[3px] border border-brand-line px-2.5 py-1.5 text-[11.5px] text-ink outline-none focus:border-brand"
              placeholder="选填，如 QA"
            />
          </label>
          <label class="block">
            <span class="text-[10.5px] text-ink-faint">负责人</span>
            <input
              v-model="form.leader"
              class="mt-1 w-full rounded-[3px] border border-brand-line px-2.5 py-1.5 text-[11.5px] text-ink outline-none focus:border-brand"
              placeholder="选填"
            />
          </label>
          <label class="block">
            <span class="text-[10.5px] text-ink-faint">联系电话</span>
            <input
              v-model="form.phone"
              class="mt-1 w-full rounded-[3px] border border-brand-line px-2.5 py-1.5 text-[11.5px] text-ink outline-none focus:border-brand"
              placeholder="选填"
            />
          </label>
          <label class="block">
            <span class="text-[10.5px] text-ink-faint">排序值（越小越靠前）</span>
            <input
              v-model.number="form.sort"
              type="number"
              class="mt-1 w-full rounded-[3px] border border-brand-line px-2.5 py-1.5 text-[11.5px] text-ink outline-none focus:border-brand"
            />
          </label>
          <label class="block">
            <span class="text-[10.5px] text-ink-faint">状态</span>
            <select
              v-model="form.status"
              class="mt-1 w-full rounded-[3px] border border-brand-line bg-white px-2.5 py-1.5 text-[11.5px] text-ink outline-none focus:border-brand"
            >
              <option value="0">启用</option>
              <option value="1">停用</option>
            </select>
          </label>
          <label v-if="!editing" class="block">
            <span class="text-[10.5px] text-ink-faint">上级部门</span>
            <p class="mt-1 rounded-[3px] border border-brand-line bg-[#FAF8F6] px-2.5 py-1.5 text-[11.5px] text-ink-soft">
              {{ parentNode ? parentNode.deptName : '无（作为一级部门）' }}
            </p>
          </label>
          <p v-if="formError" class="rounded-[3px] bg-brand-soft px-2.5 py-1.5 text-[10.5px] text-brand">
            {{ formError }}
          </p>
        </div>
        <footer class="flex justify-end gap-2 border-t border-brand-line px-4 py-3">
          <button
            class="rounded-[3px] border border-brand-line px-3 py-1.5 text-[11px] text-ink-soft hover:border-brand hover:text-brand"
            @click="formOpen = false"
          >
            取消
          </button>
          <button
            class="rounded-[3px] bg-brand px-3 py-1.5 text-[11px] font-medium text-white disabled:opacity-60"
            :disabled="saving"
            @click="submit"
          >
            {{ saving ? '保存中…' : '保存' }}
          </button>
        </footer>
      </aside>
    </div>
  </div>
</template>

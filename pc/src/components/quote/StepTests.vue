<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { qryTestCatalog } from '../../data/quote/api'
import type { SelectedItem, TestCatalog, TestGroup, TestItem } from '../../data/quote/types'
import { useQuoteDraft } from '../../composables/useQuoteDraft'
import { useQuoteToast } from '../../composables/useQuoteToast'
import ConfirmModal from './ConfirmModal.vue'
import RequirementDrawer from './RequirementDrawer.vue'
import TestItemDialog from './TestItemDialog.vue'

/** 第 2 步：项目选择（目录按 questionId 动态加载） */

const emit = defineEmits<{
  (e: 'next'): void
  (e: 'prev'): void
}>()

const { state, leafCategory, selectedCount, addItem, removeItem, findItem, hasItem } = useQuoteDraft()
const { showToast } = useQuoteToast()

const catalog = ref<TestCatalog | null>(null)
const loading = ref(false)
const activeGroupId = ref('')
const keyword = ref('')
const searchTerm = ref('')
const selectedGroup = ref<TestGroup | null>(null)
const selectedItem = ref<TestItem | null>(null)
const dialogOpen = ref(false)
const drawerOpen = ref(false)
const softCheckOpen = ref(false)

async function loadCatalog() {
  if (!state.questionId) return
  loading.value = true
  const res = await qryTestCatalog(state.questionId)
  catalog.value = res
  activeGroupId.value = res.groups[0]?.groupId ?? ''
  loading.value = false
}

watch(
  () => state.questionId,
  () => {
    keyword.value = ''
    searchTerm.value = ''
    void loadCatalog()
  },
  { immediate: true }
)

const groups = computed<TestGroup[]>(() => catalog.value?.groups ?? [])

const currentGroup = computed<TestGroup | null>(
  () => groups.value.find((group) => group.groupId === activeGroupId.value) ?? groups.value[0] ?? null
)

interface DisplayItem {
  group: TestGroup
  item: TestItem
}

const displayItems = computed<DisplayItem[]>(() => {
  if (searchTerm.value) {
    const term = searchTerm.value.toLowerCase()
    return groups.value.flatMap((group) =>
      group.items
        .filter((item) => item.itemName.toLowerCase().includes(term))
        .map((item) => ({ group, item }))
    )
  }
  const group = currentGroup.value
  return group ? group.items.map((item) => ({ group, item })) : []
})

function keyOf(group: TestGroup, item: TestItem) {
  return `${group.groupId}:${item.itemId}`
}

function isSelected(group: TestGroup, item: TestItem) {
  return hasItem(keyOf(group, item))
}

function selectGroup(groupId: string) {
  activeGroupId.value = groupId
  keyword.value = ''
  searchTerm.value = ''
}

function doSearch() {
  searchTerm.value = keyword.value.trim()
}

function openDetail(group: TestGroup, item: TestItem) {
  selectedGroup.value = group
  selectedItem.value = item
  dialogOpen.value = true
}

const editingSaved = computed<SelectedItem | null>(() => {
  if (!selectedGroup.value || !selectedItem.value) return null
  return findItem(keyOf(selectedGroup.value, selectedItem.value))
})

function onSave(item: SelectedItem) {
  addItem(item)
  showToast('已加入需求清单')
}

function onAbandon(key: string) {
  removeItem(key)
}

function goNext() {
  if (state.items.length === 0) {
    softCheckOpen.value = true
    return
  }
  emit('next')
}

function placeholderAction(name: string) {
  showToast(`${name}功能待接入`)
}
</script>

<template>
  <section class="card p-5 sm:p-7">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="font-serif text-[16px] font-bold text-ink">请选择需要的测试项目</h2>
        <p class="mt-1.5 text-[11px] text-ink-faint">
          已选类别：<span class="text-ink-soft">{{ leafCategory?.catagoryName ?? '—' }}</span>
        </p>
      </div>
      <div class="flex w-full flex-wrap items-center gap-2 sm:w-auto">
        <input
          v-model="keyword"
          type="text"
          placeholder="输入项目名称或者标准号"
          class="h-9 min-w-[220px] flex-1 rounded-[3px] border border-brand-line px-3 text-[12px] outline-none transition placeholder:text-ink-faint focus:border-brand/50 sm:w-[260px] sm:flex-none"
          @keyup.enter="doSearch"
        />
        <button
          type="button"
          class="rounded-[3px] bg-brand px-4 py-2 text-[12px] text-white transition hover:bg-brand-dark"
          @click="doSearch"
        >
          项目搜索
        </button>
      </div>
    </div>

    <p v-if="catalog?.isFallback" class="mt-3 rounded-[3px] border border-gold/40 bg-gold/10 px-3 py-2 text-[10.5px] leading-5 text-ink-soft">
      当前类目尚未接入真实配置，目录为占位数据；接入后端配置接口后自动替换。
    </p>

    <div v-if="loading" class="mt-5 rounded-[4px] border border-dashed border-brand-line py-16 text-center text-[12px] text-ink-faint">
      目录加载中…
    </div>

    <div v-else class="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-[200px_1fr]">
      <!-- 测试大类 -->
      <div class="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
        <button
          v-for="group in groups"
          :key="group.groupId"
          type="button"
          class="shrink-0 rounded-[3px] px-3 py-2 text-left text-[12px] leading-5 transition"
          :class="
            group.groupId === currentGroup?.groupId && !searchTerm
              ? 'bg-brand-deep font-medium text-white'
              : 'text-ink-soft hover:bg-brand-soft hover:text-brand'
          "
          @click="selectGroup(group.groupId)"
        >
          {{ group.groupName }}
        </button>
      </div>

      <!-- 项目卡片 -->
      <div class="min-w-0">
        <div v-if="currentGroup?.memo && !searchTerm" class="rounded-[3px] bg-brand-soft/50 px-3 py-2 text-[10.5px] leading-5 text-ink-soft">
          {{ currentGroup.memo }}
        </div>

        <div v-if="!displayItems.length" class="mt-3 rounded-[4px] border border-dashed border-brand-line py-14 text-center text-[12px] text-ink-faint">
          未找到相关项目，可尝试更换关键词。
        </div>

        <div v-else class="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          <button
            v-for="entry in displayItems"
            :key="keyOf(entry.group, entry.item)"
            type="button"
            class="group relative rounded-[4px] border bg-white px-3 py-3 pb-6 text-left transition"
            :class="
              isSelected(entry.group, entry.item)
                ? 'border-brand bg-brand-soft/60'
                : 'border-brand-line hover:border-brand/50 hover:shadow-card'
            "
            @click="openDetail(entry.group, entry.item)"
          >
            <p class="pr-5 text-[12.5px] font-medium leading-5 text-ink">{{ entry.item.itemName }}</p>
            <p class="mt-1 text-[10px] text-ink-faint">{{ entry.group.groupName }}</p>
            <span
              v-if="isSelected(entry.group, entry.item)"
              class="absolute right-2 top-2 flex h-4 w-4 items-center justify-center rounded-full bg-brand text-white"
            >
              <svg viewBox="0 0 12 12" class="h-2.5 w-2.5" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M2.5 6.2l2.2 2.2 4.8-5" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </span>
            <span class="absolute bottom-1.5 left-3 text-[10px] text-brand opacity-0 transition group-hover:opacity-100">
              查看详情 ›
            </span>
          </button>
        </div>
      </div>
    </div>
    <!-- 浮动需求清单入口 -->
    <div class="pointer-events-none flex flex-row justify-end mt-6">
      <button
        type="button"
        class="pointer-events-auto flex items-center gap-2 rounded-full bg-brand px-4 py-2.5 text-[12px] font-medium text-white shadow-lift transition hover:bg-brand-dark"
        @click="drawerOpen = true"
      >
        需求清单（{{ selectedCount }}项）
      </button>
    </div>
    <div class="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-brand-line/60 pt-4">
      <p class="text-[11px] text-ink-faint">
        选不到项目？直接
        <button type="button" class="text-brand underline underline-offset-2" @click="placeholderAction('留言')">留言</button>
        或
        <button type="button" class="text-brand underline underline-offset-2" @click="placeholderAction('上传资料')">上传资料</button>
      </p>
      <div class="flex items-center gap-3">
        <button
          type="button"
          class="rounded-[3px] border border-brand-line bg-white px-5 py-2 text-[12.5px] text-ink-soft transition hover:border-brand/40 hover:text-brand"
          @click="emit('prev')"
        >
          上一步
        </button>
        <button
          type="button"
          class="rounded-[3px] bg-brand px-6 py-2 text-[12.5px] font-medium text-white transition hover:bg-brand-dark"
          @click="goNext"
        >
          下一步
        </button>
      </div>
    </div>
  </section>

  <TestItemDialog
    v-model:open="dialogOpen"
    :group="selectedGroup"
    :item="selectedItem"
    :saved="editingSaved"
    @save="onSave"
    @abandon="onAbandon"
  />

  <RequirementDrawer
    v-model:open="drawerOpen"
    :items="state.items"
    @remove="removeItem"
    @clear="state.items = []"
  />

  <ConfirmModal
    v-model:open="softCheckOpen"
    title="选择项目"
    body="您还没有选择项目，或设置被审核的工厂信息。"
    confirm-text="继续"
    cancel-text="重新选择"
    @confirm="emit('next')"
  />
</template>

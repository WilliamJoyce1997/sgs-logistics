<template>
  <div v-hasPermi="listPerm">
    <el-alert
      v-if="scope === 'resource'"
      class="!mb-4"
      type="info"
      :closable="false"
      show-icon
      title="资源中心菜单为链接平铺展示：分组内的链接会横向平铺，推荐位在面板右侧取第一条展示。"
    />
    <div class="grid gap-4 xl:grid-cols-[230px_minmax(0,1fr)_340px]">
      <div class="page-card p-4">
        <div class="mb-3 flex items-center justify-between">
          <span class="text-sm font-medium text-ink">{{ title }} · 类目</span>
          <el-button v-hasPermi="editPerm" type="primary" size="small" @click="openCategory()">新增</el-button>
        </div>
        <div v-loading="loading" class="flex flex-col gap-2">
          <div
            v-for="(cat, index) in categories"
            :key="cat.id"
            class="cursor-pointer rounded border px-2.5 py-2 transition"
            :class="
              cat.id === activeCategoryId
                ? 'border-brand bg-brand-soft'
                : 'border-gray-200 hover:border-brand-line'
            "
            @click="activeCategoryId = cat.id"
          >
            <div class="flex items-center justify-between gap-1">
              <span class="truncate text-sm" :class="cat.id === activeCategoryId ? 'font-medium text-brand' : 'text-ink'">
                {{ cat.name }}
              </span>
              <el-tag v-if="cat.status !== '0'" size="small" type="danger">停用</el-tag>
            </div>
            <div class="mt-1 flex flex-wrap items-center gap-0.5">
              <el-button v-hasPermi="editPerm" text size="small" @click.stop="openCategory(cat)">编辑</el-button>
              <el-button v-hasPermi="editPerm" text size="small" :disabled="index === 0" @click.stop="moveCategory(index, -1)">上移</el-button>
              <el-button
                v-hasPermi="editPerm"
                text
                size="small"
                :disabled="index === categories.length - 1"
                @click.stop="moveCategory(index, 1)"
              >
                下移
              </el-button>
              <el-button v-hasPermi="editPerm" text size="small" type="danger" @click.stop="removeCategory(cat)">删除</el-button>
            </div>
          </div>
          <el-empty v-if="!categories.length && !loading" description="暂无类目" :image-size="56" />
        </div>
      </div>

      <div class="page-card !mt-0 p-4">
        <div class="mb-3 flex items-center justify-between gap-2">
          <span class="text-sm font-medium text-ink">
            分组与链接
            <span v-if="activeCategory" class="ml-1 text-xs font-normal text-ink-faint">{{ activeCategory.name }}</span>
          </span>
          <el-button
            v-hasPermi="editPerm"
            type="primary"
            size="small"
            :disabled="!activeCategory"
            @click="openSection()"
          >
            新增分组
          </el-button>
        </div>
        <div v-if="activeCategory" class="flex flex-col gap-3">
          <div v-for="(section, index) in activeCategory.sections" :key="section.id" class="rounded border border-gray-200 p-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <span class="text-sm font-semibold text-ink">{{ section.title }}</span>
                <el-tag v-if="section.status !== '0'" size="small" type="danger">停用</el-tag>
              </div>
              <div class="flex flex-wrap items-center gap-0.5">
                <el-button v-hasPermi="editPerm" text size="small" type="primary" @click="openLink(section)">新增链接</el-button>
                <el-button v-hasPermi="editPerm" text size="small" @click="openSection(section)">编辑</el-button>
                <el-button v-hasPermi="editPerm" text size="small" :disabled="index === 0" @click="moveSection(index, -1)">上移</el-button>
                <el-button
                  v-hasPermi="editPerm"
                  text
                  size="small"
                  :disabled="index === activeCategory.sections.length - 1"
                  @click="moveSection(index, 1)"
                >
                  下移
                </el-button>
                <el-button v-hasPermi="editPerm" text size="small" type="danger" @click="removeSection(section)">删除</el-button>
              </div>
            </div>
            <el-table :data="section.links" size="small" border class="mt-2">
              <el-table-column prop="label" label="链接文字" min-width="150" />
              <el-table-column prop="href" label="地址" min-width="150" />
              <el-table-column label="热门" width="70">
                <template #default="{ row }">
                  <el-tag v-if="row.hot === '1'" size="small" type="danger">热门</el-tag>
                  <span v-else class="text-xs text-ink-faint">-</span>
                </template>
              </el-table-column>
              <el-table-column label="状态" width="80">
                <template #default="{ row }">
                  <el-tag :type="row.status === '0' ? 'success' : 'danger'" size="small">
                    {{ row.status === '0' ? '正常' : '停用' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="250">
                <template #default="{ row, $index }">
                  <el-button v-hasPermi="editPerm" text size="small" @click="openLink(section, row)">编辑</el-button>
                  <el-button v-hasPermi="editPerm" text size="small" :disabled="$index === 0" @click="moveLink(section, $index, -1)">
                    上移
                  </el-button>
                  <el-button
                    v-hasPermi="editPerm"
                    text
                    size="small"
                    :disabled="$index === section.links.length - 1"
                    @click="moveLink(section, $index, 1)"
                  >
                    下移
                  </el-button>
                  <el-button v-hasPermi="editPerm" text size="small" type="danger" @click="removeLink(row)">删除</el-button>
                </template>
              </el-table-column>
            </el-table>
            <p v-if="!section.links.length" class="mt-1 text-xs text-ink-faint">暂无链接</p>
          </div>
          <el-empty v-if="!activeCategory.sections.length" description="暂无分组" :image-size="56" />
        </div>
        <el-empty v-else description="请选择左侧类目" :image-size="60" />
      </div>

      <div class="flex flex-col gap-4">
        <div class="page-card !mt-0 p-4">
          <div class="mb-3 flex items-center justify-between">
            <span class="text-sm font-medium text-ink">推荐位</span>
            <el-button
              v-hasPermi="editPerm"
              type="primary"
              size="small"
              :disabled="!activeCategory"
              @click="openPromo()"
            >
              新增
            </el-button>
          </div>
          <div v-if="activeCategory" class="flex flex-col gap-2">
            <div v-for="(promo, index) in activeCategory.promos" :key="promo.id" class="rounded border border-gray-200 p-2">
              <div class="flex gap-2">
                <el-image :src="promo.image" fit="cover" class="h-12 w-16 shrink-0 rounded bg-brand-soft">
                  <template #error>
                    <div class="flex h-full w-full items-center justify-center bg-brand-soft text-[10px] text-ink-faint">无图</div>
                  </template>
                </el-image>
                <div class="min-w-0 flex-1">
                  <p class="truncate text-xs font-medium text-ink">{{ promo.title || '未命名推荐' }}</p>
                  <p class="truncate text-[11px] text-ink-faint">{{ promo.kicker || '无眉标' }}</p>
                  <el-tag v-if="promo.status !== '0'" size="small" type="danger">停用</el-tag>
                </div>
              </div>
              <div class="mt-1 flex flex-wrap items-center gap-0.5">
                <el-button v-hasPermi="editPerm" text size="small" @click="openPromo(promo)">编辑</el-button>
                <el-button v-hasPermi="editPerm" text size="small" :disabled="index === 0" @click="movePromo(index, -1)">上移</el-button>
                <el-button
                  v-hasPermi="editPerm"
                  text
                  size="small"
                  :disabled="index === activeCategory.promos.length - 1"
                  @click="movePromo(index, 1)"
                >
                  下移
                </el-button>
                <el-button v-hasPermi="editPerm" text size="small" type="danger" @click="removePromo(promo)">删除</el-button>
              </div>
            </div>
            <el-empty v-if="!activeCategory.promos.length" description="暂无推荐位" :image-size="56" />
          </div>
          <el-empty v-else description="请选择左侧类目" :image-size="56" />
        </div>

        <div class="page-card !mt-0 p-4">
          <p class="mb-2 text-sm font-medium text-ink">实时预览</p>
          <div class="rounded border border-gray-200 p-3">
            <p class="text-sm font-bold text-brand">{{ activeCategory?.name || '未选择类目' }}</p>
            <div v-for="section in previewSections" :key="section.id" class="mt-3">
              <p class="text-xs font-semibold text-ink">{{ section.title }}</p>
              <div class="mt-1 flex flex-wrap gap-x-3 gap-y-1">
                <span
                  v-for="link in section.links"
                  :key="link.id"
                  class="text-xs"
                  :class="link.hot === '1' ? 'text-[#E35205]' : 'text-ink-soft'"
                >
                  {{ link.label }}
                </span>
              </div>
            </div>
            <p v-if="!previewSections.length" class="mt-2 text-xs text-ink-faint">暂无分组</p>
            <div v-if="previewPromos.length" class="mt-3 border-t border-dashed border-gray-200 pt-3">
              <p class="text-xs font-semibold text-ink">推荐位</p>
              <div v-for="promo in previewPromos" :key="promo.id" class="mt-2">
                <el-image :src="promo.image" fit="cover" class="h-16 w-full rounded bg-brand-soft">
                  <template #error>
                    <div class="flex h-full w-full items-center justify-center bg-brand-soft text-[10px] text-ink-faint">无图</div>
                  </template>
                </el-image>
                <p class="mt-1 text-xs font-medium text-ink">{{ promo.title || '未命名推荐' }}</p>
                <p class="line-clamp-2 text-[11px] leading-4 text-ink-faint">{{ promo.description }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <el-dialog v-model="categoryVisible" :title="categoryForm.id ? '编辑类目' : '新增类目'" width="520px" destroy-on-close>
      <el-form ref="categoryFormRef" :model="categoryForm" :rules="categoryRules" label-width="90px">
        <el-form-item label="类目名称" prop="name">
          <el-input v-model="categoryForm.name" maxlength="64" />
        </el-form-item>
        <el-form-item label="查看链接" prop="href">
          <el-input v-model="categoryForm.href" maxlength="255" placeholder="站内路径 /xxx、http(s) 地址或 #" />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="categoryForm.status">
            <el-radio value="0">正常</el-radio>
            <el-radio value="1">停用</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="categoryForm.remark" type="textarea" :rows="2" maxlength="255" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="categoryVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submitCategory">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="sectionVisible" :title="sectionForm.id ? '编辑分组' : '新增分组'" width="480px" destroy-on-close>
      <el-form ref="sectionFormRef" :model="sectionForm" :rules="sectionRules" label-width="90px">
        <el-form-item label="分组标题" prop="title">
          <el-input v-model="sectionForm.title" maxlength="64" />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="sectionForm.status">
            <el-radio value="0">正常</el-radio>
            <el-radio value="1">停用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="sectionVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submitSection">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="linkVisible" :title="linkForm.id ? '编辑链接' : '新增链接'" width="520px" destroy-on-close>
      <el-form ref="linkFormRef" :model="linkForm" :rules="linkRules" label-width="90px">
        <el-form-item label="链接文字" prop="label">
          <el-input v-model="linkForm.label" maxlength="128" />
        </el-form-item>
        <el-form-item label="地址" prop="href">
          <el-input v-model="linkForm.href" maxlength="255" placeholder="站内路径 /xxx、http(s) 地址或 #" />
        </el-form-item>
        <el-form-item label="热门">
          <el-switch v-model="linkForm.hot" active-value="1" inactive-value="0" />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="linkForm.status">
            <el-radio value="0">正常</el-radio>
            <el-radio value="1">停用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="linkVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submitLink">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="promoVisible" :title="promoForm.id ? '编辑推荐位' : '新增推荐位'" width="560px" destroy-on-close>
      <el-form ref="promoFormRef" :model="promoForm" :rules="promoRules" label-width="90px">
        <el-form-item label="眉标">
          <el-input v-model="promoForm.kicker" maxlength="64" />
        </el-form-item>
        <el-form-item label="标题" prop="title">
          <el-input v-model="promoForm.title" maxlength="128" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="promoForm.description" type="textarea" :rows="3" maxlength="500" />
        </el-form-item>
        <el-form-item label="图片地址">
          <el-input v-model="promoForm.image" placeholder="可粘贴文件服务地址，如 /upload/xxx.jpg" />
          <el-image
            v-if="promoForm.image"
            :src="promoForm.image"
            fit="cover"
            class="mt-2 h-20 w-32 rounded bg-brand-soft"
          >
            <template #error>
              <div class="flex h-full w-full items-center justify-center bg-brand-soft text-xs text-ink-faint">图片无法加载</div>
            </template>
          </el-image>
        </el-form-item>
        <el-form-item label="链接" prop="href">
          <el-input v-model="promoForm.href" maxlength="255" placeholder="站内路径 /xxx、http(s) 地址或 #" />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="promoForm.status">
            <el-radio value="0">正常</el-radio>
            <el-radio value="1">停用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="promoVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submitPromo">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  portalMegaApi,
  type MegaScope,
  type PortalMegaCategory,
  type PortalMegaLink,
  type PortalMegaPromo,
  type PortalMegaSection,
  type SortItem
} from '@/api/portal'

const props = defineProps<{
  scope: MegaScope
  title: string
}>()

interface CategoryForm {
  id?: number
  name: string
  href: string
  sort: number
  status: string
  remark: string
}

interface SectionForm {
  id?: number
  categoryId: number
  title: string
  sort: number
  status: string
}

interface LinkForm {
  id?: number
  sectionId: number
  label: string
  href: string
  hot: string
  sort: number
  status: string
}

interface PromoForm {
  id?: number
  categoryId: number
  kicker: string
  title: string
  description: string
  image: string
  href: string
  sort: number
  status: string
}

const listPerm = `portal:mega:${props.scope}:list`
const editPerm = `portal:mega:${props.scope}:edit`

const loading = ref(false)
const saving = ref(false)
const categories = ref<PortalMegaCategory[]>([])
const activeCategoryId = ref<number>()

const activeCategory = computed(() => categories.value.find((item) => item.id === activeCategoryId.value))
const previewSections = computed(() => activeCategory.value?.sections || [])
const previewPromos = computed(() => {
  const promos = activeCategory.value?.promos || []
  return props.scope === 'resource' ? promos.slice(0, 1) : promos.slice(0, 2)
})

const hrefPattern = /^(\/|https?:\/\/|#)/

function hrefValidator(required: boolean) {
  return {
    validator: (_rule: unknown, value: string, callback: (error?: Error) => void) => {
      if (!value || !value.trim()) {
        callback(required ? new Error('请输入链接地址') : undefined)
        return
      }
      if (!hrefPattern.test(value.trim())) {
        callback(new Error('链接需以 /、http://、https:// 或 # 开头'))
        return
      }
      callback()
    },
    trigger: 'blur'
  }
}

const categoryVisible = ref(false)
const categoryFormRef = ref()
const categoryForm = reactive<CategoryForm>({ name: '', href: '', sort: 1, status: '0', remark: '' })
const categoryRules = {
  name: [{ required: true, message: '请输入类目名称', trigger: 'blur' }],
  href: [hrefValidator(false)]
}

const sectionVisible = ref(false)
const sectionFormRef = ref()
const sectionForm = reactive<SectionForm>({ categoryId: 0, title: '', sort: 1, status: '0' })
const sectionRules = {
  title: [{ required: true, message: '请输入分组标题', trigger: 'blur' }]
}

const linkVisible = ref(false)
const linkFormRef = ref()
const linkForm = reactive<LinkForm>({ sectionId: 0, label: '', href: '', hot: '0', sort: 1, status: '0' })
const linkRules = {
  label: [{ required: true, message: '请输入链接文字', trigger: 'blur' }],
  href: [hrefValidator(true)]
}

const promoVisible = ref(false)
const promoFormRef = ref()
const promoForm = reactive<PromoForm>({
  categoryId: 0,
  kicker: '',
  title: '',
  description: '',
  image: '',
  href: '',
  sort: 1,
  status: '0'
})
const promoRules = {
  title: [{ required: true, message: '请输入推荐位标题', trigger: 'blur' }],
  href: [hrefValidator(false)]
}

async function load() {
  loading.value = true
  try {
    categories.value = await portalMegaApi.list(props.scope)
    if (!categories.value.some((item) => item.id === activeCategoryId.value)) {
      activeCategoryId.value = categories.value[0]?.id
    }
  } finally {
    loading.value = false
  }
}

async function applySort(
  type: 'category' | 'section' | 'link' | 'promo',
  list: Array<{ id: number }>,
  index: number,
  delta: number
) {
  const target = index + delta
  if (target < 0 || target >= list.length) return
  const next = list.slice()
  const [moved] = next.splice(index, 1)
  next.splice(target, 0, moved)
  const items: SortItem[] = next.map((item, i) => ({ id: item.id, sort: i + 1 }))
  await portalMegaApi.sort(type, items)
  ElMessage.success('排序已更新')
  await load()
}

function moveCategory(index: number, delta: number) {
  applySort('category', categories.value, index, delta)
}

function moveSection(index: number, delta: number) {
  if (!activeCategory.value) return
  applySort('section', activeCategory.value.sections, index, delta)
}

function moveLink(section: PortalMegaSection, index: number, delta: number) {
  applySort('link', section.links, index, delta)
}

function movePromo(index: number, delta: number) {
  if (!activeCategory.value) return
  applySort('promo', activeCategory.value.promos, index, delta)
}

function openCategory(category?: PortalMegaCategory) {
  Object.assign(categoryForm, {
    id: category?.id,
    name: category?.name || '',
    href: category?.href || '',
    sort: category?.sort ?? categories.value.length + 1,
    status: category?.status || '0',
    remark: category?.remark || ''
  })
  categoryVisible.value = true
}

async function submitCategory() {
  await categoryFormRef.value?.validate()
  saving.value = true
  try {
    const payload = { ...categoryForm, scopeType: props.scope }
    if (categoryForm.id) {
      await portalMegaApi.updateCategory(payload)
      ElMessage.success('已保存')
    } else {
      await portalMegaApi.createCategory(payload)
      ElMessage.success('已新增')
    }
    categoryVisible.value = false
    await load()
  } finally {
    saving.value = false
  }
}

async function removeCategory(category: PortalMegaCategory) {
  await ElMessageBox.confirm(`删除类目「${category.name}」会同时删除其分组、链接与推荐位，确定继续？`, '删除确认', {
    type: 'warning'
  })
  await portalMegaApi.removeCategory(category.id)
  ElMessage.success('已删除')
  if (activeCategoryId.value === category.id) {
    activeCategoryId.value = undefined
  }
  await load()
}

function openSection(section?: PortalMegaSection) {
  if (!activeCategory.value) return
  Object.assign(sectionForm, {
    id: section?.id,
    categoryId: activeCategory.value.id,
    title: section?.title || '',
    sort: section?.sort ?? activeCategory.value.sections.length + 1,
    status: section?.status || '0'
  })
  sectionVisible.value = true
}

async function submitSection() {
  await sectionFormRef.value?.validate()
  saving.value = true
  try {
    if (sectionForm.id) {
      await portalMegaApi.updateSection({ ...sectionForm })
      ElMessage.success('已保存')
    } else {
      await portalMegaApi.createSection({ ...sectionForm })
      ElMessage.success('已新增')
    }
    sectionVisible.value = false
    await load()
  } finally {
    saving.value = false
  }
}

async function removeSection(section: PortalMegaSection) {
  await ElMessageBox.confirm(`删除分组「${section.title}」会同时删除其下链接，确定继续？`, '删除确认', {
    type: 'warning'
  })
  await portalMegaApi.removeSection(section.id)
  ElMessage.success('已删除')
  await load()
}

function openLink(section: PortalMegaSection, link?: PortalMegaLink) {
  Object.assign(linkForm, {
    id: link?.id,
    sectionId: section.id,
    label: link?.label || '',
    href: link?.href || '',
    hot: link?.hot || '0',
    sort: link?.sort ?? section.links.length + 1,
    status: link?.status || '0'
  })
  linkVisible.value = true
}

async function submitLink() {
  await linkFormRef.value?.validate()
  saving.value = true
  try {
    if (linkForm.id) {
      await portalMegaApi.updateLink({ ...linkForm })
      ElMessage.success('已保存')
    } else {
      await portalMegaApi.createLink({ ...linkForm })
      ElMessage.success('已新增')
    }
    linkVisible.value = false
    await load()
  } finally {
    saving.value = false
  }
}

async function removeLink(link: PortalMegaLink) {
  await ElMessageBox.confirm(`确定删除链接「${link.label}」吗？`, '删除确认', { type: 'warning' })
  await portalMegaApi.removeLink(link.id)
  ElMessage.success('已删除')
  await load()
}

function openPromo(promo?: PortalMegaPromo) {
  if (!activeCategory.value) return
  Object.assign(promoForm, {
    id: promo?.id,
    categoryId: activeCategory.value.id,
    kicker: promo?.kicker || '',
    title: promo?.title || '',
    description: promo?.description || '',
    image: promo?.image || '',
    href: promo?.href || '',
    sort: promo?.sort ?? activeCategory.value.promos.length + 1,
    status: promo?.status || '0'
  })
  promoVisible.value = true
}

async function submitPromo() {
  await promoFormRef.value?.validate()
  saving.value = true
  try {
    if (promoForm.id) {
      await portalMegaApi.updatePromo({ ...promoForm })
      ElMessage.success('已保存')
    } else {
      await portalMegaApi.createPromo({ ...promoForm })
      ElMessage.success('已新增')
    }
    promoVisible.value = false
    await load()
  } finally {
    saving.value = false
  }
}

async function removePromo(promo: PortalMegaPromo) {
  await ElMessageBox.confirm(`确定删除推荐位「${promo.title || '未命名推荐'}」吗？`, '删除确认', { type: 'warning' })
  await portalMegaApi.removePromo(promo.id)
  ElMessage.success('已删除')
  await load()
}

onMounted(load)
</script>

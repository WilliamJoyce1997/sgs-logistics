<template>
  <div class="page-card p-4">
    <div class="mb-3 flex flex-wrap items-center gap-2">
      <el-button v-hasPermi="'content:category:edit'" type="primary" @click="openCreate(undefined)">新增一级分类</el-button>
      <el-button @click="load">刷新</el-button>
      <span class="text-xs text-ink-faint">四类一级业务由院方目录确定。可在一级业务下维护二级分类。</span>
    </div>

    <el-table v-loading="loading" :data="rows" row-key="id" border default-expand-all>
      <el-table-column prop="categoryName" label="分类名称" min-width="240" />
      <el-table-column label="层级" width="90">
        <template #default="{ row }">
          <el-tag :type="isChild(row) ? 'info' : 'success'" size="small">
            {{ isChild(row) ? '二级' : '一级' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="sort" label="排序" width="90" />
      <el-table-column label="状态" width="90">
        <template #default="{ row }">
          <el-tag :type="row.status === '0' ? 'success' : 'danger'" size="small">
            {{ row.status === '0' ? '正常' : '停用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="remark" label="备注" min-width="200" />
      <el-table-column label="操作" width="260" fixed="right">
        <template #default="{ row }">
          <el-button
            v-if="!isChild(row)"
            v-hasPermi="'content:category:edit'"
            text
            type="primary"
            @click="openCreate(row)"
          >
            新增下级
          </el-button>
          <el-button v-hasPermi="'content:category:edit'" text v-if="isChild(row)" @click="openEdit(row)">编辑</el-button>
          <el-button v-hasPermi="'content:category:edit'" text type="danger" v-if="isChild(row)" @click="remove(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑商品分类' : '新增商品分类'" width="520px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="上级分类">
          <el-select v-model="form.parentId" class="w-full" :disabled="lockParent">
            <el-option label="顶级分类（一级）" :value="0" />
            <el-option v-for="item in topCategories" :key="item.id" :label="item.categoryName" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="分类名称" prop="categoryName">
          <el-input v-model="form.categoryName" maxlength="64" placeholder="如 材料检测" />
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
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" :rows="2" maxlength="255" />
        </el-form-item>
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
import { ElMessage, ElMessageBox } from 'element-plus'
import { contentCategoryApi, type ContentCategory } from '@/api/content'

const CHANNEL = 'product'

const loading = ref(false)
const saving = ref(false)
const rows = ref<ContentCategory[]>([])
const dialogVisible = ref(false)
const formRef = ref()

const form = reactive({
  id: undefined as number | undefined,
  parentId: 0,
  categoryName: '',
  sort: 0,
  status: '0',
  remark: ''
})

const rules = { categoryName: [{ required: true, message: '请输入分类名称', trigger: 'blur' }] }

/** 长整型主键经后端序列化为字符串，统一按数值判断层级 */
function isChild(row: ContentCategory) {
  return Number(row.parentId || 0) > 0
}

const topCategories = computed(() => rows.value.filter((item) => !isChild(item)))
const lockParent = computed(() => {
  if (!form.id) return false
  return rows.value.some((item) => String(item.parentId) === String(form.id))
})

async function load() {
  loading.value = true
  try {
    rows.value = await contentCategoryApi.tree(CHANNEL)
  } finally {
    loading.value = false
  }
}

function openCreate(parent?: ContentCategory) {
  Object.assign(form, {
    id: undefined,
    parentId: parent?.id || 0,
    categoryName: '',
    sort: 0,
    status: '0',
    remark: ''
  })
  dialogVisible.value = true
}

function openEdit(row: ContentCategory) {
  Object.assign(form, {
    id: row.id,
    parentId: row.parentId || 0,
    categoryName: row.categoryName,
    sort: row.sort || 0,
    status: row.status || '0',
    remark: row.remark || ''
  })
  dialogVisible.value = true
}

async function submit() {
  await formRef.value?.validate()
  saving.value = true
  try {
    const payload = {
      id: form.id,
      channel: CHANNEL,
      parentId: form.parentId || 0,
      categoryName: form.categoryName,
      sort: form.sort,
      status: form.status,
      remark: form.remark
    }
    if (form.id) {
      await contentCategoryApi.update(payload)
      ElMessage.success('已保存')
    } else {
      await contentCategoryApi.create(payload)
      ElMessage.success('已新增')
    }
    dialogVisible.value = false
    await load()
  } finally {
    saving.value = false
  }
}

async function remove(row: ContentCategory) {
  await ElMessageBox.confirm(`确定删除分类「${row.categoryName}」吗？`, '删除确认', { type: 'warning' })
  await contentCategoryApi.remove(row.id)
  ElMessage.success('已删除')
  await load()
}

onMounted(load)
</script>

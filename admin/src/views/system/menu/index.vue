<template>
  <div>
    <div class="page-card p-4">
      <div class="table-toolbar">
        <el-button v-hasPermi="'system:menu:add'" type="primary" @click="openCreate">新增菜单</el-button>
        <span class="text-xs text-ink-faint">目录 M / 菜单 C / 按钮 B；按钮不再显示在导航中</span>
      </div>
      <el-table
        v-loading="loading"
        :data="treeRows"
        row-key="id"
        :tree-props="{ children: 'children' }"
        default-expand-all
        border
      >
        <el-table-column prop="menuName" label="菜单名称" min-width="180" />
        <el-table-column label="类型" width="80">
          <template #default="{ row }">
            <el-tag size="small" :type="row.menuType === 'B' ? 'info' : row.menuType === 'M' ? 'warning' : 'success'">
              {{ typeLabel(row.menuType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="path" label="路由地址" min-width="130" />
        <el-table-column prop="component" label="组件路径" min-width="170" />
        <el-table-column prop="perms" label="权限标识" min-width="170" />
        <el-table-column prop="sort" label="排序" width="70" />
        <el-table-column label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === '0' ? 'success' : 'danger'" size="small">
              {{ row.status === '0' ? '正常' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="260" fixed="right">
          <template #default="{ row }">
            <el-button v-hasPermi="'system:menu:add'" text type="primary" @click="openCreate(row)">新增下级</el-button>
            <el-button v-hasPermi="'system:menu:edit'" text @click="openEdit(row)">编辑</el-button>
            <el-button v-hasPermi="'system:menu:remove'" text type="danger" @click="remove(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑菜单' : '新增菜单'" width="620px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="上级菜单">
          <el-tree-select
            v-model="form.parentId"
            :data="parentOptions"
            :props="{ label: 'menuName', value: 'id', children: 'children' }"
            check-strictly
            class="w-full"
          />
        </el-form-item>
        <el-form-item label="菜单类型">
          <el-radio-group v-model="form.menuType">
            <el-radio value="M">目录</el-radio>
            <el-radio value="C">菜单</el-radio>
            <el-radio value="B">按钮</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="菜单名称" prop="menuName">
          <el-input v-model="form.menuName" maxlength="64" />
        </el-form-item>
        <el-form-item v-if="form.menuType !== 'B'" label="路由地址" prop="path">
          <el-input v-model="form.path" maxlength="128" placeholder="目录用 /system，菜单用相对路径 user" />
        </el-form-item>
        <el-form-item v-if="form.menuType === 'C'" label="组件路径" prop="component">
          <el-input v-model="form.component" maxlength="128" placeholder="如 system/user/index" />
        </el-form-item>
        <el-form-item label="权限标识">
          <el-input v-model="form.perms" maxlength="128" placeholder="如 system:user:list" />
        </el-form-item>
        <el-form-item label="图标">
          <el-input v-model="form.icon" maxlength="64" placeholder="Element Plus 图标名，如 User" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="form.sort" :min="0" :max="9999" />
        </el-form-item>
        <el-form-item label="显示">
          <el-radio-group v-model="form.visible">
            <el-radio value="0">显示</el-radio>
            <el-radio value="1">隐藏</el-radio>
          </el-radio-group>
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
import { menuApi } from '@/api/system'

const loading = ref(false)
const saving = ref(false)
const rows = ref<any[]>([])
const dialogVisible = ref(false)
const formRef = ref()
const form = reactive<any>({})

const rules = {
  menuName: [{ required: true, message: '请输入菜单名称', trigger: 'blur' }],
  path: [{ required: true, message: '请输入路由地址', trigger: 'blur' }]
}

function typeLabel(type: string) {
  return type === 'M' ? '目录' : type === 'C' ? '菜单' : '按钮'
}

function buildTree(list: any[], parentId = 0): any[] {
  return list
    .filter((item) => (item.parentId ?? 0) === parentId)
    .map((item) => ({ ...item, children: buildTree(list, item.id) }))
}

const treeRows = computed(() => buildTree(rows.value))
const parentOptions = computed(() => [{ id: 0, menuName: '顶级菜单', children: treeRows.value }])

async function load() {
  loading.value = true
  try {
    rows.value = await menuApi.list()
  } finally {
    loading.value = false
  }
}

function fill(data: any) {
  Object.assign(form, {
    id: undefined,
    parentId: 0,
    menuType: 'C',
    menuName: '',
    path: '',
    component: '',
    perms: '',
    icon: '',
    sort: 1,
    visible: '0',
    status: '0',
    remark: '',
    ...data
  })
}

function openCreate(parent?: any) {
  fill({
    parentId: parent ? parent.id : 0,
    menuType: parent && parent.menuType === 'C' ? 'B' : 'C'
  })
  dialogVisible.value = true
}

function openEdit(row: any) {
  fill(row)
  dialogVisible.value = true
}

async function submit() {
  await formRef.value?.validate()
  saving.value = true
  try {
    if (form.id) {
      await menuApi.update(form)
      ElMessage.success('已保存')
    } else {
      await menuApi.create(form)
      ElMessage.success('已新增')
    }
    dialogVisible.value = false
    load()
  } finally {
    saving.value = false
  }
}

async function remove(row: any) {
  await ElMessageBox.confirm(`确定删除菜单「${row.menuName}」吗？`, '删除确认', { type: 'warning' })
  await menuApi.remove(row.id)
  ElMessage.success('已删除')
  load()
}

onMounted(load)
</script>

<template>
  <div class="page-card p-4">
    <div class="mb-3 flex flex-wrap items-center gap-2">
      <el-input v-model="query.keyword" placeholder="商品名称 / 编码" clearable class="!w-56" @keyup.enter="search" />
      <el-cascader
        v-model="query.categoryId"
        :options="categoryOptions"
        :props="categoryProps"
        clearable
        placeholder="全部分类"
        class="!w-48"
      />
      <el-select v-model="query.sourceType" placeholder="全部来源" clearable class="!w-36">
        <el-option label="本地录入" value="local" />
        <el-option label="第三方同步" value="third_party" />
      </el-select>
      <el-select v-model="query.status" placeholder="全部状态" clearable class="!w-32">
        <el-option label="草稿" value="draft" />
        <el-option label="已上架" value="published" />
        <el-option label="已下架" value="offline" />
      </el-select>
      <el-button type="primary" @click="search">查询</el-button>
      <el-button @click="reset">重置</el-button>
      <div class="flex-1" />
      <el-button v-hasPermi="'content:product:add'" type="primary" @click="openCreate">新增商品</el-button>
    </div>

    <el-table v-loading="loading" :data="rows" border stripe>
      <el-table-column label="商品" min-width="260">
        <template #default="{ row }">
          <div class="flex items-center gap-2">
            <el-image v-if="row.cover" :src="row.cover" fit="cover" class="h-10 w-16 shrink-0 rounded bg-brand-soft" />
            <div>
              <p class="text-sm text-ink">{{ row.productName }}</p>
              <p class="text-xs text-ink-soft">{{ row.productCode || '无编码' }}</p>
            </div>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="categoryName" label="分类" width="110" />
      <el-table-column label="价格" width="110">
        <template #default="{ row }">￥{{ row.price ?? 0 }} / {{ row.unit || '项' }}</template>
      </el-table-column>
      <el-table-column prop="salesText" label="销量" width="110" />
      <el-table-column label="来源" width="110">
        <template #default="{ row }">
          <el-tag :type="row.sourceType === 'third_party' ? 'warning' : 'success'" size="small">
            {{ row.sourceType === 'third_party' ? '第三方同步' : '本地录入' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="同步" width="110">
        <template #default="{ row }">
          <span class="text-xs text-ink-soft">{{ row.syncStatus || '-' }}</span>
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
          <el-button v-hasPermi="'content:product:edit'" text type="primary" @click="openEdit(row)">编辑</el-button>
          <el-button v-hasPermi="'content:product:publish'" text :type="row.status === 'published' ? 'warning' : 'success'" @click="toggle(row)">
            {{ row.status === 'published' ? '下架' : '上架' }}
          </el-button>
          <el-button v-hasPermi="'content:product:remove'" text type="danger" @click="remove(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <div class="mt-3 flex justify-end">
      <el-pagination
        v-model:current-page="query.pageNum"
        v-model:page-size="query.pageSize"
        :total="total"
        layout="total, prev, pager, next"
        @current-change="load"
      />
    </div>

    <el-drawer v-model="dialogVisible" :title="form.id ? '编辑商品' : '新增商品'" size="920px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-alert
          v-if="form.sourceType === 'third_party'"
          type="info"
          :closable="false"
          show-icon
          class="mb-3"
          title="第三方同步商品：编码、名称、价格等基础字段以同步结果为准，可维护展示文案、封面、角标与详情。"
        />
        <el-row :gutter="12">
          <el-col :span="16">
            <el-form-item label="商品名称" prop="productName">
              <el-input v-model="form.productName" maxlength="255" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="商品编码">
              <el-input v-model="form.productCode" maxlength="64" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="分类">
              <el-cascader
                v-model="form.categoryId"
                :options="categoryOptions"
                :props="categoryProps"
                clearable
                placeholder="选择一级或二级分类"
                class="w-full"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="价格">
              <el-input-number v-model="form.price" :min="0" :precision="2" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="单位">
              <el-input v-model="form.unit" maxlength="32" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="销量文案">
              <el-input v-model="form.salesText" maxlength="64" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="角标">
              <el-input v-model="form.badge" maxlength="32" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="来源">
              <el-select v-model="form.sourceType" class="w-full">
                <el-option label="本地录入" value="local" />
                <el-option label="第三方同步" value="third_party" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="封面">
              <div class="flex w-full items-center gap-2">
                <el-input v-model="form.cover" placeholder="可粘贴文件服务地址" />
                <el-upload :show-file-list="false" :http-request="uploadCover" accept="image/*">
                  <el-button>上传</el-button>
                </el-upload>
              </div>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="简介">
              <el-input v-model="form.description" type="textarea" :rows="2" maxlength="1000" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="详情">
              <RichEditor v-model="form.detailHtml" :height="520" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="排序">
              <el-input-number v-model="form.sort" :min="0" :max="9999" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="状态">
              <el-select v-model="form.status" class="w-full">
                <el-option label="草稿" value="draft" />
                <el-option label="已上架" value="published" />
                <el-option label="已下架" value="offline" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="同步状态">
              <el-input v-model="form.syncStatus" maxlength="16" placeholder="如 synced" />
            </el-form-item>
          </el-col>
        </el-row>

        <div class="mb-2 flex items-center gap-2">
          <span class="text-sm font-medium">规格 / 加价项</span>
          <el-button text type="primary" @click="addOption">新增一行</el-button>
        </div>
        <el-table :data="form.options" size="small" border>
          <el-table-column label="分组" width="150">
            <template #default="{ row }">
              <el-select
                v-model="row.groupName"
                size="small"
                filterable
                allow-create
                default-first-option
                placeholder="选择分组"
              >
                <el-option v-for="group in SPEC_GROUPS" :key="group" :label="group" :value="group" />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column label="选项名称">
            <template #default="{ row }">
              <el-input v-model="row.optionLabel" placeholder="如 加急 3 个工作日" />
            </template>
          </el-table-column>
          <el-table-column label="加价" width="150">
            <template #default="{ row }">
              <el-input-number v-model="row.price" :min="0" :precision="2" size="small" />
            </template>
          </el-table-column>
          <el-table-column label="默认" width="80">
            <template #default="{ row }">
              <el-switch v-model="row.checkedDefault" active-value="1" inactive-value="0" size="small" />
            </template>
          </el-table-column>
          <el-table-column label="排序" width="90">
            <template #default="{ row }">
              <el-input-number v-model="row.sort" :min="0" :max="9999" size="small" />
            </template>
          </el-table-column>
          <el-table-column label="操作" width="90">
            <template #default="{ $index }">
              <el-button text type="danger" @click="form.options.splice($index, 1)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>

        <div class="mb-2 mt-5 flex flex-wrap items-center gap-2">
          <span class="text-sm font-medium">推荐套餐</span>
          <span class="text-xs text-ink-soft">模拟院方套餐，固定项目和价格只读</span>
          <el-button text type="primary" @click="openPackage()">关联标准套餐</el-button>
          <el-button text @click="openStandPicker">选择检测项目</el-button>
          <el-button text @click="policyVisible=true">政策优惠</el-button>
          <p class="w-full text-xs">已关联自选项目 {{ form.inspectionIds.length }} 项</p>
          <el-tag v-for="itemId in form.inspectionIds" :key="itemId" closable @close="form.inspectionIds=form.inspectionIds.filter(id=>id!==itemId)">{{inspectionItems.find(item=>item.id===itemId)?.standItemName}}</el-tag>
        </div>
        <el-table :data="form.packages" size="small" border>
          <el-table-column prop="packageName" label="套餐名称" min-width="140" />
          <el-table-column label="检测项目" width="80">
            <template #default="{ row }">{{ row.items?.length || 0 }} 项</template>
          </el-table-column>
          <el-table-column label="原价" width="100">
            <template #default="{ row }">￥{{ Number(row.originalPrice || 0).toFixed(2) }}</template>
          </el-table-column>
          <el-table-column label="折扣" width="80">
            <template #default="{ row }">{{ row.discountRate ?? 10 }} 折</template>
          </el-table-column>
          <el-table-column label="折后价" width="100">
            <template #default="{ row }"><span class="font-medium text-brand">￥{{ Number(row.salePrice || 0).toFixed(2) }}</span></template>
          </el-table-column>
          <el-table-column label="默认" width="70">
            <template #default="{ row }">
              <el-switch v-model="row.checkedDefault" active-value="1" inactive-value="0" size="small" />
            </template>
          </el-table-column>
          <el-table-column label="排序" width="100">
            <template #default="{ row }">
              <el-input-number v-model="row.sort" :min="0" :max="9999" size="small" controls-position="right" class="!w-20" />
            </template>
          </el-table-column>
          <el-table-column label="操作" width="140">
            <template #default="{ row, $index }">
              <el-button text type="primary" @click="openPackage(row, $index)">编辑</el-button>
              <el-button text type="danger" @click="form.packages.splice($index, 1)">解除关联</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submit">保存</el-button>
      </template>
    </el-drawer>

    <el-dialog
      v-model="packageVisible"
      :title="packageIndex === null ? '新增推荐套餐' : '编辑推荐套餐'"
      width="960px"
      append-to-body
      destroy-on-close
    >
      <el-form label-position="top">
        <el-form-item label="院方标准套餐">
          <el-select v-model="packageForm.standardId" filterable placeholder="搜索名称或编号" class="w-full">
            <el-option v-for="item in categoryPackages" :key="item.id" :value="item.id" :label="item.packageName+' · '+item.number"/>
          </el-select>
        </el-form-item>
        <el-form-item label="推荐设置">
          <el-switch v-model="packageForm.checkedDefault" active-value="1" inactive-value="0" active-text="默认推荐"/>
          <el-input-number v-model="packageForm.sort" :min="0" :max="9999" class="mx-4"/>
          <el-switch v-model="packageForm.status" active-value="0" inactive-value="1" active-text="启用"/>
        </el-form-item>
      </el-form>
      <p v-if="chosenPackage" class="mb-3">版本 {{chosenPackage.version}} · 原价 ¥{{chosenPackage.originalPrice}} · 优惠价 ¥{{chosenPackage.salePrice}}</p>
      <el-table :data="fixedItems" size="small" border>
        <el-table-column prop="standItemName" label="固定检测项目"/>
        <el-table-column prop="standItemCode" label="项目编码"/>
        <el-table-column prop="sopName" label="SOP"/>
        <el-table-column label="基准价(元)"><template #default="{row}">{{itemPriceText(row)}}</template></el-table-column>
      </el-table>
      <template #footer>
        <el-button @click="packageVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmPackage">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="standVisible" title="选择检测项目" width="760px" append-to-body>
      <div class="mb-2 flex flex-wrap items-center gap-2">
        <el-input
          v-model="standQuery.name"
          placeholder="项目名称"
          clearable
          class="!w-56"
          @keyup.enter="searchStandItems"
        />
        <el-button type="primary" @click="searchStandItems">查询</el-button>
        <el-select v-model="standQuery.businessType" class="!w-32" @change="searchStandItems">
          <el-option v-for="(label,key) in businessNames" :key="key" :label="label" :value="key"/>
        </el-select>
        <span class="text-xs text-ink-soft">模拟院方项目目录 · 当前商品属于{{businessNames[productBusiness]}}</span>
      </div>
      <el-table v-loading="standLoading" :data="standRows" size="small" border max-height="380">
        <el-table-column prop="standItemName" label="项目名称" min-width="200" />
        <el-table-column prop="standItemCode" label="项目编码" width="130" />
        <el-table-column prop="sopName" label="SOP" min-width="180" show-overflow-tooltip />
        <el-table-column label="基准价(元)" width="100">
          <template #default="{ row }">{{ itemPriceText(row) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="90">
          <template #default="{ row }">
            <el-button text type="primary" :disabled="row.businessType!==productBusiness || isStandSelected(row.id)" @click="addStandItem(row)">
              {{ isStandSelected(row.id) ? '已添加' : '添加' }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="mt-2 flex justify-end">
        <el-pagination
          v-model:current-page="standQuery.pageNo"
          :page-size="10"
          :total="standTotal"
          layout="total, prev, pager, next"
        />
      </div>
      <template #footer>
        <el-button type="primary" @click="standVisible = false">完成</el-button>
      </template>
    </el-dialog>
    <el-dialog v-model="policyVisible" title="政策优惠" width="760px" append-to-body>
      <p class="mb-3 text-xs">演示规则根据适用项目和套餐试算。展示开关默认关闭，仅控制客户端文案。</p>
      <el-table :data="policies.filter(p=>p.businessType===productBusiness)" border>
        <el-table-column prop="name" label="政策名称"/>
        <el-table-column label="适用项目"><template #default="{row}">{{ row.itemIds.length }} 项 · {{businessNames[row.businessType as BusinessType]}}</template></el-table-column>
        <el-table-column label="有效期限"><template #default="{row}">{{row.effectiveFrom}} 至 {{row.effectiveTo}}</template></el-table-column>
        <el-table-column label="优惠"><template #default="{row}">减 {{row.rate*100}}%</template></el-table-column>
        <el-table-column label="状态"><template #default="{row}">{{today>=row.effectiveFrom&&today<=row.effectiveTo?'生效':'未生效'}}</template></el-table-column>
        <el-table-column label="前台展示"><template #default="{row}"><el-switch :model-value="visibility[row.id]===true" @change="togglePolicy(row.id,Boolean($event))"/></template></el-table-column>
      </el-table>
      <p v-for="policy in policies.filter(p=>p.businessType===productBusiness)" :key="policy.id" class="mt-3 text-xs">
        {{inspectionItems.filter(item=>policy.itemIds.includes(item.id)).map(item=>item.standItemName).join('、')}}
      </p>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox, type UploadRequestOptions } from 'element-plus'
import RichEditor from '@/components/RichEditor.vue'
import {
  contentCategoryApi,
  contentProductApi,
  type ContentCategory,
  type ContentProduct,
  type ContentProductOption,
  type ContentProductPackage,
  type ContentStandItem
} from '@/api/content'
import { businessNames, businessCategories } from '../../../../../shared/catalog.mjs'
import { inspectionItems, packages as standardPackages, policies, itemPriceText } from '../../../../../shared/pricing.mjs'
import { readDemo,saveDemo } from '../../../../../shared/demo.js'
import { fileApi } from '@/api/system'

const loading = ref(false)
const saving = ref(false)
const rows = ref<ContentProduct[]>([])
const total = ref(0)
const dialogVisible = ref(false)
const formRef = ref()
const SPEC_GROUPS = ['报告语言', '报告形式', '实验室']

const query = reactive({ pageNum: 1, pageSize: 10, keyword: '', categoryId: undefined as number | undefined, sourceType: '', status: '' })

interface CategoryOption {
  value: number
  label: string
  children?: CategoryOption[]
}

const categoryOptions = ref<CategoryOption[]>([])
const categoryProps = { checkStrictly: true, emitPath: false }

function toCategoryOptions(nodes: ContentCategory[]): CategoryOption[] {
  return nodes.map((node) => ({
    value: node.id,
    label: node.categoryName,
    children: node.children?.length ? toCategoryOptions(node.children) : undefined
  }))
}

async function loadCategories() {
  const tree = await contentCategoryApi.tree('product')
  categoryOptions.value = toCategoryOptions(tree)
}

const form = reactive({
  id: undefined as number | undefined,
  productCode: '',
  productName: '',
  categoryId: undefined as number | undefined,
  categoryName: '',
  description: '',
  price: 0,
  unit: '样',
  salesText: '',
  badge: '',
  cover: '',
  detailHtml: '',
  status: 'draft',
  sort: 0,
  sourceType: 'local',
  externalId: '',
  externalVersion: '',
  syncStatus: '',
  inspectionIds: [] as string[],
  options: [] as ContentProductOption[],
  packages: [] as ContentProductPackage[]
})

const rules = { productName: [{ required: true, message: '请输入商品名称', trigger: 'blur' }] }
const statusLabel = (status: string) => ({ draft: '草稿', published: '已上架', offline: '已下架' }[status] || status)

async function load() {
  loading.value = true
  try {
    const data = await contentProductApi.page({
      pageNum: query.pageNum,
      pageSize: query.pageSize,
      keyword: query.keyword || undefined,
      categoryId: query.categoryId || undefined,
      sourceType: query.sourceType || undefined,
      status: query.status || undefined
    })
    rows.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

function search() {
  query.pageNum = 1
  load()
}

function reset() {
  query.keyword = ''
  query.categoryId = undefined
  query.sourceType = ''
  query.status = ''
  search()
}

function openCreate() {
  Object.assign(form, {
    id: undefined,
    productCode: '',
    productName: '',
    categoryId: undefined,
    categoryName: '',
    description: '',
    price: 0,
    unit: '样',
    salesText: '',
    badge: '',
    cover: '',
    detailHtml: '',
    status: 'draft',
    sort: 0,
    sourceType: 'local',
    externalId: '',
    externalVersion: '',
    syncStatus: '',
    inspectionIds: [],
    options: [],
    packages: []
  })
  dialogVisible.value = true
}

async function openEdit(row: ContentProduct) {
  const detail = await contentProductApi.detail(row.id)
  Object.assign(form, {
    id: detail.id,
    productCode: detail.productCode || '',
    productName: detail.productName,
    categoryId: Number(detail.categoryId || 0) > 0 ? detail.categoryId : undefined,
    categoryName: detail.categoryName || '',
    description: detail.description || '',
    price: detail.price ?? 0,
    unit: detail.unit || '样',
    salesText: detail.salesText || '',
    badge: detail.badge || '',
    cover: detail.cover || '',
    detailHtml: detail.detailHtml || '',
    status: detail.status,
    sort: detail.sort || 0,
    sourceType: detail.sourceType || 'local',
    externalId: detail.externalId || '',
    externalVersion: detail.externalVersion || '',
    syncStatus: detail.syncStatus || '',
    inspectionIds: detail.inspectionIds || [],
    options: (detail.options || []).map((item) => ({ ...item })),
    packages: (detail.packages || []).filter(item=>item.standardId).map((item) => ({
      ...item,
      items: (item.items || []).map((child) => ({ ...child }))
    }))
  })
  dialogVisible.value = true
}

function addOption() {
  form.options.push({ groupName: '', optionLabel: '', price: 0, checkedDefault: '0', sort: form.options.length + 1, status: '0' })
}

/* ===== 推荐套餐 ===== */
type BusinessType = keyof typeof businessNames
const productBusiness = computed<BusinessType>(() => {
  const category = businessCategories.find(item => Number(item.id) === Number(form.categoryId))
  if(category) return category.businessType as BusinessType
  const parent=categoryOptions.value.find(row=>row.children?.some(x=>Number(x.value)===Number(form.categoryId)))
  return (businessCategories.find(item=>item.id===parent?.value)?.businessType||'quality') as BusinessType
})
const packageVisible=ref(false)
const packageIndex=ref<number|null>(null)
const packageForm=reactive({standardId:'',checkedDefault:'0',sort:0,status:'0'})
const categoryPackages=computed(()=>standardPackages.filter(x=>x.businessType===productBusiness.value))
const chosenPackage=computed(()=>categoryPackages.value.find(x=>x.id===packageForm.standardId))
const fixedItems=computed(()=>inspectionItems.filter(x=>chosenPackage.value?.itemIds.includes(x.id)))
function openPackage(row?:ContentProductPackage,index?:number){
  if(!form.categoryId){ElMessage.warning('请先选择商品分类');return}
  packageIndex.value=index??null
  Object.assign(packageForm,{standardId:row?.standardId||'',checkedDefault:row?.checkedDefault||'0',sort:row?.sort??form.packages.length,status:row?.status||'0'})
  packageVisible.value=true
}
function confirmPackage(){
  const pack=chosenPackage.value
  if(!pack){ElMessage.warning('请选择当前类别的标准套餐');return}
  if(form.packages.some((row,i)=>row.standardId===pack.id&&i!==packageIndex.value)){ElMessage.warning('该套餐已关联');return}
  if(packageForm.checkedDefault==='1')form.packages.forEach(row=>row.checkedDefault='0')
  const payload={...packageForm,packageName:pack.packageName,version:pack.version,originalPrice:pack.originalPrice,salePrice:pack.salePrice,
    discountRate:Math.round(pack.salePrice/pack.originalPrice*100)/10,items:fixedItems.value.map(x=>({standItemId:x.id,standItemName:String(x.standItemName),standItemCode:x.standItemCode,price:Number(x.price)}))}
  if(packageIndex.value===null)form.packages.push(payload)
  else form.packages[packageIndex.value]=payload
  packageVisible.value=false
}
const standVisible=ref(false),standLoading=ref(false)
const standQuery=reactive({name:'',pageNo:1,businessType:'quality'})
const filteredItems=computed(()=>inspectionItems.filter(x=>x.businessType===standQuery.businessType&&(x.standItemName+' '+x.standItemCode).toLowerCase().includes(standQuery.name.trim().toLowerCase())))
const standRows=computed(()=>filteredItems.value.slice((standQuery.pageNo-1)*10,standQuery.pageNo*10))
const standTotal=computed(()=>filteredItems.value.length)
function isStandSelected(id:string){return form.inspectionIds.includes(id)}
function addStandItem(item:ContentStandItem & {businessType?:string}){
  if(item.businessType!==productBusiness.value||isStandSelected(String(item.id)))return
  form.inspectionIds.push(String(item.id))
}
function openStandPicker(){
  if(!form.categoryId){ElMessage.warning('请先选择商品分类');return}
  Object.assign(standQuery,{name:'',pageNo:1,businessType:productBusiness.value})
  standVisible.value=true
}
function searchStandItems(){standQuery.pageNo=1}
const policyVisible=ref(false),visibility=ref<Record<string,boolean>>(readDemo('policyVisibility',{}))
const today=new Date().toISOString().slice(0,10)
function togglePolicy(id:string,value:boolean){
  visibility.value={...readDemo('policyVisibility',{}),[id]:value}
  saveDemo('policyVisibility',visibility.value)
}

async function submit() {
  await formRef.value?.validate()
  if (form.packages.some(row=>!categoryPackages.value.some(item=>item.id===row.standardId)) ||
    form.inspectionIds.some(id=>!inspectionItems.some(item=>item.id===id&&item.businessType===productBusiness.value))) {
    ElMessage.warning('请移除与当前商品分类不匹配的套餐或项目')
    return
  }
  if(form.packages.filter(row=>row.checkedDefault==='1'&&row.status==='0').length>1){
    ElMessage.warning('只能设置一个启用的默认套餐')
    return
  }
  saving.value = true
  try {
    if (form.id) {
      await contentProductApi.update({ ...form })
      ElMessage.success('已保存')
    } else {
      await contentProductApi.create({ ...form })
      ElMessage.success('已新增')
    }
    dialogVisible.value = false
    await load()
  } finally {
    saving.value = false
  }
}

async function toggle(row: ContentProduct) {
  await contentProductApi.changeStatus(row.id, row.status === 'published' ? 'offline' : 'published')
  ElMessage.success('状态已更新')
  await load()
}

async function remove(row: ContentProduct) {
  await ElMessageBox.confirm(`确定删除商品「${row.productName}」吗？`, '删除确认', { type: 'warning' })
  await contentProductApi.remove(row.id)
  ElMessage.success('已删除')
  await load()
}

async function uploadCover(options: UploadRequestOptions) {
  const file = await fileApi.upload(options.file, 'product')
  form.cover = file.url || ''
  ElMessage.success('图片已上传')
}

onMounted(() => {
  loadCategories()
  load()
})
</script>

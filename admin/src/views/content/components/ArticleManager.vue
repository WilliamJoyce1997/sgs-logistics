<template>
  <div class="page-card p-4">
    <div class="mb-3 flex flex-wrap items-center gap-2">
      <el-input v-model="query.keyword" placeholder="搜索标题" clearable class="!w-56" @keyup.enter="search" />
      <el-select v-model="query.categoryId" placeholder="全部栏目" clearable class="!w-40">
        <el-option v-for="item in categoryOptions" :key="item.id" :label="item.categoryName" :value="item.id" />
      </el-select>
      <el-select v-model="query.status" placeholder="全部状态" clearable class="!w-36">
        <el-option label="草稿" value="draft" />
        <el-option label="已发布" value="published" />
        <el-option label="已下线" value="offline" />
      </el-select>
      <el-button type="primary" @click="search">查询</el-button>
      <el-button @click="reset">重置</el-button>
      <div class="flex-1" />
      <el-button v-hasPermi="`content:${channel}:add`" type="primary" @click="openCreate">新增{{ label }}</el-button>
    </div>

    <el-table v-loading="loading" :data="rows" border stripe>
      <el-table-column label="标题" min-width="280">
        <template #default="{ row }">
          <div class="flex items-start gap-2">
            <el-image v-if="row.cover" :src="row.cover" fit="cover" class="h-10 w-16 shrink-0 rounded bg-brand-soft">
              <template #error>
                <div class="flex h-full w-full items-center justify-center text-[10px] text-ink-faint">无图</div>
              </template>
            </el-image>
            <div>
              <p class="text-sm font-medium text-ink">{{ row.title }}</p>
              <p class="line-clamp-2 text-xs text-ink-soft">{{ row.summary || '暂无摘要' }}</p>
              <p v-if="row.tags" class="text-[11px] text-ink-faint">标签：{{ row.tags }}</p>
            </div>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="栏目" width="120">
        <template #default="{ row }">{{ row.categoryName || '-' }}</template>
      </el-table-column>
      <el-table-column label="状态" width="90">
        <template #default="{ row }">
          <el-tag :type="statusTag(row.status)" size="small">{{ statusLabel(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="置顶" width="70">
        <template #default="{ row }">
          <el-tag v-if="row.topFlag === '1'" type="warning" size="small">置顶</el-tag>
          <span v-else class="text-xs text-ink-faint">-</span>
        </template>
      </el-table-column>
      <el-table-column label="游客可见" width="90">
        <template #default="{ row }">
          <el-tag :type="row.guestVisible === '0' ? 'warning' : 'success'" size="small">
            {{ row.guestVisible === '0' ? '需登录' : '公开' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="publishTime" label="发布时间" width="170" />
      <el-table-column prop="viewCount" label="浏览" width="70" />
      <el-table-column prop="sort" label="排序" width="70" />
      <el-table-column label="操作" width="230" fixed="right">
        <template #default="{ row }">
          <el-button v-hasPermi="`content:${channel}:edit`" text type="primary" @click="openEdit(row)">编辑</el-button>
          <el-button
            v-hasPermi="`content:${channel}:publish`"
            text
            :type="row.status === 'published' ? 'warning' : 'success'"
            @click="togglePublish(row)"
          >
            {{ row.status === 'published' ? '下线' : '发布' }}
          </el-button>
          <el-button v-hasPermi="`content:${channel}:remove`" text type="danger" @click="remove(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <div class="mt-3 flex justify-end">
      <el-pagination
        v-model:current-page="query.pageNum"
        v-model:page-size="query.pageSize"
        :total="total"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next"
        @current-change="load"
        @size-change="search"
      />
    </div>

    <el-drawer v-model="dialogVisible" :title="form.id ? `编辑${label}` : `新增${label}`" size="900px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-row :gutter="12">
          <el-col :span="16">
            <el-form-item label="标题" prop="title">
              <el-input v-model="form.title" maxlength="255" show-word-limit />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="栏目" prop="categoryId">
              <el-select v-model="form.categoryId" clearable placeholder="选择栏目" class="w-full">
                <el-option v-for="item in categoryOptions" :key="item.id" :label="item.categoryName" :value="item.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="作者">
              <el-input v-model="form.author" maxlength="64" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="来源">
              <el-input v-model="form.sourceName" maxlength="128" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="标签">
              <el-input v-model="form.tags" maxlength="255" placeholder="逗号分隔" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="封面图">
              <div class="flex w-full items-center gap-2">
                <el-input v-model="form.cover" placeholder="可粘贴文件服务地址，如 /upload/xxx.jpg" />
                <el-upload :show-file-list="false" :http-request="uploadCover" accept="image/*">
                  <el-button>上传</el-button>
                </el-upload>
              </div>
              <el-image v-if="form.cover" :src="form.cover" fit="cover" class="mt-2 h-24 w-40 rounded bg-brand-soft" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="摘要">
              <el-input v-model="form.summary" type="textarea" :rows="2" maxlength="1000" show-word-limit />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="正文">
              <RichEditor v-model="form.content" :height="560" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="阅读时长">
              <el-input-number v-model="form.readMinutes" :min="0" :max="999" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="排序">
              <el-input-number v-model="form.sort" :min="0" :max="9999" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="置顶">
              <el-switch v-model="form.topFlag" active-value="1" inactive-value="0" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="游客可见">
              <el-switch v-model="form.guestVisible" active-value="1" inactive-value="0" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="状态">
              <el-select v-model="form.status" class="w-full">
                <el-option label="草稿" value="draft" />
                <el-option label="已发布" value="published" />
                <el-option label="已下线" value="offline" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="发布时间">
              <el-date-picker
                v-model="form.publishTime"
                type="datetime"
                value-format="YYYY-MM-DD HH:mm:ss"
                placeholder="发布时留空自动取当前时间"
                class="w-full"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="数据分级">
              <el-select v-model="form.securityLevel" class="w-full">
                <el-option label="L1 公开" value="L1" />
                <el-option label="L2 内部" value="L2" />
                <el-option label="L3 敏感" value="L3" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      <el-form-item label="发布来源">
          <el-radio-group v-model="form.publicationSource" :disabled="form.status==='published'&&!!form.id"><el-radio value="平台">平台</el-radio><el-radio value="微信小程序">微信小程序（模拟）</el-radio></el-radio-group>
        </el-form-item>
        <el-form-item label="同步展示">
          <el-switch v-model="form.miniVisible" active-text="微信小程序渠道（模拟）"/>
          <span class="ml-3 text-xs">{{form.status==='published'?'平台已展示':'等待文章发布'}}</span>
        </el-form-item>
        <el-form-item label="证书附件">
          <div class="w-full space-y-2">
            <el-button @click="addSampleAttachment">添加演示证书</el-button>
            <label class="ml-2">上传演示 TXT <input type="file" accept=".txt" @change="attachFile"></label>
            <div v-for="file in form.attachments" :key="file.id" class="flex items-center gap-3">
              <span>{{file.name}}</span>
              <el-button text @click="downloadDemo(file.name,file.body)">下载</el-button>
              <el-button text type="danger" @click="form.attachments=form.attachments.filter(x=>x.id!==file.id)">移除</el-button>
            </div>
          </div>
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
import {downloadDemo} from '../../../../../shared/enterprise-demo.js'
type DemoAttachment={id:string;name:string;body:string}
function addSampleAttachment(){
  if(form.attachments.length>=5){ElMessage.warning('最多保存 5 个演示附件');return}
  form.attachments.push({id:String(Date.now()),name:'演示证书样张',body:'此文件仅用于展示文章证书下载能力。'})
}
async function attachFile(event:Event){
  const input=event.target as HTMLInputElement
  const file=input.files?.[0]
  if(!file)return
  if(!/^演示.*\.txt$/i.test(file.name)||file.size>20000||form.attachments.length>=5){ElMessage.warning('请选择 20 KB 以下以“演示”开头的 TXT 文件，每篇最多 5 个');input.value='';return}
  try {form.attachments.push({id:String(Date.now()),name:file.name.slice(0,-4),body:await file.text()})}
  catch{ElMessage.error('附件读取失败')}
  finally{input.value=''}
}

import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import RichEditor from '@/components/RichEditor.vue'
import { contentArticleApi, contentCategoryApi, type ContentArticle, type ContentCategory } from '@/api/content'
import { fileApi } from '@/api/system'
import type { UploadRequestOptions } from 'element-plus'

const props = defineProps<{ channel: 'news' | 'article'; label: string }>()

const loading = ref(false)
const saving = ref(false)
const rows = ref<ContentArticle[]>([])
const total = ref(0)
const categories = ref<ContentCategory[]>([])
const dialogVisible = ref(false)
const formRef = ref()

const query = reactive({ pageNum: 1, pageSize: 10, keyword: '', categoryId: undefined as number | undefined, status: '' })

const form = reactive({
  publicationSource: '平台', miniVisible:false, attachments: [] as DemoAttachment[],
  id: undefined as number | undefined,
  categoryId: undefined as number | undefined,
  title: '',
  summary: '',
  cover: '',
  tags: '',
  author: '',
  sourceName: '',
  content: '',
  readMinutes: 0,
  topFlag: '0',
  guestVisible: '1',
  status: 'draft',
  publishTime: '',
  sort: 0,
  securityLevel: 'L1'
})

const rules = {
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }]
}

const categoryOptions = computed(() => categories.value)

const statusLabel = (status: string) => ({ draft: '草稿', published: '已发布', offline: '已下线' }[status] || status)
const statusTag = (status: string) => (status === 'published' ? 'success' : status === 'offline' ? 'info' : 'warning')

async function loadCategories() {
  categories.value = await contentCategoryApi.tree(props.channel)
}

async function load() {
  loading.value = true
  try {
    const data = await contentArticleApi.page(props.channel, {
      pageNum: query.pageNum,
      pageSize: query.pageSize,
      keyword: query.keyword || undefined,
      categoryId: query.categoryId,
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
  query.status = ''
  search()
}

function openCreate() {
  Object.assign(form, {
    id: undefined,
    publicationSource: '平台', miniVisible:false, attachments: [],
    categoryId: undefined,
    title: '',
    summary: '',
    cover: '',
    tags: '',
    author: '',
    sourceName: '',
    content: '',
    readMinutes: 0,
    topFlag: '0',
    guestVisible: '1',
    status: 'draft',
    publishTime: '',
    sort: 0,
    securityLevel: 'L1'
  })
  dialogVisible.value = true
}

async function openEdit(row: ContentArticle) {
  const detail = await contentArticleApi.detail(props.channel, row.id)
  Object.assign(form, {
    id: detail.id,
    publicationSource:detail.publicationSource||'平台',miniVisible:detail.miniVisible===true,attachments:detail.attachments||[],
    categoryId: detail.categoryId,
    title: detail.title,
    summary: detail.summary || '',
    cover: detail.cover || '',
    tags: detail.tags || '',
    author: detail.author || '',
    sourceName: detail.sourceName || '',
    content: detail.content || '',
    readMinutes: detail.readMinutes || 0,
    topFlag: detail.topFlag || '0',
    guestVisible: detail.guestVisible || '1',
    status: detail.status,
    publishTime: detail.publishTime || '',
    sort: detail.sort || 0,
    securityLevel: detail.securityLevel || 'L1'
  })
  dialogVisible.value = true
}

async function submit() {
  await formRef.value?.validate()
  saving.value = true
  try {
    const payload = { ...form, publishTime: form.publishTime || null }
    if (form.id) {
      await contentArticleApi.update(props.channel, payload)
      ElMessage.success('已保存')
    } else {
      await contentArticleApi.create(props.channel, payload)
      ElMessage.success('已新增')
    }
    dialogVisible.value = false
    await load()
  } finally {
    saving.value = false
  }
}

async function togglePublish(row: ContentArticle) {
  const next = row.status === 'published' ? 'offline' : 'published'
  await contentArticleApi.changeStatus(props.channel, row.id, next)
  ElMessage.success(next === 'published' ? '已发布' : '已下线')
  await load()
}

async function remove(row: ContentArticle) {
  await ElMessageBox.confirm(`确定删除「${row.title}」吗？`, '删除确认', { type: 'warning' })
  await contentArticleApi.remove(props.channel, row.id)
  ElMessage.success('已删除')
  await load()
}

async function uploadCover(options: UploadRequestOptions) {
  const file = await fileApi.upload(options.file, 'content')
  form.cover = file.url || ''
  ElMessage.success('图片已上传')
}

onMounted(async () => {
  await loadCategories()
  await load()
})
</script>

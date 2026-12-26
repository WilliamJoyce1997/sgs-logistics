<template>
  <div v-hasPermi="'portal:about:view'" class="grid gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
    <div class="flex flex-col gap-4">
      <div class="page-card !mt-0 p-4">
        <div class="table-toolbar justify-between">
          <div>
            <p class="text-sm font-medium text-ink">页面配置</p>
            <p class="text-xs text-ink-faint">关于我们页头、寄语与视频配置</p>
          </div>
          <el-button v-hasPermi="'portal:about:profile:edit'" type="primary" :loading="savingProfile" @click="saveProfile">
            保存
          </el-button>
        </div>
        <el-form label-width="110px">
          <el-form-item label="页头标题">
            <el-input v-model="profile.pageTitle" maxlength="255" />
          </el-form-item>
          <el-form-item label="页头副标题">
            <el-input v-model="profile.pageSubtitle" maxlength="500" />
          </el-form-item>
          <el-form-item label="简介 HTML">
            <el-input v-model="profile.introHtml" type="textarea" :rows="8" placeholder="<p>支持基础 HTML 标签</p>" />
            <p class="mt-1 text-xs text-ink-faint">保存时服务端会按白名单过滤 HTML，脚本与事件属性会被移除。</p>
          </el-form-item>
          <el-form-item label="寄语引文">
            <el-input v-model="profile.quoteText" type="textarea" :rows="2" maxlength="1000" />
          </el-form-item>
          <el-form-item label="寄语署名">
            <el-input v-model="profile.quoteAuthor" maxlength="64" />
          </el-form-item>
          <el-form-item label="寄语头衔">
            <el-input v-model="profile.quoteTitle" maxlength="128" />
          </el-form-item>
          <el-form-item label="寄语配图">
            <el-input v-model="profile.quoteImage" placeholder="可粘贴文件服务地址，如 /upload/xxx.jpg" />
          </el-form-item>
          <el-form-item label="视频来源">
            <el-select v-model="profile.videoSource" clearable placeholder="未配置" class="w-full">
              <el-option label="本站视频（local）" value="local" />
              <el-option label="外部链接（external）" value="external" />
            </el-select>
          </el-form-item>
          <el-form-item label="视频地址">
            <el-input v-model="profile.videoUrl" placeholder="视频文件地址或外部播放页地址" />
          </el-form-item>
          <el-form-item label="视频封面">
            <el-input v-model="profile.videoCover" placeholder="可粘贴文件服务地址，如 /upload/xxx.jpg" />
          </el-form-item>
          <el-form-item label="服务导航模式">
            <el-radio-group v-model="profile.serviceMode">
              <el-radio value="auto">自动聚合</el-radio>
              <el-radio value="custom">自定义</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="行业导航模式">
            <el-radio-group v-model="profile.industryMode">
              <el-radio value="auto">自动聚合</el-radio>
              <el-radio value="custom">自定义</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-form>
      </div>

      <div class="page-card !mt-0 p-4">
        <div class="table-toolbar justify-between">
          <div>
            <p class="text-sm font-medium text-ink">数据条</p>
            <p class="text-xs text-ink-faint">页头下方的关键数据，按排序值升序展示</p>
          </div>
          <el-button v-hasPermi="'portal:about:stat:edit'" type="primary" @click="openStat()">新增数据条</el-button>
        </div>
        <el-table :data="stats" border stripe>
          <el-table-column prop="statValue" label="数值" width="150" />
          <el-table-column prop="statLabel" label="标签" min-width="180" />
          <el-table-column prop="sort" label="排序" width="70" />
          <el-table-column label="状态" width="80">
            <template #default="{ row }">
              <el-tag :type="row.status === '0' ? 'success' : 'danger'" size="small">
                {{ row.status === '0' ? '正常' : '停用' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="300">
            <template #default="{ row, $index }">
              <el-button v-hasPermi="'portal:about:stat:edit'" text type="primary" @click="openStat(row)">编辑</el-button>
              <el-button v-hasPermi="'portal:about:stat:edit'" text :disabled="$index === 0" @click="moveStat($index, -1)">上移</el-button>
              <el-button
                v-hasPermi="'portal:about:stat:edit'"
                text
                :disabled="$index === stats.length - 1"
                @click="moveStat($index, 1)"
              >
                下移
              </el-button>
              <el-button v-hasPermi="'portal:about:stat:edit'" text type="danger" @click="removeStat(row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="page-card !mt-0 p-4">
        <div class="table-toolbar justify-between">
          <div>
            <p class="text-sm font-medium text-ink">侧栏链接</p>
            <p class="text-xs text-ink-faint">按分组维护，排序在各自分组内生效</p>
          </div>
        </div>
        <div v-for="group in groups" :key="group.code" class="mb-4 last:mb-0">
          <div class="mb-2 flex items-center justify-between">
            <span class="text-sm font-medium text-ink">{{ group.label }}（{{ group.code }}）</span>
            <el-button v-hasPermi="'portal:about:link:edit'" type="primary" size="small" @click="openLink(undefined, group.code)">
              新增链接
            </el-button>
          </div>
          <el-table :data="linksOf(group.code)" border stripe>
            <el-table-column prop="label" label="链接文字" min-width="180" />
            <el-table-column prop="href" label="地址" min-width="180" />
            <el-table-column prop="sort" label="排序" width="70" />
            <el-table-column label="状态" width="80">
              <template #default="{ row }">
                <el-tag :type="row.status === '0' ? 'success' : 'danger'" size="small">
                  {{ row.status === '0' ? '正常' : '停用' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="300">
              <template #default="{ row, $index }">
                <el-button v-hasPermi="'portal:about:link:edit'" text type="primary" @click="openLink(row)">编辑</el-button>
                <el-button v-hasPermi="'portal:about:link:edit'" text :disabled="$index === 0" @click="moveLink(row.groupCode, $index, -1)">
                  上移
                </el-button>
                <el-button
                  v-hasPermi="'portal:about:link:edit'"
                  text
                  :disabled="$index === linksOf(row.groupCode).length - 1"
                  @click="moveLink(row.groupCode, $index, 1)"
                >
                  下移
                </el-button>
                <el-button v-hasPermi="'portal:about:link:edit'" text type="danger" @click="removeLink(row)">删除</el-button>
              </template>
            </el-table-column>
            <template #empty>
              <el-empty description="暂无链接" :image-size="56" />
            </template>
          </el-table>
        </div>
      </div>
    </div>

    <div class="page-card !mt-0 p-4">
      <p class="mb-3 text-sm font-medium text-ink">关于我们预览</p>
      <div v-loading="loading" class="rounded border border-gray-200 p-4">
        <p class="text-lg font-bold text-ink">{{ profile.pageTitle || '页面标题' }}</p>
        <p class="mt-1 text-xs text-ink-soft">{{ profile.pageSubtitle || '页面副标题' }}</p>
        <div class="mt-3 text-xs leading-6 text-ink-soft" v-html="profile.introHtml || '<p>暂无简介</p>'" />
        <div class="mt-3 grid grid-cols-2 gap-2">
          <div v-for="stat in stats" :key="stat.id" class="rounded bg-brand-soft px-2 py-1.5 text-center">
            <p class="text-base font-bold text-brand">{{ stat.statValue }}</p>
            <p class="text-[11px] text-ink-soft">{{ stat.statLabel }}</p>
          </div>
        </div>
        <div v-for="group in groups" :key="group.code" class="mt-3 border-t border-dashed border-gray-200 pt-2">
          <p class="text-xs font-semibold text-ink">{{ group.label }}</p>
          <p v-for="link in linksOf(group.code)" :key="link.id" class="mt-1 text-[11px] text-ink-soft">{{ link.label }}</p>
        </div>
      </div>
    </div>

    <el-dialog v-model="statVisible" :title="statForm.id ? '编辑数据条' : '新增数据条'" width="480px" destroy-on-close>
      <el-form ref="statFormRef" :model="statForm" :rules="statRules" label-width="90px">
        <el-form-item label="数值" prop="statValue">
          <el-input v-model="statForm.statValue" maxlength="64" placeholder="如 3,200万+" />
        </el-form-item>
        <el-form-item label="标签" prop="statLabel">
          <el-input v-model="statForm.statLabel" maxlength="64" placeholder="如 年检测批次" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="statForm.sort" :min="0" :max="9999" />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="statForm.status">
            <el-radio value="0">正常</el-radio>
            <el-radio value="1">停用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="statVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submitStat">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="linkVisible" :title="linkForm.id ? '编辑侧栏链接' : '新增侧栏链接'" width="520px" destroy-on-close>
      <el-form ref="linkFormRef" :model="linkForm" :rules="linkRules" label-width="90px">
        <el-form-item label="分组" prop="groupCode">
          <el-select v-model="linkForm.groupCode" class="w-full">
            <el-option v-for="group in groups" :key="group.code" :label="group.label" :value="group.code" />
          </el-select>
        </el-form-item>
        <el-form-item label="链接文字" prop="label">
          <el-input v-model="linkForm.label" maxlength="128" />
        </el-form-item>
        <el-form-item label="地址" prop="href">
          <el-input v-model="linkForm.href" maxlength="255" placeholder="站内路径 /xxx、http(s) 地址或 #" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="linkForm.sort" :min="0" :max="9999" />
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
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { portalAboutApi, type PortalAboutLink, type PortalAboutStat, type SortItem } from '@/api/portal'

interface ProfileForm {
  id?: number
  pageTitle: string
  pageSubtitle: string
  introHtml: string
  quoteText: string
  quoteAuthor: string
  quoteTitle: string
  quoteImage: string
  videoSource: string
  videoUrl: string
  videoCover: string
  serviceMode: string
  industryMode: string
}

interface StatForm {
  id?: number
  statValue: string
  statLabel: string
  sort: number
  status: string
}

interface LinkForm {
  id?: number
  groupCode: string
  label: string
  href: string
  sort: number
  status: string
}

const groups = [
  { code: 'explore', label: '探索更多' },
  { code: 'promise', label: '我们的承诺' }
]

const loading = ref(false)
const saving = ref(false)
const savingProfile = ref(false)
const stats = ref<PortalAboutStat[]>([])
const links = ref<PortalAboutLink[]>([])

const profile = reactive<ProfileForm>({
  pageTitle: '',
  pageSubtitle: '',
  introHtml: '',
  quoteText: '',
  quoteAuthor: '',
  quoteTitle: '',
  quoteImage: '',
  videoSource: '',
  videoUrl: '',
  videoCover: '',
  serviceMode: 'auto',
  industryMode: 'auto'
})

const statVisible = ref(false)
const statFormRef = ref()
const statForm = reactive<StatForm>({ statValue: '', statLabel: '', sort: 1, status: '0' })
const statRules = {
  statValue: [{ required: true, message: '请输入数值', trigger: 'blur' }],
  statLabel: [{ required: true, message: '请输入标签', trigger: 'blur' }]
}

const linkVisible = ref(false)
const linkFormRef = ref()
const linkForm = reactive<LinkForm>({ groupCode: 'explore', label: '', href: '', sort: 1, status: '0' })
const hrefPattern = /^(\/|https?:\/\/|#)/
const linkRules = {
  groupCode: [{ required: true, message: '请选择分组', trigger: 'change' }],
  label: [{ required: true, message: '请输入链接文字', trigger: 'blur' }],
  href: [
    {
      validator: (_rule: unknown, value: string, callback: (error?: Error) => void) => {
        if (!value || !value.trim()) {
          callback(new Error('请输入链接地址'))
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
  ]
}

function linksOf(groupCode?: string) {
  const code = groupCode || 'explore'
  return links.value.filter((link) => (link.groupCode || 'explore') === code)
}

async function load() {
  loading.value = true
  try {
    const data = await portalAboutApi.detail()
    const source = data.profile || {}
    Object.assign(profile, {
      id: source.id,
      pageTitle: source.pageTitle || '',
      pageSubtitle: source.pageSubtitle || '',
      introHtml: source.introHtml || '',
      quoteText: source.quoteText || '',
      quoteAuthor: source.quoteAuthor || '',
      quoteTitle: source.quoteTitle || '',
      quoteImage: source.quoteImage || '',
      videoSource: source.videoSource || '',
      videoUrl: source.videoUrl || '',
      videoCover: source.videoCover || '',
      serviceMode: source.serviceMode || 'auto',
      industryMode: source.industryMode || 'auto'
    })
    stats.value = data.stats || []
    links.value = data.links || []
  } finally {
    loading.value = false
  }
}

async function saveProfile() {
  savingProfile.value = true
  try {
    await portalAboutApi.saveProfile({ ...profile })
    ElMessage.success('已保存')
    await load()
  } finally {
    savingProfile.value = false
  }
}

function openStat(row?: PortalAboutStat) {
  Object.assign(statForm, {
    id: row?.id,
    statValue: row?.statValue || '',
    statLabel: row?.statLabel || '',
    sort: row?.sort ?? stats.value.length + 1,
    status: row?.status || '0'
  })
  statVisible.value = true
}

async function submitStat() {
  await statFormRef.value?.validate()
  saving.value = true
  try {
    if (statForm.id) {
      await portalAboutApi.updateStat({ ...statForm })
      ElMessage.success('已保存')
    } else {
      await portalAboutApi.createStat({ ...statForm })
      ElMessage.success('已新增')
    }
    statVisible.value = false
    await load()
  } finally {
    saving.value = false
  }
}

async function removeStat(row: PortalAboutStat) {
  await ElMessageBox.confirm(`确定删除数据条「${row.statLabel || row.id}」吗？`, '删除确认', { type: 'warning' })
  await portalAboutApi.removeStat(row.id)
  ElMessage.success('已删除')
  await load()
}

async function moveStat(index: number, delta: number) {
  await applySort('stat', stats.value, index, delta)
}

async function moveLink(groupCode: string | undefined, index: number, delta: number) {
  await applySort('link', linksOf(groupCode), index, delta)
}

async function applySort(type: 'stat' | 'link', list: Array<{ id: number }>, index: number, delta: number) {
  const target = index + delta
  if (target < 0 || target >= list.length) return
  const next = list.slice()
  const [moved] = next.splice(index, 1)
  next.splice(target, 0, moved)
  const items: SortItem[] = next.map((item, i) => ({ id: item.id, sort: i + 1 }))
  await portalAboutApi.sort(type, items)
  ElMessage.success('排序已更新')
  await load()
}

function openLink(row?: PortalAboutLink, groupCode?: string) {
  Object.assign(linkForm, {
    id: row?.id,
    groupCode: row?.groupCode || groupCode || 'explore',
    label: row?.label || '',
    href: row?.href || '',
    sort: row?.sort ?? linksOf(row?.groupCode || groupCode).length + 1,
    status: row?.status || '0'
  })
  linkVisible.value = true
}

async function submitLink() {
  await linkFormRef.value?.validate()
  saving.value = true
  try {
    if (linkForm.id) {
      await portalAboutApi.updateLink({ ...linkForm })
      ElMessage.success('已保存')
    } else {
      await portalAboutApi.createLink({ ...linkForm })
      ElMessage.success('已新增')
    }
    linkVisible.value = false
    await load()
  } finally {
    saving.value = false
  }
}

async function removeLink(row: PortalAboutLink) {
  await ElMessageBox.confirm(`确定删除链接「${row.label || row.id}」吗？`, '删除确认', { type: 'warning' })
  await portalAboutApi.removeLink(row.id)
  ElMessage.success('已删除')
  await load()
}

onMounted(load)
</script>

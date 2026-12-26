<script setup lang="ts">
/**
 * 企业服务中心-企业信息：展示并维护本企业主数据（对方 CUST 表）。
 * 统一社会信用代码与删除标记由客户系统维护，页面只读；仅企业管理员可保存。
 */
import { computed, onMounted, reactive, ref, type Component } from 'vue'
import {
  Building2,
  Landmark,
  MapPin,
  Pencil,
  Phone,
  RefreshCcw,
  Save,
  X
} from '@lucide/vue'
import {
  enterpriseOrgApi,
  type EnterpriseOrgProfile,
  type ProfileSavePayload
} from '../../api/enterprise'
import { useEnterpriseAuth } from '../../composables/useEnterpriseAuth'

type ProfileKey = keyof Omit<EnterpriseOrgProfile, 'orgId' | 'updateTime'>

interface ProfileField {
  key: ProfileKey
  label: string
  readonly?: boolean
  required?: boolean
  wide?: boolean
  placeholder?: string
}

interface ProfileSection {
  title: string
  hint: string
  icon: Component
  fields: ProfileField[]
}

const { user } = useEnterpriseAuth()

const isAdmin = computed(() => user.value?.userType === 'enterprise_admin')

const PROFILE_KEYS: ProfileKey[] = [
  'orgName',
  'creditCode',
  'enName',
  'contactName',
  'contactPhone',
  'email',
  'fax',
  'web',
  'regAddr',
  'addr',
  'pro',
  'city',
  'county',
  'zip',
  'bank',
  'account',
  'remarks'
]

const sections: ProfileSection[] = [
  {
    title: '基本信息',
    hint: '企业名称可自行维护，统一社会信用代码以客户系统为准',
    icon: Building2,
    fields: [
      { key: 'orgName', label: '企业名称', required: true, placeholder: '请输入企业名称' },
      { key: 'creditCode', label: '统一社会信用代码', readonly: true },
      { key: 'enName', label: '英文名称', placeholder: '选填' }
    ]
  },
  {
    title: '联系方式',
    hint: '用于接收业务通知与证书寄送联系',
    icon: Phone,
    fields: [
      { key: 'contactName', label: '联系人', placeholder: '选填' },
      { key: 'contactPhone', label: '联系电话', placeholder: '如 021-12345678' },
      { key: 'email', label: '邮箱', placeholder: '如 name@company.com' },
      { key: 'fax', label: '传真', placeholder: '选填' },
      { key: 'web', label: '网站', placeholder: '选填' }
    ]
  },
  {
    title: '地址信息',
    hint: '注册地址与通讯地址用于合同、报告寄送',
    icon: MapPin,
    fields: [
      { key: 'regAddr', label: '注册地址', wide: true, placeholder: '选填' },
      { key: 'addr', label: '通讯地址', wide: true, placeholder: '选填' },
      { key: 'pro', label: '省份', placeholder: '选填' },
      { key: 'city', label: '城市', placeholder: '选填' },
      { key: 'county', label: '区县', placeholder: '选填' },
      { key: 'zip', label: '邮编', placeholder: '选填' }
    ]
  },
  {
    title: '财务与其他',
    hint: '开票与结算信息，仅在业务结算时使用',
    icon: Landmark,
    fields: [
      { key: 'bank', label: '开户行', placeholder: '选填' },
      { key: 'account', label: '银行账号', placeholder: '选填' },
      { key: 'remarks', label: '备注', wide: true, placeholder: '选填' }
    ]
  }
]

const profile = ref<EnterpriseOrgProfile | null>(null)
const loading = ref(false)
const error = ref('')
const notice = ref('')
const editing = ref(false)
const saving = ref(false)

const form = reactive<Record<ProfileKey, string>>({
  orgName: '',
  creditCode: '',
  enName: '',
  contactName: '',
  contactPhone: '',
  email: '',
  fax: '',
  web: '',
  regAddr: '',
  addr: '',
  pro: '',
  city: '',
  county: '',
  zip: '',
  bank: '',
  account: '',
  remarks: ''
})

const display = computed<Record<ProfileKey, string>>(() => {
  const data = profile.value
  const result = {} as Record<ProfileKey, string>
  for (const key of PROFILE_KEYS) {
    result[key] = (data?.[key] as string | null) ?? ''
  }
  return result
})

const updateTimeText = computed(() => {
  const value = profile.value?.updateTime
  if (!value) return '暂无更新记录'
  return value.replace('T', ' ').slice(0, 19)
})

function fillForm(data: EnterpriseOrgProfile | null) {
  for (const key of PROFILE_KEYS) {
    form[key] = (data?.[key] as string | null) ?? ''
  }
}

function blankToNull(value: string) {
  const trimmed = value.trim()
  return trimmed ? trimmed : null
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    const data = await enterpriseOrgApi.getProfile()
    profile.value = data
    fillForm(data)
  } catch (err) {
    error.value = err instanceof Error ? err.message : '加载企业资料失败'
  } finally {
    loading.value = false
  }
}

function startEdit() {
  fillForm(profile.value)
  error.value = ''
  notice.value = ''
  editing.value = true
}

function cancelEdit() {
  fillForm(profile.value)
  error.value = ''
  editing.value = false
}

async function submit() {
  if (!form.orgName.trim()) {
    error.value = '请输入企业名称'
    return
  }
  const payload: ProfileSavePayload = {
    orgName: form.orgName.trim(),
    creditCode: profile.value?.creditCode ?? null,
    enName: blankToNull(form.enName),
    contactName: blankToNull(form.contactName),
    contactPhone: blankToNull(form.contactPhone),
    email: blankToNull(form.email),
    fax: blankToNull(form.fax),
    web: blankToNull(form.web),
    regAddr: blankToNull(form.regAddr),
    addr: blankToNull(form.addr),
    pro: blankToNull(form.pro),
    city: blankToNull(form.city),
    county: blankToNull(form.county),
    zip: blankToNull(form.zip),
    bank: blankToNull(form.bank),
    account: blankToNull(form.account),
    remarks: blankToNull(form.remarks)
  }
  saving.value = true
  error.value = ''
  notice.value = ''
  try {
    const data = await enterpriseOrgApi.saveProfile(payload)
    profile.value = data
    fillForm(data)
    editing.value = false
    notice.value = '企业资料已保存'
  } catch (err) {
    error.value = err instanceof Error ? err.message : '保存失败'
  } finally {
    saving.value = false
  }
}

onMounted(load)
</script>

<template>
  <div class="space-y-4">
    <section class="rounded-card border border-brand-line bg-white p-4 shadow-card sm:p-5">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 class="font-serif text-[18px] font-bold text-ink">企业信息</h1>
          <p class="mt-1 text-[10.5px] text-ink-faint">
            维护本企业的联系方式、地址与财务信息；统一社会信用代码由客户系统维护，不可修改。
          </p>
        </div>
        <div class="flex items-center gap-2">
          <button
            class="flex items-center gap-1 rounded-[3px] border border-brand-line px-3 py-1.5 text-[11px] text-ink-soft transition hover:border-brand hover:text-brand disabled:opacity-60"
            :disabled="loading || saving"
            @click="load"
          >
            <RefreshCcw :size="13" />刷新
          </button>
          <template v-if="editing">
            <button
              class="flex items-center gap-1 rounded-[3px] border border-brand-line px-3 py-1.5 text-[11px] text-ink-soft transition hover:border-brand hover:text-brand disabled:opacity-60"
              :disabled="saving"
              @click="cancelEdit"
            >
              <X :size="13" />取消
            </button>
            <button
              class="flex items-center gap-1 rounded-[3px] bg-brand px-3 py-1.5 text-[11px] font-medium text-white transition hover:bg-brand/90 disabled:opacity-60"
              :disabled="saving"
              @click="submit"
            >
              <Save :size="13" />{{ saving ? '保存中…' : '保存' }}
            </button>
          </template>
          <button
            v-else-if="isAdmin"
            class="flex items-center gap-1 rounded-[3px] bg-brand px-3 py-1.5 text-[11px] font-medium text-white transition hover:bg-brand/90 disabled:opacity-60"
            :disabled="loading || !profile"
            @click="startEdit"
          >
            <Pencil :size="13" />编辑资料
          </button>
        </div>
      </div>

      <p
        v-if="error"
        class="mt-3 rounded-[3px] border border-brand/30 bg-brand-soft px-3 py-2 text-[10.5px] text-brand"
      >
        {{ error }}
      </p>
      <p
        v-if="notice"
        class="mt-3 rounded-[3px] border border-gold/40 bg-[#FBF7F0] px-3 py-2 text-[10.5px] text-[#8A6A3B]"
      >
        {{ notice }}
      </p>
      <p v-if="!isAdmin" class="mt-3 text-[10px] text-ink-faint">
        当前账号不是企业管理员，仅可查看企业资料；如需修改，请联系企业管理员。
      </p>
    </section>

    <section
      v-if="loading && !profile"
      class="rounded-card border border-brand-line bg-white p-10 text-center text-[11px] text-ink-faint shadow-card"
    >
      正在加载企业资料…
    </section>

    <template v-else>
      <section
        v-for="section in sections"
        :key="section.title"
        class="rounded-card border border-brand-line bg-white p-5 shadow-card sm:p-6"
      >
        <div class="flex items-center gap-2">
          <component :is="section.icon" :size="15" class="text-brand" />
          <h2 class="font-serif text-[15px] font-bold text-ink">{{ section.title }}</h2>
        </div>
        <p class="mt-1 text-[10px] text-ink-faint">{{ section.hint }}</p>

        <dl class="mt-4 grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
          <div
            v-for="field in section.fields"
            :key="field.key"
            class="min-w-0"
            :class="field.wide ? 'sm:col-span-2 lg:col-span-3' : ''"
          >
            <dt class="text-[10.5px] text-ink-faint">
              {{ field.label }}
              <span v-if="field.required" class="text-brand">*</span>
            </dt>
            <template v-if="editing && !field.readonly && field.key !== 'remarks'">
              <input
                v-model="form[field.key]"
                class="mt-1 w-full rounded-[3px] border border-brand-line px-2.5 py-1.5 text-[11.5px] text-ink outline-none focus:border-brand"
                :placeholder="field.placeholder || ''"
              />
            </template>
            <template v-else-if="editing && field.key === 'remarks'">
              <textarea
                v-model="form[field.key]"
                rows="3"
                class="mt-1 w-full rounded-[3px] border border-brand-line px-2.5 py-1.5 text-[11.5px] text-ink outline-none focus:border-brand"
                :placeholder="field.placeholder || ''"
              />
            </template>
            <dd
              v-else
              class="mt-1 break-all border-b border-dashed border-brand-line/60 pb-1 text-[11.5px]"
              :class="field.readonly ? 'text-ink-soft' : 'text-ink'"
            >
              {{ display[field.key] || '—' }}
            </dd>
          </div>
        </dl>
      </section>
    </template>

    <p class="px-1 text-[10px] text-ink-faint">
      最近更新时间：{{ updateTimeText }}
    </p>
  </div>
</template>

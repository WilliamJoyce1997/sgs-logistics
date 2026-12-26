<script setup lang="ts">
import { ref, computed } from 'vue'
import { User, FileCheck, MapPin, Mail, Phone, MessageSquare, Send, CheckCircle2, Building2 } from '@lucide/vue'
import { useAuth } from '../../composables/useAuth'

const { user } = useAuth()

type AccountTab = 'profile' | 'qualification' | 'address' | 'message'
const activeTab = ref<AccountTab>('profile')

const tabOptions: { key: AccountTab; label: string; icon: any }[] = [
  { key: 'profile', label: '单位资料', icon: Building2 },
  { key: 'qualification', label: '资质管理', icon: FileCheck },
  { key: 'address', label: '地址与联系人', icon: MapPin },
  { key: 'message', label: '消息中心', icon: MessageSquare }
]

const profile = ref({
  account: user.value?.name ?? 'zhangsan',
  accountType: '企业会员',
  name: user.value?.company ?? '红河州某某检测有限公司',
  creditCode: '915325XXXXXXXXXX',
  contact: user.value?.name ?? '张经理',
  phone: user.value?.phone ?? '138****8888',
  email: user.value?.email ?? 'contact@company.com',
  address: '云南省红河州蒙自市工业园区 88 号'
})
const saved = ref(false)
function saveProfile() {
  saved.value = true
  window.setTimeout(() => { saved.value = false }, 2500)
}

const qualifications = [
  { name: '营业执照', no: '915325XXXXXXXXXX', issueDate: '2020-06-15', expireDate: '长期', status: '有效', type: '企业资质' },
  { name: '检验检测机构资质认定证书', no: 'CMA202425XXXX', issueDate: '2024-01-20', expireDate: '2027-01-19', status: '有效', type: '检测资质' },
  { name: 'ISO 9001 质量管理体系认证', no: 'CNCA-2024-FSMS-XXXX', issueDate: '2024-03-10', expireDate: '2027-03-09', status: '有效', type: '管理体系' }
]

const addresses = [
  { id: 1, label: '注册地址', contact: '张经理', phone: '138****8888', address: '云南省红河州蒙自市工业园区 88 号', default: true },
  { id: 2, label: '实际经营地址', contact: '李主管', phone: '139****6666', address: '云南省红河州蒙自市科技园 A 栋 3 楼', default: false },
  { id: 3, label: '样品送检地址', contact: '王专员', phone: '137****7777', address: '云南省红河州蒙自市红河大道 123 号', default: false }
]

const messages = [
  { title: '特种设备检验临期预警', detail: '1 号客梯（DT-MZ-001）下次检验日期已超期 33 天', channel: '短信', unread: true, time: '2 小时前' },
  { title: '计量器具超期提醒', detail: '恒温恒湿箱（JL-MZ-103）已超期 48 天未检定', channel: '短信', unread: true, time: '5 小时前' },
  { title: '检测完成通知', detail: '委托单 HHJCY20261028002 报告已签发，可在线下载', channel: '微信', unread: false, time: '昨天' },
  { title: '会员活动邀请', detail: '诚挚邀请您参加 11 月质量安全管理研讨会', channel: '邮件', unread: false, time: '2 天前' }
]

const unreadCount = computed(() => messages.filter((m) => m.unread).length)
</script>

<template>
  <section class="space-y-3">
    <!-- 顶部入口 -->
    <section class="border border-[#E7E3DE] bg-white">
      <header class="flex items-center gap-2 border-b border-[#EDE9E4] px-4 py-3">
        <span class="h-3.5 w-[3px] bg-brand" />
        <p class="font-serif text-[14px] font-bold text-brand">账号与资料</p>
        <span class="ml-auto text-[10px] text-ink-faint">统一管理企业身份、资质与沟通方式</span>
      </header>
      <div class="flex flex-wrap items-center gap-1 p-3">
        <button
          v-for="tab in tabOptions"
          :key="tab.key"
          class="flex items-center gap-1.5 rounded-[2px] px-4 py-2 text-[11px] transition"
          :class="activeTab === tab.key ? 'bg-brand text-white' : 'text-ink-soft hover:bg-brand-soft hover:text-brand'"
          @click="activeTab = tab.key"
        >
          <component :is="tab.icon" :size="12" />
          {{ tab.label }}
          <span v-if="tab.key === 'message' && unreadCount" class="ml-1 rounded-full bg-white/20 px-1.5 text-[9px]">{{ unreadCount }}</span>
        </button>
      </div>
    </section>

    <!-- 单位资料 -->
    <section v-if="activeTab === 'profile'" class="border border-[#E7E3DE] bg-white">
      <header class="flex items-center justify-between gap-2 border-b border-[#EDE9E4] px-5 py-3">
        <p class="flex items-center gap-2 font-serif text-[14px] font-bold text-brand"><span class="h-3.5 w-[3px] bg-brand" />单位基本信息</p>
        <span v-if="saved" class="flex items-center gap-1 text-[10px] text-green-700"><CheckCircle2 :size="12" />已保存</span>
      </header>
      <form class="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3" @submit.prevent="saveProfile">
        <label class="block">
          <span class="mb-1.5 block text-[10px] text-ink-faint">登录账号</span>
          <div class="flex items-center gap-2 border border-[#E7E3DE] px-2 bg-[#FAFAFA]">
            <User :size="13" class="text-ink-faint" />
            <input v-model="profile.account" type="text" disabled class="h-9 w-full border-0 bg-transparent text-[11.5px] text-ink-soft outline-none" />
          </div>
          <p class="mt-1 text-[9px] text-ink-faint">账号不可修改</p>
        </label>
        <label class="block">
          <span class="mb-1.5 block text-[10px] text-ink-faint">账号类型</span>
          <input v-model="profile.accountType" type="text" disabled class="h-9 w-full border border-[#E7E3DE] bg-[#FAFAFA] px-3 text-[11.5px] text-ink-soft outline-none" />
        </label>
        <label class="block">
          <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>单位全称</span>
          <input v-model="profile.name" type="text" class="h-9 w-full border border-[#E7E3DE] px-3 text-[11.5px] outline-none focus:border-brand/50" />
        </label>
        <label class="block">
          <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>统一社会信用代码</span>
          <input v-model="profile.creditCode" type="text" class="h-9 w-full border border-[#E7E3DE] px-3 text-[11.5px] outline-none focus:border-brand/50" />
        </label>
        <label class="block">
          <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>联系人</span>
          <input v-model="profile.contact" type="text" class="h-9 w-full border border-[#E7E3DE] px-3 text-[11.5px] outline-none focus:border-brand/50" />
        </label>
        <label class="block">
          <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>联系电话</span>
          <div class="flex items-center gap-2 border border-[#E7E3DE] px-2">
            <Phone :size="13" class="text-ink-faint" />
            <input v-model="profile.phone" type="tel" class="h-9 w-full border-0 bg-transparent text-[11.5px] outline-none focus:border-brand/50" />
          </div>
        </label>
        <label class="block">
          <span class="mb-1.5 text-[11px] text-ink">电子邮箱</span>
          <div class="flex items-center gap-2 border border-[#E7E3DE] px-2">
            <Mail :size="13" class="text-ink-faint" />
            <input v-model="profile.email" type="email" class="h-9 w-full border-0 bg-transparent text-[11.5px] outline-none focus:border-brand/50" />
          </div>
        </label>
        <label class="block sm:col-span-2 lg:col-span-3">
          <span class="mb-1.5 text-[11px] text-ink">注册地址</span>
          <div class="flex items-center gap-2 border border-[#E7E3DE] px-2">
            <MapPin :size="13" class="text-ink-faint shrink-0" />
            <input v-model="profile.address" type="text" class="h-9 w-full border-0 bg-transparent text-[11.5px] outline-none focus:border-brand/50" />
          </div>
        </label>
        <div class="flex items-center gap-3 pt-1 sm:col-span-2 lg:col-span-3">
          <button type="submit" class="flex items-center gap-1.5 bg-brand px-5 py-2 text-[12px] font-semibold text-white transition hover:bg-brand-dark"><Send :size="12" />保存资料</button>
          <button type="button" class="text-[10.5px] text-brand hover:underline">修改登录密码</button>
          <span class="ml-auto text-[9.5px] text-ink-faint">企业会员如需变更企业主体或开票信息，请联系 400-0303-111</span>
        </div>
      </form>
    </section>

    <!-- 资质管理 -->
    <section v-else-if="activeTab === 'qualification'" class="border border-[#E7E3DE] bg-white">
      <header class="flex items-center justify-between gap-2 border-b border-[#EDE9E4] px-5 py-3">
        <p class="flex items-center gap-2 font-serif text-[14px] font-bold text-brand"><span class="h-3.5 w-[3px] bg-brand" />资质文件管理</p>
        <button class="flex items-center gap-1.5 bg-brand px-3 py-1.5 text-[11px] text-white transition hover:bg-brand-dark">+ 新增资质</button>
      </header>
      <div class="overflow-hidden">
        <div class="hidden grid-cols-[minmax(160px,1.3fr)_110px_110px_110px_110px_100px] gap-3 bg-[#FAFAFA] px-5 py-2 text-[10.5px] text-ink-faint md:grid">
          <span>资质名称</span><span>类型</span><span>编号</span><span>发证日期</span><span>有效期</span><span class="text-center">状态</span>
        </div>
        <div
          v-for="q in qualifications"
          :key="q.name"
          class="grid grid-cols-1 gap-1.5 border-t border-[#F0EDE9] px-5 py-3 md:grid-cols-[minmax(160px,1.3fr)_110px_110px_110px_110px_100px] md:items-center md:gap-3"
        >
          <span class="text-[11.5px] text-ink font-medium">{{ q.name }}</span>
          <span class="text-[10.5px] text-ink-soft">{{ q.type }}</span>
          <span class="font-serif text-[10.5px] text-ink-faint">{{ q.no }}</span>
          <span class="text-[10.5px] text-ink-faint">{{ q.issueDate }}</span>
          <span class="text-[10.5px] text-green-700">{{ q.expireDate }}</span>
          <span class="text-center"><span class="inline-flex border border-green-600/40 bg-green-50 px-1.5 py-0.5 text-[9px] text-green-700">{{ q.status }}</span></span>
        </div>
      </div>
    </section>

    <!-- 地址与联系人 -->
    <section v-else-if="activeTab === 'address'" class="border border-[#E7E3DE] bg-white">
      <header class="flex items-center justify-between gap-2 border-b border-[#EDE9E4] px-5 py-3">
        <p class="flex items-center gap-2 font-serif text-[14px] font-bold text-brand"><span class="h-3.5 w-[3px] bg-brand" />地址与联系人</p>
        <button class="flex items-center gap-1.5 bg-brand px-3 py-1.5 text-[11px] text-white transition hover:bg-brand-dark">+ 新增地址</button>
      </header>
      <div
        v-for="addr in addresses"
        :key="addr.id"
        class="border-b border-[#F0EDE9] px-5 py-4 last:border-b-0"
      >
        <div class="flex flex-wrap items-start justify-between gap-2">
          <div class="min-w-0">
            <div class="flex items-center gap-2">
              <span class="text-[11.5px] font-medium text-ink">{{ addr.label }}</span>
              <span v-if="addr.default" class="rounded-sm border border-brand/30 bg-brand-soft/40 px-1.5 py-0.5 text-[9px] text-brand">默认</span>
            </div>
            <p class="mt-1 text-[11px] text-ink-soft">{{ addr.contact }} · {{ addr.phone }}</p>
            <p class="mt-0.5 text-[10px] text-ink-faint">{{ addr.address }}</p>
          </div>
          <div class="flex items-center gap-2">
            <button class="text-[10px] text-brand hover:underline">编辑</button>
            <span class="h-3 w-px bg-[#E7E3DE]" />
            <button v-if="!addr.default" class="text-[10px] text-ink-faint hover:text-brand">删除</button>
          </div>
        </div>
      </div>
    </section>

    <!-- 消息中心 -->
    <section v-else-if="activeTab === 'message'" class="border border-[#E7E3DE] bg-white">
      <header class="flex items-center gap-2 border-b border-[#EDE9E4] px-5 py-3">
        <p class="flex items-center gap-2 font-serif text-[14px] font-bold text-brand"><span class="h-3.5 w-[3px] bg-brand" />消息通知</p>
        <span class="ml-auto text-[10px] text-ink-faint">{{ unreadCount }} 条未读 · 共 {{ messages.length }} 条</span>
      </header>
      <div
        v-for="msg in messages"
        :key="msg.title + msg.time"
        class="flex items-start gap-3 border-b border-[#F0EDE9] px-5 py-3.5 last:border-b-0"
      >
        <span class="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" :class="msg.unread ? 'bg-brand' : 'bg-[#C9C4BF]'" />
        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-2">
            <p class="text-[11.5px] font-medium text-ink">{{ msg.title }}</p>
            <span class="rounded-sm bg-[#FBF3E4] px-1.5 py-0.5 text-[9px] text-[#9A7A3A]">{{ msg.channel }}</span>
          </div>
          <p class="mt-1 text-[10.5px] leading-5 text-ink-soft">{{ msg.detail }}</p>
        </div>
        <span class="shrink-0 text-[9.5px] text-ink-faint">{{ msg.time }}</span>
      </div>
    </section>
  </section>
</template>

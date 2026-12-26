<script setup lang="ts">
import { ref } from 'vue'
import { Building2, FileCheck, User, Phone, MapPin, Send, CheckCircle2 } from '@lucide/vue'
import { useAuth } from '../../composables/useAuth'

const { user } = useAuth()

const props = defineProps<{
  title: string
  subtitle: string
  tabs: string[]
  activeTab?: string
  sections: { label: string; items: { name: string }[] }[]
  certs: { name: string; no: string; issueDate: string; expireDate: string; status: string }[]
  extraInfo?: { label: string; value: string }[]
}>()

const activeTab = ref(props.activeTab || props.tabs[0])

// 单位信息表单
const unitInfo = ref({
  type: '企业',
  name: user.value?.company ?? '红河州某某有限公司',
  creditCode: '915325XXXXXXXXXX',
  contact: user.value?.name ?? '张经理',
  phone: user.value?.phone ?? '138****8888',
  email: user.value?.email ?? 'contact@company.com',
  address: '云南省红河州蒙自市工业园区 88 号'
})
const saved = ref(false)
function saveInfo() {
  saved.value = true
  window.setTimeout(() => { saved.value = false }, 2500)
}
</script>

<template>
  <div class="space-y-3">
    <!-- 页面标题栏 -->
    <section class="border border-[#E7E3DE] bg-white">
      <header class="border-b border-[#EDE9E4] px-5 py-4">
        <h2 class="font-serif text-[16px] font-bold text-ink">{{ title }}</h2>
        <p class="mt-1 text-[11px] text-ink-faint">{{ subtitle }}</p>
      </header>

      <!-- 标签页 -->
      <div class="flex flex-wrap items-center gap-1 border-b border-[#EDE9E4] px-5 py-2">
        <button
          v-for="tab in tabs"
          :key="tab"
          class="rounded-[2px] px-3 py-1.5 text-[11px] transition"
          :class="activeTab === tab ? 'bg-brand text-white' : 'text-ink-soft hover:bg-brand-soft hover:text-brand'"
          @click="activeTab = tab"
        >
          {{ tab }}
        </button>
      </div>

      <!-- 功能入口 -->
      <div class="grid grid-cols-3 gap-2 p-4 sm:grid-cols-5 xl:grid-cols-6">
        <div
          v-for="section in sections"
          :key="section.label"
          class="border border-[#ECE9E4] p-3 transition hover:border-brand/40 hover:bg-brand-soft/30"
        >
          <Building2 :size="16" class="text-brand" />
          <p class="mt-2 text-[11px] font-medium text-ink">{{ section.label }}</p>
          <div class="mt-1 space-y-0.5">
            <p v-for="item in section.items" :key="item.name" class="text-[9px] text-ink-faint">{{ item.name }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 单位基础信息 -->
    <section class="border border-[#E7E3DE] bg-white">
      <header class="flex items-center justify-between gap-2 border-b border-[#EDE9E4] px-5 py-3">
        <p class="flex items-center gap-2 font-serif text-[14px] font-bold text-brand">
          <span class="h-3.5 w-[3px] bg-brand" />单位基础信息
        </p>
        <span v-if="saved" class="flex items-center gap-1 text-[10px] text-green-700"><CheckCircle2 :size="12" />已保存</span>
      </header>

      <form class="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3" @submit.prevent="saveInfo">
        <label class="block">
          <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>单位类型</span>
          <select v-model="unitInfo.type" class="h-9 w-full border border-[#E7E3DE] bg-white px-2 text-[11.5px] outline-none focus:border-brand/50">
            <option>企业</option><option>事业单位</option><option>政府机关</option><option>个体工商户</option>
          </select>
        </label>
        <label class="block">
          <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>单位全称</span>
          <input v-model="unitInfo.name" type="text" class="h-9 w-full border border-[#E7E3DE] px-3 text-[11.5px] outline-none focus:border-brand/50" />
        </label>
        <label class="block">
          <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>统一社会信用代码</span>
          <input v-model="unitInfo.creditCode" type="text" class="h-9 w-full border border-[#E7E3DE] px-3 text-[11.5px] outline-none focus:border-brand/50" />
        </label>
        <label class="block">
          <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>联系人</span>
          <div class="flex items-center gap-2 border border-[#E7E3DE] px-2">
            <User :size="13" class="text-ink-faint" />
            <input v-model="unitInfo.contact" type="text" class="h-9 w-full border-0 bg-transparent text-[11.5px] outline-none" />
          </div>
        </label>
        <label class="block">
          <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>联系电话</span>
          <div class="flex items-center gap-2 border border-[#E7E3DE] px-2">
            <Phone :size="13" class="text-ink-faint" />
            <input v-model="unitInfo.phone" type="tel" class="h-9 w-full border-0 bg-transparent text-[11.5px] outline-none" />
          </div>
        </label>
        <label class="block">
          <span class="mb-1.5 text-[11px] text-ink">电子邮箱</span>
          <input v-model="unitInfo.email" type="email" class="h-9 w-full border border-[#E7E3DE] px-3 text-[11.5px] outline-none focus:border-brand/50" />
        </label>
        <label class="block sm:col-span-2 lg:col-span-3">
          <span class="mb-1.5 text-[11px] text-ink">注册地址</span>
          <div class="flex items-center gap-2 border border-[#E7E3DE] px-2">
            <MapPin :size="13" class="text-ink-faint shrink-0" />
            <input v-model="unitInfo.address" type="text" class="h-9 w-full border-0 bg-transparent text-[11.5px] outline-none" />
          </div>
        </label>

        <template v-if="extraInfo">
          <div v-for="extra in extraInfo" :key="extra.label" class="block">
            <span class="mb-1.5 text-[11px] text-ink-faint">{{ extra.label }}</span>
            <p class="text-[11.5px] text-ink">{{ extra.value }}</p>
          </div>
        </template>

        <div class="flex items-center gap-3 pt-1 sm:col-span-2 lg:col-span-3">
          <button type="submit" class="flex items-center gap-1.5 bg-brand px-5 py-2 text-[12px] font-semibold text-white transition hover:bg-brand-dark"><Send :size="12" />保存资料</button>
          <button type="button" class="text-[10.5px] text-brand hover:underline">修改登录密码</button>
        </div>
      </form>
    </section>

    <!-- 单位资质文件 -->
    <section class="border border-[#E7E3DE] bg-white">
      <header class="flex items-center gap-2 border-b border-[#EDE9E4] px-5 py-3">
        <FileCheck :size="14" class="text-brand" />
        <p class="font-serif text-[14px] font-bold text-brand">单位资质文件</p>
        <span class="ml-auto text-[10px] text-ink-faint">共 {{ props.certs.length }} 份</span>
      </header>
      <div class="overflow-hidden">
        <div class="hidden grid-cols-[minmax(180px,1.3fr)_130px_110px_110px_80px] gap-3 bg-[#FAFAFA] px-5 py-2 text-[10.5px] text-ink-faint md:grid">
          <span>资质名称</span><span>编号</span><span>发证日期</span><span>有效期</span><span class="text-center">操作</span>
        </div>
        <div
          v-for="c in props.certs"
          :key="c.name"
          class="grid grid-cols-1 gap-1.5 border-t border-[#F0EDE9] px-5 py-3 md:grid-cols-[minmax(180px,1.3fr)_130px_110px_110px_80px] md:items-center md:gap-3"
        >
          <div class="flex items-center gap-2">
            <span
              class="rounded-sm border px-1.5 py-0.5 text-[9px]"
              :class="c.status === '有效' ? 'border-green-600/40 bg-green-50 text-green-700' : 'border-brand/30 bg-brand-soft/40 text-brand'"
            >
              {{ c.status }}
            </span>
            <span class="text-[11.5px] text-ink">{{ c.name }}</span>
          </div>
          <span class="font-serif text-[10.5px] text-ink-faint">{{ c.no }}</span>
          <span class="text-[10.5px] text-ink-faint">{{ c.issueDate }}</span>
          <span class="text-[10.5px]" :class="c.status === '有效' ? 'text-green-700' : 'text-brand'">{{ c.expireDate }}</span>
          <span class="text-center"><button class="text-[10px] text-brand hover:underline">查看</button></span>
        </div>
      </div>
    </section>
  </div>
</template>

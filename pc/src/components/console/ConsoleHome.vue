<script setup lang="ts">
import { computed } from 'vue'
import {
  ArrowRight,
  Calculator,
  ShoppingCart,
  FileSearch,
  GraduationCap,
  MessageSquare,
  ClipboardCheck,
  CalendarCheck,
  CalendarClock,
  Boxes,
  Wrench,
  Ruler,
  ShieldCheck,
  RefreshCcw,
  Building2,
  Gift,
  AlertTriangle,
  CheckCircle2,
  UserRound
} from '@lucide/vue'
import { useRouter } from 'vue-router'
import { maskPhone, useAuth } from '../../composables/useAuth'

const router = useRouter()
const { user } = useAuth()

const isEnterprise = computed(() => Boolean(user.value?.company || user.value?.orgId))
const memberTitle = computed(() => (isEnterprise.value ? '企业信息' : '个人信息'))
const memberFields = computed(() => {
  const current = user.value
  if (!current) return []
  const fields = [
    { label: isEnterprise.value ? '单位全称' : '姓名', value: (isEnterprise.value ? current.company : current.name) || '未填写' }
  ]
  if (isEnterprise.value) {
    fields.push({ label: '统一社会信用代码', value: current.creditCode || '未填写' })
    fields.push({ label: '联系人', value: current.name || '未填写' })
  }
  fields.push({ label: '手机号', value: current.phone ? maskPhone(current.phone) : '未填写' })
  fields.push({ label: '电子邮箱', value: current.email || '未填写' })
  fields.push({ label: '会员类型', value: current.level || '会员' })
  return fields
})

const emit = defineEmits<{
  (e: 'navigate', key: string): void
  (e: 'navigateAppointment', type: 'send' | 'site'): void
}>()

const stats = [
  { label: '在办业务', value: 4, unit: '单', note: '累计 28 笔', color: 'text-brand' },
  { label: '待缴费', value: 1, unit: '单', note: '请及时完成缴费', color: 'text-gold' },
  { label: '设备到期预警', value: 5, unit: '台', note: '其中超期 5 台', color: 'text-[#E53935]' },
  { label: '未读消息', value: 3, unit: '条', note: '短信/微信/邮件推送', color: 'text-[#2E7D32]' }
]

const quickActions = [
  { label: '价格查询', icon: Calculator, action: () => router.push('/quote') },
  { label: '检测下单', icon: ShoppingCart, action: () => router.push('/mall') },
  { label: '业务查询', icon: FileSearch, action: () => emit('navigate', 'query') },
  { label: '网上报检', icon: ClipboardCheck, action: () => router.push('/quote') },
  { label: '预约送检', icon: CalendarCheck, action: () => emit('navigateAppointment', 'send') },
  { label: '预约现场', icon: CalendarClock, action: () => emit('navigateAppointment', 'site') },
  { label: '设备台账', icon: Boxes, action: () => emit('navigate', 'device') },
  { label: '培训报名', icon: GraduationCap, action: () => router.push('/courses') },
  { label: '电梯维保', icon: Wrench, action: () => emit('navigate', 'lift') },
  { label: '计量器具', icon: Ruler, action: () => emit('navigate', 'meter') },
  { label: '特种设备', icon: ShieldCheck, action: () => emit('navigate', 'special') },
  { label: '设备全生命周期', icon: RefreshCcw, action: () => emit('navigate', 'lifecycle') },
  { label: '质检相关单位', icon: Building2, action: () => emit('navigate', 'qc') },
  { label: '增值服务', icon: Gift, action: () => emit('navigate', 'valueadd') },
  { label: '投诉建议', icon: MessageSquare, action: () => router.push('/about') },
  { label: '工作桌面', icon: CheckCircle2, action: () => emit('navigate', 'home') }
]

const appointments = [
  { type: '预约送检', time: '2026-11-08 09:00-10:00', subject: '乳制品、饮料', count: 8, status: '已预约' },
  { type: '预约现场', time: '2026-11-12 14:00-16:00', subject: '锅炉现场检验', count: 1, status: '已预约' },
  { type: '预约送检', time: '2026-11-15 10:00-11:00', subject: '纺织面料', count: 3, status: '已预约' }
]

const overdueDevices = [
  { name: '恒温恒湿箱', code: 'JL-MZ-103', due: '2026-09-19', overdue: 48 },
  { name: '电子天平', code: 'JL-MZ-101', due: '2026-09-27', overdue: 40 },
  { name: '1 号客梯', code: 'DT-MZ-001', due: '2026-10-04', overdue: 33 },
  { name: '蒸汽锅炉 1 号', code: 'GL-MZ-001', due: '2026-10-17', overdue: 20 },
  { name: '数字压力表', code: 'JL-MZ-102', due: '2026-11-01', overdue: 3 }
]

const notices = [
  { title: '特种设备检验临期预警', detail: '1 号客梯（DT-MZ-001）下次检验日期已超期 33 天，请尽快网上报检。', channel: '短信', unread: true },
  { title: '计量器具超期提醒', detail: '恒温恒湿箱（JL-MZ-103）已超期 48 天未检定，请立即安排送检。', channel: '短信', unread: true },
  { title: '检测完成通知', detail: '委托单 HHJCY20261028002 报告已签发，可在线下载。', channel: '微信', unread: false },
  { title: '样品异常提醒', detail: '委托单 HHJCY20261105003 样品数量与委托不符，已暂停检测，请联系业务大厅。', channel: '微信', unread: true }
]

const inProgressOrders = [
  { no: 'HHJCY20261108001', product: '纺织服装国标检测', status: '检测中', progress: 65, date: '2026-11-08' },
  { no: 'HHJCY20261105002', product: 'PFAS 全氟化合物测试', status: '待付款', progress: 0, date: '2026-11-05' },
  { no: 'HHJCY20261101003', product: '现场检验服务 · 装船前检验', status: '受理中', progress: 15, date: '2026-11-01' },
  { no: 'HHJCY20261028004', product: '食品微生物检测', status: '已完成', progress: 100, date: '2026-10-28' }
]

const planItems = [
  { title: '锅炉定期检验计划', device: '蒸汽锅炉 1 号', dueDate: '2026-11-20', status: '待执行' },
  { title: '电梯定期检验计划', device: '1 号客梯', dueDate: '2026-11-25', status: '待执行' },
  { title: '计量器具检定计划', device: '数字压力表', dueDate: '2026-11-15', status: '待执行' },
  { title: '年度体系审核', device: '质量管理体系', dueDate: '2026-12-10', status: '规划中' }
]

const unreadNoticeCount = computed(() => notices.filter((n) => n.unread).length)
</script>

<template>
  <div class="space-y-3">
    <!-- 会员信息 -->
    <section class="border border-[#E7E3DE] bg-white">
      <header class="flex items-center gap-2 border-b border-[#EDE9E4] px-4 py-3">
        <span class="h-4 w-[3px] bg-brand" />
        <h2 class="font-serif text-[14px] font-bold tracking-wide text-brand">{{ memberTitle }}</h2>
        <span class="ml-auto flex items-center gap-1.5 border border-brand/25 bg-brand-soft/40 px-2 py-0.5 text-[9.5px] text-brand">
          <Building2 v-if="isEnterprise" :size="11" />
          <UserRound v-else :size="11" />
          {{ user?.level ?? '会员' }}
        </span>
      </header>
      <dl class="grid grid-cols-1 gap-x-6 gap-y-3 px-4 py-4 sm:grid-cols-2 xl:grid-cols-3">
        <div v-for="field in memberFields" :key="field.label" class="min-w-0">
          <dt class="text-[10px] text-ink-faint">{{ field.label }}</dt>
          <dd class="mt-1 truncate text-[12px] text-ink" :title="String(field.value)">{{ field.value }}</dd>
        </div>
      </dl>
    </section>

    <!-- 统计卡片 -->
    <div class="grid grid-cols-2 gap-2 xl:grid-cols-4">
      <div
        v-for="stat in stats"
        :key="stat.label"
        class="relative border border-[#E7E3DE] bg-white px-4 py-3"
      >
        <span class="absolute inset-y-0 left-0 w-[2px] bg-gold/70" />
        <p class="text-[11px] text-ink-soft">{{ stat.label }}</p>
        <p class="mt-1.5 flex items-baseline gap-1 leading-none">
          <span class="font-serif text-[22px] font-bold" :class="stat.color">{{ stat.value }}</span>
          <span class="text-[11px] text-ink-soft">{{ stat.unit }}</span>
        </p>
        <p class="mt-1.5 text-[10px] text-ink-faint">{{ stat.note }}</p>
      </div>
    </div>

    <!-- 快捷办理 -->
    <section class="border border-[#E7E3DE] bg-white">
      <header class="flex items-center gap-2 border-b border-[#EDE9E4] px-4 py-3">
        <span class="h-4 w-[3px] bg-brand" />
        <h2 class="font-serif text-[14px] font-bold tracking-wide text-brand">快捷办理</h2>
      </header>
      <div class="grid grid-cols-2 gap-2 p-3 sm:grid-cols-4 xl:grid-cols-8">
        <button
          v-for="action in quickActions"
          :key="action.label"
          class="flex flex-col items-center gap-1.5 border border-[#ECE9E4] px-2 py-3 transition hover:border-brand/40 hover:bg-brand-soft/50"
          @click="action.action()"
        >
          <span class="flex h-8 w-8 items-center justify-center rounded-[2px] bg-[#FBEDED] text-brand">
            <component :is="action.icon" :size="15" />
          </span>
          <span class="text-[11px] text-ink">{{ action.label }}</span>
        </button>
      </div>
    </section>

    <!-- 我的预约 + 预约信用 -->
    <div class="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
      <section class="border border-[#E7E3DE] bg-white">
        <header class="flex items-center justify-between gap-2 border-b border-[#EDE9E4] px-4 py-3">
          <p class="flex items-center gap-2 font-serif text-[14px] font-bold text-brand">
            <span class="h-3.5 w-[3px] bg-brand" />我的预约
          </p>
          <button
            class="flex items-center gap-1 text-[10.5px] text-brand transition hover:gap-1.5"
            @click="emit('navigate', 'appointment')"
          >
            查看全部 <ArrowRight :size="12" />
          </button>
        </header>
        <div
          v-for="item in appointments"
          :key="item.time + item.subject"
          class="flex items-center gap-3 border-b border-[#F0EDE9] px-4 py-3 last:border-b-0"
        >
          <span
            class="shrink-0 border px-1.5 py-0.5 text-[9.5px]"
            :class="item.type === '预约现场' ? 'border-gold/60 bg-[#FBF3E2] text-[#8B6A32]' : 'border-brand/30 bg-brand-soft/40 text-brand'"
          >
            {{ item.type }}
          </span>
          <p class="min-w-0 flex-1 truncate text-[11.5px] text-ink">
            <span class="font-serif">{{ item.time }}</span>
            <span class="ml-2 text-ink-soft">{{ item.subject }} × {{ item.count }}</span>
          </p>
          <span class="shrink-0 text-[10.5px] text-brand">{{ item.status }}</span>
        </div>
      </section>

      <section class="border border-[#E7E3DE] bg-white">
        <header class="flex items-center justify-between gap-2 border-b border-[#EDE9E4] px-4 py-3">
          <p class="flex items-center gap-2 font-serif text-[14px] font-bold text-brand">
            <span class="h-3.5 w-[3px] bg-brand" />预约信用
          </p>
          <span class="border border-green-600/40 px-2 py-0.5 text-[9.5px] text-green-700">信用正常</span>
        </header>
        <div class="px-4 py-4">
          <p class="flex items-baseline gap-1.5">
            <span class="font-serif text-[26px] font-bold leading-none text-brand">0</span>
            <span class="text-[11.5px] text-ink-soft">次爽约记录 / 上限 3 次</span>
          </p>
          <div class="mt-3 h-1.5 w-full rounded-full bg-[#EFEBE7]" />
          <p class="mt-3 text-[10px] leading-5 text-ink-faint">
            预约后请按时到场，如需变更请在预约日期前 1 个工作日 17:00 前取消。
          </p>
        </div>
      </section>
    </div>

    <!-- 到期预警 + 消息通知 -->
    <div class="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
      <section class="border border-[#E7E3DE] bg-white">
        <header class="flex items-center justify-between gap-2 border-b border-[#EDE9E4] px-4 py-3">
          <p class="flex items-center gap-2 font-serif text-[14px] font-bold text-brand">
            <span class="h-3.5 w-[3px] bg-brand" />到期与超期预警
          </p>
          <button
            class="flex items-center gap-1 text-[10.5px] text-brand transition hover:gap-1.5"
            @click="emit('navigate', 'device')"
          >
            设备管理 <ArrowRight :size="12" />
          </button>
        </header>
        <div
          v-for="device in overdueDevices"
          :key="device.code"
          class="flex items-center gap-3 border-b border-[#F0EDE9] px-4 py-3 last:border-b-0"
        >
          <span class="shrink-0 border border-brand/30 bg-brand-soft/40 px-1.5 py-0.5 text-[9.5px] text-brand">已超期</span>
          <p class="min-w-0 flex-1 truncate text-[11.5px] text-ink">
            {{ device.name }}
            <span class="ml-1 text-[10px] text-ink-faint">{{ device.code }}</span>
          </p>
          <span class="shrink-0 text-[10.5px] text-ink-soft">
            {{ device.due }}
            <span class="text-brand">（超 {{ device.overdue }} 天）</span>
          </span>
        </div>
      </section>

      <section class="border border-[#E7E3DE] bg-white">
        <header class="flex items-center justify-between gap-2 border-b border-[#EDE9E4] px-4 py-3">
          <p class="flex items-center gap-2 font-serif text-[14px] font-bold text-brand">
            <span class="h-3.5 w-[3px] bg-brand" />消息通知
          </p>
          <span class="border border-[#E7E3DE] px-1.5 py-0.5 text-[9.5px] text-ink-faint">{{ unreadNoticeCount }} 条未读</span>
        </header>
        <div
          v-for="notice in notices"
          :key="notice.title"
          class="border-b border-[#F0EDE9] px-4 py-3 last:border-b-0"
        >
          <div class="flex items-start gap-2">
            <span
              class="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
              :class="notice.unread ? 'bg-brand' : 'bg-[#C9C4BF]'"
            />
            <div class="min-w-0 flex-1">
              <p class="text-[11.5px] font-medium text-ink">{{ notice.title }}</p>
              <p class="mt-1 text-[10px] leading-5 text-ink-soft">{{ notice.detail }}</p>
            </div>
            <span class="shrink-0 rounded-[2px] bg-[#FBF3E4] px-1.5 py-0.5 text-[9.5px] text-[#9A7A3A]">{{ notice.channel }}</span>
          </div>
        </div>
      </section>
    </div>

    <!-- 在办业务 + 计划接收 -->
    <div class="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
      <section class="border border-[#E7E3DE] bg-white">
        <header class="flex items-center justify-between gap-2 border-b border-[#EDE9E4] px-4 py-3">
          <p class="flex items-center gap-2 font-serif text-[14px] font-bold text-brand">
            <span class="h-3.5 w-[3px] bg-brand" />在办业务
          </p>
          <button
            class="flex items-center gap-1 text-[10.5px] text-brand transition hover:gap-1.5"
            @click="emit('navigate', 'business')"
          >
            业务办理 <ArrowRight :size="12" />
          </button>
        </header>
        <div
          v-for="order in inProgressOrders"
          :key="order.no"
          class="border-b border-[#F0EDE9] px-4 py-3 last:border-b-0"
        >
          <div class="flex flex-wrap items-center gap-2 text-[9.5px] text-ink-faint">
            <span class="font-serif text-ink">{{ order.no }}</span>
            <span
              class="border px-1.5 py-0.5 text-[9px]"
              :class="
                order.status === '已完成' ? 'border-green-600/40 bg-green-50 text-green-700'
                : order.status === '检测中' ? 'border-brand/30 bg-brand-soft/40 text-brand'
                : order.status === '待付款' ? 'border-gold/60 bg-[#FBF3E2] text-[#8B6A32]'
                : 'border-[#E7E3DE] bg-[#F5F5F5] text-ink-faint'
              "
            >
              {{ order.status }}
            </span>
            <span class="ml-auto text-[10px]">{{ order.date }}</span>
          </div>
          <p class="mt-1.5 text-[11.5px] text-ink">{{ order.product }}</p>
          <div class="mt-2 flex items-center gap-2">
            <span class="text-[9.5px] text-ink-faint">进度</span>
            <div class="h-1 flex-1 bg-[#EFEBE7]">
              <div class="h-full bg-brand" :style="{ width: order.progress + '%' }" />
            </div>
            <span class="text-[9.5px] text-brand">{{ order.progress }}%</span>
          </div>
        </div>
      </section>

      <section class="border border-[#E7E3DE] bg-white">
        <header class="flex items-center justify-between gap-2 border-b border-[#EDE9E4] px-4 py-3">
          <p class="flex items-center gap-2 font-serif text-[14px] font-bold text-brand">
            <span class="h-3.5 w-[3px] bg-brand" />计划接收
          </p>
          <AlertTriangle :size="13" class="text-brand/60" />
        </header>
        <div
          v-for="item in planItems"
          :key="item.title"
          class="flex items-center gap-3 border-b border-[#F0EDE9] px-4 py-3 last:border-b-0"
        >
          <span
            class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[10px]"
            :class="item.status === '待执行' ? 'border-brand/30 bg-brand-soft/40 text-brand' : 'border-gold/60 bg-[#FBF3E2] text-[#8B6A32]'"
          >
            {{ item.status === '待执行' ? '待' : '划' }}
          </span>
          <div class="min-w-0 flex-1">
            <p class="text-[11.5px] text-ink">{{ item.title }}</p>
            <p class="mt-0.5 text-[10px] text-ink-faint">{{ item.device }}</p>
          </div>
          <div class="text-right">
            <p class="text-[10px] text-ink-faint">{{ item.dueDate }}</p>
            <span
              class="mt-0.5 inline-block border px-1.5 py-0.5 text-[9px]"
              :class="item.status === '待执行' ? 'border-brand/30 bg-brand-soft/40 text-brand' : 'border-gold/60 bg-[#FBF3E2] text-[#8B6A32]'"
            >
              {{ item.status }}
            </span>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

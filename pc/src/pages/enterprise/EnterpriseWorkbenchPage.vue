<script setup lang="ts">
import ShippingOverview from "../../../../shared/Overview.vue"
import { computed } from 'vue'
import {
  Boxes,
  Building2,
  CalendarCheck,
  CalendarClock,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  FileSearch,
  FolderTree,
  Gift,
  GraduationCap,
  IdCard,
  MessageSquare,
  Network,
  Package,
  RefreshCcw,
  Ruler,
  ShieldCheck,
  ShoppingCart,
  UserCog,
  UsersRound,
  Wrench
} from '@lucide/vue'
import AppLink from '../../components/AppLink.vue'
import { useEnterpriseAuth } from '../../composables/useEnterpriseAuth'

const { user, can } = useEnterpriseAuth()

const displayName = computed(() => user.value?.nickname || user.value?.username || '企业用户')

function roleLabel(userType: string, roles: string[]) {
  if (userType === 'enterprise_admin') return '企业管理员'
  if (userType === 'enterprise_member') return '企业员工'
  return roles.length ? roles.join('、') : '—'
}

const infoItems = computed(() => {
  const info = user.value
  if (!info) return []
  return [
    { label: '所属企业', value: info.orgName || '未绑定企业' },
    { label: '登录账号', value: info.username },
    { label: '员工编号', value: info.empNo || '—' },
    { label: '所属部门', value: info.deptName || '—' },
    { label: '岗位', value: info.jobTitle || '—' },
    { label: '角色', value: roleLabel(info.userType, info.roles) }
  ]
})

const lastLogin = computed(() => {
  const value = user.value?.lastLoginTime
  if (!value) return '首次登录'
  return value.replace('T', ' ').slice(0, 19)
})

const shortcuts = [
  { title: '组织架构', text: '维护部门层级与负责人', path: '/enterprise/org', icon: Network, perm: 'enterprise:dept:list' },
  { title: '企业信息', text: '维护联系方式、地址与财务信息', path: '/enterprise/org-profile', icon: Building2 },
  { title: '员工管理', text: '开通账号、分配角色与重置密码', path: '/enterprise/user', icon: UsersRound, perm: 'enterprise:user:list' },
  { title: '角色管理', text: '配置菜单权限与数据范围', path: '/enterprise/role', icon: UserCog, perm: 'enterprise:role:list' },
  { title: '产品信息', text: '维护企业自有产品档案与批次附件', path: '/enterprise/product', icon: Package, perm: 'enterprise:product:list' },
  { title: '产品类别', text: '维护企业自建产品类别树', path: '/enterprise/product-category', icon: FolderTree, perm: 'enterprise:productCategory:list' },
  { title: '设备台账', text: '设备建档、状态与到期检验', path: '/enterprise/device', icon: Boxes, perm: 'enterprise:device:list' }
]

const visibleShortcuts = computed(() => shortcuts.filter((item) => !item.perm || can(item.perm)))

/** 原会员中心「快捷办理」入口，统一收敛到企业服务中心工作台 */
interface QuickAction {
  label: string
  path: string
  icon: typeof Calculator
  perm?: string
}

const quickActions: QuickAction[] = [
  { label: '价格查询', path: '/quote', icon: Calculator },
  { label: '检测下单', path: '/mall', icon: ShoppingCart },
  { label: '业务查询', path: '/query', icon: FileSearch },
  { label: '网上报检', path: '/enterprise/report/meter', icon: ClipboardCheck },
  { label: '预约送检', path: '/enterprise/report/quality', icon: CalendarCheck },
  { label: '预约现场', path: '/services', icon: CalendarClock },
  { label: '设备台账', path: '/enterprise/device', icon: Boxes, perm: 'enterprise:device:list' },
  { label: '培训报名', path: '/courses', icon: GraduationCap },
  { label: '电梯维保', path: '/inspection', icon: Wrench },
  { label: '计量器具', path: '/testing', icon: Ruler },
  { label: '特种设备', path: '/inspection', icon: ShieldCheck },
  { label: '设备全生命周期', path: '/services', icon: RefreshCcw },
  { label: '质检相关单位', path: '/industry', icon: Building2 },
  { label: '增值服务', path: '/services', icon: Gift },
  { label: '投诉建议', path: '/about', icon: MessageSquare },
  { label: '工作桌面', path: '/enterprise/workbench', icon: CheckCircle2 }
]

const visibleQuickActions = computed(() => quickActions.filter((item) => !item.perm || can(item.perm)))
</script>

<template>
  <div class="space-y-4">
    <ShippingOverview/>
    <section class="relative overflow-hidden rounded-card border border-brand-line bg-white p-5 shadow-card sm:p-6">
      <div
        class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_92%_8%,rgba(178,58,65,.07),transparent_38%)]"
      />
      <div class="relative flex flex-wrap items-start justify-between gap-4">
        <div>
          <p class="eyebrow">WORKBENCH</p>
          <h1 class="mt-2 font-serif text-[24px] font-bold text-ink">
            你好，{{ displayName }}
          </h1>
          <p class="mt-2 text-[11.5px] leading-6 text-ink-soft">
            欢迎进入企业服务中心。这里汇总了你的账号信息与常用管理入口。
          </p>
        </div>
        <div class="rounded-[3px] border border-brand-line bg-brand-soft/50 px-3 py-2 text-[10.5px] text-ink-soft">
          <p class="flex items-center gap-1.5">
            <CalendarClock :size="12" class="text-brand/70" />上次登录：{{ lastLogin }}
          </p>
          <p class="mt-1 flex items-center gap-1.5">
            <ShieldCheck :size="12" class="text-brand/70" />权限项：{{ user?.permissions?.length ?? 0 }} 项
          </p>
        </div>
      </div>
    </section>

    <section class="rounded-card border border-brand-line bg-white p-5 sm:p-6">
      <div class="flex items-center gap-2">
        <IdCard :size="15" class="text-brand" />
        <h2 class="font-serif text-[15px] font-bold text-ink">账号信息</h2>
      </div>
      <dl class="mt-4 grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
        <div v-for="item in infoItems" :key="item.label" class="flex items-baseline gap-2 border-b border-dashed border-brand-line/60 pb-2">
          <dt class="w-16 shrink-0 text-[10.5px] text-ink-faint">{{ item.label }}</dt>
          <dd class="min-w-0 break-all text-[11.5px] text-ink">{{ item.value }}</dd>
        </div>
      </dl>
    </section>

    <section class="rounded-card border border-brand-line bg-white p-5 sm:p-6">
      <h2 class="font-serif text-[15px] font-bold text-ink">常用入口</h2>
      <div class="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <AppLink
          v-for="item in visibleShortcuts"
          :key="item.path"
          :href="item.path"
          class="group rounded-[3px] border border-brand-line px-4 py-3 transition hover:border-brand/40 hover:bg-brand-soft/40"
        >
          <span class="flex h-8 w-8 items-center justify-center rounded-[3px] bg-brand-soft text-brand">
            <component :is="item.icon" :size="15" />
          </span>
          <p class="mt-3 text-[12px] font-medium text-ink transition group-hover:text-brand">{{ item.title }}</p>
          <p class="mt-1 text-[10px] leading-4 text-ink-faint">{{ item.text }}</p>
        </AppLink>
      </div>

      <div class="mt-6 flex items-center gap-2 border-t border-dashed border-brand-line pt-4">
        <h3 class="font-serif text-[13px] font-bold text-ink">快捷办理</h3>
        <span class="text-[10px] text-ink-faint">检测业务常用入口</span>
      </div>
      <div class="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
        <AppLink
          v-for="action in visibleQuickActions"
          :key="action.label"
          :href="action.path"
          class="flex flex-col items-center gap-1.5 rounded-[3px] border border-brand-line px-2 py-3 text-center transition hover:border-brand/40 hover:bg-brand-soft/40"
        >
          <component :is="action.icon" :size="16" class="text-brand/80" />
          <span class="text-[10.5px] leading-4 text-ink">{{ action.label }}</span>
        </AppLink>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import {
  Home,
  CalendarCheck,
  CalendarClock,
  FileText,
  Search,
  Boxes,
  Ship,
  Ruler,
  ShieldCheck,
  RefreshCcw,
  ClipboardCheck,
  Gift,
  UserRound,
  Network,
  Users,
  ArrowLeft,
  LogOut
} from '@lucide/vue'
import AppLink from '../AppLink.vue'
import { maskPhone, useAuth } from '../../composables/useAuth'

const props = defineProps<{
  activeKey: string
}>()

const emit = defineEmits<{
  (e: 'navigate', key: string): void
  (e: 'logout'): void
}>()

const { user } = useAuth()

const initial = (user.value?.name?.slice(0, 1) || 'S').toUpperCase()

interface NavItem {
  key: string
  label: string
  icon?: any
}

interface NavGroup {
  title: string
  items: NavItem[]
}

const navGroups: NavGroup[] = [
  {
    title: '概览',
    items: [
      { key: 'home', label: '工作桌面', icon: Home }
    ]
  },
  {
    title: '预约服务',
    items: [
      { key: 'appointment-send', label: '预约送检', icon: CalendarCheck },
      { key: 'appointment-site', label: '预约现场', icon: CalendarClock }
    ]
  },
  {
    title: '业务',
    items: [
      { key: 'business', label: '业务办理', icon: FileText },
      { key: 'query', label: '业务查询', icon: Search }
    ]
  },
  {
    title: '资产',
    items: [
      { key: 'device', label: '设备管理', icon: Boxes }
    ]
  },
  {
    title: '行业单位专区',
    items: [
      { key: 'lift', label: '电梯相关单位', icon: Ship },
      { key: 'meter', label: '计量器具使用单位', icon: Ruler },
      { key: 'special', label: '特种设备使用单位', icon: ShieldCheck },
      { key: 'lifecycle', label: '设备全生命周期', icon: RefreshCcw },
      { key: 'qc', label: '质检相关单位', icon: ClipboardCheck }
    ]
  },
  {
    title: '增值服务',
    items: [
      { key: 'valueadd', label: '增值服务', icon: Gift }
    ]
  },
  {
    title: '组织与人员',
    items: [
      { key: 'org', label: '组织架构', icon: Network },
      { key: 'staff', label: '人员信息', icon: Users }
    ]
  },
  {
    title: '设置',
    items: [
      { key: 'account', label: '账号与资料', icon: UserRound }
    ]
  }
]

function isActive(key: string) {
  if (props.activeKey === 'appointment') {
    return key === 'appointment-send' || key === 'appointment-site'
  }
  return props.activeKey === key
}

function handleClick(item: NavItem) {
  if (item.key === 'appointment-send') emit('navigate', 'appointment')
  else if (item.key === 'appointment-site') emit('navigate', 'appointment-site')
  else emit('navigate', item.key)
}
</script>

<template>
  <aside class="border border-[#E7E3DE] bg-white">
    <AppLink
      href="/"
      class="flex items-center gap-1.5 border-b border-[#EDE9E4] px-4 py-3 text-[11.5px] text-ink-soft transition hover:text-brand"
    >
      <ArrowLeft :size="13" />返回门户首页
    </AppLink>

    <nav class="py-2" aria-label="企业服务中心导航">
      <div v-for="group in navGroups" :key="group.title" class="px-2 py-1">
        <!-- 分组标题 -->
        <p class="flex items-center gap-1.5 px-2 py-2 text-[11.5px] font-semibold text-ink">
          <span class="h-3 w-[2px] bg-gold" />{{ group.title }}
        </p>

        <!-- 菜单项 -->
        <div class="space-y-0.5">
          <button
            v-for="item in group.items"
            :key="item.key"
            class="flex w-full items-center gap-2 rounded-[2px] px-3 py-2 text-left text-[12px] transition"
            :class="
              isActive(item.key)
                ? 'bg-brand font-medium text-white'
                : 'text-ink-soft hover:bg-brand-soft hover:text-brand'
            "
            @click="handleClick(item)"
          >
            <component
              v-if="item.icon"
              :is="item.icon"
              :size="14"
              class="shrink-0"
            />
            <span class="truncate">{{ item.label }}</span>
          </button>
        </div>
      </div>
    </nav>

    <div class="border-t border-[#EDE9E4] p-3">
      <div class="flex items-center gap-2">
        <span
          class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-soft font-serif text-[13px] font-bold text-brand"
        >
          {{ initial }}
        </span>
        <div class="min-w-0">
          <p class="truncate text-[11.5px] font-medium text-ink">{{ user?.name }}</p>
          <p class="mt-0.5 truncate text-[9.5px] text-ink-faint">{{ user?.level }} · {{ maskPhone(user?.phone ?? '') }}</p>
        </div>
      </div>
      <button
        class="mt-2 flex w-full items-center justify-center gap-1 rounded-[2px] border border-[#E7E3DE] py-1.5 text-[10.5px] text-ink-soft transition hover:border-brand hover:text-brand"
        @click="emit('logout')"
      >
        <LogOut :size="12" />退出登录
      </button>
    </div>
  </aside>
</template>

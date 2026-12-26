<script setup lang="ts">
import { computed, onMounted, ref, type Component } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ArrowLeft,
  Building,
  Circle,
  ClipboardList,
  Cpu,
  FolderTree,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Monitor,
  Network,
  Package,
  TriangleAlert,
  UserCog,
  UserRound,
  UsersRound
} from '@lucide/vue'
import AppLink from '../../components/AppLink.vue'
import BrandLogo from '../../components/BrandLogo.vue'
import type { RouterNode } from '../../api/enterprise'
import { useEnterpriseAuth } from '../../composables/useEnterpriseAuth'

const route = useRoute()
const router = useRouter()
const { user, menus, passwordExpired, loadMenus, refresh, logout, resetSession } = useEnterpriseAuth()

const loading = ref(true)

const MENU_ICONS: Record<string, Component> = {
  Monitor,
  Dashboard: LayoutDashboard,
  Team: UsersRound,
  Apartment: Network,
  User: UserRound,
  Avatar: UserCog,
  Cpu,
  List: ListChecks,
  Files: FolderTree,
  Package,
  ClipboardList
}

interface MenuItem {
  id: number | string
  title: string
  path: string
  icon: Component
}

interface MenuGroup {
  id: number | string
  title: string
  items: MenuItem[]
}

function iconOf(name: string | null) {
  return (name && MENU_ICONS[name]) || Circle
}

function menuItem(node: RouterNode): MenuItem {
  return {
    id: node.id,
    title: node.meta?.title || '未命名菜单',
    path: node.path || '',
    icon: iconOf(node.meta?.icon ?? null)
  }
}

const menuGroups = computed<MenuGroup[]>(() => {
  const groups: MenuGroup[] = []
  for (const root of menus.value) {
    if (root.meta?.hidden || root.menuType !== 'M' && root.menuType !== 'C') continue
    if (root.menuType === 'C') {
      if (!root.path) continue
      groups.push({ id: root.id, title: '', items: [menuItem(root)] })
      continue
    }
    const items = root.children
      .filter((child) => !child.meta?.hidden && child.path)
      .map((child) => menuItem(child))
    if (items.length) {
      groups.push({ id: root.id, title: root.meta?.title || '分组', items })
    }
  }
  return groups
})

const roleLabel = computed(() => {
  const info = user.value
  if (!info) return ''
  if (info.userType === 'enterprise_admin') return '企业管理员'
  if (info.userType === 'enterprise_member') return '企业员工'
  return info.roles[0] || ''
})

const displayName = computed(() => user.value?.nickname || user.value?.username || '企业用户')
const orgName = computed(() => user.value?.orgName || '未绑定企业')

function isActive(item: MenuItem) {
  return route.path === item.path
}

function handleLogout() {
  logout()
  void router.replace('/login')
}

onMounted(async () => {
  try {
    await refresh()
    await loadMenus()
  } catch (error) {
    resetSession()
    await router.replace({ path: '/login', query: { redirect: route.fullPath } })
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="flex min-h-screen flex-col bg-[#F5F3F1]">
    <!-- 顶栏 -->
    <header class="sticky top-0 z-20 border-b border-brand-line bg-white/95 backdrop-blur">
      <div class="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div class="flex min-w-0 items-center gap-3">
          <AppLink href="/" aria-label="返回门户首页"><BrandLogo compact /></AppLink>
          <span class="hidden h-5 w-px bg-brand-line sm:block" />
          <span class="hidden text-[11.5px] font-medium tracking-[0.14em] text-brand sm:block">企业服务中心</span>
        </div>

        <div class="flex items-center gap-2 sm:gap-3">
          <span
            class="hidden max-w-[220px] items-center gap-1.5 truncate rounded-[3px] border border-brand-line bg-brand-soft/50 px-2.5 py-1.5 text-[10.5px] text-ink-soft md:flex"
            :title="orgName"
          >
            <Building :size="12" class="shrink-0 text-brand/70" />
            <span class="truncate">{{ orgName }}</span>
          </span>

          <div class="flex items-center gap-2">
            <span
              class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-soft font-serif text-[13px] font-bold text-brand"
            >
              {{ displayName.slice(0, 1).toUpperCase() }}
            </span>
            <div class="hidden leading-tight sm:block">
              <p class="max-w-[120px] truncate text-[11.5px] font-medium text-ink">{{ displayName }}</p>
              <p class="mt-0.5 text-[9.5px] text-ink-faint">{{ roleLabel }}</p>
            </div>
          </div>

          <button
            class="flex items-center gap-1 rounded-[3px] border border-brand-line px-2.5 py-1.5 text-[10.5px] text-ink-soft transition hover:border-brand hover:text-brand"
            @click="handleLogout"
          >
            <LogOut :size="12" /><span class="hidden sm:inline">退出</span>
          </button>
        </div>
      </div>
    </header>

    <div class="flex flex-1 flex-col md:flex-row">
      <!-- 侧边菜单 -->
      <aside class="w-full shrink-0 border-b border-brand-line bg-white md:min-h-[calc(100vh-4rem)] md:w-[224px] md:border-b-0 md:border-r">
        <nav class="py-2 md:py-4" aria-label="企业端导航">
          <div v-for="group in menuGroups" :key="group.id" class="px-2 py-1 md:px-3">
            <p
              v-if="group.title"
              class="flex items-center gap-1.5 px-2 py-1.5 text-[10.5px] font-semibold tracking-[0.08em] text-ink-faint"
            >
              <span class="h-3 w-[2px] bg-gold" />{{ group.title }}
            </p>
            <div class="flex flex-wrap gap-1 md:flex-col md:gap-0.5">
              <AppLink
                v-for="item in group.items"
                :key="item.id"
                :href="item.path"
                class="flex items-center gap-2 rounded-[2px] px-3 py-2 text-[12px] transition"
                :class="
                  isActive(item)
                    ? 'bg-brand font-medium text-white'
                    : 'text-ink-soft hover:bg-brand-soft hover:text-brand'
                "
              >
                <component :is="item.icon" :size="14" class="shrink-0" />
                <span class="truncate">{{ item.title }}</span>
              </AppLink>
            </div>
          </div>
        </nav>

        <div class="hidden border-t border-[#EDE9E4] p-3 md:block">
          <AppLink
            href="/"
            class="flex items-center gap-1.5 text-[10.5px] text-ink-faint transition hover:text-brand"
          >
            <ArrowLeft :size="12" />返回门户首页
          </AppLink>
        </div>
      </aside>

      <!-- 内容区 -->
      <main class="min-w-0 flex-1 px-4 py-4 sm:px-6 lg:px-8 lg:py-6">
        <div
          v-if="passwordExpired"
          class="mb-4 flex items-start gap-2 rounded-[3px] border border-gold/40 bg-[#FBF7F0] px-3.5 py-2.5 text-[10.5px] leading-5 text-[#8A6A3B]"
        >
          <TriangleAlert :size="14" class="mt-0.5 shrink-0" />
          当前账号密码已过期，请尽快联系企业管理员重置密码，以保障账号安全。
        </div>

        <div v-if="loading" class="flex h-64 items-center justify-center text-[11.5px] text-ink-faint">
          正在加载企业工作台…
        </div>
        <RouterView v-else />
      </main>
    </div>

    <footer class="border-t border-brand-line bg-white px-4 py-3 text-center text-[9.5px] text-ink-faint lg:px-8">
      红河州检验检测院 · 一体化服务平台 企业端
    </footer>
  </div>
</template>

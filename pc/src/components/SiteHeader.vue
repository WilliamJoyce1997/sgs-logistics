<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  Globe2,
  Menu,
  Phone,
  Search,
  ShoppingCart,
  UserRound,
  X
} from '@lucide/vue'
import BrandLogo from './BrandLogo.vue'
import AppLink from './AppLink.vue'
import ServicesMegaMenu from './ServicesMegaMenu.vue'
import ResourcesMegaMenu from './ResourcesMegaMenu.vue'
import { usePortal } from '../composables/usePortal'
import { useAuth } from '../composables/useAuth'
import { useCart } from '../composables/useCart'
import { useMegaPanel } from '../composables/useMegaPanel'

const router = useRouter()
const route = useRoute()
const { isLoggedIn } = useAuth()
const { count: cartCount } = useCart()
const { panelSource } = useMegaPanel()
const isHome = computed(() => route.path === '/')
const activeMenu = ref<number | null>(null)
const activeGroup = ref(-1)
const mobileOpen = ref(false)
const mobileGroup = ref<number | null>(0)
const scrolled = ref(false)
const search = ref('')
let closeTimer: ReturnType<typeof setTimeout> | undefined

const { navItems } = usePortal()
const activeItem = computed(() => (activeMenu.value === null ? null : navItems.value[activeMenu.value]))
const activeGroupData = computed(() => activeItem.value?.groups?.[activeGroup.value] ?? null)

function openMenu(index: number) {
  const item = navItems.value[index]
  // 首页:服务/行业大面板常驻,悬停一级菜单仅切换面板内容;资源中心为独立下拉
  if (isHome.value && item.mega && item.megaSource !== 'resources') {
    window.clearTimeout(closeTimer)
    activeMenu.value = null
    panelSource.value = item.megaSource ?? 'services'
    return
  }
  if (!item.columns && !item.groups && !item.mega) {
    activeMenu.value = null
    return
  }
  window.clearTimeout(closeTimer)
  activeMenu.value = index
  activeGroup.value = -1
}

/** 导航项是否处于高亮态(首页常显面板对应的 mega 项也高亮) */
function navActive(index: number) {
  const item = navItems.value[index]
  return (
    activeMenu.value === index ||
    (isHome.value && Boolean(item.mega) && panelSource.value === (item.megaSource ?? 'services'))
  )
}

function scheduleClose() {
  window.clearTimeout(closeTimer)
  closeTimer = setTimeout(() => {
    activeMenu.value = null
  }, 180)
}

function cancelClose() {
  window.clearTimeout(closeTimer)
}

function toggleMobileGroup(index: number) {
  mobileGroup.value = mobileGroup.value === index ? null : index
}

function goSearch() {
  router.push('/mall')
  search.value = ''
  mobileOpen.value = false
}

function resolveLink(itemHref: string, linkHref: string) {
  return linkHref.startsWith('#') ? itemHref : linkHref
}

function onScroll() {
  scrolled.value = window.scrollY > 8
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    activeMenu.value = null
    mobileOpen.value = false
  }
}

function closeMobile() {
  mobileOpen.value = false
}

watch(mobileOpen, (open) => {
  document.body.style.overflow = open ? 'hidden' : ''
})

watch(
  [activeMenu, isHome],
  ([menu, home]) => {
    document.body.classList.toggle('nav-menu-open', menu !== null || home)
    if (!home) panelSource.value = 'services'
  },
  { immediate: true }
)

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('keydown', onKeydown)
  window.clearTimeout(closeTimer)
  document.body.style.overflow = ''
  document.body.classList.remove('nav-menu-open')
})
</script>

<template>
  <header class="sticky top-0 z-50" :class="scrolled ? 'shadow-[0_12px_30px_-20px_rgba(74,12,17,.45)]' : ''">
    <!-- Utility bar -->
    <div class="border-b border-brand-line/70 bg-white">
      <div class="site-container flex h-10 items-center justify-between gap-4">
        <div class="hidden items-center gap-3 text-[11px] text-ink-soft lg:flex">
          <span>红河州检验检测院 · 公益一类事业单位</span>
          <span class="h-3 w-px bg-brand-line" />
          <span class="font-semibold text-brand">CMA / CNAS / CAL 资质</span>
        </div>

        <form class="relative ml-auto w-full max-w-[360px] lg:hidden" @submit.prevent="goSearch">
          <Search :size="15" class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
          <input
            v-model="search"
            type="search"
            placeholder="搜索检测、认证、培训服务"
            aria-label="搜索服务"
            class="h-7 w-full rounded-full border border-brand-line bg-brand-soft/60 pl-9 pr-16 text-[12px] text-ink outline-none transition placeholder:text-ink-faint focus:border-brand/40 focus:bg-white"
          />
          <button
            type="submit"
            class="absolute right-0 top-0 h-7 rounded-r-full bg-brand px-4 text-[11px] font-medium text-white transition hover:bg-brand-dark"
          >
            搜索
          </button>
        </form>

        <div class="flex shrink-0 items-center gap-3 text-[11.5px] text-ink-soft">
          <AppLink :href="isLoggedIn ? '/enterprise/workbench' : '/login'" class="hidden items-center gap-1 hover:text-brand sm:flex">
            <UserRound :size="13" />{{ isLoggedIn ? '企业中心' : '登录 / 注册' }}
          </AppLink>
          <span class="hidden h-3 w-px bg-brand-line sm:block" />
          <AppLink href="/cart" class="hidden items-center gap-1 hover:text-brand sm:flex">
            <ShoppingCart :size="13" />购物车
            <span v-if="cartCount" class="flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[9px] leading-none text-white">{{ cartCount > 99 ? '99+' : cartCount }}</span>
          </AppLink>
          <span class="hidden h-3 w-px bg-brand-line sm:block" />
          <a href="#" class="flex items-center gap-1 hover:text-brand">
            <Globe2 :size="13" />简体中文
          </a>
        </div>
      </div>
    </div>

    <!-- Brand row -->
    <div class="bg-white">
      <div class="site-container flex h-[76px] items-center justify-between gap-4">
        <AppLink href="/" aria-label="红河州检验检测院首页" class="min-w-0 shrink-0">
          <BrandLogo />
        </AppLink>

        <form class="relative mx-auto hidden w-full max-w-[440px] lg:block" @submit.prevent="goSearch">
          <Search :size="15" class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
          <input
            v-model="search"
            type="search"
            placeholder="搜索检测、认证、培训服务"
            aria-label="搜索服务"
            class="h-9 w-full rounded-full border border-brand-line bg-brand-soft/60 pl-9 pr-16 text-[13px] text-ink outline-none transition placeholder:text-ink-faint focus:border-brand/40 focus:bg-white"
          />
          <button
            type="submit"
            class="absolute right-0 top-0 h-9 rounded-r-full bg-brand px-5 text-[12px] font-medium text-white transition hover:bg-brand-dark"
          >
            搜索
          </button>
        </form>

        <div class="hidden text-right lg:block">
          <p class="flex items-center justify-end gap-1.5 text-[10px] tracking-wider text-ink-faint">
            <Phone :size="12" class="text-brand" />官方热线 · 全国业务 · 快速受理
          </p>
          <p class="font-serif text-[26px] font-bold leading-tight tracking-tight text-brand">400 0303 111</p>
        </div>

        <a
          href="tel:4000303111"
          aria-label="拨打服务热线 400 0303 111"
          class="ml-auto flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-brand-line text-brand lg:hidden"
        >
          <Phone :size="15" />
        </a>

        <button
          class="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] border border-brand-line text-brand lg:hidden"
          aria-label="打开菜单"
          @click="mobileOpen = true"
        >
          <Menu :size="20" />
        </button>
      </div>
    </div>

    <!-- Primary navigation -->
    <div
      class="relative hidden bg-[#830000] lg:block"
      @mouseleave="scheduleClose"
    >
      <div class="site-container">
        <nav class="no-scrollbar flex h-11 w-full items-stretch" aria-label="主导航">
          <div
            v-for="(item, index) in navItems"
            :key="item.label"
            class="relative flex border-r border-white/15 last:border-r-0"
          >
            <AppLink
              :href="item.href"
              class="relative flex h-full w-full items-center justify-center gap-1 whitespace-nowrap px-7 text-[14px] tracking-wide transition-colors"
              :class="navActive(index) ? 'bg-[#6C0000] text-white' : 'text-white/90 hover:bg-black/25 hover:text-white'"
              @mouseenter="openMenu(index)"
              @focus="openMenu(index)"
              @click="activeMenu = null"
            >
              {{ item.label }}
              <span
                v-if="item.hot"
                class="absolute right-1.5 top-1 -rotate-6 rounded-[1px] bg-[#FFC400] px-1 py-[1px] text-[8px] font-bold leading-none text-[#404040]"
              >
                NEW
              </span>
              <span
                v-if="item.columns || item.groups || item.mega"
                class="ml-0.5 text-white/80 transition-transform duration-200"
                :class="navActive(index) ? 'rotate-180' : ''"
              >
                <ChevronDown :size="13" />
              </span>
            </AppLink>

            <!-- 服务 / 行业 两级菜单 -->
            <Transition
              enter-active-class="transition duration-200 ease-out"
              enter-from-class="-translate-y-1 opacity-0"
              enter-to-class="translate-y-0 opacity-100"
              leave-active-class="transition duration-150 ease-in"
              leave-from-class="translate-y-0 opacity-100"
              leave-to-class="-translate-y-1 opacity-0"
            >
              <div
                v-if="item.groups && !item.mega && activeMenu === index"
                class="absolute left-0 top-full z-50 w-[224px] bg-white shadow-[0_18px_40px_-18px_rgba(0,0,0,.38)]"
                @mouseenter="cancelClose"
                @mouseleave="scheduleClose"
              >
                <div class="py-1.5">
                  <AppLink
                    v-for="(group, gi) in item.groups"
                    :key="group.title"
                    :href="item.href"
                    class="relative flex h-10 items-center justify-between px-5 text-[14px] text-ink transition hover:bg-[#F7F7F7]"
                    :class="activeGroup === gi ? 'bg-[#F7F7F7]' : ''"
                    @mouseenter="activeGroup = gi"
                    @focus="activeGroup = gi"
                  >
                    <span class="truncate">{{ group.title }}</span>
                    <ChevronRight :size="14" class="shrink-0 text-[#C8C8C8]" />
                  </AppLink>
                </div>

                <div
                  v-if="activeGroupData"
                  class="absolute left-full top-0 w-[560px] border-l border-[#EFEFEF] bg-white p-6 shadow-[0_18px_40px_-18px_rgba(0,0,0,.38)]"
                >
                  <p class="flex items-center gap-2 font-serif text-[15px] font-bold text-ink">
                    <span class="h-3 w-[3px] bg-[#CA4300]" />
                    {{ activeGroupData.title }}
                  </p>
                  <div class="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5">
                    <AppLink
                      v-for="link in activeGroupData.links"
                      :key="link.label"
                      :href="resolveLink(item.href, link.href)"
                      class="group flex items-center gap-1.5 text-[12.5px] leading-5 text-ink-soft transition hover:text-[#CA4300]"
                    >
                      <span class="h-[3px] w-[3px] shrink-0 rounded-full bg-[#DCDCDC] transition group-hover:bg-[#CA4300]" />
                      {{ link.label }}
                    </AppLink>
                  </div>
                  <AppLink
                    :href="item.href"
                    class="mt-5 inline-flex items-center gap-1.5 text-[12px] font-medium text-[#CA4300] transition hover:gap-2.5"
                  >
                    查看全部服务 <ArrowRight :size="13" />
                  </AppLink>
                </div>
              </div>
            </Transition>
          </div>
        </nav>
      </div>

      <!-- 我们的服务：SGS 风格大面板 -->
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="-translate-y-2 opacity-0"
        enter-to-class="translate-y-0 opacity-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="translate-y-0 opacity-100"
        leave-to-class="-translate-y-1 opacity-0"
      >
        <div
          v-if="activeItem && activeItem.mega && (activeItem.megaSource === 'resources' || !isHome)"
          class="absolute inset-x-0 top-full z-50 hidden border-t border-black/10 bg-white shadow-[0_26px_50px_-24px_rgba(0,0,0,.45)] lg:block"
          @mouseenter="cancelClose"
          @mouseleave="scheduleClose"
        >
          <div class="site-container">
            <ResourcesMegaMenu v-if="activeItem?.megaSource === 'resources'" />
            <ServicesMegaMenu
              v-else
              :open="Boolean(activeItem?.mega)"
              :source="activeItem?.megaSource === 'industry' ? 'industry' : 'services'"
            />
          </div>
        </div>
      </Transition>

      <!-- Mega menu -->
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="-translate-y-2 opacity-0"
        enter-to-class="translate-y-0 opacity-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="translate-y-0 opacity-100"
        leave-to-class="-translate-y-1 opacity-0"
      >
        <div
          v-if="activeItem && activeItem.columns"
          class="absolute inset-x-0 top-full hidden border-t border-brand-line bg-white shadow-[0_26px_50px_-24px_rgba(74,12,17,.35)] lg:block"
          @mouseenter="cancelClose"
          @mouseleave="scheduleClose"
        >
          <div v-if="activeItem.columns" class="site-container grid gap-10 py-8 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div
              class="grid gap-8"
              :class="{
                'grid-cols-2': activeItem.columns.length === 2,
                'grid-cols-3': activeItem.columns.length === 3,
                'grid-cols-4': activeItem.columns.length >= 4
              }"
            >
              <div v-for="column in activeItem.columns" :key="column.title">
                <p class="flex items-center gap-2 font-serif text-[14px] font-bold text-ink">
                  <span class="h-3 w-[3px] bg-brand" />
                  {{ column.title }}
                </p>
                <ul class="mt-4 space-y-2.5">
                  <li v-for="link in column.links" :key="link.label">
                    <AppLink
                      :href="resolveLink(activeItem.href, link.href)"
                      class="group flex items-center gap-1.5 text-[12.5px] leading-5 text-ink-soft transition hover:text-brand"
                    >
                      <span class="h-[3px] w-[3px] shrink-0 rounded-full bg-brand-line transition group-hover:bg-brand" />
                      {{ link.label }}
                    </AppLink>
                  </li>
                </ul>
              </div>
            </div>

            <aside class="relative overflow-hidden rounded-card bg-brand-soft p-6">
              <span class="pointer-events-none absolute -right-3 -top-8 font-serif text-[100px] font-black leading-none text-brand/[0.04]">
                HHJCY
              </span>
              <p class="eyebrow">{{ activeItem.feature?.kicker ?? 'HHJCY SERVICES' }}</p>
              <h3 class="mt-3 font-serif text-[20px] font-bold leading-snug text-brand-deep">
                {{ activeItem.feature?.title ?? '专业服务，一站全包' }}
              </h3>
              <p class="mt-3 text-[12.5px] leading-6 text-ink-soft">
                {{ activeItem.feature?.text ?? '从测试、检验到认证与培训，我院为您提供全链条质量保障服务。' }}
              </p>
              <AppLink
                :href="activeItem.feature?.href ?? activeItem.href"
                class="mt-5 inline-flex items-center gap-2 text-[12.5px] font-semibold text-brand transition hover:gap-3"
              >
                了解详情 <ArrowRight :size="15" />
              </AppLink>
              <div class="mt-6 h-px w-full bg-brand-line" />
              <p class="mt-4 text-[11px] text-ink-faint">服务咨询：400 0303 111</p>
            </aside>
          </div>
        </div>
      </Transition>
    </div>

    <!-- Mobile drawer -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition-opacity duration-200"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition-opacity duration-200"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div v-if="mobileOpen" class="fixed inset-0 z-[80] lg:hidden" role="dialog" aria-modal="true">
          <div class="absolute inset-0 bg-brand-deep/60 backdrop-blur-[2px]" @click="closeMobile" />
          <div class="absolute inset-y-0 right-0 flex w-[88%] max-w-[420px] flex-col bg-white shadow-2xl">
            <div class="flex items-center justify-between border-b border-brand-line px-5 py-4">
              <BrandLogo compact />
              <button
                class="flex h-9 w-9 items-center justify-center rounded-[4px] bg-brand-soft text-brand"
                aria-label="关闭菜单"
                @click="closeMobile"
              >
                <X :size="18" />
              </button>
            </div>

            <div class="flex-1 overflow-y-auto px-5 py-4">
              <div v-for="(item, index) in navItems" :key="item.label" class="border-b border-brand-line/60">
                <div class="flex items-center">
                  <button
                    v-if="item.columns || item.groups"
                    class="flex flex-1 items-center gap-2 py-3.5 text-left font-serif text-[16px] font-semibold text-ink"
                    @click="toggleMobileGroup(index)"
                  >
                    {{ item.label }}
                    <span
                      v-if="item.hot"
                      class="-rotate-6 rounded-[1px] bg-[#FFC400] px-1 py-[1px] text-[8px] font-bold leading-none text-[#404040]"
                    >NEW</span>
                  </button>
                  <AppLink
                    v-else
                    :href="item.href"
                    class="flex flex-1 items-center gap-2 py-3.5 font-serif text-[16px] font-semibold text-ink"
                    @click="closeMobile()"
                  >
                    {{ item.label }}
                    <span
                      v-if="item.hot"
                      class="-rotate-6 rounded-[1px] bg-[#FFC400] px-1 py-[1px] text-[8px] font-bold leading-none text-[#404040]"
                    >NEW</span>
                  </AppLink>
                  <button
                    v-if="item.columns || item.groups"
                    class="flex h-8 w-8 items-center justify-center text-ink-faint"
                    :aria-label="`展开${item.label}`"
                    @click="toggleMobileGroup(index)"
                  >
                    <ChevronDown
                      :size="16"
                      class="transition-transform duration-200"
                      :class="mobileGroup === index ? 'rotate-180' : ''"
                    />
                  </button>
                </div>

                <div
                  v-if="item.columns || item.groups"
                  class="overflow-hidden transition-all duration-300"
                  :class="mobileGroup === index ? 'pb-4' : 'max-h-0'"
                  :style="mobileGroup === index ? { maxHeight: item.groups ? '2000px' : '600px' } : undefined"
                >
                  <template v-if="item.columns">
                    <div v-for="column in item.columns" :key="column.title" class="mb-3">
                      <p class="mb-2 text-[11px] font-semibold tracking-wider text-brand/70">{{ column.title }}</p>
                      <div class="grid grid-cols-2 gap-x-3 gap-y-1.5">
                        <AppLink
                          v-for="link in column.links"
                          :key="link.label"
                          :href="resolveLink(item.href, link.href)"
                          class="rounded-[3px] px-2 py-1.5 text-[12px] leading-5 text-ink-soft transition hover:bg-brand-soft hover:text-brand"
                          @click="closeMobile"
                        >
                          {{ link.label }}
                        </AppLink>
                      </div>
                    </div>
                  </template>
                  <template v-else-if="item.groups">
                    <div v-for="group in item.groups" :key="group.title" class="mb-3">
                      <p class="mb-2 text-[11px] font-semibold tracking-wider text-brand/70">{{ group.title }}</p>
                      <div class="grid grid-cols-2 gap-x-3 gap-y-1.5">
                        <AppLink
                          v-for="link in group.links"
                          :key="link.label"
                          :href="resolveLink(item.href, link.href)"
                          class="rounded-[3px] px-2 py-1.5 text-[12px] leading-5 text-ink-soft transition hover:bg-brand-soft hover:text-brand"
                          @click="closeMobile"
                        >
                          {{ link.label }}
                        </AppLink>
                      </div>
                    </div>
                  </template>
                </div>
              </div>

              <AppLink
                :href="isLoggedIn ? '/enterprise/workbench' : '/login'"
                class="mt-4 flex items-center justify-between rounded-card border border-brand-line bg-brand-soft px-4 py-3 text-brand"
                @click="closeMobile"
              >
                <span class="flex items-center gap-2 text-[12.5px] font-medium">
                  <UserRound :size="16" />{{ isLoggedIn ? '进入企业中心' : '登录 / 注册会员' }}
                </span>
                <ArrowRight :size="14" />
              </AppLink>

              <AppLink
                href="/cart"
                class="mt-3 flex items-center justify-between rounded-card border border-brand-line px-4 py-3 text-ink-soft"
                @click="closeMobile"
              >
                <span class="flex items-center gap-2 text-[12.5px] font-medium">
                  <ShoppingCart :size="16" class="text-brand" />购物车
                  <span v-if="cartCount" class="rounded-full bg-brand px-1.5 py-0.5 text-[9px] leading-none text-white">{{ cartCount > 99 ? '99+' : cartCount }}</span>
                </span>
                <ArrowRight :size="14" />
              </AppLink>

              <form class="mt-4" @submit.prevent="goSearch">
                <div class="relative">
                  <Search :size="16" class="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
                  <input
                    v-model="search"
                    type="search"
                    placeholder="搜索服务"
                    class="h-10 w-full rounded-[4px] border border-brand-line bg-brand-soft/50 pl-10 pr-3 text-[13px] outline-none focus:border-brand/40"
                  />
                </div>
              </form>

              <div class="mt-6 rounded-card bg-brand-dark p-5 text-white">
                <p class="text-[11px] tracking-[0.18em] text-white/55">官方热线 · 全国业务</p>
                <p class="mt-1 font-serif text-[24px] font-bold tracking-tight">400 0303 111</p>
                <p class="mt-2 text-[11.5px] text-white/65">周一至周五 08:30 - 17:30</p>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </header>
</template>

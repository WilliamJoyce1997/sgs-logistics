<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import {
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  Gauge,
  Megaphone,
  ShoppingBag,
  UserRound
} from '@lucide/vue'
import AppLink from './AppLink.vue'
import type { MegaLink } from '../data/site'
import { maskPhone, useAuth } from '../composables/useAuth'
import { usePortal } from '../composables/usePortal'

const props = withDefaults(defineProps<{ open: boolean; source?: 'services' | 'industry' }>(), {
  source: 'services'
})

const { user } = useAuth()
const {
  serviceCategories,
  industryCategories,
  megaBanners,
  megaTags,
  megaIndustryRail,
  megaExpoItems,
  hotNews
} = usePortal()
const ORANGE = '#E35205'
/** 一级/二级菜单选中与 hover 的文字颜色 */
const SELECTED = '#830000'
const activeCat = ref(-1)
const bannerIndex = ref(0)
const newsTab = ref<'expo' | 'news'>('expo')
let timer: ReturnType<typeof setInterval> | undefined
let resetTimer: ReturnType<typeof setTimeout> | undefined

/** 离开一级分类栏后延时恢复默认态;若鼠标进入内容区(第二列/中央/右侧)则取消,保证二级菜单可点击 */
function scheduleReset() {
  window.clearTimeout(resetTimer)
  resetTimer = setTimeout(() => {
    activeCat.value = -1
  }, 400)
}

function cancelReset() {
  window.clearTimeout(resetTimer)
}

function hoverCat(ci: number) {
  cancelReset()
  activeCat.value = ci
}

/** 左侧一级菜单数据源:我们的服务 / 行业与产业(交互逻辑一致) */
const categories = computed(() => (props.source === 'industry' ? industryCategories.value : serviceCategories.value))
/** 悬停一级菜单后展开的第二列:服务面板显示行业,行业面板显示服务分类 */
const secondRail = computed<MegaLink[]>(() =>
  props.source === 'industry'
    ? serviceCategories.value.map((c) => ({ label: c.name, href: c.href }))
    : megaIndustryRail.value
)

const activeCategory = computed(() => (activeCat.value === -1 ? null : categories.value[activeCat.value]))
const activeBanner = computed(() => megaBanners.value[bannerIndex.value % megaBanners.value.length])
const greeting = computed(() =>
  user.value ? `Hi,${maskPhone(user.value.phone)}` : 'Hi，欢迎来到企业服务中心'
)

function startTimer() {
  stopTimer()
  timer = setInterval(() => {
    bannerIndex.value = (bannerIndex.value + 1) % megaBanners.value.length
  }, 5000)
}

function stopTimer() {
  if (timer) {
    clearInterval(timer)
    timer = undefined
  }
}

function stepBanner(delta: number) {
  bannerIndex.value = (bannerIndex.value + delta + megaBanners.value.length) % megaBanners.value.length
  startTimer()
}

watch(
  () => props.source,
  () => {
    activeCat.value = -1
  }
)

watch(
  () => props.open,
  (open) => {
    if (open) {
      activeCat.value = -1
      startTimer()
    } else {
      stopTimer()
    }
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  stopTimer()
  window.clearTimeout(resetTimer)
})
</script>

<template>
  <div class="flex h-[440px] bg-white text-[#333]">
    <!-- 左侧服务分类栏:鼠标移出后恢复默认态(轮播+登录面板) -->
    <nav
      class="no-scrollbar w-[224px] shrink-0 overflow-y-auto border-r border-[#EFEFEF] py-2"
      aria-label="服务分类"
      @mouseleave="scheduleReset"
    >
      <AppLink
        v-for="(cat, ci) in categories"
        :key="cat.name"
        :href="cat.href"
        class="group relative flex h-[36px] items-center justify-between px-5 text-[14px] transition-colors"
        :class="activeCat === ci ? 'bg-[#F7F7F7] font-medium' : 'hover:bg-[#FAFAFA] hover:text-[#830000]'"
        :style="activeCat === ci ? { color: SELECTED } : undefined"
        @mouseenter="hoverCat(ci)"
        @focus="hoverCat(ci)"
      >
        <span class="truncate">{{ cat.name }}</span>
        <ChevronRight
          :size="14"
          class="shrink-0 transition-colors"
          :class="activeCat === ci ? '' : 'text-[#C8C8C8] group-hover:text-[#830000]'"
          :style="activeCat === ci ? { color: SELECTED } : undefined"
        />
        <span
          v-if="activeCat === ci"
          class="absolute bottom-0 right-0 top-0 w-[3px]"
          :style="{ background: ORANGE }"
        />
      </AppLink>
    </nav>

    <!-- 第二列：按行业浏览(悬停分类时展开) -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="-translate-x-2 opacity-0"
      enter-to-class="translate-x-0 opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="activeCategory"
        class="no-scrollbar w-[180px] shrink-0 overflow-y-auto bg-[#F7F7F7] py-3"
        @mouseenter="cancelReset"
        @mouseleave="scheduleReset"
      >
        <AppLink
          v-for="(ind, ii) in secondRail"
          :key="ind.label"
          :href="ind.href"
          class="flex h-[30px] items-center px-5 text-[13px] text-[#555] transition-colors hover:text-[#830000]"
          :class="ii === 0 ? 'font-medium text-[#830000]' : ''"
        >
          {{ ind.label }}
        </AppLink>
      </div>
    </Transition>

    <!-- 中央内容区 -->
    <div class="relative min-w-0 flex-1" @mouseenter="cancelReset" @mouseleave="scheduleReset">
      <!-- 默认态：营销轮播 + 快捷标签 -->
      <div v-if="!activeCategory" class="flex h-full flex-col">
        <div class="relative flex-1 overflow-hidden">
          <Transition
            enter-active-class="transition duration-500 ease-out"
            enter-from-class="opacity-0"
            enter-to-class="opacity-100"
            leave-active-class="transition duration-300 ease-in"
            leave-from-class="opacity-100"
            leave-to-class="opacity-0"
            mode="out-in"
          >
            <div :key="bannerIndex" class="absolute inset-0">
              <img :src="activeBanner.image" :alt="activeBanner.title" class="h-full w-full object-cover" />
              <div class="absolute inset-0 bg-black/35" />
              <div class="absolute inset-0 flex flex-col items-center justify-center px-10 text-center text-white">
                <p class="text-[24px] font-bold leading-snug drop-shadow-sm lg:text-[26px]">{{ activeBanner.title }}</p>
                <p class="mt-1 text-[22px] font-bold leading-snug drop-shadow-sm lg:text-[24px]">{{ activeBanner.accent }}</p>
                <AppLink
                  :href="activeBanner.href"
                  class="mt-5 rounded-full px-9 py-2.5 text-white shadow-lg transition hover:brightness-110"
                  :style="{ background: ORANGE }"
                >
                  <span class="block text-[15px] font-semibold leading-5">{{ activeBanner.cta }}</span>
                  <span class="block text-[11px] leading-4 text-white/85">{{ activeBanner.sub }}</span>
                </AppLink>
                <AppLink
                  href="/services"
                  class="mt-3 rounded-[3px] bg-[#8A8A8A]/90 px-6 py-1.5 text-[13px] text-white transition hover:bg-[#7A7A7A]"
                >
                  查看详情
                </AppLink>
              </div>
            </div>
          </Transition>

          <button
            type="button"
            aria-label="上一张"
            class="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/25 text-white transition hover:bg-white/45"
            @click="stepBanner(-1)"
          >
            <ChevronLeft :size="18" />
          </button>
          <button
            type="button"
            aria-label="下一张"
            class="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/25 text-white transition hover:bg-white/45"
            @click="stepBanner(1)"
          >
            <ChevronRight :size="18" />
          </button>
        </div>

        <div class="flex h-[44px] shrink-0 items-center gap-8 bg-[#5B5B5B]/95 px-7">
          <AppLink
            v-for="tag in megaTags"
            :key="tag.label"
            :href="tag.href"
            class="truncate text-[13px] text-white/90 transition hover:text-white"
          >
            {{ tag.label }}
          </AppLink>
        </div>
      </div>

      <!-- 悬停分类态：服务分组链接 -->
      <div v-else class="no-scrollbar h-full overflow-y-auto px-7 py-5">
        <template v-for="(section, si) in activeCategory.sections" :key="section.title">
          <div :class="si > 0 ? 'mt-5 border-t border-dashed border-[#E2E2E2] pt-5' : ''">
            <p class="text-[14px] font-bold text-[#333]">{{ section.title }}</p>
            <div class="mt-3 grid gap-x-6 gap-y-2.5" style="grid-template-columns: repeat(auto-fill, minmax(150px, 1fr))">
              <AppLink
                v-for="link in section.links"
                :key="link.label"
                :href="link.href"
                class="truncate text-[13px] leading-5 transition-colors hover:text-[#830000]"
                :class="link.hot ? 'text-[#E35205]' : 'text-[#666]'"
                :title="link.label"
              >
                {{ link.label }}
              </AppLink>
            </div>
          </div>
        </template>
        <AppLink
          :href="activeCategory.href"
          class="mt-6 inline-flex items-center gap-1 text-[13px] font-medium text-[#E35205] transition hover:gap-2"
        >
          查看更多服务 <ChevronRight :size="14" /><ChevronRight :size="14" class="-ml-2" />
        </AppLink>
      </div>
    </div>

    <!-- 右侧面板 -->
    <div
      class="no-scrollbar w-[300px] shrink-0 overflow-y-auto border-l border-[#EFEFEF] px-6 py-5"
      @mouseenter="cancelReset"
      @mouseleave="scheduleReset"
    >
      <!-- 悬停分类态：推广卡片 -->
      <template v-if="activeCategory">
        <AppLink
          v-for="promo in activeCategory.promos"
          :key="promo.title"
          :href="promo.href"
          class="group mb-6 block"
        >
          <div class="h-[110px] w-full overflow-hidden rounded-[3px]">
            <img
              :src="promo.image"
              :alt="promo.title"
              class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
          </div>
          <p class="mt-2.5 text-[14px] font-bold text-[#333] transition-colors group-hover:text-[#E35205]">
            {{ promo.title }}
          </p>
          <p class="mt-1 text-[12px] leading-5 text-[#888]">{{ promo.desc }}</p>
        </AppLink>
      </template>

      <!-- 默认态：会员账户面板 -->
      <template v-else>
        <div class="flex items-center gap-2.5">
          <span class="flex h-9 w-9 items-center justify-center rounded-full bg-[#EFEFEF] text-[#999]">
            <UserRound :size="18" />
          </span>
          <AppLink
            :href="greeting.startsWith('Hi,') ? '/enterprise/workbench' : '/login'"
            class="text-[16px] font-bold text-[#333] transition hover:text-[#E35205]"
          >
            {{ greeting }}
          </AppLink>
        </div>
        <p class="mt-3 flex items-center gap-1.5 text-[12px] text-[#888]">
          <Megaphone :size="14" style="color: #E35205" />
          在线下单，轻松管理我的订单
        </p>

        <div class="mt-4 grid grid-cols-3 border-y border-[#EFEFEF] py-4 text-center">
          <div>
            <p class="text-[20px] font-bold" style="color: #E35205">0</p>
            <p class="mt-0.5 text-[12px] text-[#888]">咨询</p>
          </div>
          <div>
            <p class="text-[20px] font-bold" style="color: #E35205">0</p>
            <p class="mt-0.5 text-[12px] text-[#888]">订单</p>
          </div>
          <div>
            <p class="text-[20px] font-bold" style="color: #E35205">0</p>
            <p class="mt-0.5 text-[12px] text-[#888]">优惠券</p>
          </div>
        </div>

        <div class="mt-4 grid grid-cols-3 gap-2 text-center">
          <AppLink href="/quote" class="group flex flex-col items-center gap-1.5">
            <span class="flex h-10 w-10 items-center justify-center rounded-[3px] border border-[#EAEAEA] text-[#777] transition group-hover:border-[#E35205] group-hover:text-[#E35205]">
              <Gauge :size="18" />
            </span>
            <span class="text-[11px] text-[#666]">价格查询</span>
          </AppLink>
          <AppLink href="/mall" class="group flex flex-col items-center gap-1.5">
            <span class="flex h-10 w-10 items-center justify-center rounded-[3px] border border-[#EAEAEA] text-[#777] transition group-hover:border-[#E35205] group-hover:text-[#E35205]">
              <ShoppingBag :size="18" />
            </span>
            <span class="text-[11px] text-[#666]">检测超市</span>
          </AppLink>
          <AppLink href="/about" class="group flex flex-col items-center gap-1.5">
            <span class="flex h-10 w-10 items-center justify-center rounded-[3px] border border-[#EAEAEA] text-[#777] transition group-hover:border-[#E35205] group-hover:text-[#E35205]">
              <BadgeCheck :size="18" />
            </span>
            <span class="text-[11px] text-[#666]">报告真伪</span>
          </AppLink>
        </div>

        <div class="mt-5 flex items-center gap-4 border-b border-[#EFEFEF] pb-2 text-[13px]">
          <button
            type="button"
            class="relative pb-1 font-medium transition-colors"
            :class="newsTab === 'expo' ? 'text-[#E35205]' : 'text-[#666] hover:text-[#333]'"
            @click="newsTab = 'expo'"
          >
            展会及研讨会
            <span v-if="newsTab === 'expo'" class="absolute -bottom-px left-0 h-[2px] w-full" style="background: #E35205" />
          </button>
          <button
            type="button"
            class="relative pb-1 font-medium transition-colors"
            :class="newsTab === 'news' ? 'text-[#E35205]' : 'text-[#666] hover:text-[#333]'"
            @click="newsTab = 'news'"
          >
            热点资讯
            <span v-if="newsTab === 'news'" class="absolute -bottom-px left-0 h-[2px] w-full" style="background: #E35205" />
          </button>
          <AppLink href="/news" class="ml-auto text-[12px] text-[#999] hover:text-[#E35205]">更多&gt;</AppLink>
        </div>

        <ul class="mt-3 space-y-2.5">
          <li v-for="item in newsTab === 'expo' ? megaExpoItems : hotNews" :key="item.title">
            <AppLink
              :href="'href' in item ? item.href : '#'"
              class="flex items-start gap-2 text-[12px] leading-5 text-[#666] transition-colors hover:text-[#E35205]"
            >
              <span class="mt-[7px] h-[5px] w-[5px] shrink-0 rounded-full" style="background: #E35205" />
              <span class="line-clamp-1">{{ item.title }}</span>
            </AppLink>
          </li>
        </ul>
      </template>
    </div>
  </div>
</template>

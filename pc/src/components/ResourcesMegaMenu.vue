<script setup lang="ts">
import { computed, ref } from 'vue'
import { ChevronRight } from '@lucide/vue'
import AppLink from './AppLink.vue'
import { usePortal } from '../composables/usePortal'

/** 资源中心大面板:左侧分类 + 中间链接列表 + 右侧推荐卡片(默认选中第一项) */
const { resourceEntries } = usePortal()
const active = ref(0)
const entry = computed(() => resourceEntries.value[active.value] || resourceEntries.value[0])
</script>

<template>
  <div class="flex h-[440px] bg-white text-[#333]">
    <!-- 左侧资源分类栏 -->
    <nav class="no-scrollbar w-[224px] shrink-0 overflow-y-auto border-r border-[#EFEFEF] py-2" aria-label="资源分类">
      <AppLink
        v-for="(item, i) in resourceEntries"
        :key="item.name"
        :href="item.href"
        class="group relative flex h-[36px] items-center justify-between px-5 text-[14px] transition-colors"
        :class="active === i ? 'bg-[#F7F7F7] font-medium text-[#830000]' : 'hover:bg-[#FAFAFA] hover:text-[#830000]'"
        @mouseenter="active = i"
        @focus="active = i"
      >
        <span class="truncate">{{ item.name }}</span>
        <ChevronRight
          :size="14"
          class="shrink-0 transition-colors"
          :class="active === i ? 'text-[#830000]' : 'text-[#C8C8C8] group-hover:text-[#830000]'"
        />
        <span v-if="active === i" class="absolute bottom-0 right-0 top-0 w-[3px] bg-[#E35205]" />
      </AppLink>
    </nav>

    <!-- 中间链接列表 -->
    <div class="no-scrollbar min-w-0 flex-1 overflow-y-auto px-8 py-3">
      <AppLink
        v-for="link in entry.links"
        :key="link.label"
        :href="link.href"
        class="group flex h-[30px] items-center justify-between border-b border-[#F0F0F0] text-[13px] text-[#555] transition-colors hover:text-[#830000]"
      >
        <span class="truncate">{{ link.label }}</span>
        <ChevronRight
          :size="13"
          class="shrink-0 text-[#C8C8C8] transition-colors group-hover:text-[#830000]"
        />
      </AppLink>
    </div>

    <!-- 右侧推荐卡片 -->
    <aside class="no-scrollbar w-[320px] shrink-0 overflow-y-auto border-l border-[#EFEFEF] px-6 py-6">
      <AppLink :href="entry.feature.href" class="group block">
        <div class="h-[150px] w-full overflow-hidden rounded-[3px]">
          <img
            :src="entry.feature.image"
            :alt="entry.feature.title"
            class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </div>
        <p class="mt-3 text-[15px] font-bold text-[#333] transition-colors group-hover:text-[#830000]">
          {{ entry.feature.title }}
        </p>
        <p class="mt-1.5 text-[12px] leading-5 text-[#888]">{{ entry.feature.desc }}</p>
      </AppLink>
    </aside>
  </div>
</template>

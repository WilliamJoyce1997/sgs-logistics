<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { Lock } from '@lucide/vue'
import AppLink from '../../components/AppLink.vue'
import { useEnterpriseAuth } from '../../composables/useEnterpriseAuth'

const route = useRoute()
const { user, menus } = useEnterpriseAuth()

const from = computed(() => (typeof route.query.from === 'string' ? route.query.from : ''))
const firstMenu = computed(() => {
  for (const root of menus.value) {
    if (root.menuType === 'C' && root.path) return root.path
    const child = root.children?.find((item) => item.path && item.menuType === 'C')
    if (child?.path) return child.path
  }
  return ''
})
</script>

<template>
  <section class="rounded-card border border-brand-line bg-white p-6 shadow-card">
    <div class="flex items-start gap-3">
      <span class="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
        <Lock :size="16" />
      </span>
      <div class="min-w-0">
        <h1 class="font-serif text-[16px] font-bold text-ink">没有访问权限</h1>
        <p class="mt-2 text-[11.5px] leading-6 text-ink-soft">
          当前账号（{{ user?.nickname || user?.username || '企业用户' }}）所属角色未被授予该菜单权限。
          如需访问，请联系企业管理员在「角色管理 → 菜单授权」中为该角色勾选对应菜单，并重新登录使权限生效。
        </p>
        <p v-if="from" class="mt-1 break-all font-mono text-[10px] text-ink-faint">请求路径：{{ from }}</p>
        <div class="mt-4 flex flex-wrap gap-2">
          <AppLink
            href="/enterprise/workbench"
            class="rounded-[3px] bg-brand px-3 py-1.5 text-[11px] font-medium text-white hover:bg-brand/90"
          >
            返回企业工作台
          </AppLink>
          <AppLink
            v-if="firstMenu"
            :href="firstMenu"
            class="rounded-[3px] border border-brand-line px-3 py-1.5 text-[11px] text-ink-soft hover:border-brand hover:text-brand"
          >
            前往第一个可用菜单
          </AppLink>
        </div>
      </div>
    </div>
  </section>
</template>

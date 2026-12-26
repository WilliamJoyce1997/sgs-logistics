<template>
  <template v-for="item in items" :key="item.id">
    <el-sub-menu v-if="item.children && item.children.length" :index="item.fullPath">
      <template #title>
        <el-icon v-if="item.meta && item.meta.icon"><component :is="item.meta.icon" /></el-icon>
        <span>{{ item.meta && item.meta.title }}</span>
      </template>
      <SidebarMenu :items="item.children" />
    </el-sub-menu>
    <el-menu-item v-else :index="item.fullPath">
      <el-icon v-if="item.meta && item.meta.icon"><component :is="item.meta.icon" /></el-icon>
      <template #title>{{ item.meta && item.meta.title }}</template>
    </el-menu-item>
  </template>
</template>

<script setup lang="ts">
defineOptions({ name: 'SidebarMenu' })

defineProps<{
  items: Array<any>
}>()
</script>

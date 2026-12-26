<template>
  <div class="flex h-full min-h-[60vh] flex-col items-center justify-center text-center">
    <div class="text-6xl font-semibold text-brand/20">404</div>
    <h1 class="mt-4 text-lg font-semibold text-ink">页面不存在</h1>
    <p class="mt-2 max-w-md text-sm text-ink-faint">页面可能已下线或地址有误。</p>
    <el-button type="primary" class="mt-6" @click="router.replace('/')">返回首页</el-button>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()
</script>

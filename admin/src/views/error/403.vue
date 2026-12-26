<template>
  <div class="flex h-full min-h-[60vh] flex-col items-center justify-center text-center">
    <div class="text-6xl font-semibold text-brand/20">403</div>
    <h1 class="mt-4 text-lg font-semibold text-ink">没有操作权限</h1>
    <p class="mt-2 max-w-md text-sm text-ink-faint">
      当前账号无权访问该页面，如需授权请联系系统管理员。越权访问行为会被记录到审计日志。
    </p>
    <el-button type="primary" class="mt-6" @click="router.replace('/')">返回首页</el-button>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()
</script>

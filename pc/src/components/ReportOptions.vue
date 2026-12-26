<script setup lang="ts">
import type {ReportOptions} from '../api/demo'
const model=defineModel<ReportOptions>({required:true})
</script>
<template>
 <fieldset class="grid gap-2 rounded-sm border border-brand-line p-3 sm:grid-cols-2">
  <legend class="px-1 font-medium">报告配置</legend>
  <label>报告语言 <select v-model="model.language" class="field"><option value="zh">中文</option><option value="en">英文</option></select></label>
  <label>报告介质 <select v-model="model.medium" class="field"><option value="digital">电子报告</option><option value="paper">纸质报告</option></select></label>
  <template v-if="model.medium==='paper'">
   <label>纸质份数 <input v-model.number="model.copies" type="number" min="1" max="20" class="field"></label>
   <label>领取方式 <select v-model="model.delivery" class="field"><option value="pickup">现场领取</option><option value="mail">快递寄送</option></select></label>
  </template>
 </fieldset>
</template>
<style scoped>.field{display:block;width:100%;padding:.45rem;border:1px solid #e4ddd4;background:#fff;margin-top:.25rem;border-radius:3px}</style>

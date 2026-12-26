<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'

const props = defineProps<{ href: string }>()
const internal = computed(() => props.href.startsWith('/'))
</script>

<template>
  <RouterLink v-if="internal" :to="href">
    <slot />
  </RouterLink>
  <a v-else :href="href">
    <slot />
  </a>
</template>

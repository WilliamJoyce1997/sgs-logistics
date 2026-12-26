<script setup lang="ts">
/**
 * 课程播放器适配：MP4 直链、HLS、iframe 嵌入三种来源统一渲染。
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type Hls from 'hls.js'

const props = defineProps<{
  playUrl?: string | null
  embedUrl?: string | null
  playerType?: string | null
  poster?: string | null
  title?: string | null
}>()

const videoEl = ref<HTMLVideoElement | null>(null)
const failed = ref(false)
let hls: Hls | null = null

const isIframe = computed(() => props.playerType === 'iframe' && !!props.embedUrl)
const isHls = computed(() => {
  const url = (props.playUrl || '').toLowerCase()
  return props.playerType === 'hls' || url.includes('.m3u8')
})

function destroyHls() {
  if (hls) {
    hls.destroy()
    hls = null
  }
  const video = videoEl.value
  if (video) {
    video.pause()
    video.removeAttribute('src')
    video.load()
  }
}

async function mountPlayer() {
  failed.value = false
  destroyHls()
  if (isIframe.value || !props.playUrl) return
  await nextTick()
  const video = videoEl.value
  if (!video) return
  if (!isHls.value) {
    video.src = props.playUrl
    return
  }
  const mod = await import('hls.js')
  const HlsClass = mod.default
  if (HlsClass.isSupported()) {
    hls = new HlsClass({ enableWorker: true, lowLatencyMode: false })
    hls.on(HlsClass.Events.ERROR, (_event, data) => {
      if (data?.fatal) {
        failed.value = true
        destroyHls()
      }
    })
    hls.loadSource(props.playUrl)
    hls.attachMedia(video)
  } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
    video.src = props.playUrl
  } else {
    failed.value = true
  }
}

watch(() => [props.playUrl, props.embedUrl, props.playerType], mountPlayer)
onMounted(mountPlayer)
onBeforeUnmount(destroyHls)
</script>

<template>
  <div class="relative h-full w-full bg-black">
    <iframe
      v-if="isIframe"
      :src="embedUrl || ''"
      :title="title || '课程视频'"
      class="absolute inset-0 h-full w-full border-0"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      allowfullscreen
      referrerpolicy="strict-origin-when-cross-origin"
    />
    <video
      v-else-if="playUrl && !failed"
      ref="videoEl"
      controls
      playsinline
      preload="metadata"
      :poster="poster || undefined"
      class="h-full w-full bg-black object-contain"
      @error="failed = true"
    />
    <div v-else class="flex h-full w-full flex-col items-center justify-center gap-2 bg-brand-deep text-white/70">
      <span class="text-[12px]">{{ failed ? '视频加载失败，请稍后重试' : '视频暂未配置' }}</span>
    </div>
  </div>
</template>

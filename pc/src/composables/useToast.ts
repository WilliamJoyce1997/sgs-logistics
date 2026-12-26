import { ref } from 'vue'

/** 全局提示：所有接口失败统一弹出，3 秒自动消失，也可手动关闭 */
const TOAST_DURATION = 3000

const message = ref('')
let timer: ReturnType<typeof window.setTimeout> | undefined

export function showToast(text: string) {
  const value = (text || '').trim()
  if (!value) return
  message.value = value
  window.clearTimeout(timer)
  timer = window.setTimeout(() => {
    message.value = ''
  }, TOAST_DURATION)
}

export function dismissToast() {
  message.value = ''
  window.clearTimeout(timer)
}

export function useToast() {
  return { toastMessage: message, showToast, dismissToast }
}

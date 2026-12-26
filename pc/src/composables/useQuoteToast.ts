import { reactive } from 'vue'

/** 轻量全局提示（对齐站点现有「toast：请填写必填项」交互，无 UI 库依赖） */
const toasts = reactive<{ id: number; message: string }[]>([])
let seed = 0

export function useQuoteToast() {
  function showToast(message: string) {
    const id = ++seed
    toasts.push({ id, message })
    window.setTimeout(() => {
      const index = toasts.findIndex((toast) => toast.id === id)
      if (index >= 0) toasts.splice(index, 1)
    }, 3000)
  }

  return { toasts, showToast }
}

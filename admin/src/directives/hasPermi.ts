import type { Directive } from 'vue'
import { useUserStore } from '@/stores/user'

export const hasPermi: Directive<HTMLElement, string | string[]> = {
  mounted(el, binding) {
    const store = useUserStore()
    const required = Array.isArray(binding.value) ? binding.value : [binding.value]
    const allowed = required.some((perm) => store.hasPermission(perm))
    if (!allowed) {
      el.parentNode?.removeChild(el)
    }
  }
}

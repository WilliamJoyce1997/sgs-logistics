import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import router from './router'
import { setUnauthorizedHandler } from './api/http'
import { useAuth } from './composables/useAuth'
import { useEnterpriseAuth } from './composables/useEnterpriseAuth'

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

const observer = prefersReducedMotion
  ? null
  : new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer?.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    )

// 接口返回 401 时统一清理登录态并跳转登录页（已在登录页则不重复跳转）
setUnauthorizedHandler(() => {
  useEnterpriseAuth().resetSession()
  useAuth().resetSession()
  const current = router.currentRoute.value
  if (current.path === '/login') return
  void router.replace({ path: '/login', query: { redirect: current.fullPath } })
})

const app = createApp(App)

app.directive('reveal', {
  mounted(el: HTMLElement) {
    if (!observer) return
    el.classList.add('reveal')
    observer.observe(el)
  },
  unmounted(el: HTMLElement) {
    observer?.unobserve(el)
  }
})

app.use(router)
app.mount('#app')

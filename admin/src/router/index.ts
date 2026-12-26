import { createRouter, createWebHashHistory, type RouteRecordRaw } from 'vue-router'
import { useUserStore } from '@/stores/user'
import type { RouterVO } from '@/types'

const modules = import.meta.glob('../views/**/*.vue')

function resolveView(component?: string) {
  if (!component) {
    return () => import('@/views/error/404.vue')
  }
  const key = `../views/${component}.vue`
  return modules[key] || (() => import('@/views/error/404.vue'))
}

function buildRoute(node: RouterVO): RouteRecordRaw {
  const children = (node.children || []).map(buildRoute)
  if (children.length > 0) {
    return {
      path: node.path,
      name: node.name,
      component: () => import('@/layout/RouterHolder.vue'),
      meta: node.meta,
      children
    } as RouteRecordRaw
  }
  if (node.menuType === 'M') {
    return {
      path: node.path,
      name: node.name,
      component: () => import('@/layout/RouterHolder.vue'),
      meta: node.meta,
      children: []
    } as RouteRecordRaw
  }
  return {
    path: node.path,
    name: node.name,
    component: resolveView(node.component),
    meta: node.meta
  } as RouteRecordRaw
}

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/login',
      name: 'Login',
      component: () => import('@/views/login/index.vue'),
      meta: { public: true, title: '登录' }
    },
    {
      path: '/',
      name: 'root',
      component: () => import('@/layout/AdminLayout.vue'),
      children: []
    },
    {
      path: '/403',
      name: 'Forbidden',
      component: () => import('@/views/error/403.vue'),
      meta: { public: true, title: '无权访问' }
    },
    {
      path: '/404',
      name: 'NotFound',
      component: () => import('@/views/error/404.vue'),
      meta: { public: true, title: '页面不存在' }
    }
  ]
})

let dynamicAdded = false

router.beforeEach(async (to) => {
  const store = useUserStore()
  if (to.meta.public || to.path === '/login') {
    return true
  }
  if (!store.token) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }
  if (!dynamicAdded) {
    try {
      await store.fetchMe()
      const routers = await store.fetchRouters()
      routers.forEach((node) => router.addRoute('root', buildRoute(node)))
      router.addRoute({ path: '/:pathMatch(.*)*', redirect: '/404' })
      dynamicAdded = true
      if (to.path === '/') {
        return { path: store.homePath, replace: true }
      }
      return { path: to.fullPath, replace: true }
    } catch (error) {
      store.reset()
      return { path: '/login', query: { redirect: to.fullPath } }
    }
  }
  if (to.path === '/') {
    return { path: store.homePath, replace: true }
  }
  if (to.matched.length === 0) {
    return { path: '/404' }
  }
  return true
})

router.afterEach((to) => {
  const title = (to.meta.title as string) || ''
  document.title = title ? `${title} · SGS 检测院平台管理端` : 'SGS 检测院平台管理端'
})

export default router

import { defineStore } from 'pinia'
import { clearToken, getToken, setToken } from '@/api/http'
import { getMe, getRouters } from '@/api/auth'
import type { RouterVO, UserInfo } from '@/types'

interface MenuNode extends RouterVO {
  fullPath: string
  children: MenuNode[]
}

function normalize(nodes: RouterVO[], parentPath = ''): MenuNode[] {
  return (nodes || []).map((node) => {
    const path = node.path || ''
    const fullPath = path.startsWith('/')
      ? path
      : `${parentPath}/${path}`.replace(/\/+/g, '/') || '/'
    return {
      ...node,
      fullPath,
      children: normalize(node.children || [], fullPath)
    }
  })
}

function firstPath(nodes: MenuNode[]): string | undefined {
  for (const node of nodes) {
    if (node.menuType !== 'M' && node.component) {
      return node.fullPath
    }
    const child = firstPath(node.children)
    if (child) {
      return child
    }
  }
  return undefined
}

export const useUserStore = defineStore('user', {
  state: () => ({
    token: getToken(),
    info: null as UserInfo | null,
    routers: [] as RouterVO[],
    routersLoaded: false,
    forcePassword: false,
    forceMfa: false
  }),
  getters: {
    permissions: (state): string[] => state.info?.permissions || [],
    menuTree: (state): MenuNode[] => normalize(state.routers),
    homePath(): string {
      return firstPath(this.menuTree) || '/404'
    }
  },
  actions: {
    setToken(token: string) {
      this.token = token
      setToken(token)
    },
    hasPermission(perm?: string) {
      if (!perm) {
        return true
      }
      return this.permissions.includes(perm)
    },
    async fetchMe() {
      this.info = await getMe()
      this.forcePassword = this.info.passwordExpired
      return this.info
    },
    async fetchRouters() {
      this.routers = await getRouters()
      this.routersLoaded = true
      return this.routers
    },
    reset() {
      this.token = ''
      this.info = null
      this.routers = []
      this.routersLoaded = false
      this.forcePassword = false
      this.forceMfa = false
      clearToken()
    }
  }
})

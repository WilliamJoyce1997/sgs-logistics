import { createRouter, createWebHashHistory } from 'vue-router'
import { enterpriseToken } from '../api/enterprise'
import { useEnterpriseAuth } from '../composables/useEnterpriseAuth'
import EnterpriseComingSoonPage from '../pages/enterprise/EnterpriseComingSoonPage.vue'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'home', component: () => import('../pages/HomePage.vue') },
    { path: '/services', name: 'services', component: () => import('../pages/ServicesPage.vue') },
    { path: '/industry', name: 'industry', component: () => import('../pages/IndustryPage.vue') },
    { path: '/government', name: 'government', component: () => import('../pages/GovernmentPage.vue') },
    { path: '/mall', name: 'mall', component: () => import('../pages/MallPage.vue') },
    { path: '/cart', name: 'cart', component: () => import('../pages/CartPage.vue') },
    { path: '/product/:id', name: 'product', component: () => import('../pages/ProductDetailPage.vue') },
    { path: '/courses', name: 'courses', component: () => import('../pages/CoursesPage.vue') },
    { path: '/course/:id', name: 'course', component: () => import('../pages/CourseDetailPage.vue') },
    { path: '/news', name: 'news', component: () => import('../pages/NewsPage.vue') },
    { path: '/news/:id', name: 'news-detail', component: () => import('../pages/NewsDetailPage.vue') },
    { path: '/quote', name: 'quote', component: () => import('../pages/QuotePage.vue') },
    { path: '/query', name: 'query', component: () => import('../pages/QueryServicePage.vue') },
    { path: '/resources', name: 'resources', component: () => import('../pages/ResourceCenterPage.vue') },
    { path: '/about', name: 'about', component: () => import('../pages/AboutPage.vue') },
    { path: '/login', name: 'login', component: () => import('../pages/LoginPage.vue') },
    { path: '/register', name: 'register', component: () => import('../pages/RegisterPage.vue') },
    { path: '/forgot-password', name: 'forgot-password', component: () => import('../pages/ForgotPasswordPage.vue') },
    // 原会员中心已由企业服务中心（企业工作台）承接，旧入口暂时下线
    // { path: '/account', name: 'account', component: () => import('../pages/AccountPage.vue') },
    { path: '/testing', name: 'testing', component: () => import('../pages/CategoryPage.vue'), props: { pageKey: 'testing' } },
    { path: '/inspection', name: 'inspection', component: () => import('../pages/CategoryPage.vue'), props: { pageKey: 'inspection' } },
    { path: '/certification', name: 'certification', component: () => import('../pages/CategoryPage.vue'), props: { pageKey: 'certification' } },
    { path: '/training', name: 'training', component: () => import('../pages/CategoryPage.vue'), props: { pageKey: 'training' } },
    { path: '/ehs', name: 'ehs', component: () => import('../pages/CategoryPage.vue'), props: { pageKey: 'ehs' } },
    {
      path: '/enterprise',
      component: () => import('../pages/enterprise/EnterpriseLayout.vue'),
      redirect: '/enterprise/workbench',
      children: [
        {
          path: 'workbench',
          name: 'enterprise-workbench',
          component: () => import('../pages/enterprise/EnterpriseWorkbenchPage.vue'),
          meta: { title: '企业工作台' }
        },
        {
          path: 'special',
          name: 'enterprise-special',
          component: () => import('../pages/enterprise/SpecialPage.vue'),
          meta: { title: '特检业务',perm:'enterprise:special:list' }
        },
        {
          path: 'reports',
          name: 'enterprise-reports',
          component: () => import('../pages/enterprise/ReportCenterPage.vue'),
          meta: { title: '检测报告',perm:'enterprise:reports:list' }
        },
        {
          path: 'device',
          name: 'enterprise-device',
          component: () => import('../pages/enterprise/DeviceLedgerPage.vue'),
          meta: { title: '设备台账', perm: 'enterprise:device:list' }
        },
        {
          path: 'device-category',
          name: 'enterprise-device-category',
          component: () => import('../pages/enterprise/DeviceCategoryPage.vue'),
          meta: { title: '设备分类', perm: 'enterprise:deviceCategory:list' }
        },
        {
          path: 'report/meter',
          name: 'enterprise-report-meter',
          component: () => import('../pages/enterprise/MeterReportPage.vue'),
          meta: { title: '计量业务', perm: 'enterprise:report:list' }
        },
        {
          path: 'report/quality',
          name: 'enterprise-report-quality',
          component: () => import('../pages/enterprise/QualityReportPage.vue'),
          meta: { title: '质检业务', perm: 'enterprise:quality:list' }
        },
        {
          path: 'product',
          name: 'enterprise-product',
          component: () => import('../pages/enterprise/ProductInfoPage.vue'),
          meta: { title: '产品信息', perm: 'enterprise:product:list' }
        },
        {
          path: 'product-category',
          name: 'enterprise-product-category',
          component: () => import('../pages/enterprise/ProductCategoryPage.vue'),
          meta: { title: '产品类别', perm: 'enterprise:productCategory:list' }
        },
        {
          path: 'org',
          name: 'enterprise-org',
          component: () => import('../pages/enterprise/OrgPage.vue'),
          meta: { title: '组织架构', perm: 'enterprise:dept:list' }
        },
        {
          path: 'org-profile',
          name: 'enterprise-org-profile',
          component: () => import('../pages/enterprise/EnterpriseOrgProfilePage.vue'),
          meta: { title: '企业信息' }
        },
        {
          path: 'user',
          name: 'enterprise-user',
          component: () => import('../pages/enterprise/UserPage.vue'),
          meta: { title: '员工管理', perm: 'enterprise:user:list' }
        },
        {
          path: 'role',
          name: 'enterprise-role',
          component: () => import('../pages/enterprise/RolePage.vue'),
          meta: { title: '角色管理', perm: 'enterprise:role:list' }
        },
        {
          path: 'forbidden',
          name: 'enterprise-forbidden',
          component: () => import('../pages/enterprise/EnterpriseForbiddenPage.vue'),
          meta: { title: '无访问权限' }
        },
        { path: ':pathMatch(.*)*', name: 'enterprise-not-found', component: EnterpriseComingSoonPage }
      ]
    },
    { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('../pages/NotFoundPage.vue') }
  ],
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) return { el: to.hash, top: 140, behavior: 'smooth' }
    if (to.path === from.path) return false
    return { top: 0 }
  }
})

router.beforeEach(async (to) => {
  const loggedIn = Boolean(enterpriseToken.get())
  // 已登录访问统一登录页时直接进入企业工作台
  if (to.path === '/login' && loggedIn) {
    return { path: '/enterprise/workbench' }
  }
  if (!to.path.startsWith('/enterprise')) return true
  if (!loggedIn) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }

  const { user, can, refresh } = useEnterpriseAuth()
  if (!user.value) {
    try {
      await refresh()
    } catch {
      return { path: '/login', query: { redirect: to.fullPath } }
    }
  }

  // 页面可见性由角色菜单权限决定：无权限时进入提示页，而不是渲染空页面
  const perm = to.meta.perm as string | undefined
  if (!perm || can(perm)) return true
  try {
    await refresh()
  } catch {
    return { path: '/login', query: { redirect: to.fullPath } }
  }
  if (can(perm)) return true
  return { path: '/enterprise/forbidden', query: { from: to.fullPath } }
})

export default router

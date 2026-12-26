import { computed, ref } from 'vue'
import { portalApi } from '../api/portal'
import type { ApiMegaCategory, ApiPortalAbout, ApiPortalSite } from '../api/portal'
import {
  heroSlides as staticHeroSlides,
  hotNews as staticHotNews,
  industryMenuEntries as staticIndustry,
  megaBanners as staticMegaBanners,
  megaCategories as staticService,
  megaExpoItems as staticExpoItems,
  megaIndustryRail as staticIndustryRail,
  megaTags as staticMegaTags,
  navItems as staticNavItems,
  quickLinks as staticQuickLinks,
  resourceMenuEntries as staticResource,
  stats as staticStats,
  toolsLinks as staticToolsLinks,
  trustMarks as staticTrustMarks,
  valueProps as staticValueProps,
  type MegaCategory,
  type MegaLink,
  type NavItem,
  type Slide
} from '../data/site'

/** 页脚品牌信息（后台未配置时使用门户现有文案） */
export interface PortalFooterBrand {
  description: string
  hotlineLabel: string
  hotline: string
  serviceHours: string
  address: string
  complaint: string
  copyright: string
  legalLinks: MegaLink[]
}

const fallbackFooterBrand: PortalFooterBrand = {
  description:
    '集检验检测、计量校准、特种设备检验、认证咨询、培训于一体的综合性公共服务平台，面向政府、企业与社会公众提供全链条质量基础设施服务。',
  hotlineLabel: '官方热线 · 全国业务 · 快速受理',
  hotline: '400 0303 111',
  serviceHours: '周一至周五 08:30 - 17:30',
  address: '云南省红河州蒙自市天马路 66 号',
  complaint: '投诉热线 0873-3712 123 · CMA / CNAS / CAL 资质',
  copyright: '© 2026 红河州检验检测院一体化服务平台 · 滇ICP备 XXXXXXXX 号（演示环境）',
  legalLinks: [
    { label: '隐私政策', href: '#' },
    { label: '版权声明', href: '#' },
    { label: '滇ICP备 XXXXXXXX 号', href: '#' }
  ]
}

const fallbackFooterQuick: MegaLink[] = [
  { label: '价格查询', href: '/quote' },
  { label: '检测超市', href: '/mall' },
  { label: '在线讲堂', href: '/courses' },
  { label: '进度查询', href: '/query' },
  { label: '报告真伪', href: '/query' },
  { label: '网站地图', href: '/services' }
]

const footerHrefMap: Record<string, string> = {
  测试与分析: '/testing',
  检验与现场服务: '/inspection',
  体系认证与企业审核: '/certification',
  培训服务: '/training',
  环境健康安全: '/ehs',
  检测超市: '/mall',
  新手指南: '/about',
  服务条款: '/about',
  信息公示: '/about',
  投诉流程: '/quote',
  服务推广: '/news',
  网站地图: '/services',
  关于我院: '/about',
  分支机构: '/about',
  新闻中心: '/news',
  集团官网: '/about',
  版权声明: '/about',
  信息公开: '/about'
}

const fallbackFooterColumns: Array<{ title: string; links: MegaLink[] }> = [
  {
    title: '服务与产品',
    links: ['测试与分析', '检验与现场服务', '体系认证与企业审核', '培训服务', '环境健康安全', '检测超市'].map((label) => ({
      label,
      href: footerHrefMap[label] || '/services'
    }))
  },
  {
    title: '帮助中心',
    links: ['新手指南', '服务条款', '信息公示', '投诉流程', '服务推广', '网站地图'].map((label) => ({
      label,
      href: footerHrefMap[label] || '/services'
    }))
  },
  {
    title: '关于我院',
    links: ['关于我院', '分支机构', '新闻中心', '集团官网', '版权声明', '信息公开'].map((label) => ({
      label,
      href: footerHrefMap[label] || '/about'
    }))
  }
]

const fallbackAboutProfile = {
  pageTitle: '检验、认证、测试、创新',
  pageSubtitle: '红河州检验检测院 · 全链条质量基础设施服务',
  introHtml:
    '<p>红河州检验检测院成立于 2001 年，由原州产品质量监督检验所、州计量测试所、州标准化与科学技术情报研究所、州特种设备检验所整合组建，是红河州人民政府设立、州市场监督管理局管理的公益一类事业单位，承担全州产品检验检测、计量检定校准、特种设备检验、标准研究与技术服务、质量安全风险监测等职能。</p>' +
    '<p>我院承担全州产品检验检测、计量检定校准、特种设备检验、标准研究与技术服务、质量安全风险监测等职能，面向政府、企业与社会公众提供检验、检测、认证、培训全链条质量基础设施服务。</p>' +
    '<p>本院坚持“科学、公正、准确、高效”的质量方针，面向特色农业、绿色能源、有色金属、生物医药、旅游文化、现代物流等重点产业提供全链条质量技术支撑，累计为州内外 6000 余家企业提供检测与技术服务。</p>',
  quoteText: '作为第三方检验检测机构，我们始终坚持客观、公正、准确，用可靠数据守护红河质量，以专业服务传递信任。',
  quoteAuthor: '红河州检验检测院',
  quoteTitle: '总工程师 · 技术委员会主任',
  quoteImage: '',
  videoCover: '',
  videoUrl: '',
  serviceMode: 'auto',
  industryMode: 'auto'
}

const fallbackAboutStats = [
  { value: '25+', label: '年行业经验' },
  { value: '3,200万+', label: '年检测批次' },
  { value: '1,860', label: '在用计量标准装置' },
  { value: '42', label: '认可检测能力领域' },
  { value: '13', label: '县市服务网络' }
]

const fallbackExploreLinks: MegaLink[] = [
  { label: '关于我院', href: '/about' },
  { label: '新闻中心', href: '/news' },
  { label: '分支机构', href: '#' },
  { label: '服务总览', href: '/services' },
  { label: '联系我们', href: '/quote' },
  { label: '帮助中心', href: '#' }
]

const fallbackPromiseLinks: MegaLink[] = [
  { label: '可持续发展', href: '/ehs' },
  { label: '质量与安全', href: '/certification' },
  { label: '诚信与公正', href: '/about' },
  { label: '创新驱动', href: '/news' }
]

const site = ref<ApiPortalSite | null>(null)
const about = ref<ApiPortalAbout | null>(null)
let siteTask: Promise<void> | null = null
let aboutTask: Promise<void> | null = null

function loadPortalSite() {
  if (!siteTask) {
    siteTask = portalApi
      .site()
      .then((data) => {
        site.value = data
      })
      .catch(() => {
        site.value = null
      })
      .finally(() => {
        siteTask = null
      })
  }
  return siteTask
}

function loadPortalAbout() {
  if (!aboutTask) {
    aboutTask = portalApi
      .about()
      .then((data) => {
        about.value = data
      })
      .catch(() => {
        about.value = null
      })
      .finally(() => {
        aboutTask = null
      })
  }
  return aboutTask
}

const link = (item: { label: string | null; href: string | null; hot?: string | boolean | null }): MegaLink => ({
  label: item.label || '',
  href: item.href || '#',
  hot: item.hot === true || item.hot === '1'
})

function sortBy<T extends { sort?: number; id?: number }>(rows: T[]): T[] {
  return [...rows].sort((a, b) => (a.sort || 0) - (b.sort || 0) || (a.id || 0) - (b.id || 0))
}

const navItems = computed<NavItem[]>(() => {
  const rows = site.value?.nav
  if (!rows?.length) return staticNavItems
  const features = (site.value?.blocks?.site?.nav_feature || {}) as Record<string, NavItem['feature']>
  return sortBy(rows.filter((row) => row.menuType === 'M' && row.visible === '0' && row.status === '0')).map((row) => {
    const item: NavItem = {
      label: row.label,
      href: row.href || '#',
      hot: row.hot === '1'
    }
    if (row.megaSource) {
      item.mega = true
      item.megaSource = row.megaSource as NavItem['megaSource']
      const feature = features[row.megaSource]
      if (feature) item.feature = feature
    }
    const groups = sortBy((row.children || []).filter((child) => child.menuType === 'G'))
    if (groups.length) {
      item.columns = groups.map((group) => ({
        title: group.label,
        links: sortBy(group.children || []).map((child) => link(child))
      }))
    }
    return item
  })
})

function mapMega(categories: ApiMegaCategory[] | undefined, scope: string): MegaCategory[] | null {
  if (!categories?.length) return null
  return sortBy(categories).map((category) => ({
    name: category.name,
    href: category.href || '#',
    sections: sortBy(category.sections || []).map((section) => ({
      title: section.title,
      links: sortBy(section.links || []).map((item) => link(item))
    })),
    promos: sortBy(category.promos || []).map((promo) => ({
      title: promo.title || '',
      desc: promo.description || '',
      image: promo.image || '',
      href: promo.href || '#'
    })),
    // 资源中心使用平铺 links，占位字段在使用处按 scope 处理
    scope
  })) as MegaCategory[]
}

const serviceCategories = computed<MegaCategory[]>(
  () => mapMega(site.value?.mega?.service, 'service') || staticService
)

const industryCategories = computed<MegaCategory[]>(
  () => mapMega(site.value?.mega?.industry, 'industry') || staticIndustry
)

/** 资源中心：Mega 表按「类目 + 单一分组 + 推荐位」存储，还原为门户需要的平铺结构 */
const resourceEntries = computed(() => {
  const rows = site.value?.mega?.resource
  if (!rows?.length) return staticResource
  return sortBy(rows).map((category) => {
    const links = sortBy(category.sections || []).flatMap((section) => sortBy(section.links || []).map((item) => link(item)))
    const promo = sortBy(category.promos || [])[0]
    return {
      name: category.name,
      href: category.href || '#',
      links,
      feature: {
        image: promo?.image || '',
        title: promo?.title || '',
        desc: promo?.description || '',
        href: promo?.href || '#'
      }
    }
  })
})

const heroSlides = computed<Slide[]>(() => {
  const rows = site.value?.banners?.hero
  if (!rows?.length) return staticHeroSlides
  return sortBy(rows).map((row) => ({
    kicker: row.kicker || '',
    title: row.title || '',
    titleAccent: row.titleAccent || '',
    subtitle: row.subTitle || '',
    cta: row.ctaText || '',
    href: row.href || '#',
    image: row.image || ''
  }))
})

const megaBanners = computed(() => {
  const rows = site.value?.banners?.mega
  if (!rows?.length) return staticMegaBanners
  return sortBy(rows).map((row) => ({
    title: row.title || '',
    accent: row.titleAccent || '',
    cta: row.ctaText || '',
    sub: row.subTitle || '',
    href: row.href || '#',
    image: row.image || ''
  }))
})

function blockContent<T>(pageKey: string, blockKey: string, fallback: T): T {
  const value = site.value?.blocks?.[pageKey]?.[blockKey]
  if (value === undefined || value === null) return fallback
  return value as T
}

const megaTags = computed<MegaLink[]>(() =>
  blockContent<MegaLink[]>('site', 'mega_tags', staticMegaTags).map((item) => link(item))
)
const megaIndustryRail = computed<MegaLink[]>(() =>
  blockContent<MegaLink[]>('site', 'mega_industry_rail', staticIndustryRail).map((item) => link(item))
)
const megaExpoItems = computed(() => blockContent('site', 'mega_expo_items', staticExpoItems))

const quickLinks = computed(() => blockContent('home', 'quick_links', staticQuickLinks))
const toolsLinks = computed(() => blockContent('home', 'tools_links', staticToolsLinks))
const hotNews = computed(() => blockContent('home', 'hot_news', staticHotNews))
const trustMarks = computed<string[]>(() => blockContent('home', 'trust_marks', staticTrustMarks))
const valueProps = computed(() => blockContent('home', 'value_props', staticValueProps))
const stats = computed(() => blockContent('home', 'stats', staticStats))

const footerColumns = computed(() =>
  blockContent<Array<{ title: string; links: MegaLink[] }>>('footer', 'footer_columns', fallbackFooterColumns)
)
const footerQuick = computed<MegaLink[]>(() =>
  blockContent<MegaLink[]>('footer', 'footer_quick', fallbackFooterQuick).map((item) => link(item))
)
const footerBrand = computed<PortalFooterBrand>(() =>
  blockContent<PortalFooterBrand>('footer', 'footer_brand', fallbackFooterBrand)
)

const aboutProfile = computed(() => {
  const profile = about.value?.profile
  if (!profile) return fallbackAboutProfile
  return {
    pageTitle: profile.pageTitle || fallbackAboutProfile.pageTitle,
    pageSubtitle: profile.pageSubtitle || fallbackAboutProfile.pageSubtitle,
    introHtml: profile.introHtml || fallbackAboutProfile.introHtml,
    quoteText: profile.quoteText || fallbackAboutProfile.quoteText,
    quoteAuthor: profile.quoteAuthor || fallbackAboutProfile.quoteAuthor,
    quoteTitle: profile.quoteTitle || fallbackAboutProfile.quoteTitle,
    quoteImage: profile.quoteImage || '',
    videoCover: profile.videoCover || '',
    videoUrl: profile.videoUrl || '',
    serviceMode: profile.serviceMode || 'auto',
    industryMode: profile.industryMode || 'auto'
  }
})

const aboutStats = computed(() => {
  const rows = about.value?.stats
  if (!rows?.length) return fallbackAboutStats
  return sortBy(rows).map((row) => ({ value: row.statValue, label: row.statLabel }))
})

function aboutLinks(group: string, fallback: MegaLink[]): MegaLink[] {
  const rows = (about.value?.links || []).filter((item) => item.groupCode === group)
  if (!rows.length) return fallback
  return sortBy(rows).map((item) => link(item))
}

const aboutExploreLinks = computed(() => aboutLinks('explore', fallbackExploreLinks))
const aboutPromiseLinks = computed(() => aboutLinks('promise', fallbackPromiseLinks))

export function usePortal() {
  return {
    navItems,
    serviceCategories,
    industryCategories,
    resourceEntries,
    heroSlides,
    megaBanners,
    megaTags,
    megaIndustryRail,
    megaExpoItems,
    quickLinks,
    toolsLinks,
    hotNews,
    trustMarks,
    valueProps,
    stats,
    footerColumns,
    footerQuick,
    footerBrand,
    aboutProfile,
    aboutStats,
    aboutExploreLinks,
    aboutPromiseLinks
  }
}

export function loadPortalData() {
  return Promise.all([loadPortalSite(), loadPortalAbout()])
}

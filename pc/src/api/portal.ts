import { request } from './http'

export interface ApiNavNode {
  id: number
  parentId: number
  menuType: 'M' | 'G' | 'L'
  label: string
  href: string | null
  megaSource: string | null
  hot: string
  linkTarget: string
  sort: number
  visible: string
  status: string
  children?: ApiNavNode[]
}

export interface ApiMegaLink {
  id: number
  label: string
  href: string | null
  hot: string
  sort: number
}

export interface ApiMegaSection {
  id: number
  title: string
  sort: number
  links: ApiMegaLink[]
}

export interface ApiMegaPromo {
  id: number
  kicker: string | null
  title: string | null
  description: string | null
  image: string | null
  href: string | null
  sort: number
}

export interface ApiMegaCategory {
  id: number
  name: string
  href: string | null
  sort: number
  sections: ApiMegaSection[]
  promos: ApiMegaPromo[]
}

export interface ApiBanner {
  id: number
  kicker: string | null
  title: string | null
  titleAccent: string | null
  subTitle: string | null
  ctaText: string | null
  image: string | null
  href: string | null
  sort: number
}

export interface ApiPortalSite {
  nav: ApiNavNode[]
  mega: {
    service?: ApiMegaCategory[]
    industry?: ApiMegaCategory[]
    resource?: ApiMegaCategory[]
  }
  banners: {
    hero?: ApiBanner[]
    mega?: ApiBanner[]
  }
  blocks: Record<string, Record<string, any>>
}

export interface ApiAboutProfile {
  pageTitle: string | null
  pageSubtitle: string | null
  introHtml: string | null
  quoteText: string | null
  quoteAuthor: string | null
  quoteTitle: string | null
  quoteImage: string | null
  videoSource: string | null
  videoUrl: string | null
  videoProvider: string | null
  videoId: string | null
  videoCover: string | null
  serviceMode: string | null
  industryMode: string | null
}

export interface ApiAboutStat {
  id: number
  statValue: string
  statLabel: string
  sort: number
}

export interface ApiAboutLink {
  id: number
  groupCode: string
  label: string
  href: string | null
  sort: number
}

export interface ApiPortalAbout {
  profile: ApiAboutProfile | null
  stats: ApiAboutStat[]
  links: ApiAboutLink[]
}

export const portalApi = {
  site: () => request<ApiPortalSite>('/public/portal/site'),
  about: () => request<ApiPortalAbout>('/public/portal/about')
}

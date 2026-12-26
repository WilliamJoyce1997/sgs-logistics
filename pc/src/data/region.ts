import type { RegionNode } from './quote/types'

export type { RegionNode }

interface RawRegion {
  code?: string
  name: string
  children?: RawRegion[]
}

let regionCache: RegionNode[] | null = null
let loading: Promise<RegionNode[]> | null = null

/**
 * 加载国标省市区三级数据（public/data/pca-code.json）。
 * 节点 value 采用「省/市/区」完整路径，便于级联组件定位与回显。
 */
export function loadRegions(): Promise<RegionNode[]> {
  if (regionCache) return Promise.resolve(regionCache)
  if (!loading) {
    loading = fetch('./data/pca-code.json')
      .then((response) => {
        if (!response.ok) throw new Error('地区数据加载失败')
        return response.json() as Promise<RawRegion[]>
      })
      .then((raw) => {
        regionCache = raw.map((province) => ({
          label: province.name,
          value: province.name,
          children: (province.children ?? []).map((city) => ({
            label: city.name,
            value: `${province.name}/${city.name}`,
            children: (city.children ?? []).map((county) => ({
              label: county.name,
              value: `${province.name}/${city.name}/${county.name}`
            }))
          }))
        }))
        return regionCache
      })
      .finally(() => {
        loading = null
      })
  }
  return loading
}

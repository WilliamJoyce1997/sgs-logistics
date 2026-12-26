import { ref } from 'vue'

export type MegaSource = 'services' | 'industry' | 'resources'

/** 首页常显大面板当前展示的数据源(我们的服务 / 行业与产业) */
const panelSource = ref<MegaSource>('services')

export function useMegaPanel() {
  return { panelSource }
}

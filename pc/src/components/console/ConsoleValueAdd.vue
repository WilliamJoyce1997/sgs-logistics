<script setup lang="ts">
import {
  BarChart3,
  Wrench,
  GitBranch,
  Eye,
  Target,
  Database,
  FileBarChart,
  Network,
  Activity,
  CheckCircle2,
  AlertTriangle
} from '@lucide/vue'

const valueAddFeatures = [
  { icon: BarChart3, title: '设备质量分析', desc: '基于历史检验数据深度挖掘', status: 'hot' },
  { icon: Wrench, title: '维修决策支持', desc: 'AI辅助制定最优维修方案', status: 'new' },
  { icon: GitBranch, title: '供应链优化', desc: '核心零部件供应商评估', status: '' },
  { icon: Eye, title: '可视化平台', desc: '精益大修数字孪生', status: '' },
  { icon: Target, title: '质量透视分析', desc: '多维度质量问题归因', status: '' },
  { icon: Database, title: '数据管家', desc: '全生命周期数据归档', status: '' },
  { icon: FileBarChart, title: '质量分析报告', desc: '周期性自动生成', status: '' },
  { icon: Network, title: '产业生态连接', desc: '上下游资源协同对接', status: '' }
]

const deviceHealth = [
  { device: '蒸汽锅炉 1 号', category: '锅炉·承压蒸汽锅炉', lastTest: '2026-10-17', nextTest: '2027-10-16', conclusion: '合格', healthScore: 92, issues: '无' },
  { device: '1 号客梯', category: '电梯·曳引驱动乘客电梯', lastTest: '2026-10-04', nextTest: '2027-04-03', conclusion: '合格', healthScore: 85, issues: '钢丝绳磨损需关注' },
  { device: '恒温恒湿箱', category: '计量器具·环境试验设备', lastTest: '2026-06-15', nextTest: '2026-12-14', conclusion: '合格', healthScore: 78, issues: '温控精度轻微偏移' },
  { device: '电子天平', category: '计量器具·衡器', lastTest: '2026-07-20', nextTest: '2027-07-19', conclusion: '合格', healthScore: 95, issues: '无' },
  { device: '储气罐', category: '压力容器·简单压力容器', lastTest: '2026-08-10', nextTest: '2028-08-09', conclusion: '合格', healthScore: 88, issues: '安全阀下次校验' }
]

const trendData = [
  { month: '6月', rate: 98.5 },
  { month: '7月', rate: 97.2 },
  { month: '8月', rate: 99.1 },
  { month: '9月', rate: 96.8 },
  { month: '10月', rate: 98.0 },
  { month: '11月', rate: 97.6 }
]

const commonIssues = [
  { name: '钢丝绳磨损', count: 12, percent: 35 },
  { name: '温度漂移', count: 8, percent: 24 },
  { name: '安全阀泄漏', count: 6, percent: 18 },
  { name: '控制精度偏差', count: 5, percent: 15 },
  { name: '其他', count: 3, percent: 8 }
]

const faultDevices = [
  { device: '2 号货梯', code: 'DT-MZ-002', faultCount: 4, lastFault: '2026-10-20', suggestion: '建议安排专项排查' },
  { device: '数字压力表', code: 'JL-MZ-102', faultCount: 3, lastFault: '2026-09-15', suggestion: '建议更换传感器' }
]

function healthClass(score: number) {
  if (score >= 90) return 'text-green-700 bg-green-50 border-green-600/40'
  if (score >= 75) return 'text-[#8B6A32] bg-[#FBF3E2] border-gold/60'
  return 'text-brand bg-brand-soft/50 border-brand/30'
}
</script>

<template>
  <div class="space-y-3">
    <!-- 功能入口卡片 -->
    <section class="border border-[#E7E3DE] bg-white">
      <header class="flex items-center gap-2 border-b border-[#EDE9E4] px-4 py-3">
        <span class="h-3.5 w-[3px] bg-brand" />
        <p class="font-serif text-[14px] font-bold text-brand">增值服务</p>
        <span class="ml-auto text-[10px] text-ink-faint">企业数据资产驱动的智能服务</span>
      </header>
      <div class="grid grid-cols-2 gap-2 p-3 sm:grid-cols-4 xl:grid-cols-8">
        <div
          v-for="f in valueAddFeatures"
          :key="f.title"
          class="relative cursor-pointer border border-[#ECE9E4] p-3 transition hover:border-brand/40 hover:bg-brand-soft/30"
        >
          <span
            v-if="f.status"
            class="absolute right-2 top-2 rounded-sm px-1 text-[8.5px] font-medium"
            :class="f.status === 'hot' ? 'bg-brand text-white' : 'bg-gold text-white'"
          >
            {{ f.status === 'hot' ? '热门' : '新上' }}
          </span>
          <component :is="f.icon" :size="18" class="text-brand" />
          <p class="mt-2 text-[11.5px] font-medium text-ink">{{ f.title }}</p>
          <p class="mt-0.5 text-[9.5px] text-ink-faint">{{ f.desc }}</p>
        </div>
      </div>
    </section>

    <!-- 设备健康画像 -->
    <section class="border border-[#E7E3DE] bg-white">
      <header class="flex items-center gap-2 border-b border-[#EDE9E4] px-4 py-3">
        <Activity :size="14" class="text-brand" />
        <p class="font-serif text-[14px] font-bold text-brand">设备健康画像</p>
        <span class="ml-auto text-[10px] text-ink-faint">共 {{ deviceHealth.length }} 台 · 平均健康分 87.6</span>
      </header>
      <div class="overflow-hidden">
        <div class="hidden grid-cols-[minmax(140px,1.2fr)_minmax(140px,1fr)_100px_100px_80px_90px_minmax(120px,1fr)] gap-3 bg-[#FAFAFA] px-4 py-2 text-[10.5px] text-ink-faint md:grid">
          <span>设备</span><span>类别/位置</span><span>最近检验</span><span>下次检验</span><span>结论</span><span>健康分</span><span>主要问题</span>
        </div>
        <div
          v-for="d in deviceHealth"
          :key="d.device"
          class="grid grid-cols-1 gap-1.5 border-t border-[#F0EDE9] px-4 py-3 md:grid-cols-[minmax(140px,1.2fr)_minmax(140px,1fr)_100px_100px_80px_90px_minmax(120px,1fr)] md:items-center md:gap-3"
        >
          <span class="text-[11.5px] text-ink font-medium">{{ d.device }}</span>
          <span class="text-[10.5px] text-ink-soft">{{ d.category }}</span>
          <span class="text-[10.5px] text-ink-faint">{{ d.lastTest }}</span>
          <span class="text-[10.5px]" :class="d.nextTest.includes('2026') ? 'text-brand' : 'text-ink-soft'">{{ d.nextTest }}</span>
          <span class="inline-flex w-fit items-center gap-1 border border-green-600/40 bg-green-50 px-1.5 py-0.5 text-[9px] text-green-700"><CheckCircle2 :size="9" />{{ d.conclusion }}</span>
          <span class="inline-flex w-fit items-center rounded-sm border px-2 py-0.5 text-[10px] font-bold" :class="healthClass(d.healthScore)">{{ d.healthScore }}</span>
          <span class="text-[10.5px]" :class="d.issues === '无' ? 'text-ink-faint' : 'text-brand'">{{ d.issues }}</span>
        </div>
      </div>
    </section>

    <!-- 合格率趋势 + 常见不合格项 -->
    <div class="grid grid-cols-1 gap-3 xl:grid-cols-2">
      <section class="border border-[#E7E3DE] bg-white">
        <header class="flex items-center gap-2 border-b border-[#EDE9E4] px-4 py-3">
          <BarChart3 :size="14" class="text-brand" />
          <p class="font-serif text-[14px] font-bold text-brand">合格率变化趋势</p>
          <span class="ml-auto text-[10px] text-ink-faint">近 6 个月</span>
        </header>
        <div class="p-4">
          <div class="flex items-end justify-between gap-2" style="height: 120px;">
            <div
              v-for="d in trendData"
              :key="d.month"
              class="flex flex-1 flex-col items-center gap-1"
            >
              <span class="text-[9px] text-ink-faint">{{ d.rate }}%</span>
              <div
                class="w-full bg-gradient-to-t from-brand to-brand/60"
                :style="{ height: (d.rate - 95) * 24 + 'px', minHeight: '12px' }"
              />
              <span class="text-[9px] text-ink-soft">{{ d.month }}</span>
            </div>
          </div>
        </div>
      </section>

      <section class="border border-[#E7E3DE] bg-white">
        <header class="flex items-center gap-2 border-b border-[#EDE9E4] px-4 py-3">
          <AlertTriangle :size="14" class="text-brand" />
          <p class="font-serif text-[14px] font-bold text-brand">常见不合格项分布</p>
        </header>
        <div class="space-y-3 p-4">
          <div v-for="item in commonIssues" :key="item.name" class="flex items-center gap-3">
            <span class="w-24 shrink-0 text-[11px] text-ink-soft">{{ item.name }}</span>
            <div class="h-2 flex-1 bg-[#F0EDE9]">
              <div class="h-full bg-gradient-to-r from-brand to-gold" :style="{ width: item.percent + '%' }" />
            </div>
            <span class="w-12 shrink-0 text-right text-[10px] text-ink-faint">{{ item.count }} 次</span>
          </div>
        </div>
      </section>
    </div>

    <!-- 重复故障设备 -->
    <section class="border border-[#E7E3DE] bg-white">
      <header class="flex items-center gap-2 border-b border-[#EDE9E4] px-4 py-3">
        <Wrench :size="14" class="text-brand" />
        <p class="font-serif text-[14px] font-bold text-brand">重复故障设备清单</p>
        <span class="ml-auto text-[10px] text-ink-faint">高频故障需重点关注</span>
      </header>
      <div
        v-for="item in faultDevices"
        :key="item.code"
        class="flex flex-wrap items-center gap-3 border-b border-[#F0EDE9] px-4 py-3 last:border-b-0"
      >
        <div class="min-w-0 flex-1">
          <p class="text-[11.5px] text-ink font-medium">{{ item.device }}</p>
          <p class="mt-0.5 text-[10px] text-ink-faint">{{ item.code }}</p>
        </div>
        <div class="flex items-center gap-4">
          <div class="text-center"><p class="font-serif text-[18px] font-bold text-brand">{{ item.faultCount }}</p><p class="text-[9px] text-ink-faint">次故障</p></div>
          <div class="text-center"><p class="text-[10.5px] text-ink-soft">{{ item.lastFault }}</p><p class="text-[9px] text-ink-faint">最近一次</p></div>
        </div>
        <div class="rounded-sm border border-gold/60 bg-[#FBF3E2] px-2 py-1 text-[10px] text-[#8B6A32]">{{ item.suggestion }}</div>
      </div>
    </section>
  </div>
</template>

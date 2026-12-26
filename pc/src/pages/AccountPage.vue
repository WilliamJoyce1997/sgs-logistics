<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { UserRound, ArrowRight } from '@lucide/vue'
import AppLink from '../components/AppLink.vue'
import BrandLogo from '../components/BrandLogo.vue'
import ConsoleSidebar from '../components/console/ConsoleSidebar.vue'
import ConsoleHome from '../components/console/ConsoleHome.vue'
import ConsoleAppointment from '../components/console/ConsoleAppointment.vue'
import ConsoleBusiness from '../components/console/ConsoleBusiness.vue'
import ConsoleQuery from '../components/console/ConsoleQuery.vue'
import ConsoleDevice from '../components/console/ConsoleDevice.vue'
import ConsoleOrg from '../components/console/ConsoleOrg.vue'
import ConsoleStaff from '../components/console/ConsoleStaff.vue'
import ConsoleLift from '../components/console/ConsoleLift.vue'
import ConsoleValueAdd from '../components/console/ConsoleValueAdd.vue'
import ConsoleAccount from '../components/console/ConsoleAccount.vue'
import ConsoleUnitCommon from '../components/console/ConsoleUnitCommon.vue'
import { useAuth } from '../composables/useAuth'

const router = useRouter()
const { user, logout } = useAuth()

const activeKey = ref('home')
const appointmentDefault = ref<'send' | 'site'>('send')

function handleNavigate(key: string) {
  activeKey.value = key
  if (key === 'appointment') appointmentDefault.value = 'send'
  if (key === 'appointment-site') {
    activeKey.value = 'appointment'
    appointmentDefault.value = 'site'
  }
}

function handleLogout() {
  logout()
  router.push('/login')
}

function navigateAppointment(type: 'send' | 'site') {
  appointmentDefault.value = type
  activeKey.value = 'appointment'
}

// 计量器具使用单位 配置
const meterConfig = {
  title: '计量器具使用单位',
  subtitle: '器具台账/送检计划/检定证书/期间核查 全生命周期托管',
  tabs: ['器具与送检管理', '单位信息', '人员资质', '全生命周期托管'],
  sections: [
    { label: '单位信息', items: [{ name: '基础资料' }, { name: '托管协议' }] },
    { label: '器具台账', items: [{ name: '器具清单' }, { name: '分类管理' }] },
    { label: '送检管理', items: [{ name: '送检计划' }, { name: '送检记录' }] },
    { label: '证书管理', items: [{ name: '检定证书' }, { name: '证书防伪' }] },
    { label: '维护保养', items: [{ name: '保养计划' }, { name: '期间核查' }] },
    { label: '数据分析', items: [{ name: '合理性采购' }, { name: '质量分析' }] }
  ],
  certs: [
    { name: '计量器具检定证书（恒温恒湿箱）', no: 'JL-JD-2026-0987', issueDate: '2026-06-15', expireDate: '2027-06-14', status: '有效' },
    { name: '计量器具检定证书（电子天平）', no: 'JL-JD-2026-0765', issueDate: '2026-07-20', expireDate: '2027-07-19', status: '有效' }
  ]
}

// 特种设备使用单位 配置
const specialConfig = {
  title: '特种设备使用单位',
  subtitle: '锅炉/压力容器/压力管道/电梯/起重机械 一站式管理',
  tabs: ['使用单位', '维护单位', '维修单位', '安装单位', '检验检测院'],
  sections: [
    { label: '单位信息', items: [{ name: '基础资料' }, { name: '涉及设备类别' }] },
    { label: '人员资质', items: [{ name: '安全管理员' }, { name: '作业人员' }] },
    { label: '特种设备库', items: [{ name: '设备台账' }, { name: '注册登记' }] },
    { label: '检验管理', items: [{ name: '年度检验计划' }, { name: '历年检验数据' }] },
    { label: '数据分析', items: [{ name: '案例AI分析' }, { name: '可视化平台' }] },
    { label: '大检修', items: [{ name: '大检修看板' }, { name: '大检修管理' }] }
  ],
  certs: [
    { name: '锅炉使用登记证', no: 'GL-SY-2024-00078', issueDate: '2024-02-20', expireDate: '长期', status: '有效' },
    { name: '压力容器使用登记证', no: 'RL-SY-2024-00056', issueDate: '2024-01-25', expireDate: '长期', status: '有效' }
  ],
  extraInfo: [
    { label: '涉及特种设备类别', value: '锅炉、压力容器、电梯' }
  ]
}

// 设备全生命周期 配置
const lifecycleConfig = {
  title: '设备全生命周期',
  subtitle: '从建档→在用→维修→停用→报废 全流程数字化管理',
  tabs: ['使用单位', '设备台账', '到期预警'],
  sections: [
    { label: '设备台账', items: [{ name: '全生命周期台账' }, { name: '建档管理' }] },
    { label: '状态管理', items: [{ name: '在用/维修/停用' }, { name: '报废处理' }] },
    { label: '检验计划', items: [{ name: '到期预警' }, { name: '检验提醒' }] },
    { label: '合同管理', items: [{ name: '维保合同' }, { name: '检定协议' }] },
    { label: '联络沟通', items: [{ name: '联络单' }, { name: '意见通知书' }] },
    { label: '操作日志', items: [{ name: '操作记录' }, { name: '变更历史' }] }
  ],
  certs: [
    { name: '蒸汽锅炉 1 号 - 锅炉定期检验证书', no: 'ZS-GL-2026-00089', issueDate: '2026-10-17', expireDate: '2027-10-16', status: '有效' },
    { name: '1 号客梯 - 电梯定期检验证书', no: 'ZS-DT-2026-00045', issueDate: '2026-10-04', expireDate: '2027-04-03', status: '有效' }
  ]
}

// 质检相关单位 配置
const qcConfig = {
  title: '质检相关单位',
  subtitle: '生产单位/销售单位/监管单位 智能导检与进度跟踪',
  tabs: ['生产单位', '销售单位', '监管单位', '智能导检', '进度跟踪', '数据资产管理'],
  sections: [
    { label: '智能导检', items: [{ name: '产品检索' }, { name: '项目推荐' }] },
    { label: '常用送检', items: [{ name: '委托检测' }, { name: '网上报检' }] },
    { label: '合同管理', items: [{ name: '委托合同' }, { name: '电子签章' }] },
    { label: '进度跟踪', items: [{ name: '检测进度' }, { name: '报告下载' }] },
    { label: '数据分析', items: [{ name: '质量分析报告' }, { name: '数据资产' }] },
    { label: '沟通协同', items: [{ name: '联络单' }, { name: '意见通知' }] }
  ],
  certs: [
    { name: 'ISO 9001 质量管理体系认证', no: 'CNCA-2024-FSMS-1234', issueDate: '2024-03-10', expireDate: '2027-03-09', status: '有效' },
    { name: '产品质量检验报告', no: 'SH-2026-0987', issueDate: '2026-10-15', expireDate: '长期', status: '有效' }
  ]
}
</script>

<template>
  <div v-if="user">
    <section class="bg-[#F4F3F1] py-4 lg:py-5">
      <div class="site-container">
        <div class="grid grid-cols-1 gap-4 lg:grid-cols-[236px_minmax(0,1fr)] lg:items-start">
          <ConsoleSidebar :active-key="activeKey" @navigate="handleNavigate" @logout="handleLogout" />

          <div class="min-w-0">
            <!-- 工作桌面 -->
            <ConsoleHome
              v-if="activeKey === 'home'"
              @navigate="handleNavigate"
              @navigate-appointment="navigateAppointment"
            />

            <!-- 预约送检/现场 -->
            <ConsoleAppointment
              v-else-if="activeKey === 'appointment'"
              :default-type="appointmentDefault"
            />

            <!-- 业务办理 -->
            <ConsoleBusiness v-else-if="activeKey === 'business'" />

            <!-- 业务查询 -->
            <ConsoleQuery v-else-if="activeKey === 'query'" />

            <!-- 设备管理 -->
            <ConsoleDevice v-else-if="activeKey === 'device'" />

            <!-- 组织架构 -->
            <ConsoleOrg v-else-if="activeKey === 'org'" />

            <!-- 人员信息 -->
            <ConsoleStaff v-else-if="activeKey === 'staff'" />

            <!-- 电梯相关单位 -->
            <ConsoleLift v-else-if="activeKey === 'lift'" />

            <!-- 计量器具使用单位 -->
            <ConsoleUnitCommon
              v-else-if="activeKey === 'meter'"
              :title="meterConfig.title"
              :subtitle="meterConfig.subtitle"
              :tabs="meterConfig.tabs"
              :sections="meterConfig.sections"
              :certs="meterConfig.certs"
            />

            <!-- 特种设备使用单位 -->
            <ConsoleUnitCommon
              v-else-if="activeKey === 'special'"
              :title="specialConfig.title"
              :subtitle="specialConfig.subtitle"
              :tabs="specialConfig.tabs"
              :sections="specialConfig.sections"
              :certs="specialConfig.certs"
              :extra-info="specialConfig.extraInfo"
            />

            <!-- 设备全生命周期 -->
            <ConsoleUnitCommon
              v-else-if="activeKey === 'lifecycle'"
              :title="lifecycleConfig.title"
              :subtitle="lifecycleConfig.subtitle"
              :tabs="lifecycleConfig.tabs"
              :sections="lifecycleConfig.sections"
              :certs="lifecycleConfig.certs"
            />

            <!-- 质检相关单位 -->
            <ConsoleUnitCommon
              v-else-if="activeKey === 'qc'"
              :title="qcConfig.title"
              :subtitle="qcConfig.subtitle"
              :tabs="qcConfig.tabs"
              :sections="qcConfig.sections"
              :certs="qcConfig.certs"
            />

            <!-- 增值服务 -->
            <ConsoleValueAdd v-else-if="activeKey === 'valueadd'" />

            <!-- 账号与资料 -->
            <ConsoleAccount v-else-if="activeKey === 'account'" />
          </div>
        </div>
      </div>
    </section>
  </div>

  <!-- Guest gate -->
  <section v-else class="relative overflow-hidden bg-brand-soft py-16 lg:py-24">
    <div class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_10%,rgba(178,58,65,.08),transparent_35%)]" />
    <div class="site-container relative">
      <div class="mx-auto max-w-lg rounded-card border border-brand-line bg-white p-8 text-center shadow-card sm:p-10">
        <div class="flex justify-center"><BrandLogo /></div>
        <span class="mx-auto mt-6 flex h-12 w-12 items-center justify-center rounded-full bg-brand-soft text-brand"><UserRound :size="22" /></span>
        <h1 class="mt-4 font-serif text-[26px] font-bold text-ink">请先登录企业服务中心</h1>
        <p class="mt-2 text-[11.5px] leading-6 text-ink-soft">
          登录后可查看业务进度、管理设备台账、下载检测报告、管理企业资质与账户信息。
        </p>
        <div class="mt-6 flex gap-3">
          <AppLink href="/login" class="flex flex-1 items-center justify-center gap-2 rounded-[3px] bg-brand py-3 text-[12px] font-semibold text-white transition hover:bg-brand-dark">立即登录 <ArrowRight :size="14" /></AppLink>
          <AppLink href="/register" class="flex flex-1 items-center justify-center gap-2 rounded-[3px] border border-brand-line py-3 text-[12px] text-brand transition hover:border-brand">注册会员</AppLink>
        </div>
        <AppLink href="/mall" class="mt-4 inline-flex items-center gap-1 text-[10.5px] text-ink-faint transition hover:text-brand">先去检测超市看看 <ArrowRight :size="12" /></AppLink>
      </div>
    </div>
  </section>
</template>

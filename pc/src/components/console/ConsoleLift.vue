<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  Building2,
  ShieldCheck,
  Boxes,
  Wrench,
  ClipboardCheck,
  FileCheck,
  User,
  Phone,
  MapPin,
  Send,
  Plus,
  CircleCheck
} from '@lucide/vue'
import BaseModal from '../quote/BaseModal.vue'
import { useAuth } from '../../composables/useAuth'

const { user } = useAuth()

type LiftTab = 'user' | 'maintenance' | 'detect' | 'install' | 'inspect'
const liftTabs: { key: LiftTab; label: string }[] = [
  { key: 'user', label: '使用单位' },
  { key: 'maintenance', label: '维保单位' },
  { key: 'detect', label: '检测单位' },
  { key: 'install', label: '安装单位' },
  { key: 'inspect', label: '检验机构协同' }
]
const activeTab = ref<LiftTab>('user')

const feedback = ref('')
let feedbackTimer: number | undefined
function notify(message: string) {
  feedback.value = message
  window.clearTimeout(feedbackTimer)
  feedbackTimer = window.setTimeout(() => {
    feedback.value = ''
  }, 2600)
}

function nextId(list: { id: number }[]) {
  return list.reduce((max, item) => Math.max(max, item.id), 0) + 1
}

function todayStr() {
  const date = new Date()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

function statusBadgeClass(status: string) {
  if (['已完成', '已通过', '有效', '已竣工', '已确认', '已整改', '合格'].includes(status)) {
    return 'border-green-600/40 bg-green-50 text-green-700'
  }
  if (['已超期', '不合格', '待整改', '存在问题'].includes(status)) {
    return 'border-brand/30 bg-brand-soft/40 text-brand'
  }
  return 'border-gold/60 bg-[#FBF3E2] text-[#8B6A32]'
}

/* ---------------- 使用单位 ---------------- */
const liftSections = [
  { label: '单位信息', icon: Building2, items: [{ name: '基础资料' }, { name: '资质管理' }] },
  { label: '安全管理', icon: ShieldCheck, items: [{ name: '安全管理员' }, { name: '应急与故障' }] },
  { label: '设备台账', icon: Boxes, items: [{ name: '电梯注册' }, { name: '年检计划' }] },
  { label: '维保管理', icon: Wrench, items: [{ name: '维保合同' }, { name: '维保监督' }] },
  { label: '检验协同', icon: ClipboardCheck, items: [{ name: '报检与复检' }, { name: '配合检验' }] },
  { label: '报告审核', icon: FileCheck, items: [{ name: '检验报告' }, { name: '意见通知书' }] }
]

const unitInfo = ref({
  type: '企业',
  name: user.value?.company ?? '红河州某某有限公司',
  creditCode: '915325XXXXXXXXXX',
  contact: user.value?.name ?? '张经理',
  phone: user.value?.phone ?? '138****8888',
  email: user.value?.email ?? 'contact@company.com',
  address: '云南省红河州蒙自市工业园区 88 号'
})

const liftCerts = [
  { name: '电梯使用登记证', no: 'DT-SY-2024-00123', issueDate: '2024-01-15', expireDate: '长期', status: '有效' },
  { name: '电梯维保单位资质', no: 'WB-2024-00045', issueDate: '2024-03-10', expireDate: '2027-03-09', status: '有效' }
]

/* ---------------- 维保单位 ---------------- */
type MaintenanceStatus = '待执行' | '已超期' | '已完成'
interface MaintenanceTask {
  id: number
  no: string
  elevator: string
  code: string
  client: string
  type: string
  planDate: string
  worker: string
  status: MaintenanceStatus
  actualDate?: string
  conclusion?: '正常' | '存在隐患'
  issue?: string
  remark?: string
}

const maintenanceTasks = ref<MaintenanceTask[]>([
  { id: 1, no: 'WB-202611-018', elevator: '蒙自市人民医院 1 号客梯', code: 'DT-MZ-001', client: '蒙自市人民医院', type: '半月保', planDate: '2026-11-26', worker: '李国强', status: '待执行' },
  { id: 2, no: 'WB-202611-019', elevator: '蒙自市人民医院 2 号货梯', code: 'DT-MZ-002', client: '蒙自市人民医院', type: '半月保', planDate: '2026-11-28', worker: '赵明', status: '待执行' },
  { id: 3, no: 'WB-202611-015', elevator: '红河州政务中心 1 号客梯', code: 'DT-ZW-003', client: '红河州政务中心', type: '季度保', planDate: '2026-11-10', worker: '李国强', status: '已超期' },
  { id: 4, no: 'WB-202611-012', elevator: '蒙自工业园区 A 栋客梯', code: 'DT-MZ-004', client: '蒙自工业园区管委会', type: '半月保', planDate: '2026-11-18', worker: '杨海', status: '已超期' },
  { id: 5, no: 'WB-202611-010', elevator: '红河学院图书馆客梯', code: 'DT-HH-005', client: '红河学院', type: '半月保', planDate: '2026-11-12', worker: '赵明', status: '已完成', actualDate: '2026-11-12', conclusion: '正常' },
  { id: 6, no: 'WB-202611-005', elevator: '天马大酒店观光梯', code: 'DT-TM-006', client: '天马大酒店', type: '年度保', planDate: '2026-11-05', worker: '李国强', status: '已完成', actualDate: '2026-11-05', conclusion: '存在隐患', issue: '曳引钢丝绳磨损超标，需安排更换', remark: '已现场告知使用单位' }
])

const maintenanceContracts = [
  { no: 'HT-WB-2026-001', client: '蒙自市人民医院', elevators: 5, start: '2026-01-01', end: '2026-12-31', status: '执行中' },
  { no: 'HT-WB-2026-006', client: '红河州政务中心', elevators: 4, start: '2026-03-01', end: '2027-02-28', status: '执行中' },
  { no: 'HT-WB-2025-018', client: '红河学院', elevators: 3, start: '2025-12-01', end: '2026-11-30', status: '即将到期' }
]

const maintenanceStaff = [
  { name: '李国强', cert: 'T-5301-2023-0123', project: '电梯修理（T）', expire: '2028-05-20', status: '有效' },
  { name: '赵明', cert: 'T-5301-2024-0088', project: '电梯修理（T）', expire: '2027-09-12', status: '有效' },
  { name: '杨海', cert: 'T-5301-2025-0031', project: '电梯修理（T）', expire: '2027-03-08', status: '有效' }
]

interface MaintenanceIssue {
  id: number
  taskId?: number
  elevator: string
  code: string
  issue: string
  source: string
  raiseDate: string
  status: '待整改' | '已整改'
}

const maintenanceIssues = ref<MaintenanceIssue[]>([
  { id: 1, elevator: '天马大酒店观光梯', code: 'DT-TM-006', issue: '曳引钢丝绳磨损超标', source: '年度维保', raiseDate: '2026-11-05', status: '待整改' },
  { id: 2, elevator: '蒙自市人民医院 2 号货梯', code: 'DT-MZ-002', issue: '层门门锁啮合深度不足', source: '定期检验', raiseDate: '2026-11-15', status: '待整改' }
])

const maintenanceStatusFilter = ref('全部状态')
const maintenanceStatusOptions = ['全部状态', '待执行', '已超期', '已完成']

const filteredMaintenanceTasks = computed(() =>
  maintenanceTasks.value.filter(
    (t) => maintenanceStatusFilter.value === '全部状态' || t.status === maintenanceStatusFilter.value
  )
)

const maintenanceStats = computed(() => [
  {
    label: '在保电梯',
    value: maintenanceContracts.reduce((sum, c) => sum + c.elevators, 0),
    color: 'text-brand',
    accent: 'bg-brand'
  },
  {
    label: '本月待执行',
    value: maintenanceTasks.value.filter((t) => t.status === '待执行').length,
    color: 'text-gold',
    accent: 'bg-gold'
  },
  {
    label: '超期未维保',
    value: maintenanceTasks.value.filter((t) => t.status === '已超期').length,
    color: 'text-[#E53935]',
    accent: 'bg-[#E53935]'
  },
  {
    label: '待整改隐患',
    value: maintenanceIssues.value.filter((i) => i.status === '待整改').length,
    color: 'text-[#2E7D32]',
    accent: 'bg-[#2E7D32]'
  }
])

interface MaintenanceForm {
  date: string
  worker: string
  conclusion: '正常' | '存在隐患'
  issue: string
  remark: string
}

const maintDialogOpen = ref(false)
const activeMaintId = ref<number | null>(null)
const maintForm = ref<MaintenanceForm>({ date: '', worker: '', conclusion: '正常', issue: '', remark: '' })
const maintFormError = ref('')

const activeMaintTask = computed(() => maintenanceTasks.value.find((t) => t.id === activeMaintId.value) ?? null)
const maintReadonly = computed(() => activeMaintTask.value?.status === '已完成')

function openMaintDialog(task: MaintenanceTask) {
  activeMaintId.value = task.id
  maintForm.value = {
    date: task.actualDate || todayStr(),
    worker: task.worker,
    conclusion: task.conclusion === '存在隐患' ? '存在隐患' : '正常',
    issue: task.issue ?? '',
    remark: task.remark ?? ''
  }
  maintFormError.value = ''
  maintDialogOpen.value = true
}

function submitMaintRecord() {
  const task = activeMaintTask.value
  if (!task || maintReadonly.value) return
  const form = maintForm.value
  if (!form.date) {
    maintFormError.value = '请选择实际维保日期'
    return
  }
  if (!form.worker.trim()) {
    maintFormError.value = '请填写维保人员'
    return
  }
  if (form.conclusion === '存在隐患' && !form.issue.trim()) {
    maintFormError.value = '请填写隐患描述'
    return
  }
  task.status = '已完成'
  task.actualDate = form.date
  task.worker = form.worker.trim()
  task.conclusion = form.conclusion
  task.issue = form.conclusion === '存在隐患' ? form.issue.trim() : ''
  task.remark = form.remark.trim()
  if (form.conclusion === '存在隐患' && !maintenanceIssues.value.some((i) => i.taskId === task.id)) {
    maintenanceIssues.value.unshift({
      id: nextId(maintenanceIssues.value),
      taskId: task.id,
      elevator: task.elevator,
      code: task.code,
      issue: form.issue.trim(),
      source: '维保登记',
      raiseDate: form.date,
      status: '待整改'
    })
  }
  maintDialogOpen.value = false
  notify(`维保记录已登记（${task.elevator}）`)
}

/* ---------------- 检测单位 ---------------- */
type DetectStatus = '待受理' | '检测中' | '已完成'
interface DetectTask {
  id: number
  no: string
  elevator: string
  code: string
  client: string
  type: string
  planDate: string
  inspector: string
  status: DetectStatus
  actualDate?: string
  conclusion?: '合格' | '不合格'
  issue?: string
  reportNo?: string
}

const detectTasks = ref<DetectTask[]>([
  { id: 1, no: 'JC-20261124-01', elevator: '蒙自市人民医院 1 号客梯', code: 'DT-MZ-001', client: '蒙自市人民医院', type: '定期检测', planDate: '2026-11-27', inspector: '王建军', status: '待受理' },
  { id: 2, no: 'JC-20261124-02', elevator: '红河州政务中心 1 号客梯', code: 'DT-ZW-003', client: '红河州政务中心', type: '监督检测', planDate: '2026-11-25', inspector: '刘敏', status: '检测中' },
  { id: 3, no: 'JC-20261106-03', elevator: '蒙自工业园区 A 栋客梯', code: 'DT-MZ-004', client: '蒙自工业园区管委会', type: '定期检测', planDate: '2026-11-20', inspector: '王建军', status: '已完成', actualDate: '2026-11-20', conclusion: '合格', reportNo: 'JC-BG-2026-1106-03' },
  { id: 4, no: 'JC-20261106-04', elevator: '天马大酒店观光梯', code: 'DT-TM-006', client: '天马大酒店', type: '委托检测', planDate: '2026-11-19', inspector: '刘敏', status: '已完成', actualDate: '2026-11-19', conclusion: '不合格', issue: '限速器动作速度不符合要求', reportNo: 'JC-BG-2026-1106-04' },
  { id: 5, no: 'JC-20261102-05', elevator: '红河学院图书馆客梯', code: 'DT-HH-005', client: '红河学院', type: '定期检测', planDate: '2026-11-12', inspector: '王建军', status: '已完成', actualDate: '2026-11-12', conclusion: '合格', reportNo: 'JC-BG-2026-1102-05' },
  { id: 6, no: 'JC-20261124-06', elevator: '蒙自市人民医院 2 号货梯', code: 'DT-MZ-002', client: '蒙自市人民医院', type: '定期检测', planDate: '2026-11-30', inspector: '刘敏', status: '待受理' }
])

const detectStatusFilter = ref('全部状态')
const detectStatusOptions = ['全部状态', '待受理', '检测中', '已完成']

const filteredDetectTasks = computed(() =>
  detectTasks.value.filter((t) => detectStatusFilter.value === '全部状态' || t.status === detectStatusFilter.value)
)

const detectReports = computed(() => detectTasks.value.filter((t) => t.reportNo))

const detectStats = computed(() => [
  {
    label: '待检测任务',
    value: detectTasks.value.filter((t) => t.status !== '已完成').length,
    color: 'text-brand',
    accent: 'bg-brand'
  },
  {
    label: '本月已完成',
    value: detectTasks.value.filter((t) => t.status === '已完成').length,
    color: 'text-[#2E7D32]',
    accent: 'bg-[#2E7D32]'
  },
  {
    label: '不合格待整改',
    value: detectTasks.value.filter((t) => t.conclusion === '不合格').length,
    color: 'text-[#E53935]',
    accent: 'bg-[#E53935]'
  },
  {
    label: '已出具报告',
    value: detectReports.value.length,
    color: 'text-gold',
    accent: 'bg-gold'
  }
])

interface DetectForm {
  date: string
  inspector: string
  conclusion: '合格' | '不合格'
  issue: string
  reportNo: string
}

const detectDialogOpen = ref(false)
const activeDetectId = ref<number | null>(null)
const detectForm = ref<DetectForm>({ date: '', inspector: '', conclusion: '合格', issue: '', reportNo: '' })
const detectFormError = ref('')

const activeDetectTask = computed(() => detectTasks.value.find((t) => t.id === activeDetectId.value) ?? null)
const detectReadonly = computed(() => activeDetectTask.value?.status === '已完成')

function openDetectDialog(task: DetectTask) {
  activeDetectId.value = task.id
  detectForm.value = {
    date: task.actualDate || todayStr(),
    inspector: task.inspector,
    conclusion: task.conclusion === '不合格' ? '不合格' : '合格',
    issue: task.issue ?? '',
    reportNo: task.reportNo || `JC-BG-2026-${String(1100 + task.id)}`
  }
  detectFormError.value = ''
  detectDialogOpen.value = true
}

function detectAction(task: DetectTask) {
  if (task.status === '待受理') {
    task.status = '检测中'
    notify(`检测任务 ${task.no} 已开始检测`)
    return
  }
  openDetectDialog(task)
}

function submitDetectResult() {
  const task = activeDetectTask.value
  if (!task || detectReadonly.value) return
  const form = detectForm.value
  if (!form.date) {
    detectFormError.value = '请选择实际检测日期'
    return
  }
  if (!form.inspector.trim()) {
    detectFormError.value = '请填写检测人员'
    return
  }
  if (!form.reportNo.trim()) {
    detectFormError.value = '请填写报告编号'
    return
  }
  if (form.conclusion === '不合格' && !form.issue.trim()) {
    detectFormError.value = '请填写不合格项说明'
    return
  }
  task.status = '已完成'
  task.actualDate = form.date
  task.inspector = form.inspector.trim()
  task.conclusion = form.conclusion
  task.issue = form.conclusion === '不合格' ? form.issue.trim() : ''
  task.reportNo = form.reportNo.trim()
  detectDialogOpen.value = false
  notify(`检测结果已录入（${task.elevator}）`)
}

/* ---------------- 安装单位 ---------------- */
type InstallStatus = '施工中' | '待验收' | '已竣工'
interface InstallProject {
  id: number
  no: string
  name: string
  client: string
  address: string
  manager: string
  startDate: string
  endDate: string
  progress: number
  status: InstallStatus
}

const installProjects = ref<InstallProject[]>([
  { id: 1, no: 'AZ-2026-015', name: '蒙自市人民医院 3 号客梯安装', client: '蒙自市人民医院', address: '蒙自市人民医院门诊楼', manager: '周建国', startDate: '2026-10-08', endDate: '2026-12-10', progress: 65, status: '施工中' },
  { id: 2, no: 'AZ-2026-012', name: '红河州政务中心 2 号客梯安装', client: '红河州政务中心', address: '红河州政务中心办公楼', manager: '周建国', startDate: '2026-09-20', endDate: '2026-11-30', progress: 92, status: '施工中' },
  { id: 3, no: 'AZ-2026-009', name: '蒙自工业园区 B 栋货梯安装', client: '蒙自工业园区管委会', address: '蒙自工业园区 B 栋', manager: '马晓东', startDate: '2026-09-01', endDate: '2026-11-15', progress: 100, status: '待验收' },
  { id: 4, no: 'AZ-2026-003', name: '红河学院图书馆无障碍电梯安装', client: '红河学院', address: '红河学院图书馆', manager: '马晓东', startDate: '2026-06-10', endDate: '2026-09-25', progress: 100, status: '已竣工' }
])

const installStatusFilter = ref('全部状态')
const installStatusOptions = ['全部状态', '施工中', '待验收', '已竣工']

const filteredInstallProjects = computed(() =>
  installProjects.value.filter((p) => installStatusFilter.value === '全部状态' || p.status === installStatusFilter.value)
)

const installNotices = [
  { no: 'SG-2026-1015', project: '蒙自市人民医院 3 号客梯安装', type: '安装告知', submitDate: '2026-10-15', status: '已受理' },
  { no: 'SG-2026-0905', project: '蒙自工业园区 B 栋货梯安装', type: '安装告知', submitDate: '2026-09-05', status: '已受理' },
  { no: 'SG-2026-0926', project: '红河学院图书馆无障碍电梯安装', type: '竣工告知', submitDate: '2026-09-26', status: '已完成' }
]

const installStaff = [
  { name: '周建国', cert: 'T-5301-2022-0456', project: '电梯安装（T）', expire: '2027-11-30', status: '有效' },
  { name: '马晓东', cert: 'T-5301-2023-0789', project: '电梯安装（T）', expire: '2028-02-14', status: '有效' }
]

const installStats = computed(() => [
  {
    label: '在建项目',
    value: installProjects.value.filter((p) => p.status === '施工中').length,
    color: 'text-brand',
    accent: 'bg-brand'
  },
  {
    label: '待验收项目',
    value: installProjects.value.filter((p) => p.status === '待验收').length,
    color: 'text-gold',
    accent: 'bg-gold'
  },
  {
    label: '已竣工项目',
    value: installProjects.value.filter((p) => p.status === '已竣工').length,
    color: 'text-[#2E7D32]',
    accent: 'bg-[#2E7D32]'
  },
  {
    label: '安装人员',
    value: installStaff.length,
    color: 'text-[#E53935]',
    accent: 'bg-[#E53935]'
  }
])

interface InstallForm {
  progress: number
  manager: string
  remark: string
}

const progressDialogOpen = ref(false)
const activeProjectId = ref<number | null>(null)
const progressForm = ref<InstallForm>({ progress: 0, manager: '', remark: '' })
const progressFormError = ref('')

const activeProject = computed(() => installProjects.value.find((p) => p.id === activeProjectId.value) ?? null)
const progressReadonly = computed(() => activeProject.value?.status === '已竣工')

function openProgressDialog(project: InstallProject) {
  activeProjectId.value = project.id
  progressForm.value = { progress: project.progress, manager: project.manager, remark: '' }
  progressFormError.value = ''
  progressDialogOpen.value = true
}

function installAction(project: InstallProject) {
  if (project.status === '施工中') {
    openProgressDialog(project)
    return
  }
  if (project.status === '待验收') {
    project.progress = 100
    project.status = '已竣工'
    notify(`项目「${project.name}」已提交验收并竣工`)
    return
  }
  openProgressDialog(project)
}

function submitProgress() {
  const project = activeProject.value
  if (!project || progressReadonly.value) return
  const form = progressForm.value
  if (!form.manager.trim()) {
    progressFormError.value = '请填写施工负责人'
    return
  }
  if (Number.isNaN(form.progress) || form.progress < 0 || form.progress > 100) {
    progressFormError.value = '施工进度需为 0-100 的数值'
    return
  }
  project.progress = Math.round(form.progress)
  project.manager = form.manager.trim()
  project.status = project.progress >= 100 ? '待验收' : '施工中'
  progressDialogOpen.value = false
  notify(`项目进度已更新为 ${project.progress}%`)
}

/* ---------------- 检验机构协同 ---------------- */
type InspectStatus = '待受理' | '已受理' | '检验中' | '待整改' | '已完成'
interface InspectOrder {
  id: number
  no: string
  elevator: string
  code: string
  client: string
  type: string
  submitDate: string
  planDate: string
  inspector: string
  status: InspectStatus
  conclusion?: '合格' | '不合格'
  issue?: string
  reply?: string
}

const inspectOrders = ref<InspectOrder[]>([
  { id: 1, no: 'BJ-2026-1108-01', elevator: '蒙自市人民医院 1 号客梯', code: 'DT-MZ-001', client: '蒙自市人民医院', type: '定期检验', submitDate: '2026-11-08', planDate: '2026-11-28', inspector: '', status: '待受理' },
  { id: 2, no: 'BJ-2026-1107-02', elevator: '红河州政务中心 1 号客梯', code: 'DT-ZW-003', client: '红河州政务中心', type: '定期检验', submitDate: '2026-11-07', planDate: '2026-11-26', inspector: '陈志远', status: '已受理' },
  { id: 3, no: 'BJ-2026-1103-03', elevator: '蒙自工业园区 A 栋客梯', code: 'DT-MZ-004', client: '蒙自工业园区管委会', type: '监督检验', submitDate: '2026-11-03', planDate: '2026-11-20', inspector: '陈志远', status: '检验中' },
  { id: 4, no: 'BJ-2026-1102-04', elevator: '蒙自市人民医院 2 号货梯', code: 'DT-MZ-002', client: '蒙自市人民医院', type: '定期检验', submitDate: '2026-11-02', planDate: '2026-11-15', inspector: '陈志远', status: '待整改', conclusion: '不合格', issue: '层门门锁啮合深度不足，需整改后复检' },
  { id: 5, no: 'BJ-2026-1018-05', elevator: '天马大酒店观光梯', code: 'DT-TM-006', client: '天马大酒店', type: '定期检验', submitDate: '2026-10-18', planDate: '2026-11-05', inspector: '李卫东', status: '已完成', conclusion: '合格' },
  { id: 6, no: 'BJ-2026-1010-06', elevator: '红河学院图书馆客梯', code: 'DT-HH-005', client: '红河学院', type: '定期检验', submitDate: '2026-10-10', planDate: '2026-10-30', inspector: '李卫东', status: '已完成', conclusion: '合格' }
])

const elevatorOptions = [
  { name: '蒙自市人民医院 1 号客梯', code: 'DT-MZ-001', client: '蒙自市人民医院' },
  { name: '蒙自市人民医院 2 号货梯', code: 'DT-MZ-002', client: '蒙自市人民医院' },
  { name: '红河州政务中心 1 号客梯', code: 'DT-ZW-003', client: '红河州政务中心' },
  { name: '蒙自工业园区 A 栋客梯', code: 'DT-MZ-004', client: '蒙自工业园区管委会' },
  { name: '红河学院图书馆客梯', code: 'DT-HH-005', client: '红河学院' },
  { name: '天马大酒店观光梯', code: 'DT-TM-006', client: '天马大酒店' }
]

const inspectStatusFilter = ref('全部状态')
const inspectStatusOptions = ['全部状态', '待受理', '已受理', '检验中', '待整改', '已完成']

const filteredInspectOrders = computed(() =>
  inspectOrders.value.filter((o) => inspectStatusFilter.value === '全部状态' || o.status === inspectStatusFilter.value)
)

const inspectDocs = computed(() =>
  inspectOrders.value
    .filter((o) => o.status === '待整改' || o.status === '已完成')
    .map((o) => ({
      no: o.status === '待整改' ? `YJ-TZ-${o.no.slice(3)}` : `JY-BG-${o.no.slice(3)}`,
      type: o.status === '待整改' ? '意见通知书' : '检验报告',
      elevator: o.elevator,
      date: o.planDate,
      result: o.status === '待整改' ? '存在问题' : o.conclusion === '不合格' ? '整改后合格' : '合格',
      status: o.status === '待整改' ? '待整改' : '已确认'
    }))
)

const inspectStats = computed(() => [
  {
    label: '待受理报检',
    value: inspectOrders.value.filter((o) => o.status === '待受理').length,
    color: 'text-brand',
    accent: 'bg-brand'
  },
  {
    label: '检验进行中',
    value: inspectOrders.value.filter((o) => o.status === '已受理' || o.status === '检验中').length,
    color: 'text-gold',
    accent: 'bg-gold'
  },
  {
    label: '待整改回复',
    value: inspectOrders.value.filter((o) => o.status === '待整改').length,
    color: 'text-[#E53935]',
    accent: 'bg-[#E53935]'
  },
  {
    label: '已完成检验',
    value: inspectOrders.value.filter((o) => o.status === '已完成').length,
    color: 'text-[#2E7D32]',
    accent: 'bg-[#2E7D32]'
  }
])

interface InspectForm {
  planDate: string
  inspector: string
  conclusion: '合格' | '不合格'
  issue: string
  reply: string
}

const inspectDialogOpen = ref(false)
const activeInspectId = ref<number | null>(null)
const inspectForm = ref<InspectForm>({ planDate: '', inspector: '', conclusion: '合格', issue: '', reply: '' })
const inspectFormError = ref('')

const activeInspectOrder = computed(() => inspectOrders.value.find((o) => o.id === activeInspectId.value) ?? null)
const inspectReadonly = computed(() => activeInspectOrder.value?.status === '已完成')
const inspectDialogTitle = computed(() => {
  const status = activeInspectOrder.value?.status
  if (status === '已受理') return '安排现场检验'
  if (status === '检验中') return '登记检验结论'
  if (status === '待整改') return '整改回复'
  return '检验详情'
})

function openInspectDialog(order: InspectOrder) {
  activeInspectId.value = order.id
  inspectForm.value = {
    planDate: order.planDate || todayStr(),
    inspector: order.inspector,
    conclusion: order.conclusion === '不合格' ? '不合格' : '合格',
    issue: order.issue ?? '',
    reply: order.reply ?? ''
  }
  inspectFormError.value = ''
  inspectDialogOpen.value = true
}

function inspectAction(order: InspectOrder) {
  if (order.status === '待受理') {
    order.status = '已受理'
    notify(`报检单 ${order.no} 已受理`)
    return
  }
  openInspectDialog(order)
}

function inspectActionLabel(order: InspectOrder) {
  if (order.status === '待受理') return '受理'
  if (order.status === '已受理') return '安排检验'
  if (order.status === '检验中') return '登记结论'
  if (order.status === '待整改') return '整改回复'
  return '查看'
}

function submitInspectOrder() {
  const order = activeInspectOrder.value
  if (!order || inspectReadonly.value) return
  const form = inspectForm.value
  if (order.status === '已受理') {
    if (!form.planDate) {
      inspectFormError.value = '请选择计划检验日期'
      return
    }
    if (!form.inspector.trim()) {
      inspectFormError.value = '请填写检验人员'
      return
    }
    order.planDate = form.planDate
    order.inspector = form.inspector.trim()
    order.status = '检验中'
    inspectDialogOpen.value = false
    notify(`现场检验已安排（${order.planDate}）`)
    return
  }
  if (order.status === '检验中') {
    if (form.conclusion === '不合格' && !form.issue.trim()) {
      inspectFormError.value = '请填写不合格问题描述'
      return
    }
    order.conclusion = form.conclusion
    order.issue = form.conclusion === '不合格' ? form.issue.trim() : ''
    order.status = form.conclusion === '合格' ? '已完成' : '待整改'
    inspectDialogOpen.value = false
    notify(form.conclusion === '合格' ? '检验结论已提交：合格' : '已出具意见通知书，等待使用单位整改')
    return
  }
  if (order.status === '待整改') {
    if (!form.reply.trim()) {
      inspectFormError.value = '请填写整改回复内容'
      return
    }
    order.reply = form.reply.trim()
    order.status = '已完成'
    inspectDialogOpen.value = false
    notify('整改回复已提交，检验流程完成')
  }
}

/* 新增报检 */
const newInspectOpen = ref(false)
const newInspectForm = ref({ elevatorIndex: '0', type: '定期检验', planDate: '' })
const newInspectError = ref('')

function openNewInspectDialog() {
  newInspectForm.value = { elevatorIndex: '0', type: '定期检验', planDate: '' }
  newInspectError.value = ''
  newInspectOpen.value = true
}

function submitNewInspect() {
  const form = newInspectForm.value
  const elevator = elevatorOptions[Number(form.elevatorIndex)]
  if (!elevator) {
    newInspectError.value = '请选择报检电梯'
    return
  }
  if (!form.planDate) {
    newInspectError.value = '请选择期望检验日期'
    return
  }
  const id = nextId(inspectOrders.value)
  inspectOrders.value.unshift({
    id,
    no: `BJ-2026-1124-${String(id).padStart(2, '0')}`,
    elevator: elevator.name,
    code: elevator.code,
    client: elevator.client,
    type: form.type,
    submitDate: todayStr(),
    planDate: form.planDate,
    inspector: '',
    status: '待受理'
  })
  newInspectOpen.value = false
  notify('报检申请已提交，等待检验机构受理')
}
</script>

<template>
  <div class="space-y-3">
    <!-- 页面标题与 Tab -->
    <section class="border border-[#E7E3DE] bg-white">
      <header class="border-b border-[#EDE9E4] px-5 py-4">
        <h2 class="font-serif text-[16px] font-bold text-ink">电梯相关单位</h2>
        <p class="mt-1 text-[11px] text-ink-faint">使用单位/维保单位/检测单位/安装单位 协同管理</p>
      </header>
      <div class="flex flex-wrap items-center gap-1 border-b border-[#EDE9E4] px-5 py-2">
        <button
          v-for="tab in liftTabs"
          :key="tab.key"
          class="rounded-[2px] px-3 py-1.5 text-[11px] transition"
          :class="activeTab === tab.key ? 'bg-brand text-white' : 'text-ink-soft hover:bg-brand-soft hover:text-brand'"
          @click="activeTab = tab.key"
        >
          {{ tab.label }}
        </button>
      </div>
    </section>

    <!-- 使用单位 -->
    <div v-if="activeTab === 'user'" class="space-y-3">
      <section class="border border-[#E7E3DE] bg-white">
        <div class="grid grid-cols-3 gap-2 p-4 sm:grid-cols-5 xl:grid-cols-6">
          <div
            v-for="section in liftSections"
            :key="section.label"
            class="border border-[#ECE9E4] p-3 transition hover:border-brand/40 hover:bg-brand-soft/30"
          >
            <component :is="section.icon" :size="16" class="text-brand" />
            <p class="mt-2 text-[11px] font-medium text-ink">{{ section.label }}</p>
            <div class="mt-1 space-y-0.5">
              <p v-for="item in section.items" :key="item.name" class="text-[9px] text-ink-faint">{{ item.name }}</p>
            </div>
          </div>
        </div>
      </section>

      <section class="border border-[#E7E3DE] bg-white">
        <header class="flex items-center justify-between gap-2 border-b border-[#EDE9E4] px-5 py-3">
          <p class="flex items-center gap-2 font-serif text-[14px] font-bold text-brand">
            <span class="h-3.5 w-[3px] bg-brand" />单位基础信息
          </p>
          <span v-if="feedback" class="flex items-center gap-1 text-[10px] text-[#2E7D32]"><CircleCheck :size="12" />{{ feedback }}</span>
        </header>
        <form class="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3" @submit.prevent="notify('单位资料已保存')">
          <label class="block">
            <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>单位类型</span>
            <select v-model="unitInfo.type" class="h-9 w-full border border-[#E7E3DE] bg-white px-2 text-[11.5px] outline-none focus:border-brand/50">
              <option>企业</option><option>事业单位</option><option>政府机关</option><option>个体工商户</option>
            </select>
          </label>
          <label class="block">
            <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>单位全称</span>
            <input v-model="unitInfo.name" type="text" class="h-9 w-full border border-[#E7E3DE] px-3 text-[11.5px] outline-none focus:border-brand/50" />
          </label>
          <label class="block">
            <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>统一社会信用代码</span>
            <input v-model="unitInfo.creditCode" type="text" class="h-9 w-full border border-[#E7E3DE] px-3 text-[11.5px] outline-none focus:border-brand/50" />
          </label>
          <label class="block">
            <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>联系人</span>
            <div class="flex items-center gap-2 border border-[#E7E3DE] px-2">
              <User :size="13" class="text-ink-faint" />
              <input v-model="unitInfo.contact" type="text" class="h-9 w-full border-0 bg-transparent text-[11.5px] outline-none" />
            </div>
          </label>
          <label class="block">
            <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>联系电话</span>
            <div class="flex items-center gap-2 border border-[#E7E3DE] px-2">
              <Phone :size="13" class="text-ink-faint" />
              <input v-model="unitInfo.phone" type="tel" class="h-9 w-full border-0 bg-transparent text-[11.5px] outline-none" />
            </div>
          </label>
          <label class="block">
            <span class="mb-1.5 text-[11px] text-ink">电子邮箱</span>
            <input v-model="unitInfo.email" type="email" class="h-9 w-full border border-[#E7E3DE] px-3 text-[11.5px] outline-none focus:border-brand/50" />
          </label>
          <label class="block sm:col-span-2 lg:col-span-3">
            <span class="mb-1.5 text-[11px] text-ink">注册地址</span>
            <div class="flex items-center gap-2 border border-[#E7E3DE] px-2">
              <MapPin :size="13" class="text-ink-faint shrink-0" />
              <input v-model="unitInfo.address" type="text" class="h-9 w-full border-0 bg-transparent text-[11.5px] outline-none" />
            </div>
          </label>
          <div class="flex items-center gap-3 pt-1 sm:col-span-2 lg:col-span-3">
            <button type="submit" class="flex items-center gap-1.5 bg-brand px-5 py-2 text-[12px] font-semibold text-white transition hover:bg-brand-dark"><Send :size="12" />保存资料</button>
            <button type="button" class="text-[10.5px] text-brand hover:underline">修改登录密码</button>
          </div>
        </form>
      </section>

      <section class="border border-[#E7E3DE] bg-white">
        <header class="flex items-center gap-2 border-b border-[#EDE9E4] px-5 py-3">
          <FileCheck :size="14" class="text-brand" />
          <p class="font-serif text-[14px] font-bold text-brand">单位资质文件</p>
          <span class="ml-auto text-[10px] text-ink-faint">共 {{ liftCerts.length }} 份</span>
        </header>
        <div class="overflow-hidden">
          <div class="hidden grid-cols-[minmax(180px,1.3fr)_130px_110px_110px_80px] gap-3 bg-[#FAFAFA] px-5 py-2 text-[10.5px] text-ink-faint md:grid">
            <span>资质名称</span><span>编号</span><span>发证日期</span><span>有效期</span><span class="text-center">操作</span>
          </div>
          <div
            v-for="c in liftCerts"
            :key="c.name"
            class="grid grid-cols-1 gap-1.5 border-t border-[#F0EDE9] px-5 py-3 md:grid-cols-[minmax(180px,1.3fr)_130px_110px_110px_80px] md:items-center md:gap-3"
          >
            <div class="flex items-center gap-2">
              <span class="rounded-sm border px-1.5 py-0.5 text-[9px]" :class="statusBadgeClass(c.status)">{{ c.status }}</span>
              <span class="text-[11.5px] text-ink">{{ c.name }}</span>
            </div>
            <span class="font-serif text-[10.5px] text-ink-faint">{{ c.no }}</span>
            <span class="text-[10.5px] text-ink-faint">{{ c.issueDate }}</span>
            <span class="text-[10.5px]" :class="c.status === '有效' ? 'text-green-700' : 'text-brand'">{{ c.expireDate }}</span>
            <span class="text-center"><button class="text-[10px] text-brand hover:underline">查看</button></span>
          </div>
        </div>
      </section>
    </div>

    <!-- 维保单位 -->
    <div v-else-if="activeTab === 'maintenance'" class="space-y-3">
      <div class="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <div v-for="stat in maintenanceStats" :key="stat.label" class="relative border border-[#E7E3DE] bg-white px-5 py-4">
          <span class="absolute inset-y-0 left-0 w-[2px]" :class="stat.accent" />
          <p class="text-[11px] text-ink-faint">{{ stat.label }}</p>
          <p class="mt-2 font-serif text-[28px] font-bold leading-none" :class="stat.color">{{ stat.value }}</p>
        </div>
      </div>

      <section class="border border-[#E7E3DE] bg-white">
        <header class="flex flex-wrap items-center gap-2 border-b border-[#EDE9E4] px-5 py-3">
          <p class="flex items-center gap-2 font-serif text-[14px] font-bold text-brand">
            <span class="h-3.5 w-[3px] bg-brand" />维保任务
          </p>
          <span class="text-[10px] text-ink-faint">共 {{ filteredMaintenanceTasks.length }} 条</span>
          <span v-if="feedback" class="flex items-center gap-1 text-[10px] text-[#2E7D32]"><CircleCheck :size="12" />{{ feedback }}</span>
          <select v-model="maintenanceStatusFilter" class="ml-auto h-[30px] border border-[#E7E3DE] bg-white px-2 text-[11px] text-ink outline-none focus:border-brand/50">
            <option v-for="opt in maintenanceStatusOptions" :key="opt" :value="opt">{{ opt }}</option>
          </select>
        </header>
        <div class="hidden grid-cols-[110px_minmax(180px,1.5fr)_76px_100px_80px_76px_92px] gap-3 border-b border-[#EDE9E4] bg-[#FAFAFA] px-5 py-2.5 text-[10.5px] text-ink-faint md:grid">
          <span>任务编号</span><span>电梯/使用单位</span><span>维保类型</span><span>计划/完成</span><span>维保人员</span><span>状态</span><span class="text-center">操作</span>
        </div>
        <div
          v-for="task in filteredMaintenanceTasks"
          :key="task.id"
          class="grid grid-cols-1 gap-2 border-b border-[#F0EDE9] px-5 py-3.5 transition hover:bg-[#FAFAFA] md:grid-cols-[110px_minmax(180px,1.5fr)_76px_100px_80px_76px_92px] md:items-center md:gap-3"
        >
          <span class="font-serif text-[10.5px] text-ink">{{ task.no }}</span>
          <div>
            <p class="text-[11.5px] font-medium text-ink">{{ task.elevator }}</p>
            <p class="mt-0.5 text-[10px] text-ink-faint">{{ task.code }} · {{ task.client }}</p>
          </div>
          <span class="text-[10.5px] text-ink-soft">{{ task.type }}</span>
          <div>
            <p class="text-[10.5px] text-ink-faint">{{ task.planDate }}</p>
            <p v-if="task.actualDate" class="mt-0.5 text-[9.5px] text-[#2E7D32]">完成 {{ task.actualDate }}</p>
          </div>
          <span class="text-[10.5px] text-ink-soft">{{ task.worker }}</span>
          <span>
            <span class="inline-flex border px-1.5 py-0.5 text-[9px]" :class="statusBadgeClass(task.status)">{{ task.status }}</span>
          </span>
          <span class="md:text-center">
            <button class="text-[10px] text-brand hover:underline" @click="openMaintDialog(task)">
              {{ task.status === '已完成' ? '查看' : '登记维保' }}
            </button>
          </span>
        </div>
        <p v-if="!filteredMaintenanceTasks.length" class="px-5 py-10 text-center text-[11px] text-ink-faint">当前筛选条件下暂无维保任务</p>
      </section>

      <div class="grid grid-cols-1 gap-3 xl:grid-cols-3">
        <section class="border border-[#E7E3DE] bg-white">
          <header class="flex items-center gap-2 border-b border-[#EDE9E4] px-4 py-3">
            <p class="flex items-center gap-2 font-serif text-[13px] font-bold text-brand"><span class="h-3 w-[3px] bg-brand" />维保合同</p>
            <span class="ml-auto text-[10px] text-ink-faint">{{ maintenanceContracts.length }} 份</span>
          </header>
          <div class="divide-y divide-[#F0EDE9]">
            <div v-for="contract in maintenanceContracts" :key="contract.no" class="px-4 py-3">
              <div class="flex items-center justify-between gap-2">
                <span class="text-[11.5px] font-medium text-ink">{{ contract.client }}</span>
                <span class="inline-flex border px-1.5 py-0.5 text-[9px]" :class="statusBadgeClass(contract.status)">{{ contract.status }}</span>
              </div>
              <p class="mt-1 text-[10px] text-ink-faint">{{ contract.no }} · 在保电梯 {{ contract.elevators }} 台</p>
              <p class="mt-0.5 text-[10px] text-ink-soft">{{ contract.start }} 至 {{ contract.end }}</p>
            </div>
          </div>
        </section>

        <section class="border border-[#E7E3DE] bg-white">
          <header class="flex items-center gap-2 border-b border-[#EDE9E4] px-4 py-3">
            <p class="flex items-center gap-2 font-serif text-[13px] font-bold text-brand"><span class="h-3 w-[3px] bg-brand" />维保人员资质</p>
            <span class="ml-auto text-[10px] text-ink-faint">{{ maintenanceStaff.length }} 人</span>
          </header>
          <div class="divide-y divide-[#F0EDE9]">
            <div v-for="staff in maintenanceStaff" :key="staff.cert" class="px-4 py-3">
              <div class="flex items-center justify-between gap-2">
                <span class="text-[11.5px] font-medium text-ink">{{ staff.name }}</span>
                <span class="inline-flex border px-1.5 py-0.5 text-[9px]" :class="statusBadgeClass(staff.status)">{{ staff.status }}</span>
              </div>
              <p class="mt-1 text-[10px] text-ink-faint">{{ staff.cert }} · {{ staff.project }}</p>
              <p class="mt-0.5 text-[10px] text-ink-soft">有效期至 {{ staff.expire }}</p>
            </div>
          </div>
        </section>

        <section class="border border-[#E7E3DE] bg-white">
          <header class="flex items-center gap-2 border-b border-[#EDE9E4] px-4 py-3">
            <p class="flex items-center gap-2 font-serif text-[13px] font-bold text-brand"><span class="h-3 w-[3px] bg-brand" />隐患整改跟踪</p>
            <span class="ml-auto text-[10px] text-ink-faint">{{ maintenanceIssues.length }} 项</span>
          </header>
          <div class="divide-y divide-[#F0EDE9]">
            <div v-for="issue in maintenanceIssues" :key="issue.id" class="px-4 py-3">
              <div class="flex items-center justify-between gap-2">
                <span class="text-[11.5px] font-medium text-ink">{{ issue.elevator }}</span>
                <span class="inline-flex border px-1.5 py-0.5 text-[9px]" :class="statusBadgeClass(issue.status)">{{ issue.status }}</span>
              </div>
              <p class="mt-1 text-[10px] text-ink-faint">{{ issue.code }} · {{ issue.source }} · {{ issue.raiseDate }}</p>
              <p class="mt-0.5 text-[10px] leading-5 text-ink-soft">{{ issue.issue }}</p>
            </div>
          </div>
        </section>
      </div>
    </div>

    <!-- 检测单位 -->
    <div v-else-if="activeTab === 'detect'" class="space-y-3">
      <div class="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <div v-for="stat in detectStats" :key="stat.label" class="relative border border-[#E7E3DE] bg-white px-5 py-4">
          <span class="absolute inset-y-0 left-0 w-[2px]" :class="stat.accent" />
          <p class="text-[11px] text-ink-faint">{{ stat.label }}</p>
          <p class="mt-2 font-serif text-[28px] font-bold leading-none" :class="stat.color">{{ stat.value }}</p>
        </div>
      </div>

      <section class="border border-[#E7E3DE] bg-white">
        <header class="flex flex-wrap items-center gap-2 border-b border-[#EDE9E4] px-5 py-3">
          <p class="flex items-center gap-2 font-serif text-[14px] font-bold text-brand">
            <span class="h-3.5 w-[3px] bg-brand" />检测任务
          </p>
          <span class="text-[10px] text-ink-faint">共 {{ filteredDetectTasks.length }} 条</span>
          <span v-if="feedback" class="flex items-center gap-1 text-[10px] text-[#2E7D32]"><CircleCheck :size="12" />{{ feedback }}</span>
          <select v-model="detectStatusFilter" class="ml-auto h-[30px] border border-[#E7E3DE] bg-white px-2 text-[11px] text-ink outline-none focus:border-brand/50">
            <option v-for="opt in detectStatusOptions" :key="opt" :value="opt">{{ opt }}</option>
          </select>
        </header>
        <div class="hidden grid-cols-[120px_minmax(180px,1.5fr)_86px_96px_80px_76px_92px] gap-3 border-b border-[#EDE9E4] bg-[#FAFAFA] px-5 py-2.5 text-[10.5px] text-ink-faint md:grid">
          <span>任务编号</span><span>电梯/使用单位</span><span>检测类型</span><span>计划日期</span><span>检测人员</span><span>状态</span><span class="text-center">操作</span>
        </div>
        <div
          v-for="task in filteredDetectTasks"
          :key="task.id"
          class="grid grid-cols-1 gap-2 border-b border-[#F0EDE9] px-5 py-3.5 transition hover:bg-[#FAFAFA] md:grid-cols-[120px_minmax(180px,1.5fr)_86px_96px_80px_76px_92px] md:items-center md:gap-3"
        >
          <span class="font-serif text-[10.5px] text-ink">{{ task.no }}</span>
          <div>
            <p class="text-[11.5px] font-medium text-ink">{{ task.elevator }}</p>
            <p class="mt-0.5 text-[10px] text-ink-faint">{{ task.code }} · {{ task.client }}</p>
          </div>
          <span class="text-[10.5px] text-ink-soft">{{ task.type }}</span>
          <div>
            <p class="text-[10.5px] text-ink-faint">{{ task.planDate }}</p>
            <p v-if="task.actualDate" class="mt-0.5 text-[9.5px] text-[#2E7D32]">完成 {{ task.actualDate }}</p>
          </div>
          <span class="text-[10.5px] text-ink-soft">{{ task.inspector }}</span>
          <span>
            <span class="inline-flex border px-1.5 py-0.5 text-[9px]" :class="statusBadgeClass(task.status)">{{ task.status }}</span>
          </span>
          <span class="md:text-center">
            <button class="text-[10px] text-brand hover:underline" @click="detectAction(task)">
              {{ task.status === '待受理' ? '开始检测' : task.status === '检测中' ? '录入结果' : '查看结果' }}
            </button>
          </span>
        </div>
        <p v-if="!filteredDetectTasks.length" class="px-5 py-10 text-center text-[11px] text-ink-faint">当前筛选条件下暂无检测任务</p>
      </section>

      <section class="border border-[#E7E3DE] bg-white">
        <header class="flex items-center gap-2 border-b border-[#EDE9E4] px-5 py-3">
          <p class="flex items-center gap-2 font-serif text-[14px] font-bold text-brand">
            <span class="h-3.5 w-[3px] bg-brand" />检测报告
          </p>
          <span class="ml-auto text-[10px] text-ink-faint">共 {{ detectReports.length }} 份</span>
        </header>
        <div class="hidden grid-cols-[160px_minmax(200px,1.5fr)_110px_90px_80px] gap-3 border-b border-[#EDE9E4] bg-[#FAFAFA] px-5 py-2.5 text-[10.5px] text-ink-faint md:grid">
          <span>报告编号</span><span>电梯</span><span>检测日期</span><span>检测结论</span><span class="text-center">状态</span>
        </div>
        <div
          v-for="report in detectReports"
          :key="report.reportNo"
          class="grid grid-cols-1 gap-1.5 border-b border-[#F0EDE9] px-5 py-3 md:grid-cols-[160px_minmax(200px,1.5fr)_110px_90px_80px] md:items-center md:gap-3"
        >
          <span class="font-serif text-[10.5px] text-ink">{{ report.reportNo }}</span>
          <span class="text-[11px] text-ink-soft">{{ report.elevator }}</span>
          <span class="text-[10.5px] text-ink-faint">{{ report.actualDate }}</span>
          <span class="text-[10.5px]" :class="report.conclusion === '不合格' ? 'text-brand' : 'text-green-700'">{{ report.conclusion }}</span>
          <span class="md:text-center"><span class="inline-flex border border-green-600/40 bg-green-50 px-1.5 py-0.5 text-[9px] text-green-700">已出具</span></span>
        </div>
        <p v-if="!detectReports.length" class="px-5 py-8 text-center text-[11px] text-ink-faint">暂无检测报告</p>
      </section>
    </div>

    <!-- 安装单位 -->
    <div v-else-if="activeTab === 'install'" class="space-y-3">
      <div class="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <div v-for="stat in installStats" :key="stat.label" class="relative border border-[#E7E3DE] bg-white px-5 py-4">
          <span class="absolute inset-y-0 left-0 w-[2px]" :class="stat.accent" />
          <p class="text-[11px] text-ink-faint">{{ stat.label }}</p>
          <p class="mt-2 font-serif text-[28px] font-bold leading-none" :class="stat.color">{{ stat.value }}</p>
        </div>
      </div>

      <section class="border border-[#E7E3DE] bg-white">
        <header class="flex flex-wrap items-center gap-2 border-b border-[#EDE9E4] px-5 py-3">
          <p class="flex items-center gap-2 font-serif text-[14px] font-bold text-brand">
            <span class="h-3.5 w-[3px] bg-brand" />安装项目
          </p>
          <span class="text-[10px] text-ink-faint">共 {{ filteredInstallProjects.length }} 个</span>
          <span v-if="feedback" class="flex items-center gap-1 text-[10px] text-[#2E7D32]"><CircleCheck :size="12" />{{ feedback }}</span>
          <select v-model="installStatusFilter" class="ml-auto h-[30px] border border-[#E7E3DE] bg-white px-2 text-[11px] text-ink outline-none focus:border-brand/50">
            <option v-for="opt in installStatusOptions" :key="opt" :value="opt">{{ opt }}</option>
          </select>
        </header>
        <div class="hidden grid-cols-[110px_minmax(180px,1.6fr)_minmax(130px,1fr)_100px_110px_76px_92px] gap-3 border-b border-[#EDE9E4] bg-[#FAFAFA] px-5 py-2.5 text-[10.5px] text-ink-faint md:grid">
          <span>项目编号</span><span>项目名称/使用单位</span><span>施工地址</span><span>计划工期</span><span>施工进度</span><span>状态</span><span class="text-center">操作</span>
        </div>
        <div
          v-for="project in filteredInstallProjects"
          :key="project.id"
          class="grid grid-cols-1 gap-2 border-b border-[#F0EDE9] px-5 py-3.5 transition hover:bg-[#FAFAFA] md:grid-cols-[110px_minmax(180px,1.6fr)_minmax(130px,1fr)_100px_110px_76px_92px] md:items-center md:gap-3"
        >
          <span class="font-serif text-[10.5px] text-ink">{{ project.no }}</span>
          <div>
            <p class="text-[11.5px] font-medium text-ink">{{ project.name }}</p>
            <p class="mt-0.5 text-[10px] text-ink-faint">{{ project.client }} · {{ project.manager }}</p>
          </div>
          <span class="text-[10.5px] text-ink-soft">{{ project.address }}</span>
          <div>
            <p class="text-[10px] text-ink-faint">{{ project.startDate }}</p>
            <p class="mt-0.5 text-[10px] text-ink-faint">{{ project.endDate }}</p>
          </div>
          <div>
            <div class="flex items-center gap-2">
              <div class="h-1.5 w-16 bg-[#F0EDE9]">
                <div class="h-full bg-brand" :style="{ width: `${project.progress}%` }" />
              </div>
              <span class="text-[10px] text-ink-soft">{{ project.progress }}%</span>
            </div>
          </div>
          <span>
            <span class="inline-flex border px-1.5 py-0.5 text-[9px]" :class="statusBadgeClass(project.status)">{{ project.status }}</span>
          </span>
          <span class="md:text-center">
            <button class="text-[10px] text-brand hover:underline" @click="installAction(project)">
              {{ project.status === '施工中' ? '更新进度' : project.status === '待验收' ? '提交验收' : '查看' }}
            </button>
          </span>
        </div>
        <p v-if="!filteredInstallProjects.length" class="px-5 py-10 text-center text-[11px] text-ink-faint">当前筛选条件下暂无安装项目</p>
      </section>

      <div class="grid grid-cols-1 gap-3 xl:grid-cols-2">
        <section class="border border-[#E7E3DE] bg-white">
          <header class="flex items-center gap-2 border-b border-[#EDE9E4] px-4 py-3">
            <p class="flex items-center gap-2 font-serif text-[13px] font-bold text-brand"><span class="h-3 w-[3px] bg-brand" />施工告知</p>
            <span class="ml-auto text-[10px] text-ink-faint">{{ installNotices.length }} 条</span>
          </header>
          <div class="divide-y divide-[#F0EDE9]">
            <div v-for="notice in installNotices" :key="notice.no" class="flex items-start justify-between gap-3 px-4 py-3">
              <div class="min-w-0">
                <p class="text-[11.5px] text-ink">{{ notice.project }}</p>
                <p class="mt-1 text-[10px] text-ink-faint">{{ notice.no }} · {{ notice.type }} · {{ notice.submitDate }}</p>
              </div>
              <span class="shrink-0 inline-flex border px-1.5 py-0.5 text-[9px]" :class="statusBadgeClass(notice.status)">{{ notice.status }}</span>
            </div>
          </div>
        </section>

        <section class="border border-[#E7E3DE] bg-white">
          <header class="flex items-center gap-2 border-b border-[#EDE9E4] px-4 py-3">
            <p class="flex items-center gap-2 font-serif text-[13px] font-bold text-brand"><span class="h-3 w-[3px] bg-brand" />安装人员资质</p>
            <span class="ml-auto text-[10px] text-ink-faint">{{ installStaff.length }} 人</span>
          </header>
          <div class="divide-y divide-[#F0EDE9]">
            <div v-for="staff in installStaff" :key="staff.cert" class="flex items-start justify-between gap-3 px-4 py-3">
              <div class="min-w-0">
                <p class="text-[11.5px] text-ink">{{ staff.name }}</p>
                <p class="mt-1 text-[10px] text-ink-faint">{{ staff.cert }} · {{ staff.project }}</p>
                <p class="mt-0.5 text-[10px] text-ink-soft">有效期至 {{ staff.expire }}</p>
              </div>
              <span class="shrink-0 inline-flex border px-1.5 py-0.5 text-[9px]" :class="statusBadgeClass(staff.status)">{{ staff.status }}</span>
            </div>
          </div>
        </section>
      </div>
    </div>

    <!-- 检验机构协同 -->
    <div v-else class="space-y-3">
      <div class="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <div v-for="stat in inspectStats" :key="stat.label" class="relative border border-[#E7E3DE] bg-white px-5 py-4">
          <span class="absolute inset-y-0 left-0 w-[2px]" :class="stat.accent" />
          <p class="text-[11px] text-ink-faint">{{ stat.label }}</p>
          <p class="mt-2 font-serif text-[28px] font-bold leading-none" :class="stat.color">{{ stat.value }}</p>
        </div>
      </div>

      <section class="border border-[#E7E3DE] bg-white">
        <header class="flex flex-wrap items-center gap-2 border-b border-[#EDE9E4] px-5 py-3">
          <p class="flex items-center gap-2 font-serif text-[14px] font-bold text-brand">
            <span class="h-3.5 w-[3px] bg-brand" />报检与检验协同
          </p>
          <span v-if="feedback" class="flex items-center gap-1 text-[10px] text-[#2E7D32]"><CircleCheck :size="12" />{{ feedback }}</span>
          <select v-model="inspectStatusFilter" class="ml-auto h-[30px] border border-[#E7E3DE] bg-white px-2 text-[11px] text-ink outline-none focus:border-brand/50">
            <option v-for="opt in inspectStatusOptions" :key="opt" :value="opt">{{ opt }}</option>
          </select>
          <button class="flex items-center gap-1.5 border border-brand bg-brand px-3 py-1.5 text-[11px] font-medium text-white transition hover:bg-brand-dark" @click="openNewInspectDialog">
            <Plus :size="12" />新增报检
          </button>
        </header>
        <div class="hidden grid-cols-[120px_minmax(180px,1.5fr)_80px_100px_80px_76px_92px] gap-3 border-b border-[#EDE9E4] bg-[#FAFAFA] px-5 py-2.5 text-[10.5px] text-ink-faint md:grid">
          <span>报检单号</span><span>电梯/使用单位</span><span>检验类型</span><span>计划检验</span><span>检验人员</span><span>状态</span><span class="text-center">操作</span>
        </div>
        <div
          v-for="order in filteredInspectOrders"
          :key="order.id"
          class="grid grid-cols-1 gap-2 border-b border-[#F0EDE9] px-5 py-3.5 transition hover:bg-[#FAFAFA] md:grid-cols-[120px_minmax(180px,1.5fr)_80px_100px_80px_76px_92px] md:items-center md:gap-3"
        >
          <span class="font-serif text-[10.5px] text-ink">{{ order.no }}</span>
          <div>
            <p class="text-[11.5px] font-medium text-ink">{{ order.elevator }}</p>
            <p class="mt-0.5 text-[10px] text-ink-faint">{{ order.code }} · {{ order.client }}</p>
          </div>
          <span class="text-[10.5px] text-ink-soft">{{ order.type }}</span>
          <span class="text-[10.5px] text-ink-faint">{{ order.planDate }}</span>
          <span class="text-[10.5px] text-ink-soft">{{ order.inspector || '—' }}</span>
          <span>
            <span class="inline-flex border px-1.5 py-0.5 text-[9px]" :class="statusBadgeClass(order.status)">{{ order.status }}</span>
          </span>
          <span class="md:text-center">
            <button class="text-[10px] text-brand hover:underline" @click="inspectAction(order)">{{ inspectActionLabel(order) }}</button>
          </span>
        </div>
        <p v-if="!filteredInspectOrders.length" class="px-5 py-10 text-center text-[11px] text-ink-faint">当前筛选条件下暂无报检记录</p>
      </section>

      <section class="border border-[#E7E3DE] bg-white">
        <header class="flex items-center gap-2 border-b border-[#EDE9E4] px-5 py-3">
          <p class="flex items-center gap-2 font-serif text-[14px] font-bold text-brand">
            <span class="h-3.5 w-[3px] bg-brand" />检验报告与意见通知书
          </p>
          <span class="ml-auto text-[10px] text-ink-faint">共 {{ inspectDocs.length }} 份</span>
        </header>
        <div class="hidden grid-cols-[170px_110px_minmax(200px,1.5fr)_110px_90px_80px] gap-3 border-b border-[#EDE9E4] bg-[#FAFAFA] px-5 py-2.5 text-[10.5px] text-ink-faint md:grid">
          <span>文书编号</span><span>类型</span><span>电梯</span><span>出具日期</span><span>结论/问题</span><span class="text-center">状态</span>
        </div>
        <div
          v-for="doc in inspectDocs"
          :key="doc.no"
          class="grid grid-cols-1 gap-1.5 border-b border-[#F0EDE9] px-5 py-3 md:grid-cols-[170px_110px_minmax(200px,1.5fr)_110px_90px_80px] md:items-center md:gap-3"
        >
          <span class="font-serif text-[10.5px] text-ink">{{ doc.no }}</span>
          <span class="text-[10.5px] text-ink-soft">{{ doc.type }}</span>
          <span class="text-[11px] text-ink-soft">{{ doc.elevator }}</span>
          <span class="text-[10.5px] text-ink-faint">{{ doc.date }}</span>
          <span class="text-[10.5px]" :class="doc.result === '存在问题' ? 'text-brand' : 'text-green-700'">{{ doc.result }}</span>
          <span class="md:text-center">
            <span class="inline-flex border px-1.5 py-0.5 text-[9px]" :class="statusBadgeClass(doc.status)">{{ doc.status }}</span>
          </span>
        </div>
        <p v-if="!inspectDocs.length" class="px-5 py-8 text-center text-[11px] text-ink-faint">暂无检验文书</p>
      </section>
    </div>

    <!-- 维保记录弹窗 -->
    <BaseModal v-model:open="maintDialogOpen" :title="maintReadonly ? '维保记录详情' : '登记维保记录'" width="md" :close-on-overlay="false">
      <div v-if="activeMaintTask" class="mb-4 border border-[#ECE9E4] bg-[#FAFAF8] px-4 py-3">
        <p class="text-[12px] font-medium text-ink">{{ activeMaintTask.elevator }}</p>
        <p class="mt-1 text-[10.5px] text-ink-soft">{{ activeMaintTask.code }} · {{ activeMaintTask.client }} · {{ activeMaintTask.type }}</p>
        <p class="mt-0.5 text-[10px] text-ink-faint">任务编号 {{ activeMaintTask.no }} · 计划日期 {{ activeMaintTask.planDate }}</p>
      </div>
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <p v-if="maintFormError" class="sm:col-span-2 border border-[#F5C6C6] bg-[#FDF3F3] px-3 py-2 text-[10.5px] text-[#C0362C]">{{ maintFormError }}</p>
        <label class="block">
          <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>实际维保日期</span>
          <input v-model="maintForm.date" type="date" :disabled="maintReadonly" class="h-9 w-full border border-[#E7E3DE] px-3 text-[11.5px] outline-none focus:border-brand/50 disabled:bg-[#FAFAFA]" />
        </label>
        <label class="block">
          <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>维保人员</span>
          <input v-model="maintForm.worker" type="text" :disabled="maintReadonly" class="h-9 w-full border border-[#E7E3DE] px-3 text-[11.5px] outline-none focus:border-brand/50 disabled:bg-[#FAFAFA]" />
        </label>
        <label class="block">
          <span class="mb-1.5 text-[11px] text-ink">维保结论</span>
          <select v-model="maintForm.conclusion" :disabled="maintReadonly" class="h-9 w-full border border-[#E7E3DE] bg-white px-2 text-[11.5px] text-ink outline-none focus:border-brand/50 disabled:bg-[#FAFAFA]">
            <option value="正常">正常</option>
            <option value="存在隐患">存在隐患</option>
          </select>
        </label>
        <label class="block">
          <span class="mb-1.5 text-[11px] text-ink">备注</span>
          <input v-model="maintForm.remark" type="text" :disabled="maintReadonly" class="h-9 w-full border border-[#E7E3DE] px-3 text-[11.5px] outline-none focus:border-brand/50 disabled:bg-[#FAFAFA]" />
        </label>
        <label v-if="maintForm.conclusion === '存在隐患'" class="block sm:col-span-2">
          <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>隐患描述</span>
          <textarea v-model="maintForm.issue" :disabled="maintReadonly" rows="3" placeholder="请描述发现的隐患及处理建议" class="w-full border border-[#E7E3DE] px-3 py-2 text-[11.5px] outline-none focus:border-brand/50 disabled:bg-[#FAFAFA]" />
        </label>
      </div>
      <template #footer>
        <div class="flex items-center justify-end gap-2">
          <button type="button" class="border border-[#E7E3DE] bg-white px-4 py-1.5 text-[11.5px] text-ink-soft transition hover:border-brand/40 hover:text-brand" @click="maintDialogOpen = false">{{ maintReadonly ? '关闭' : '取消' }}</button>
          <button v-if="!maintReadonly" type="button" class="bg-brand px-5 py-1.5 text-[11.5px] font-medium text-white transition hover:bg-brand-dark" @click="submitMaintRecord">保存记录</button>
        </div>
      </template>
    </BaseModal>

    <!-- 检测结果弹窗 -->
    <BaseModal v-model:open="detectDialogOpen" :title="detectReadonly ? '检测结果详情' : '录入检测结果'" width="md" :close-on-overlay="false">
      <div v-if="activeDetectTask" class="mb-4 border border-[#ECE9E4] bg-[#FAFAF8] px-4 py-3">
        <p class="text-[12px] font-medium text-ink">{{ activeDetectTask.elevator }}</p>
        <p class="mt-1 text-[10.5px] text-ink-soft">{{ activeDetectTask.code }} · {{ activeDetectTask.client }} · {{ activeDetectTask.type }}</p>
        <p class="mt-0.5 text-[10px] text-ink-faint">任务编号 {{ activeDetectTask.no }} · 计划日期 {{ activeDetectTask.planDate }}</p>
      </div>
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <p v-if="detectFormError" class="sm:col-span-2 border border-[#F5C6C6] bg-[#FDF3F3] px-3 py-2 text-[10.5px] text-[#C0362C]">{{ detectFormError }}</p>
        <label class="block">
          <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>实际检测日期</span>
          <input v-model="detectForm.date" type="date" :disabled="detectReadonly" class="h-9 w-full border border-[#E7E3DE] px-3 text-[11.5px] outline-none focus:border-brand/50 disabled:bg-[#FAFAFA]" />
        </label>
        <label class="block">
          <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>检测人员</span>
          <input v-model="detectForm.inspector" type="text" :disabled="detectReadonly" class="h-9 w-full border border-[#E7E3DE] px-3 text-[11.5px] outline-none focus:border-brand/50 disabled:bg-[#FAFAFA]" />
        </label>
        <label class="block">
          <span class="mb-1.5 text-[11px] text-ink">检测结论</span>
          <select v-model="detectForm.conclusion" :disabled="detectReadonly" class="h-9 w-full border border-[#E7E3DE] bg-white px-2 text-[11.5px] text-ink outline-none focus:border-brand/50 disabled:bg-[#FAFAFA]">
            <option value="合格">合格</option>
            <option value="不合格">不合格</option>
          </select>
        </label>
        <label class="block">
          <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>报告编号</span>
          <input v-model="detectForm.reportNo" type="text" :disabled="detectReadonly" class="h-9 w-full border border-[#E7E3DE] px-3 text-[11.5px] outline-none focus:border-brand/50 disabled:bg-[#FAFAFA]" />
        </label>
        <label v-if="detectForm.conclusion === '不合格'" class="block sm:col-span-2">
          <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>不合格项说明</span>
          <textarea v-model="detectForm.issue" :disabled="detectReadonly" rows="3" placeholder="请描述不合格项目及整改建议" class="w-full border border-[#E7E3DE] px-3 py-2 text-[11.5px] outline-none focus:border-brand/50 disabled:bg-[#FAFAFA]" />
        </label>
      </div>
      <template #footer>
        <div class="flex items-center justify-end gap-2">
          <button type="button" class="border border-[#E7E3DE] bg-white px-4 py-1.5 text-[11.5px] text-ink-soft transition hover:border-brand/40 hover:text-brand" @click="detectDialogOpen = false">{{ detectReadonly ? '关闭' : '取消' }}</button>
          <button v-if="!detectReadonly" type="button" class="bg-brand px-5 py-1.5 text-[11.5px] font-medium text-white transition hover:bg-brand-dark" @click="submitDetectResult">保存结果</button>
        </div>
      </template>
    </BaseModal>

    <!-- 安装进度弹窗 -->
    <BaseModal v-model:open="progressDialogOpen" :title="progressReadonly ? '项目进度详情' : '更新施工进度'" width="md" :close-on-overlay="false">
      <div v-if="activeProject" class="mb-4 border border-[#ECE9E4] bg-[#FAFAF8] px-4 py-3">
        <p class="text-[12px] font-medium text-ink">{{ activeProject.name }}</p>
        <p class="mt-1 text-[10.5px] text-ink-soft">{{ activeProject.no }} · {{ activeProject.client }}</p>
        <p class="mt-0.5 text-[10px] text-ink-faint">{{ activeProject.address }} · 工期 {{ activeProject.startDate }} 至 {{ activeProject.endDate }}</p>
      </div>
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <p v-if="progressFormError" class="sm:col-span-2 border border-[#F5C6C6] bg-[#FDF3F3] px-3 py-2 text-[10.5px] text-[#C0362C]">{{ progressFormError }}</p>
        <label class="block">
          <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>施工进度（%）</span>
          <input v-model.number="progressForm.progress" type="number" min="0" max="100" :disabled="progressReadonly" class="h-9 w-full border border-[#E7E3DE] px-3 text-[11.5px] outline-none focus:border-brand/50 disabled:bg-[#FAFAFA]" />
          <p class="mt-1 text-[9.5px] text-ink-faint">进度达到 100% 后项目进入待验收状态</p>
        </label>
        <label class="block">
          <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>施工负责人</span>
          <input v-model="progressForm.manager" type="text" :disabled="progressReadonly" class="h-9 w-full border border-[#E7E3DE] px-3 text-[11.5px] outline-none focus:border-brand/50 disabled:bg-[#FAFAFA]" />
        </label>
        <label class="block sm:col-span-2">
          <span class="mb-1.5 text-[11px] text-ink">进度说明</span>
          <textarea v-model="progressForm.remark" :disabled="progressReadonly" rows="3" placeholder="如：轿厢安装完成，进入调试阶段" class="w-full border border-[#E7E3DE] px-3 py-2 text-[11.5px] outline-none focus:border-brand/50 disabled:bg-[#FAFAFA]" />
        </label>
      </div>
      <template #footer>
        <div class="flex items-center justify-end gap-2">
          <button type="button" class="border border-[#E7E3DE] bg-white px-4 py-1.5 text-[11.5px] text-ink-soft transition hover:border-brand/40 hover:text-brand" @click="progressDialogOpen = false">{{ progressReadonly ? '关闭' : '取消' }}</button>
          <button v-if="!progressReadonly" type="button" class="bg-brand px-5 py-1.5 text-[11.5px] font-medium text-white transition hover:bg-brand-dark" @click="submitProgress">保存进度</button>
        </div>
      </template>
    </BaseModal>

    <!-- 检验协同办理弹窗 -->
    <BaseModal v-model:open="inspectDialogOpen" :title="inspectDialogTitle" width="md" :close-on-overlay="false">
      <div v-if="activeInspectOrder" class="mb-4 border border-[#ECE9E4] bg-[#FAFAF8] px-4 py-3">
        <p class="text-[12px] font-medium text-ink">{{ activeInspectOrder.elevator }}</p>
        <p class="mt-1 text-[10.5px] text-ink-soft">{{ activeInspectOrder.code }} · {{ activeInspectOrder.client }} · {{ activeInspectOrder.type }}</p>
        <p class="mt-0.5 text-[10px] text-ink-faint">报检单号 {{ activeInspectOrder.no }} · 申报日期 {{ activeInspectOrder.submitDate }}</p>
      </div>
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <p v-if="inspectFormError" class="sm:col-span-2 border border-[#F5C6C6] bg-[#FDF3F3] px-3 py-2 text-[10.5px] text-[#C0362C]">{{ inspectFormError }}</p>

        <template v-if="activeInspectOrder?.status === '已受理'">
          <label class="block">
            <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>计划检验日期</span>
            <input v-model="inspectForm.planDate" type="date" class="h-9 w-full border border-[#E7E3DE] px-3 text-[11.5px] outline-none focus:border-brand/50" />
          </label>
          <label class="block">
            <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>检验人员</span>
            <input v-model="inspectForm.inspector" type="text" placeholder="检验人员姓名" class="h-9 w-full border border-[#E7E3DE] px-3 text-[11.5px] outline-none focus:border-brand/50" />
          </label>
        </template>

        <template v-else-if="activeInspectOrder?.status === '检验中'">
          <label class="block">
            <span class="mb-1.5 text-[11px] text-ink">检验结论</span>
            <select v-model="inspectForm.conclusion" class="h-9 w-full border border-[#E7E3DE] bg-white px-2 text-[11.5px] text-ink outline-none focus:border-brand/50">
              <option value="合格">合格</option>
              <option value="不合格">不合格（出具意见通知书）</option>
            </select>
          </label>
          <label class="block">
            <span class="mb-1.5 text-[11px] text-ink">检验人员</span>
            <input v-model="inspectForm.inspector" type="text" disabled class="h-9 w-full border border-[#E7E3DE] bg-[#FAFAFA] px-3 text-[11.5px] text-ink-soft outline-none" />
          </label>
          <label v-if="inspectForm.conclusion === '不合格'" class="block sm:col-span-2">
            <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>不合格问题描述</span>
            <textarea v-model="inspectForm.issue" rows="3" placeholder="请填写不合格项目及整改要求" class="w-full border border-[#E7E3DE] px-3 py-2 text-[11.5px] outline-none focus:border-brand/50" />
          </label>
        </template>

        <template v-else-if="activeInspectOrder?.status === '待整改'">
          <div class="sm:col-span-2 border border-brand/20 bg-brand-soft/30 px-3 py-2 text-[10.5px] leading-5 text-brand">
            存在问题：{{ activeInspectOrder.issue || '—' }}
          </div>
          <label class="block sm:col-span-2">
            <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>整改回复</span>
            <textarea v-model="inspectForm.reply" rows="4" placeholder="请填写整改措施、完成情况与佐证材料说明" class="w-full border border-[#E7E3DE] px-3 py-2 text-[11.5px] outline-none focus:border-brand/50" />
          </label>
        </template>

        <template v-else-if="activeInspectOrder?.status === '已完成'">
          <div class="sm:col-span-2 grid grid-cols-2 gap-3 border border-[#ECE9E4] bg-[#FAFAF8] px-4 py-3 text-[10.5px]">
            <p><span class="text-ink-faint">计划检验：</span>{{ activeInspectOrder.planDate }}</p>
            <p><span class="text-ink-faint">检验人员：</span>{{ activeInspectOrder.inspector || '—' }}</p>
            <p><span class="text-ink-faint">检验结论：</span>{{ activeInspectOrder.conclusion || '—' }}</p>
            <p><span class="text-ink-faint">整改回复：</span>{{ activeInspectOrder.reply || '无需整改' }}</p>
          </div>
        </template>
      </div>
      <template #footer>
        <div class="flex items-center justify-end gap-2">
          <button type="button" class="border border-[#E7E3DE] bg-white px-4 py-1.5 text-[11.5px] text-ink-soft transition hover:border-brand/40 hover:text-brand" @click="inspectDialogOpen = false">{{ inspectReadonly ? '关闭' : '取消' }}</button>
          <button v-if="!inspectReadonly" type="button" class="bg-brand px-5 py-1.5 text-[11.5px] font-medium text-white transition hover:bg-brand-dark" @click="submitInspectOrder">
            {{ activeInspectOrder?.status === '已受理' ? '确认安排' : activeInspectOrder?.status === '检验中' ? '提交结论' : '提交回复' }}
          </button>
        </div>
      </template>
    </BaseModal>

    <!-- 新增报检弹窗 -->
    <BaseModal v-model:open="newInspectOpen" title="新增报检申请" width="md" :close-on-overlay="false">
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <p v-if="newInspectError" class="sm:col-span-2 border border-[#F5C6C6] bg-[#FDF3F3] px-3 py-2 text-[10.5px] text-[#C0362C]">{{ newInspectError }}</p>
        <label class="block sm:col-span-2">
          <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>报检电梯</span>
          <select v-model="newInspectForm.elevatorIndex" class="h-9 w-full border border-[#E7E3DE] bg-white px-2 text-[11.5px] text-ink outline-none focus:border-brand/50">
            <option v-for="(opt, index) in elevatorOptions" :key="opt.code" :value="String(index)">{{ opt.client }} · {{ opt.name }}（{{ opt.code }}）</option>
          </select>
        </label>
        <label class="block">
          <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>检验类型</span>
          <select v-model="newInspectForm.type" class="h-9 w-full border border-[#E7E3DE] bg-white px-2 text-[11.5px] text-ink outline-none focus:border-brand/50">
            <option>定期检验</option>
            <option>监督检验</option>
            <option>复检</option>
          </select>
        </label>
        <label class="block">
          <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>期望检验日期</span>
          <input v-model="newInspectForm.planDate" type="date" class="h-9 w-full border border-[#E7E3DE] px-3 text-[11.5px] outline-none focus:border-brand/50" />
        </label>
      </div>
      <template #footer>
        <div class="flex items-center justify-end gap-2">
          <button type="button" class="border border-[#E7E3DE] bg-white px-4 py-1.5 text-[11.5px] text-ink-soft transition hover:border-brand/40 hover:text-brand" @click="newInspectOpen = false">取消</button>
          <button type="button" class="bg-brand px-5 py-1.5 text-[11.5px] font-medium text-white transition hover:bg-brand-dark" @click="submitNewInspect">提交报检</button>
        </div>
      </template>
    </BaseModal>
  </div>
</template>

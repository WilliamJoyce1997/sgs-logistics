import {
  certificationGroups,
  courses,
  ehsGroups,
  hotHeadlines,
  newsArticles,
  products,
  stats,
  testingTabs,
  trainingGroups
} from './site'
import testingLab from '../assets/img/testing-lab.jpg'
import inspectionImg from '../assets/img/inspection.jpg'
import clearanceImg from '../assets/img/clearance.jpg'
import courseAudit from '../assets/img/c-audit.jpg'
import courseTraining from '../assets/img/c-training.jpg'
import courseAuto from '../assets/img/c-auto.jpg'
import courseFactory from '../assets/img/c-factory.jpg'
import heroClimate from '../assets/img/hero-climate2.jpg'
import heroMedical from '../assets/img/hero-medical2.jpg'
import heroBattery from '../assets/img/hero-battery2.jpg'
import corporateHq from '../assets/img/corporate-hq.jpg'
import productTextile from '../assets/img/p-textile.jpg'
import productTextileExport from '../assets/img/p-textile-export.jpg'
import productMicro from '../assets/img/p-micro.jpg'
import productElectronics from '../assets/img/p-electronics.jpg'
import productChemical from '../assets/img/p-chemical.jpg'
import productFood from '../assets/img/p-food.jpg'

export type CatalogItem = { name: string; desc?: string; hot?: boolean }
export type CatalogGroup = { title: string; desc?: string; items: CatalogItem[] }
export type CatalogProcess = { no: string; title: string; desc: string }
export type CatalogFaq = { q: string; a: string }
export type CatalogPageData = {
  key: string
  kicker: string
  title: string
  desc: string
  badge: string
  image: string
  stats: { value: string; label: string }[]
  groups: CatalogGroup[]
  process: CatalogProcess[]
  faqs: CatalogFaq[]
  related: { label: string; href: string }[]
  showCourses?: boolean
}

const trainingItemDesc: Record<string, string> = {
  'ISO 9001:2015 质量管理体系内审员': '标准条款、审核流程与不符合项案例分析',
  'ISO 14001:2015 环境管理体系内审员': '环境因素识别、合规义务与内审技巧',
  'ISO 45001:2018 职业健康安全内审员': '危险源辨识、风险控制与审核实务',
  '新版 FMEA 失效模式培训': 'AIAG&VDA 七步法、评分准则与改进闭环',
  '传统 QC 七大手法': '数据收集、分析与质量改进工具应用',
  '精益六西格玛培训咨询': 'DMAIC 方法、项目选择与收益评估',
  '食品安全在线课程之生产环节合规': '生产过程关键控制点与合规要点',
  'AIAG&VDA FMEA 在线培训': '线上案例演练与 FMEA 表单实操',
  'ISO 9001 内审员混合式课程': '线上学习 + 线下演练的混合式能力培养'
}

export const catalogPages: Record<string, CatalogPageData> = {
  testing: {
    key: 'testing',
    kicker: 'TESTING & ANALYSIS',
    title: '分析测试服务',
    desc: '从原材料到终端产品，覆盖工业、消费品、食品、纺织与矿产领域，以专业实验室能力为质量与合规提供可靠依据。',
    badge: '我院分析测试',
    image: testingLab,
    stats: [
      { value: '42', label: '认可检测能力领域' },
      { value: '2,000+', label: '全球实验室与分支机构' },
      { value: '99.6%', label: '报告一次合格率' }
    ],
    groups: testingTabs.map((tab) => ({
      title: tab.label,
      desc: `面向${tab.label}领域的专项测试与分析服务`,
      items: tab.items.map((item) => ({ name: item.name, desc: item.desc, hot: item.hot }))
    })),
    process: [
      { no: '01', title: '需求评估', desc: '明确产品类别、测试标准与目标市场' },
      { no: '02', title: '方案与报价', desc: '确定测试项目、样品数量与周期' },
      { no: '03', title: '样品测试', desc: '实验室按标准执行测试并记录数据' },
      { no: '04', title: '报告交付', desc: '出具测试报告并解读结果与风险' }
    ],
    faqs: [
      { q: '如何判断产品需要做哪些测试项目？', a: '可根据目标市场法规、产品类别与客户要求确定。我院顾问会结合出口国家、材料与用途，给出测试项目建议。' },
      { q: '测试周期一般多久？', a: '常规理化项目通常 3-5 个工作日，复杂项目或涉及微生物、老化等测试的周期会相应延长，报价时会明确说明。' },
      { q: '报告是否可用于清关或平台入驻？', a: '我院出具的测试报告可用于贸易、清关及多数电商平台合规审核，具体以目的国监管要求与报告类型为准。' }
    ],
    related: [
      { label: '现场检验服务', href: '/inspection' },
      { label: '体系认证与企业审核', href: '/certification' },
      { label: '检测超市在线下单', href: '/mall' }
    ]
  },
  inspection: {
    key: 'inspection',
    kicker: 'FIELD INSPECTION',
    title: '现场检验服务',
    desc: '从生产终期到装船前，从监装到在役检验，我院以全球网络守护每一票货物的质量与贸易安全。',
    badge: '我院现场检验',
    image: inspectionImg,
    stats: [
      { value: '30+', label: '覆盖主要口岸与产业带' },
      { value: '4.6', label: '平均出证自然日' },
      { value: '6', label: '大类现场检验服务' }
    ],
    groups: [
      {
        title: '生产与装运检验',
        desc: '覆盖生产终期、装船前与装运过程的质量与数量确认',
        items: [
          { name: '工业产品检验', desc: '确保产品质量，保障贸易顺利进行' },
          { name: '装船前检验', desc: '确保产品符合质量标准、技术规格和合约要求' },
          { name: '监装服务', desc: '监督货物按约定数量与方式安全装载' },
          { name: '生产终期产品检验', desc: '按 AQL 抽样确认批量产品质量' }
        ]
      },
      {
        title: '食品与消费品检验',
        desc: '面向食品、农产品与消费品的现场质量评估',
        items: [
          { name: '食品检验服务', desc: '减少风险，确保合规' },
          { name: '生鲜检验', desc: '新鲜度、感官与冷链状态评估' },
          { name: '货架检验', desc: '零售终端产品状态与标签核查' },
          { name: '仓储物流评估', desc: '仓储条件、温湿度与运输风险评估' }
        ]
      },
      {
        title: '工业与资源检验',
        desc: '面向化工、矿产与大型装备的贸易检验',
        items: [
          { name: '化工品检验', desc: '专业化工贸易检验服务' },
          { name: '工业矿检验', desc: '工业矿贸易检验与品质确认' },
          { name: '石化产品贸易检验', desc: '货物转移过程监控与品质保障' },
          { name: 'LNG 船气密性检验', desc: 'NO.96 与 MARK III 舱型密性试验' }
        ]
      }
    ],
    process: [
      { no: '01', title: '委托受理', desc: '确认货物、地点、检验标准与时间窗口' },
      { no: '02', title: '现场施检', desc: '检验员按约定到达现场执行抽检与监装' },
      { no: '03', title: '结果评定', desc: '对照合同与标准，记录数量、质量与异常' },
      { no: '04', title: '出具报告', desc: '签发检验报告，支持贸易与清关使用' }
    ],
    faqs: [
      { q: '现场检验需要提前多久预约？', a: '建议在计划装运或生产完成前 3-5 个工作日预约，以便安排检验员与现场时间窗口。' },
      { q: '是否可以覆盖多个工厂或港口？', a: '可以。我院在全国主要口岸与产业带设有服务网络，可根据货物分布安排多点检验。' },
      { q: '检验报告包含哪些内容？', a: '通常包含货物描述、数量、包装、抽样情况、检验结果、现场照片与结论，可按客户要求补充。' }
    ],
    related: [
      { label: '清关与贸易支持', href: '/government' },
      { label: '分析测试服务', href: '/testing' },
      { label: '培训服务', href: '/training' }
    ]
  },
  certification: {
    key: 'certification',
    kicker: 'CERTIFICATION & AUDIT',
    title: '体系认证与企业审核',
    desc: '通用体系、行业标准与企业责任审核，我院以国际认可的审核能力，帮助企业建立可持续的信任基础。',
    badge: '我院认证与审核',
    image: courseAudit,
    stats: [
      { value: '12+', label: '通用管理体系标准' },
      { value: '40+', label: '行业认证与审核方案' },
      { value: '98%', label: '客户认证续期率' }
    ],
    groups: certificationGroups.map((group) => ({
      title: group.title,
      desc: group.desc,
      items: group.links.map((name) => ({ name }))
    })),
    process: [
      { no: '01', title: '申请受理', desc: '确认认证范围、标准与组织边界' },
      { no: '02', title: '文件评审', desc: '评审管理体系文件与运行记录' },
      { no: '03', title: '现场审核', desc: '审核员现场访谈、抽样与符合性验证' },
      { no: '04', title: '证书签发', desc: '通过审核后签发证书并安排监督审核' }
    ],
    faqs: [
      { q: '认证周期一般需要多久？', a: '单个体系通常 1-3 个月，取决于组织规模、体系成熟度与整改情况。多体系整合认证可缩短整体周期。' },
      { q: '证书是否国际认可？', a: '我院获得 UKAS、ANAB 等国际认可机构授权，签发的证书在全球范围内具有广泛认可度。' },
      { q: '是否提供预审核和差距分析？', a: '提供。可在正式审核前开展差距分析，帮助组织识别体系薄弱环节并制定改进计划。' }
    ],
    related: [
      { label: '培训服务', href: '/training' },
      { label: '环境健康安全', href: '/ehs' },
      { label: '在线讲堂', href: '/courses' }
    ]
  },
  training: {
    key: 'training',
    kicker: 'HHJCY TRAINING',
    title: '培训服务',
    desc: '从标准解读到实战落地，我院培训中心以体系化课程与专家讲师团队，助力个人成长与企业能力建设。',
    badge: '我院培训中心',
    image: courseTraining,
    stats: [
      { value: '300+', label: '年度公开课与在线课程' },
      { value: '20+', label: '年培训服务经验' },
      { value: '6,000+', label: '年度培训学员' }
    ],
    groups: trainingGroups.map((group) => ({
      title: group.title,
      desc: group.desc,
      items: group.links.map((name) => ({ name, desc: trainingItemDesc[name] ?? '结合标准要求与岗位场景的系统课程' }))
    })),
    process: [
      { no: '01', title: '选课报名', desc: '根据岗位与能力目标选择课程' },
      { no: '02', title: '课程学习', desc: '线上或线下完成课程与案例研讨' },
      { no: '03', title: '考核评估', desc: '通过测验或实操评估学习成果' },
      { no: '04', title: '证书发放', desc: '合格学员获得我院培训证书' }
    ],
    faqs: [
      { q: '是否支持企业定制内训？', a: '支持。可结合企业行业、岗位与体系现状定制课程内容、案例与考核方式，安排讲师到企业授课。' },
      { q: '线上课程可以回看吗？', a: '多数线上课程支持在有效期内回看，具体以课程页面说明为准。' },
      { q: '培训证书有什么作用？', a: '我院培训证书可作为岗位能力与培训经历证明，部分课程可衔接审核员或专业资格发展路径。' }
    ],
    related: [
      { label: '在线讲堂', href: '/courses' },
      { label: '体系认证与企业审核', href: '/certification' },
      { label: '价格查询', href: '/quote' }
    ],
    showCourses: true
  },
  ehs: {
    key: 'ehs',
    kicker: 'ENVIRONMENT, HEALTH & SAFETY',
    title: '环境健康安全',
    desc: '从现场检测到能效低碳，再到安全咨询与培训，我院以全链条 EHS 服务守护企业可持续发展。',
    badge: '我院 EHS 服务',
    image: heroClimate,
    stats: [
      { value: '15+', label: '年 EHS 服务经验' },
      { value: '300+', label: '覆盖城市与工业园区' },
      { value: '8', label: '大类环境健康安全服务' }
    ],
    groups: ehsGroups.map((group) => ({
      title: group.title,
      desc: '覆盖现场检测、能效管理与安全咨询的专业服务',
      items: [...group.links, ...(group.extra ?? [])].map((name) => ({ name }))
    })),
    process: [
      { no: '01', title: '现场勘查', desc: '了解工艺、排放、用能与安全管理现状' },
      { no: '02', title: '监测采样', desc: '按标准布点采样并记录环境与工况' },
      { no: '03', title: '分析评估', desc: '实验室分析与合规性、风险评估' },
      { no: '04', title: '改善建议', desc: '出具报告并提供减排与安全管理建议' }
    ],
    faqs: [
      { q: 'EHS 检测需要准备哪些资料？', a: '通常需要工艺说明、平面图、排放清单、用能数据与既有检测报告，顾问会在勘查前提供清单。' },
      { q: '能否协助企业编制 ESG 报告？', a: '可以。我院提供温室气体核算、ESG 数据梳理、报告编制辅导与第三方验证服务。' },
      { q: '检测报告可用于监管申报吗？', a: '我院实验室具备相应资质，报告可用于排污许可、环评、职业卫生等监管用途，具体以当地要求为准。' }
    ],
    related: [
      { label: '绿色与低碳服务', href: '/testing' },
      { label: '培训服务', href: '/training' },
      { label: '关于我院', href: '/about' }
    ]
  }
}

export type ServiceCategory = {
  icon: string
  title: string
  en: string
  desc: string
  href: string
  image: string
  items: string[]
}

export const serviceCategories: ServiceCategory[] = [
  {
    icon: 'flask',
    title: '分析测试',
    en: 'TESTING & ANALYSIS',
    desc: '材料、消费品、食品、纺织与矿产领域的实验室测试与失效分析。',
    href: '/testing',
    image: testingLab,
    items: ['材料失效分析', 'REACH / PFAS', '食品接触材料', '仪器计量校准']
  },
  {
    icon: 'clipboard',
    title: '检验与现场服务',
    en: 'INSPECTION',
    desc: '生产终期、装船前、监装与在役检验，保障货物质量与贸易安全。',
    href: '/inspection',
    image: inspectionImg,
    items: ['工业产品检验', '装船前检验', '监装服务', 'LNG 密性检验']
  },
  {
    icon: 'shield',
    title: '体系认证',
    en: 'CERTIFICATION',
    desc: '通用管理与行业体系认证，建立国际认可的管理基础。',
    href: '/certification',
    image: courseAudit,
    items: ['ISO 9001', 'ISO 14001', 'ISO 45001', 'IATF 16949']
  },
  {
    icon: 'badge',
    title: '产品认证',
    en: 'PRODUCT CERTIFICATION',
    desc: '覆盖电子电气、轻工、汽车与可持续产品的合规认证。',
    href: '/certification',
    image: productElectronics,
    items: ['CE / UKCA', 'GS 认证', 'RoHS', '产品碳足迹']
  },
  {
    icon: 'graduation',
    title: '培训服务',
    en: 'TRAINING',
    desc: '体系标准、生产运营、职场管理与可持续发展系列课程。',
    href: '/training',
    image: courseTraining,
    items: ['内审员培训', 'FMEA / APQP', '六西格玛', '在线课程']
  },
  {
    icon: 'leaf',
    title: '环境健康安全',
    en: 'EHS',
    desc: '环境检测、能效低碳、职业健康与安全咨询一体化服务。',
    href: '/ehs',
    image: heroClimate,
    items: ['水质与废气检测', '碳中和', '能源审计', 'EHS 培训']
  },
  {
    icon: 'ruler',
    title: '计量校准',
    en: 'CALIBRATION',
    desc: '长度、热学、力学、电磁与化学仪器的校准与能力验证。',
    href: '/testing',
    image: testingLab,
    items: ['长度测量', '热学测量', '电磁学测量', '化学仪器']
  },
  {
    icon: 'globe',
    title: '清关与贸易支持',
    en: 'CUSTOMS & TRADE',
    desc: '出口符合性评定、清关证书与贸易核实，让跨境贸易更简单。',
    href: '/government',
    image: clearanceImg,
    items: ['沙特 SASO', '乌干达 PVoC', 'ECTN 跟踪单', '贸易核实']
  }
]

export type IndustrySolution = {
  name: string
  en: string
  desc: string
  image: string
  stat: { value: string; label: string }
  challenges: string[]
  solutions: string[]
}

export const industrySolutions: IndustrySolution[] = [
  {
    name: '汽车与交通',
    en: 'AUTOMOTIVE & MOBILITY',
    desc: '从零部件品质到整车安全，覆盖汽车全产业链的质量与合规保障。',
    image: courseAuto,
    stat: { value: '全价值链', label: '零部件到整车' },
    challenges: ['功能安全与网络安全合规', '出口市场准入与法规更新', '供应链质量一致性'],
    solutions: ['IATF 16949 体系认证', 'ISO 26262 / ISO 21434', '汽车零部件测试与 EMC']
  },
  {
    name: '消费品与零售',
    en: 'CONSUMER PRODUCTS',
    desc: '面向纺织、玩具、家居、包装与个人防护用品的质量与合规服务。',
    image: productTextileExport,
    stat: { value: '30+', label: '覆盖消费品品类' },
    challenges: ['欧美法规与平台合规要求', '化学物质与安全风险', '供应商质量管理'],
    solutions: ['纺织品与玩具测试', '运输包装 ISTA 测试', 'BSCI / SMETA 社会责任审核']
  },
  {
    name: '食品与农产品',
    en: 'FOOD & AGRICULTURE',
    desc: '从农场到餐桌，提供农残、兽残、标签、体系与供应链保障服务。',
    image: productFood,
    stat: { value: '全链条', label: '农场到餐桌' },
    challenges: ['农兽药残留与重金属风险', '标签与进口国法规', '冷链与仓储质量'],
    solutions: ['食品检测与标签审核', 'HACCP / FSSC 22000', '仓储物流与生鲜检验']
  },
  {
    name: '纺织服装与鞋类',
    en: 'TEXTILE & APPAREL',
    desc: '覆盖纤维成分、色牢度、化学限用物质与可持续纺织认证。',
    image: productTextile,
    stat: { value: 'GB / ISO', label: '国内外标准覆盖' },
    challenges: ['出口欧美化学合规', '功能性宣称验证', '可持续材料追溯'],
    solutions: ['GB 18401 / 欧美标准检测', 'GRS / RCS / OCS 认证', 'UPF 与抗菌功能测试']
  },
  {
    name: '石油化工与矿产',
    en: 'PETROCHEMICALS & MINING',
    desc: '面向化工品、油品、矿石与大宗商品的贸易检验与分析测试。',
    image: productChemical,
    stat: { value: '全球网络', label: '主要贸易口岸' },
    challenges: ['大宗商品品质争议', '贸易计量与损耗', '危险品合规运输'],
    solutions: ['石化产品贸易检验', '矿产品品质分析', '岸罐与船舶舱容标定']
  },
  {
    name: '医疗器械与大健康',
    en: 'HEALTHCARE & LIFE SCIENCE',
    desc: '覆盖医疗器械质量管理、注册法规、性能测试与实验室服务。',
    image: heroMedical,
    stat: { value: 'MDSAP', label: '单一审核程序' },
    challenges: ['多国注册与法规差异', '质量体系审核要求', '产品性能与生物安全'],
    solutions: ['ISO 13485 / MDSAP', 'MDR / IVDR 合规', '医疗器械性能测试']
  },
  {
    name: '能源与低碳',
    en: 'ENERGY & DECARBONIZATION',
    desc: '面向新能源、电池、绿氢与电力设备的安全、性能与可持续服务。',
    image: heroBattery,
    stat: { value: '净零', label: '支持碳中和目标' },
    challenges: ['欧盟电池法规合规', '碳足迹核算与披露', '新能源产品安全'],
    solutions: ['电池法规合格评定', 'ISO 14067 碳足迹', 'SBTi 与碳中和方案']
  },
  {
    name: '建筑与建材',
    en: 'CONSTRUCTION & BUILDING',
    desc: '覆盖建材防火、绿色建筑、工程检验与设施管理认证。',
    image: corporateHq,
    stat: { value: 'EDGE', label: '绿色建筑认证' },
    challenges: ['防火与安全性能', '绿色建筑与能耗', '工程质量与进度'],
    solutions: ['建材防火测试', 'EDGE / WELL 认证', 'ISO 41001 设施管理']
  }
]

export type GovernmentCert = {
  country: string
  code: string
  desc: string
  docs: string[]
  cycle: string
}

export const governmentCerts: GovernmentCert[] = [
  {
    country: '沙特阿拉伯',
    code: 'SASO & SFDA',
    desc: '产品符合性证书 CoC，覆盖工业产品、消费品与食品接触材料。',
    docs: ['SABER 平台注册', '技术文件与测试报告', '产品标签与符合性声明'],
    cycle: '5-7 个工作日'
  },
  {
    country: '乌干达',
    code: 'PVoC',
    desc: '出口装船前符合性评定，签发产品符合性证书 CoC。',
    docs: ['形式发票与装箱单', '产品测试报告', '授权委托书'],
    cycle: '3-5 个工作日'
  },
  {
    country: '喀麦隆',
    code: 'PECAE / AC',
    desc: '依据 ANOR 要求实施装船前符合性评估，签发 AC 与 CoC 证书。',
    docs: ['进口商信息', '产品技术资料', '测试报告与发票'],
    cycle: '5-7 个工作日'
  },
  {
    country: '科特迪瓦',
    code: 'VoC',
    desc: '出口产品符合性评定方案 VoC，覆盖受管控产品范围。',
    docs: ['申请表与发票', '产品测试报告', '装箱单与运输信息'],
    cycle: '4-6 个工作日'
  },
  {
    country: '科威特',
    code: 'KUCAS / TIR',
    desc: '技术检验报告 TIR 与产品符合性证书，满足科威特市场准入。',
    docs: ['产品技术文件', '测试报告', '进口商与发票信息'],
    cycle: '5-7 个工作日'
  },
  {
    country: '加蓬',
    code: 'PROGEC',
    desc: '装船前符合性评定，签发产品符合性证书 CoC。',
    docs: ['商业发票', '测试报告', '产品与包装信息'],
    cycle: '4-6 个工作日'
  }
]

export const tradeServices = [
  { name: 'ECTN 电子跟踪单', desc: '为非洲多国提供电子货物跟踪单，协助顺利清关。' },
  { name: '出口商核实 EVS', desc: '核实出口商主体与贸易真实性，降低贸易风险。' },
  { name: '生产商核实 OVS', desc: '核实生产商资质与生产能力，支持进口国监管。' },
  { name: '出口价格核实 PVS', desc: '评估出口价格合理性，满足目的国外汇与海关要求。' },
  { name: '贸易保障服务', desc: '覆盖合同、货物与付款环节的贸易风险管理。' },
  { name: '海关退运核查检验', desc: '对退运货物开展核查检验，支持海关与贸易处理。' }
]

export type MallProduct = (typeof products)[number] & {
  id: number
  category: string
  cycle: string
  standard: string
}

const baseCategories = ['纺织服装', '纺织服装', '化学环保', '化学环保', '化学环保', '农产品食品']

const extraProducts: Omit<MallProduct, 'id'>[] = [
  {
    name: '室内空气质量检测',
    desc: '甲醛、TVOC、苯系物与颗粒物现场采样检测',
    price: 1500,
    unit: '点',
    sales: '已售 900+',
    tag: '检测服务',
    badge: '推荐',
    image: testingLab,
    category: '环境健康',
    cycle: '5-7 个工作日',
    standard: 'GB/T 18883 / GB 50325'
  },
  {
    name: 'EMC 电磁兼容测试',
    desc: '传导/辐射发射与抗扰度全项测试',
    price: 6800,
    unit: '型号',
    sales: '已售 700+',
    tag: '检测服务',
    image: productElectronics,
    category: '电子电气',
    cycle: '7-10 个工作日',
    standard: 'CISPR / EN 55032'
  },
  {
    name: '食品标签合规审核',
    desc: '整体标签、营养成分表与声称合规审核',
    price: 600,
    unit: '标签',
    sales: '已售 1500+',
    tag: '合规服务',
    image: productFood,
    category: '农产品食品',
    cycle: '2-3 个工作日',
    standard: 'GB 7718 / GB 28050'
  },
  {
    name: '玩具物理与化学测试',
    desc: '小零件、锐利边缘、重金属与增塑剂测试',
    price: 1800,
    unit: '样',
    sales: '已售 1200+',
    tag: '检测服务',
    image: productMicro,
    category: '消费品',
    cycle: '5-7 个工作日',
    standard: 'EN 71 / ASTM F963'
  },
  {
    name: '水质检测套餐',
    desc: '常规理化指标、重金属与微生物检测',
    price: 980,
    unit: '样',
    sales: '已售 2100+',
    tag: '检测服务',
    image: productChemical,
    category: '环境健康',
    cycle: '4-6 个工作日',
    standard: 'GB 5749 / GB/T 14848'
  },
  {
    name: '电子天平校准',
    desc: '0.1mg~200g 质量点校准，出具 CNAS 证书',
    price: 260,
    unit: '台',
    sales: '已售 3400+',
    tag: '校准服务',
    image: testingLab,
    category: '计量校准',
    cycle: '2-3 个工作日',
    standard: 'JJG 1036 / ISO 17025'
  }
]

export const mallProducts: MallProduct[] = [
  ...products.map((product, i) => ({
    ...product,
    id: i,
    category: baseCategories[i] ?? '检测服务',
    cycle: '3-5 个工作日',
    standard: 'GB / ISO / EN'
  })),
  ...extraProducts.map((product, i) => ({ ...product, id: products.length + i }))
]

export const mallCategories = ['全部', '纺织服装', '化学环保', '农产品食品', '环境健康', '电子电气', '消费品', '计量校准']

export type ProductProfile = {
  overview: string
  scope: string[]
  items: string[]
  deliverables: string[]
}

export const productProfiles: Record<string, ProductProfile> = {
  纺织服装: {
    overview: '依据中国国家标准及出口市场法规，对纺织服装产品的纤维成分、理化性能、色牢度与化学安全指标进行检测，帮助产品满足电商平台、商超与跨境贸易要求。',
    scope: ['服装与成衣', '面料与辅料', '家纺产品', '鞋类与箱包'],
    items: ['纤维成分与含量', '色牢度（耐洗、耐摩擦、耐光）', '甲醛、pH 值与异味', '可分解致癌芳香胺染料', '撕裂强力与起毛起球', '水洗尺寸变化率'],
    deliverables: ['正式检测报告（中英文）', '不合格项目说明与整改建议', '必要的复测与对比报告']
  },
  化学环保: {
    overview: '针对电子电气、材料与消费品中的有害物质开展筛查与确认测试，支持欧盟 RoHS、REACH、PFAS 及中国 RoHS 等法规合规。',
    scope: ['电子电气产品', '塑胶与涂料', '包装与食品接触材料', '纺织品与皮革'],
    items: ['铅、镉、汞、六价铬', '邻苯二甲酸酯', 'PFAS 全氟化合物', '多环芳烃（PAHs）', '短链氯化石蜡', 'VOCs 挥发性有机物'],
    deliverables: ['有害物质检测报告', '法规符合性声明支持文件', '供应链物质清单（BOM）审核意见']
  },
  农产品食品: {
    overview: '面向食品、农产品与食品接触材料的质量与安全检测，覆盖农兽药残留、重金属、微生物、添加剂与标签合规。',
    scope: ['预包装食品', '生鲜与农产品', '食品接触材料', '宠物食品'],
    items: ['农药残留与兽药残留', '铅、镉、砷等重金属', '菌落总数与致病菌', '食品添加剂与防腐剂', '营养成分与标签审核', '食品接触材料迁移试验'],
    deliverables: ['食品安全检测报告', '标签合规审核意见', '风险项目说明与改进建议']
  },
  环境健康: {
    overview: '面向企业、园区与建筑环境提供空气、水质、噪声、土壤与废气检测，支持环评、排污许可、职业卫生与室内环境管理。',
    scope: ['室内空气与办公环境', '工业废气与无组织排放', '地表水与废水', '土壤与地下水'],
    items: ['甲醛、TVOC 与苯系物', 'PM2.5 / PM10 颗粒物', 'pH、COD、氨氮与重金属', '噪声与振动', '土壤重金属与有机物', '微生物指标'],
    deliverables: ['环境检测报告', '监测方案与布点图', '合规性评估与改善建议']
  },
  电子电气: {
    overview: '覆盖电子电气产品的安全、电磁兼容、可靠性、有害物质与电池性能测试，支持 CE、FCC、CB 与平台合规要求。',
    scope: ['消费电子', '家用电器', '电源与电池', '工业控制设备'],
    items: ['传导与辐射发射', '静电、浪涌与抗扰度', '耐压、绝缘与温升', '高低温与盐雾老化', 'RoHS 有害物质', '电池容量与安全测试'],
    deliverables: ['EMC / 安规测试报告', '认证技术文件支持', '整改建议与复测服务']
  },
  消费品: {
    overview: '面向玩具、家居、包装与个人防护用品的物理、化学与燃烧性能测试，保障产品安全与市场准入。',
    scope: ['玩具与婴童用品', '家居装饰材料', '运输包装', '个人防护用品'],
    items: ['小零件与锐利边缘', '重金属与增塑剂', '燃烧性能', '包装跌落与振动', '标签与警示语', '材料老化与可靠性'],
    deliverables: ['产品测试报告', '年龄分级与警示语建议', '包装运输测试报告']
  },
  计量校准: {
    overview: '为实验室与生产现场提供仪器设备计量校准服务，覆盖长度、力学、热学、电磁与化学测量领域，出具可追溯的校准证书。',
    scope: ['实验室分析仪器', '生产与检测设备', '电子测量仪器', '天平与衡器'],
    items: ['长度与角度', '质量、力值与扭矩', '温度与湿度', '电压、电流与电阻', '化学分析与pH', '时间与频率'],
    deliverables: ['CNAS 校准证书', '校准结果不确定度', '设备期间核查建议']
  }
}

export type CourseItem = {
  id: number
  title: string
  sub: string
  tag: string
  duration: string
  image: string
  level: string
  format: string
  desc: string
}

const extraCourses: Omit<CourseItem, 'id'>[] = [
  {
    title: '新版 FMEA 失效模式分析',
    sub: 'AIAG&VDA 七步法实战',
    tag: '生产运营',
    duration: '70 分钟',
    image: courseAudit,
    level: '进阶',
    format: '在线课程',
    desc: '系统讲解 DFMEA 与 PFMEA 的七步法、评分准则与改进闭环，结合案例完成一份 FMEA 表单。'
  },
  {
    title: 'ISO 45001 职业健康安全内审员',
    sub: '体系条款与审核技巧',
    tag: '体系标准',
    duration: '80 分钟',
    image: courseFactory,
    level: '进阶',
    format: '在线课程',
    desc: '围绕 ISO 45001 条款、危险源辨识、合规义务与内审方法，帮助学员具备内审策划与实施能力。'
  },
  {
    title: 'PFAS 全球管控趋势与应对',
    sub: '从法规到供应链排查',
    tag: '可持续发展',
    duration: '40 分钟',
    image: productChemical,
    level: '基础',
    format: '在线课程',
    desc: '梳理欧盟、美国与亚太主要市场的 PFAS 管控要求，分享产品排查与测试方案设计思路。'
  },
  {
    title: '跨部门沟通与团队协作',
    sub: '职场高效协作必修课',
    tag: '职场管理',
    duration: '35 分钟',
    image: courseTraining,
    level: '基础',
    format: '在线课程',
    desc: '从沟通结构、冲突处理与协作机制出发，提升跨部门项目推进效率与团队协同质量。'
  }
]

export const allCourses: CourseItem[] = [
  ...courses.map((course, i) => ({
    ...course,
    id: i,
    level: i % 3 === 0 ? '基础' : '进阶',
    format: '在线课程',
    desc: '课程围绕核心概念、标准要求与实务案例展开，帮助学员快速建立知识框架并应用于实际工作。'
  })),
  ...extraCourses.map((course, i) => ({ ...course, id: courses.length + i }))
]

export const courseCategories = ['全部', '体系标准', '生产运营', '职场管理', '可持续发展', '社会责任', '汽车行业']

export type NewsItem = {
  id: number
  category: string
  date: string
  title: string
  desc: string
  content: string[]
}

export const allNews: NewsItem[] = [
  ...newsArticles.map((item, i) => ({
    ...item,
    id: i,
    content: [
      item.desc,
      '我院持续关注相关标准与法规动态，通过专业的测试、检验与认证服务，帮助企业在质量、合规与可持续发展方面建立可靠基础。',
      '如需了解该议题的更多细节、服务方案或培训安排，欢迎联系我院专业顾问团队，我们将结合您的行业与市场提供针对性建议。'
    ]
  })),
  ...hotHeadlines.map((item, i) => ({
    id: newsArticles.length + i,
    category: item.tag,
    date: `2026 / ${item.date.replace('-', ' / ')}`,
    title: item.title,
    desc: '我院持续关注标准更新与行业动态，以专业洞察助力企业从容应对合规与可持续发展挑战。',
    content: [
      '我院持续关注标准更新与行业动态，以专业洞察助力企业从容应对合规与可持续发展挑战。',
      '围绕本次更新，我院已同步梳理相关要求、影响范围与企业应对路径，并通过研讨会、培训课程与专业文章持续输出解读。',
      '如需获取完整解读或定制化合规方案，欢迎联系我院顾问团队，我们将结合企业所在行业与目标市场提供支持。'
    ]
  }))
]

export const newsCategories = ['全部', '集团新闻', '行业动态', '标准速递', '服务上新', '案例']

export type TimelineItem = { year: string; title: string; desc: string }

export const timeline: TimelineItem[] = [
  { year: '2001', title: '整合组建', desc: '由原州产品质量监督检验所、州计量测试所、州标准化与科学技术情报研究所、州特种设备检验所整合组建。' },
  { year: '2008', title: '能力拓展', desc: '检验检测与计量校准能力持续拓展，覆盖更多产品与产业领域。' },
  { year: '2015', title: '技术提升', desc: '实验室设施与计量标准装置持续升级，技术服务体系不断完善。' },
  { year: '2020', title: '服务延伸', desc: '面向企业与公众拓展现场检测、技术咨询与培训服务。' },
  { year: '2024', title: '数字转型', desc: '推进业务在线办理、报告电子化与检验检测数据管理。' },
  { year: '2026', title: '一体化平台', desc: '检验检测、计量校准、特种设备检验与认证服务一体化协同。' }
]

export const aboutValues = [
  { title: '独立公正', desc: '以第三方立场提供客观、可信的检验检测结论。' },
  { title: '专业能力', desc: '依托专业技术团队与实验室网络，持续提升服务深度。' },
  { title: '服务为本', desc: '围绕政府监管、企业需求与公众关切拓展服务内容。' },
  { title: '质量为先', desc: '以规范、准确、可追溯的服务守护质量安全。' }
]

export const globalStats = stats

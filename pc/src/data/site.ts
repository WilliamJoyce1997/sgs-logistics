import heroIso from '../assets/img/hero-iso.jpg'
import heroBattery from '../assets/img/hero-battery2.jpg'
import heroClimate from '../assets/img/hero-climate2.jpg'
import heroAi from '../assets/img/hero-ai2.jpg'
import heroMedical from '../assets/img/hero-medical2.jpg'
import productTextile from '../assets/img/p-textile.jpg'
import productTextileExport from '../assets/img/p-textile-export.jpg'
import productMicro from '../assets/img/p-micro.jpg'
import productElectronics from '../assets/img/p-electronics.jpg'
import productChemical from '../assets/img/p-chemical.jpg'
import productFood from '../assets/img/p-food.jpg'
import courseTraining from '../assets/img/c-training.jpg'
import courseAuto from '../assets/img/c-auto.jpg'
import courseAudit from '../assets/img/c-audit.jpg'
import courseFactory from '../assets/img/c-factory.jpg'
import testingLab from '../assets/img/testing-lab.jpg'
import inspectionImg from '../assets/img/inspection.jpg'
import clearanceImg from '../assets/img/clearance.jpg'
import newsHq from '../assets/img/corporate-hq.jpg'

export const newsHeroImage = newsHq

export type Link = { label: string; href: string; hot?: boolean }
export type MenuColumn = { title: string; links: Link[] }
export type NavItem = {
  label: string
  href: string
  hot?: boolean
  columns?: MenuColumn[]
  groups?: MenuColumn[]
  mega?: boolean
  megaSource?: 'services' | 'industry' | 'resources'
  feature?: { kicker: string; title: string; text: string; href: string }
}

const servicesMenuItem: NavItem = {
  label: '我们的服务',
  href: '/services',
  mega: true,
  groups: [
    {
      title: '测试与分析',
      links: [
        { label: '原材料与电子电气测试', href: '/testing' },
        { label: '消费品测试', href: '/testing' },
        { label: '食品与农产品检测', href: '/testing' },
        { label: '工业制造与材料测试', href: '/testing' },
        { label: '汽车与零部件测试', href: '/testing' },
        { label: '矿产冶金与化工品分析', href: '/testing' }
      ]
    },
    {
      title: '体系认证',
      links: [
        { label: '通用标准（9001/14001/45001）', href: '/certification' },
        { label: '绿色与低碳', href: '/certification' },
        { label: '合规与可持续发展', href: '/certification' },
        { label: '数字信任（27001/27701）', href: '/certification' },
        { label: '交通运输与物流', href: '/certification' },
        { label: '大健康服务（ISO 13485）', href: '/certification' },
        { label: '品牌与服务认证', href: '/certification' }
      ]
    },
    {
      title: '产品认证',
      links: [
        { label: '互联与产品（CE/UKCA/FCC）', href: '/certification' },
        { label: '工业产品认证', href: '/certification' },
        { label: '营养与健康产品', href: '/certification' },
        { label: '自愿性产品认证', href: '/certification' },
        { label: '产品碳足迹', href: '/certification' }
      ]
    },
    {
      title: '检验与现场服务',
      links: [
        { label: '消费品检验', href: '/inspection' },
        { label: '食品与农产品检验', href: '/inspection' },
        { label: '工业项目检验', href: '/inspection' },
        { label: '石油化工检验', href: '/inspection' },
        { label: '冶金矿产检验', href: '/inspection' },
        { label: '其他现场服务', href: '/inspection' }
      ]
    },
    {
      title: '清关与贸易支持',
      links: [
        { label: '清关证书（SASO/SFDA/PVoC）', href: '/government' },
        { label: 'ECTN 电子跟踪单', href: '/government' },
        { label: '贸易核实（EVS/OVS/PVS）', href: '/government' },
        { label: '退运核查检验', href: '/government' }
      ]
    },
    {
      title: '审核与评估',
      links: [
        { label: '社会责任审核（BSCI/SMETA）', href: '/certification' },
        { label: '质量与环境审核', href: '/certification' },
        { label: '供应链安全审核', href: '/certification' },
        { label: '可再生资源认证', href: '/certification' }
      ]
    },
    {
      title: '培训服务',
      links: [
        { label: '体系标准培训', href: '/training' },
        { label: '技术与专业技能', href: '/training' },
        { label: '生产运营管理', href: '/training' },
        { label: '领导力与专业能力发展', href: '/training' },
        { label: '在线讲堂', href: '/courses' }
      ]
    },
    {
      title: '仪器校准',
      links: [
        { label: '仪器设备计量校准', href: '/testing' },
        { label: '能力验证', href: '/testing' },
        { label: '现场及实验室检测', href: '/testing' }
      ]
    },
    {
      title: '环境、健康及安全服务',
      links: [
        { label: '环境咨询服务', href: '/ehs' },
        { label: '职业健康与安全咨询', href: '/ehs' },
        { label: '消防安全服务', href: '/ehs' },
        { label: '电气安全评估', href: '/ehs' },
        { label: '现场及实验室检测', href: '/ehs' }
      ]
    },
    {
      title: '低碳与可持续',
      links: [
        { label: '低碳解决方案', href: '/ehs' },
        { label: '产品碳足迹核查', href: '/ehs' },
        { label: '能源审计与能效', href: '/ehs' },
        { label: '绿色工厂评价', href: '/ehs' },
        { label: '可持续发展报告', href: '/ehs' }
      ]
    },
    {
      title: '防火安全',
      links: [
        { label: '建材防火测试', href: '/testing' },
        { label: '交通工具防火测试', href: '/testing' },
        { label: '电线电缆防火测试', href: '/testing' },
        { label: '新能源产品防火测试', href: '/testing' },
        { label: '防火安全认证', href: '/certification' }
      ]
    },
    {
      title: '实验室服务',
      links: [
        { label: '实验室建设咨询', href: '/testing' },
        { label: '实验室运营与管理', href: '/training' },
        { label: '能力验证', href: '/testing' },
        { label: '仪器设备计量校准', href: '/testing' },
        { label: '实验室安全管理', href: '/training' }
      ]
    }
  ],
  feature: {
    kicker: 'SERVICE PORTFOLIO',
    title: '体系认证与企业审核',
    text: '从通用体系到行业标准，我院以国际认可的审核能力，帮助企业建立可持续的信任基础。',
    href: '/certification'
  }
}

export const navItems: NavItem[] = [
  servicesMenuItem,
  {
    label: '行业与产业',
    href: '/industry',
    mega: true,
    megaSource: 'industry',
    groups: [
      {
        title: '工业制造与材料',
        links: [
          { label: '工业产品检验', href: '/inspection' },
          { label: '材料测试与分析', href: '/testing' },
          { label: '无损检测', href: '/testing' },
          { label: '工业项目检验', href: '/inspection' }
        ]
      },
      {
        title: '原材料与电子电气',
        links: [
          { label: '电子电气产品测试', href: '/testing' },
          { label: '原材料与元器件测试', href: '/testing' },
          { label: 'RoHS / REACH 合规', href: '/testing' },
          { label: '无线通讯与 EMC', href: '/testing' }
        ]
      },
      {
        title: '家居生活运动百货',
        links: [
          { label: '家居及轻工产品测试', href: '/testing' },
          { label: '运动与户外用品测试', href: '/testing' },
          { label: '家具与装饰材料测试', href: '/testing' },
          { label: '消费品检验', href: '/inspection' }
        ]
      },
      {
        title: '农产与食品',
        links: [
          { label: '食品检测', href: '/testing' },
          { label: '食品检验服务', href: '/inspection' },
          { label: '农产食品认证', href: '/certification' },
          { label: '食品标签审核', href: '/testing' }
        ]
      },
      {
        title: '纺织服装鞋包',
        links: [
          { label: '纺织品及鞋类测试', href: '/testing' },
          { label: '服装国标检测', href: '/product/0' },
          { label: '出口合规检测', href: '/testing' },
          { label: '纺织品检验', href: '/inspection' }
        ]
      },
      {
        title: '婴童产品',
        links: [
          { label: '玩具测试', href: '/testing' },
          { label: '婴幼儿用品测试', href: '/testing' },
          { label: '儿童产品认证', href: '/certification' },
          { label: '婴童产品检验', href: '/inspection' }
        ]
      },
      {
        title: '矿产冶金与工业化工品',
        links: [
          { label: '矿产分析测试', href: '/testing' },
          { label: '冶金产品检验', href: '/inspection' },
          { label: '工业化工品检验', href: '/inspection' },
          { label: '大宗商品贸易检验', href: '/inspection' }
        ]
      },
      {
        title: '美妆与卫生清洁',
        links: [
          { label: '化妆品检测', href: '/testing' },
          { label: '个人护理品测试', href: '/testing' },
          { label: '卫生清洁产品测试', href: '/testing' },
          { label: '功效与安全评估', href: '/testing' }
        ]
      },
      {
        title: '汽车与轨道交通',
        links: [
          { label: '轻量化部件测试', href: '/testing' },
          { label: '整车及部件测试', href: '/testing' },
          { label: '汽车电子测试', href: '/testing' },
          { label: 'ELV 和 VOC', href: '/testing' },
          { label: '轨道交通 SIL 认证', href: '/certification' }
        ]
      },
      {
        title: '石油化工',
        links: [
          { label: '石化产品测试', href: '/testing' },
          { label: '石化产品贸易检验', href: '/inspection' },
          { label: 'LNG 船气密性检验', href: '/inspection' },
          { label: '储罐与舱容标定', href: '/inspection' }
        ]
      },
      {
        title: '制药与医疗',
        links: [
          { label: '医疗器械检测', href: '/testing' },
          { label: '药品检测', href: '/testing' },
          { label: 'ISO 13485 / MDSAP', href: '/certification' },
          { label: '医疗健康服务', href: '/services' }
        ]
      },
      {
        title: '半导体',
        links: [
          { label: '半导体测试', href: '/testing' },
          { label: '微电子与 PCB 测试', href: '/testing' },
          { label: '可靠性测试', href: '/testing' },
          { label: '失效分析', href: '/testing' }
        ]
      }
    ],
    feature: {
      kicker: 'INDUSTRY SOLUTIONS',
      title: '汽车与轨道交通一站式解决方案',
      text: '从零部件品质到整车安全，覆盖汽车及轨道交通全产业链各细分领域的质量保障服务。',
      href: '/industry'
    }
  },
  {
    label: '资源中心',
    href: '/resources',
    mega: true,
    megaSource: 'resources'
  },
  {
    label: '在线讲堂',
    href: '/courses',
    hot: true
  },
  {
    label: '价格查询',
    href: '/quote'
  },
  {
    label: '查询服务',
    href: '/query'
  },
  {
    label: '检测超市',
    href: '/mall'
  },
  {
    label: '关于我院',
    href: '/about',
    columns: [
      {
        title: '了解我院',
        links: [
          { label: '关于我院', href: '/about' },
          { label: '分支机构', href: '#' },
          { label: '集团官网', href: '#' },
          { label: '新闻中心', href: '/news' }
        ]
      },
      {
        title: '客户支持',
        links: [
          { label: '帮助中心', href: '#' },
          { label: '新手指南', href: '#' },
          { label: '服务条款', href: '#' },
          { label: '投诉流程', href: '#' }
        ]
      }
    ]
  }
]

export const serviceRail = [
  '测试与分析',
  '体系认证',
  '产品认证',
  '检验与现场服务',
  '清关与贸易支持',
  '审核与评估',
  '培训服务',
  '仪器校准',
  '环境、健康及安全服务',
  '低碳与可持续',
  '防火安全',
  '实验室服务'
]

/* ---------------- 首页「我们的服务」大面板菜单 ---------------- */

export type MegaLink = { label: string; href: string; hot?: boolean }
export type MegaSection = { title: string; links: MegaLink[] }
export type MegaPromo = { title: string; desc: string; image: string; href: string }
export type MegaCategory = { name: string; href: string; sections: MegaSection[]; promos: MegaPromo[] }

/** 悬停左侧分类后展开的第二列(按行业浏览) */
export const megaIndustryRail: MegaLink[] = [
  { label: '工业制造与材料', href: '/industry' },
  { label: '原材料与电子电气', href: '/industry' },
  { label: '家居生活百货', href: '/industry' },
  { label: '农产与食品', href: '/industry' },
  { label: '纺织服装鞋包', href: '/industry' },
  { label: '冶金矿产与化工品', href: '/industry' },
  { label: '美妆与卫生清洁', href: '/industry' },
  { label: '汽车与轨道交通', href: '/industry' },
  { label: '石油化工', href: '/industry' },
  { label: '制药与医疗', href: '/industry' },
  { label: '环境与健康', href: '/industry' },
  { label: '微电子', href: '/industry' }
]

/** 左侧服务分类(与 serviceRail 一一对应) */
export const megaCategories: MegaCategory[] = [
  {
    name: '测试与分析',
    href: '/testing',
    sections: [
      {
        title: '材料测试',
        links: [
          { label: '高分子材料测试', href: '/testing', hot: true },
          { label: '金属材料测试', href: '/testing', hot: true },
          { label: '建筑材料测试', href: '/testing', hot: true },
          { label: '涂料测试', href: '/testing' },
          { label: '可降解材料测试', href: '/testing', hot: true },
          { label: '高分子材料失效分析', href: '/testing' },
          { label: '金属材料成分分析', href: '/testing' },
          { label: '金属材料失效分析', href: '/testing' },
          { label: '可靠性测试', href: '/testing' },
          { label: '门窗幕墙检测', href: '/testing' },
          { label: '高分子材料成分分析', href: '/testing' }
        ]
      },
      {
        title: '无损检测',
        links: [
          { label: '目视检测技术', href: '/testing' },
          { label: '磁粉检测', href: '/testing' },
          { label: '渗透检测技术', href: '/testing', hot: true },
          { label: '热交换器管涡流检测', href: '/testing' },
          { label: '工业CT', href: '/testing' },
          { label: '超声波检测', href: '/testing' },
          { label: '相控阵超声波检测', href: '/testing', hot: true },
          { label: '超声衍射时差检测', href: '/testing' },
          { label: '射线检测', href: '/testing' },
          { label: '射线DR检测', href: '/testing', hot: true },
          { label: '计算机射线照相', href: '/testing' }
        ]
      }
    ],
    promos: [
      { title: '建筑材料测试', desc: '提供各类建材产品测试及认证服务', image: testingLab, href: '/testing' },
      { title: '渗透检测技术', desc: '专业化 PT 检测服务', image: inspectionImg, href: '/testing' }
    ]
  },
  {
    name: '体系认证',
    href: '/certification',
    sections: [
      {
        title: '通用体系认证',
        links: [
          { label: 'ISO 9001 质量管理体系', href: '/certification', hot: true },
          { label: 'ISO 14001 环境管理体系', href: '/certification' },
          { label: 'ISO 45001 职业健康安全', href: '/certification' },
          { label: 'ISO/IEC 27001 信息安全', href: '/certification', hot: true },
          { label: 'ISO 22301 业务连续性', href: '/certification' },
          { label: 'ISO 50001 能源管理', href: '/certification' }
        ]
      },
      {
        title: '行业体系认证',
        links: [
          { label: 'IATF 16949 汽车行业', href: '/certification', hot: true },
          { label: 'ISO 13485 医疗器械', href: '/certification' },
          { label: 'ISO 22000 / FSSC 22000', href: '/certification' },
          { label: 'BRCGS 全球食品安全', href: '/certification' },
          { label: 'FSC / FM 森林认证', href: '/certification' },
          { label: 'ISO 37301 合规管理', href: '/certification' }
        ]
      }
    ],
    promos: [
      { title: 'ISO 9001:2026 换版', desc: '新版标准解读与换版升级一站式服务', image: heroIso, href: '/certification' },
      { title: '数字信任认证', desc: 'ISO/IEC 42001 人工智能管理体系', image: heroAi, href: '/certification' }
    ]
  },
  {
    name: '产品认证',
    href: '/certification',
    sections: [
      {
        title: '消费品认证',
        links: [
          { label: 'CE / UKCA 欧盟认证', href: '/certification', hot: true },
          { label: 'FCC 美国认证', href: '/certification' },
          { label: '自愿性产品认证', href: '/certification' },
          { label: '婴童产品认证', href: '/certification' },
          { label: '互联与产品认证', href: '/certification' }
        ]
      },
      {
        title: '工业与健康认证',
        links: [
          { label: '工业产品认证', href: '/certification' },
          { label: '产品碳足迹标签', href: '/certification', hot: true },
          { label: '营养与健康产品', href: '/certification' },
          { label: '医疗器械 MDR', href: '/certification' },
          { label: 'CB 国际互认', href: '/certification' }
        ]
      }
    ],
    promos: [
      { title: '医疗器械合规出海', desc: 'MDSAP · ISO 13485 一站式审核', image: heroMedical, href: '/certification' },
      { title: '电子电气认证', desc: '全球市场准入测试与认证', image: productElectronics, href: '/certification' }
    ]
  },
  {
    name: '检验与现场服务',
    href: '/inspection',
    sections: [
      {
        title: '消费品检验',
        links: [
          { label: '消费品检验', href: '/inspection', hot: true },
          { label: '装船前检验', href: '/inspection' },
          { label: '监装服务', href: '/inspection' },
          { label: '食品检验服务', href: '/inspection' },
          { label: '在役检验', href: '/inspection' }
        ]
      },
      {
        title: '工业与大宗检验',
        links: [
          { label: '工业项目检验', href: '/inspection', hot: true },
          { label: '石油化工检验', href: '/inspection' },
          { label: '冶金矿产检验', href: '/inspection' },
          { label: '大宗商品贸易检验', href: '/inspection' },
          { label: '储罐与舱容标定', href: '/inspection' }
        ]
      }
    ],
    promos: [
      { title: '工业项目检验', desc: '覆盖制造全过程的质量验证', image: courseFactory, href: '/inspection' },
      { title: '现场抽样检验', desc: '专业工程师团队驻场服务', image: inspectionImg, href: '/inspection' }
    ]
  },
  {
    name: '清关与贸易支持',
    href: '/government',
    sections: [
      {
        title: '清关证书',
        links: [
          { label: '沙特 SASO CoC', href: '/government', hot: true },
          { label: 'SFDA 注册', href: '/government' },
          { label: 'PVoC 符合性证书', href: '/government' },
          { label: 'ECTN 电子跟踪单', href: '/government' },
          { label: 'AC 符合证明书', href: '/government' }
        ]
      },
      {
        title: '贸易核实',
        links: [
          { label: 'EVS 装船前核实', href: '/government', hot: true },
          { label: 'OVS 装船后核实', href: '/government' },
          { label: 'PVS 价格核实', href: '/government' },
          { label: '退运核查检验', href: '/government' }
        ]
      }
    ],
    promos: [
      { title: '出口沙特合规', desc: 'SASO 标签新规与 CoC 证书服务', image: clearanceImg, href: '/government' },
      { title: '非洲市场准入', desc: '多国 PVoC 清关一站式支持', image: newsHq, href: '/government' }
    ]
  },
  {
    name: '审核与评估',
    href: '/certification',
    sections: [
      {
        title: '社会责任审核',
        links: [
          { label: 'SMETA 审核', href: '/certification', hot: true },
          { label: 'BSCI 审核', href: '/certification' },
          { label: 'RBA 审核', href: '/certification' },
          { label: 'amfori QMI 审核', href: '/certification' },
          { label: 'Higg Index 评估', href: '/certification' }
        ]
      },
      {
        title: '质量与安全审核',
        links: [
          { label: '质量审核', href: '/certification', hot: true },
          { label: '环境审核', href: '/certification' },
          { label: '供应链安全审核', href: '/certification' },
          { label: 'C-TPAT 安全认证', href: '/certification' },
          { label: '可再生资源认证', href: '/certification' }
        ]
      }
    ],
    promos: [
      { title: '供应链审核', desc: '构建负责任、可持续的供应链', image: courseAudit, href: '/certification' },
      { title: '工厂能力评估', desc: '从质量到交付的全维度诊断', image: courseFactory, href: '/certification' }
    ]
  },
  {
    name: '培训服务',
    href: '/training',
    sections: [
      {
        title: '体系与管理培训',
        links: [
          { label: 'ISO 9001 内审员', href: '/training', hot: true },
          { label: 'ISO 14001 内审员', href: '/training' },
          { label: 'ISO 45001 内审员', href: '/training' },
          { label: '领导力与专业能力', href: '/training' },
          { label: '生产运营管理', href: '/training' }
        ]
      },
      {
        title: '技术与在线培训',
        links: [
          { label: 'FMEA 失效模式培训', href: '/training', hot: true },
          { label: 'QC 七大手法', href: '/training' },
          { label: '精益六西格玛', href: '/training' },
          { label: '在线讲堂', href: '/courses' },
          { label: '技术与专业技能', href: '/training' }
        ]
      }
    ],
    promos: [
      { title: '线下实战培训', desc: '行业专家面授，结业颁发证书', image: courseTraining, href: '/training' },
      { title: 'E-learning 线上课程', desc: '随时随地开启专业成长', image: heroAi, href: '/courses' }
    ]
  },
  {
    name: '仪器校准',
    href: '/testing',
    sections: [
      {
        title: '计量校准服务',
        links: [
          { label: '仪器设备计量校准', href: '/testing', hot: true },
          { label: '长度 / 力学校准', href: '/testing' },
          { label: '电学 / 热工校准', href: '/testing' },
          { label: '现场校准服务', href: '/testing' }
        ]
      },
      {
        title: '检测与验证',
        links: [
          { label: '能力验证', href: '/testing', hot: true },
          { label: '实验室间比对', href: '/testing' },
          { label: '计量技术咨询', href: '/testing' },
          { label: '证书溯源支持', href: '/testing' }
        ]
      }
    ],
    promos: [
      { title: '校准实验室', desc: 'CNAS 认可，量值准确可溯源', image: testingLab, href: '/testing' },
      { title: '现场校准', desc: '工程师上门，减少停机等待', image: inspectionImg, href: '/testing' }
    ]
  },
  {
    name: '环境、健康及安全服务',
    href: '/ehs',
    sections: [
      {
        title: '环境检测',
        links: [
          { label: '水质检测', href: '/ehs', hot: true },
          { label: '空气与废气检测', href: '/ehs' },
          { label: '土壤与固废检测', href: '/ehs' },
          { label: 'VOCs 监测与减排', href: '/ehs' },
          { label: '噪声检测', href: '/ehs' }
        ]
      },
      {
        title: '职业健康与安全',
        links: [
          { label: '消防安全服务', href: '/ehs', hot: true },
          { label: '电气安全评估', href: '/ehs' },
          { label: '职业健康审核', href: '/ehs' },
          { label: 'EHS 咨询与培训', href: '/ehs' },
          { label: '公共卫生管理', href: '/ehs' }
        ]
      }
    ],
    promos: [
      { title: '环境监测', desc: '现场采样与实验室分析一体化', image: productChemical, href: '/ehs' },
      { title: '安全评估', desc: '帮助企业识别与管控现场风险', image: courseFactory, href: '/ehs' }
    ]
  },
  {
    name: '低碳与可持续',
    href: '/ehs',
    sections: [
      {
        title: '碳核查与认证',
        links: [
          { label: '产品碳足迹核查', href: '/ehs', hot: true },
          { label: '温室气体核查', href: '/ehs' },
          { label: 'ISO 14067 认证', href: '/ehs' },
          { label: 'CBAM 碳边境核查', href: '/ehs', hot: true }
        ]
      },
      {
        title: '绿色评价与咨询',
        links: [
          { label: '绿色工厂评价', href: '/ehs', hot: true },
          { label: '低碳解决方案', href: '/ehs' },
          { label: '能源审计与能效', href: '/ehs' },
          { label: '可持续发展报告', href: '/ehs' },
          { label: 'ESG 报告验证', href: '/ehs' }
        ]
      }
    ],
    promos: [
      { title: '碳中和路径规划', desc: '从核算到减排的全流程陪伴', image: heroClimate, href: '/ehs' },
      { title: '可信 ESG 数据', desc: 'CDP 填报与披露支持服务', image: newsHq, href: '/news' }
    ]
  },
  {
    name: '防火安全',
    href: '/testing',
    sections: [
      {
        title: '防火测试',
        links: [
          { label: '建材防火测试', href: '/testing', hot: true },
          { label: '交通工具防火测试', href: '/testing' },
          { label: '电线电缆防火测试', href: '/testing' },
          { label: '新能源产品防火测试', href: '/testing', hot: true },
          { label: '家具阻燃测试', href: '/testing' }
        ]
      },
      {
        title: '防火认证与评估',
        links: [
          { label: '防火安全认证', href: '/certification', hot: true },
          { label: '阻燃性能评估', href: '/testing' },
          { label: '防火法规咨询', href: '/testing' },
          { label: '燃烧烟毒测试', href: '/testing' }
        ]
      }
    ],
    promos: [
      { title: '床垫防火合规', desc: '美国 16 CFR 1632 & 1633 测试', image: productTextile, href: '/testing' },
      { title: '线缆防火测试', desc: '欧盟 CPR 与 IEC 标准全覆盖', image: productElectronics, href: '/testing' }
    ]
  },
  {
    name: '实验室服务',
    href: '/testing',
    sections: [
      {
        title: '实验室建设',
        links: [
          { label: '实验室建设咨询', href: '/testing', hot: true },
          { label: '实验室安全管理', href: '/training' },
          { label: '智能化实验室方案', href: '/testing' }
        ]
      },
      {
        title: '实验室运营',
        links: [
          { label: '实验室运营管理', href: '/training', hot: true },
          { label: '能力验证', href: '/testing' },
          { label: '仪器设备计量校准', href: '/testing' },
          { label: '人员培训与授权', href: '/training' }
        ]
      }
    ],
    promos: [
      { title: '现代实验室', desc: '标准化建设与认可辅导', image: testingLab, href: '/testing' },
      { title: '实验室管理培训', desc: '运营、质量与安全体系课程', image: courseFactory, href: '/training' }
    ]
  }
]

/** 「行业与产业」大面板:左侧行业分类(与我们的服务共用同一交互) */
export const industryMenuEntries: MegaCategory[] = [
  {
    name: '工业制造与材料',
    href: '/industry',
    sections: [
      {
        title: '检测与测试',
        links: [
          { label: '材料测试与分析', href: '/testing', hot: true },
          { label: '无损检测', href: '/testing' },
          { label: '可靠性测试', href: '/testing' },
          { label: '失效分析', href: '/testing' }
        ]
      },
      {
        title: '检验与认证',
        links: [
          { label: '工业产品检验', href: '/inspection', hot: true },
          { label: '工业项目检验', href: '/inspection' },
          { label: '设备监造', href: '/inspection' },
          { label: '质量管理体系认证', href: '/certification' }
        ]
      }
    ],
    promos: [
      { title: '材料测试与失效分析', desc: '为工业品质提供可靠依据', image: testingLab, href: '/testing' },
      { title: '工业项目检验', desc: '覆盖制造全过程的质量验证', image: courseFactory, href: '/inspection' }
    ]
  },
  {
    name: '原材料与电子电气',
    href: '/industry',
    sections: [
      {
        title: '电子电气测试',
        links: [
          { label: 'RoHS / REACH 合规', href: '/testing', hot: true },
          { label: '无线通讯与 EMC', href: '/testing' },
          { label: '元器件测试', href: '/testing' },
          { label: '安规认证', href: '/certification' }
        ]
      },
      {
        title: '可靠性与失效',
        links: [
          { label: '可靠性测试', href: '/testing' },
          { label: '环境试验', href: '/testing', hot: true },
          { label: '失效分析', href: '/testing' },
          { label: '成分分析', href: '/testing' }
        ]
      }
    ],
    promos: [
      { title: '电子电气合规', desc: '全球市场准入测试与认证', image: productElectronics, href: '/testing' },
      { title: '电池与新能源测试', desc: '欧盟电池法规指定服务', image: heroBattery, href: '/testing' }
    ]
  },
  {
    name: '家居生活百货',
    href: '/industry',
    sections: [
      {
        title: '轻工产品测试',
        links: [
          { label: '家居装饰材料测试', href: '/testing', hot: true },
          { label: '家具与装饰材料测试', href: '/testing' },
          { label: '玩具测试', href: '/testing' },
          { label: '婴幼儿用品测试', href: '/testing' }
        ]
      },
      {
        title: '运动与户外',
        links: [
          { label: '运动及健身器材检测', href: '/testing' },
          { label: '运动与户外用品测试', href: '/testing', hot: true },
          { label: '个人防护用品测试', href: '/testing' },
          { label: '消费品检验', href: '/inspection' }
        ]
      }
    ],
    promos: [
      { title: '抗菌防霉检测', desc: 'AAA 抗菌功效宣称与微生物检测', image: productMicro, href: '/testing' },
      { title: '家纺产品检测', desc: '成分、色牢度与理化性能测试', image: productTextileExport, href: '/testing' }
    ]
  },
  {
    name: '农产与食品',
    href: '/industry',
    sections: [
      {
        title: '食品检测',
        links: [
          { label: '营养成分检测', href: '/testing', hot: true },
          { label: '农残兽残检测', href: '/testing' },
          { label: '微生物检测', href: '/testing' },
          { label: '食品添加剂检测', href: '/testing' }
        ]
      },
      {
        title: '农产品与标签',
        links: [
          { label: '农产品检测', href: '/testing' },
          { label: '食品标签合规审核', href: '/testing', hot: true },
          { label: '低 GI 认证', href: '/certification' },
          { label: '保健食品解决方案', href: '/testing' }
        ]
      }
    ],
    promos: [
      { title: '食品接触材料检测', desc: '欧盟 / 美国 FDA 食品级合规', image: productFood, href: '/testing' },
      { title: '大健康服务', desc: '营养与健康产品测试与认证', image: heroMedical, href: '/certification' }
    ]
  },
  {
    name: '纺织服装鞋包',
    href: '/industry',
    sections: [
      {
        title: '纺织品测试',
        links: [
          { label: '纺织服装国标检测', href: '/product/0', hot: true },
          { label: '纺织品常见化学检测', href: '/testing' },
          { label: '色牢度与成分分析', href: '/testing' },
          { label: 'GB 18401 检测', href: '/testing' }
        ]
      },
      {
        title: '鞋包与出口',
        links: [
          { label: '鞋类箱包配饰国标检测', href: '/testing' },
          { label: '出口欧美合规检测', href: '/testing', hot: true },
          { label: 'UPF 防紫外线测试', href: '/testing' },
          { label: '纺织品检验', href: '/inspection' }
        ]
      }
    ],
    promos: [
      { title: '纺织服装出口检测', desc: '规避贸易风险，通行全球市场', image: productTextileExport, href: '/testing' },
      { title: '面料与成分分析', desc: '纤维成分、理化性能全项覆盖', image: productTextile, href: '/testing' }
    ]
  },
  {
    name: '冶金矿产与化工品',
    href: '/industry',
    sections: [
      {
        title: '矿产与冶金',
        links: [
          { label: '矿产分析测试', href: '/testing', hot: true },
          { label: '冶金产品检验', href: '/inspection' },
          { label: '金属矿检测', href: '/testing' },
          { label: '合金检测', href: '/testing' }
        ]
      },
      {
        title: '化工品服务',
        links: [
          { label: '工业化工品检验', href: '/inspection' },
          { label: '大宗商品贸易检验', href: '/inspection', hot: true },
          { label: '危险特性分类鉴定', href: '/testing' },
          { label: '化工产品成分分析', href: '/testing' }
        ]
      }
    ],
    promos: [
      { title: '非金属矿产品检测', desc: '精准测量，专业把控品质', image: productChemical, href: '/testing' },
      { title: '大宗贸易检验', desc: '公正的数质量交接服务', image: inspectionImg, href: '/inspection' }
    ]
  },
  {
    name: '美妆与卫生清洁',
    href: '/industry',
    sections: [
      {
        title: '化妆品检测',
        links: [
          { label: '化妆品功效评估', href: '/testing', hot: true },
          { label: '安全评估与毒理', href: '/testing' },
          { label: '微生物检测', href: '/testing' },
          { label: '禁限用物质筛查', href: '/testing' }
        ]
      },
      {
        title: '卫生清洁产品',
        links: [
          { label: '消毒产品检测', href: '/testing' },
          { label: '个人护理品测试', href: '/testing', hot: true },
          { label: '宣称证据审核', href: '/testing' },
          { label: '包装相容性测试', href: '/testing' }
        ]
      }
    ],
    promos: [
      { title: '抗菌 / 防霉检测', desc: '功效宣称与微生物检测服务', image: productMicro, href: '/testing' },
      { title: '化学成分筛查', desc: '禁限用物质全项分析', image: productChemical, href: '/testing' }
    ]
  },
  {
    name: '汽车与轨道交通',
    href: '/industry',
    sections: [
      {
        title: '零部件与材料',
        links: [
          { label: '轻量化部件测试', href: '/testing', hot: true },
          { label: '汽车电子测试', href: '/testing' },
          { label: 'ELV 和 VOC', href: '/testing' },
          { label: '内饰件气味测试', href: '/testing' }
        ]
      },
      {
        title: '整车与认证',
        links: [
          { label: '整车及部件测试', href: '/testing' },
          { label: '轨道交通 SIL 认证', href: '/certification', hot: true },
          { label: 'IATF 16949 认证', href: '/certification' },
          { label: '可靠性验证', href: '/testing' }
        ]
      }
    ],
    promos: [
      { title: '汽车零部件测试', desc: '全产业链质量保障方案', image: courseAuto, href: '/testing' },
      { title: '动力电池合规', desc: '欧盟电池法规指定服务', image: heroBattery, href: '/testing' }
    ]
  },
  {
    name: '石油化工',
    href: '/industry',
    sections: [
      {
        title: '石化产品检测',
        links: [
          { label: '汽油检测', href: '/testing', hot: true },
          { label: '燃料油品检测', href: '/testing' },
          { label: '润滑油检测', href: '/testing' },
          { label: '石化产品测试', href: '/testing' }
        ]
      },
      {
        title: '贸易与现场检验',
        links: [
          { label: '石化产品贸易检验', href: '/inspection', hot: true },
          { label: '储罐与舱容标定', href: '/inspection' },
          { label: 'LNG 船气密性检验', href: '/inspection' },
          { label: '数质量交接', href: '/inspection' }
        ]
      }
    ],
    promos: [
      { title: '油品全项检测', desc: '把控贸易质量关键环节', image: productChemical, href: '/testing' },
      { title: '现场取样检验', desc: '专业团队驻场服务', image: inspectionImg, href: '/inspection' }
    ]
  },
  {
    name: '制药与医疗',
    href: '/industry',
    sections: [
      {
        title: '医疗器械',
        links: [
          { label: 'ISO 13485 / MDSAP', href: '/certification', hot: true },
          { label: '医疗器械检测', href: '/testing' },
          { label: '生物相容性评价', href: '/testing' },
          { label: '电气安全测试', href: '/testing' }
        ]
      },
      {
        title: '药品与健康',
        links: [
          { label: '药品检测', href: '/testing' },
          { label: '中药饮片检测', href: '/testing', hot: true },
          { label: '营养健康产品', href: '/certification' },
          { label: '洁净室检测', href: '/testing' }
        ]
      }
    ],
    promos: [
      { title: '医疗器械合规出海', desc: 'MDSAP · ISO 13485 一站式审核', image: heroMedical, href: '/certification' },
      { title: '医学实验室服务', desc: '专业检测与验证能力', image: testingLab, href: '/testing' }
    ]
  },
  {
    name: '环境与健康',
    href: '/industry',
    sections: [
      {
        title: '环境检测',
        links: [
          { label: '水质检测', href: '/ehs', hot: true },
          { label: '空气与废气检测', href: '/ehs' },
          { label: '土壤与固废检测', href: '/ehs' },
          { label: '噪声检测', href: '/ehs' }
        ]
      },
      {
        title: '职业健康',
        links: [
          { label: '工作场所有害因素检测', href: '/ehs' },
          { label: '职业健康审核', href: '/ehs', hot: true },
          { label: '公共卫生管理', href: '/ehs' },
          { label: 'EHS 咨询与培训', href: '/ehs' }
        ]
      }
    ],
    promos: [
      { title: '环境监测', desc: '现场采样与实验室分析一体化', image: heroClimate, href: '/ehs' },
      { title: '安全风险评估', desc: '识别与管控现场职业健康风险', image: courseFactory, href: '/ehs' }
    ]
  },
  {
    name: '微电子',
    href: '/industry',
    sections: [
      {
        title: '半导体测试',
        links: [
          { label: '半导体器件测试', href: '/testing', hot: true },
          { label: '微电子与 PCB 测试', href: '/testing' },
          { label: '元器件验证', href: '/testing' },
          { label: '材料分析', href: '/testing' }
        ]
      },
      {
        title: '可靠性与失效',
        links: [
          { label: '可靠性试验', href: '/testing' },
          { label: '失效分析', href: '/testing', hot: true },
          { label: '静电 ESD 测试', href: '/testing' },
          { label: '洁净度检测', href: '/testing' }
        ]
      }
    ],
    promos: [
      { title: '芯片与器件测试', desc: '车规与工业级验证方案', image: productElectronics, href: '/testing' },
      { title: 'AI 与数字信任', desc: 'ISO/IEC 42001 认证服务', image: heroAi, href: '/certification' }
    ]
  }
]

/* ---------------- 资源中心大面板 ---------------- */

export type ResourceEntry = {
  name: string
  href: string
  links: MegaLink[]
  feature: { image: string; title: string; desc: string; href: string }
}

export const resourceMenuEntries: ResourceEntry[] = [
  {
    name: '技术文章',
    href: '/resources?tab=articles',
    links: [
      { label: '化学环保', href: '/resources?tab=articles&cat=化学环保' },
      { label: '纺织服装', href: '/resources?tab=articles&cat=纺织服装' },
      { label: '美妆家清', href: '/resources?tab=articles&cat=美妆家清' },
      { label: '电子电气', href: '/resources?tab=articles&cat=电子电气' },
      { label: '食品农产品', href: '/resources?tab=articles&cat=食品农产品' },
      { label: '汽车与轨道交通', href: '/resources?tab=articles&cat=汽车与轨道交通' },
      { label: '建材与建筑', href: '/resources?tab=articles&cat=建材与建筑' },
      { label: '环境、健康与安全', href: '/resources?tab=articles&cat=环境、健康与安全' },
      { label: '矿产与冶金', href: '/resources?tab=articles&cat=矿产与冶金' },
      { label: '能源与低碳', href: '/resources?tab=articles&cat=能源与低碳' },
      { label: '制药与医疗器械', href: '/resources?tab=articles&cat=制药与医疗器械' },
      { label: '教育培训与测评', href: '/resources?tab=articles&cat=教育培训与测评' },
      { label: '数字化与信息技术', href: '/resources?tab=articles&cat=数字化与信息技术' },
      { label: '认证与审核服务', href: '/resources?tab=articles&cat=认证与审核服务' }
    ],
    feature: {
      image: productChemical,
      title: 'PFAS 全成分分析方案',
      desc: '覆盖 725 项 PFAS 物质的检测方法开发与全球法规动态解读。',
      href: '/resources?tab=articles&cat=化学环保'
    }
  },
  {
    name: '资料下载',
    href: '/resources?tab=downloads',
    links: [
      { label: '手册指南', href: '/resources?tab=downloads&type=手册指南' },
      { label: '申请文件', href: '/resources?tab=downloads&type=申请文件' },
      { label: '培训资料', href: '/resources?tab=downloads&type=培训资料' },
      { label: '宣传册', href: '/resources?tab=downloads&type=宣传册' },
      { label: '演示文稿', href: '/resources?tab=downloads&type=演示文稿' },
      { label: '用户须知', href: '/resources?tab=downloads&type=用户须知' },
      { label: '报告模板', href: '/resources?tab=downloads&type=报告模板' },
      { label: '其他资料', href: '/resources?tab=downloads&type=其他资料' }
    ],
    feature: {
      image: newsHq,
      title: '2026 年度服务手册',
      desc: '检验、检测、认证、培训一站式服务介绍与价目指引下载。',
      href: '/resources?tab=downloads'
    }
  },
  {
    name: '免费工具',
    href: '/resources?tab=tools',
    links: [
      { label: '绿色供应链平台', href: '/ehs' },
      { label: '碳足迹计算器', href: '/resources?tab=tools&tool=carbon' },
      { label: '化学品法规查询', href: '/resources?tab=tools&tool=chemical' },
      { label: '在线学习平台', href: '/courses' },
      { label: '供应商质量评估', href: '/certification' },
      { label: '有害物质管控助手', href: '/testing' },
      { label: '标准资讯查询', href: '/resources?tab=tools&tool=standards' }
    ],
    feature: {
      image: heroClimate,
      title: '碳足迹计算器',
      desc: '快速估算产品碳足迹，助力企业高效管控碳排放。',
      href: '/resources?tab=tools&tool=carbon'
    }
  },
  {
    name: '新闻中心',
    href: '/news',
    links: [
      { label: '集团新闻', href: '/news' },
      { label: '行业动态', href: '/news' },
      { label: '我院专家说', href: '/news' },
      { label: '我院合作伙伴', href: '/news' }
    ],
    feature: {
      image: heroBattery,
      title: '我院获批欧盟电池法规指定公告机构',
      desc: '从符合性评估到测试发证，助力电池产品进入欧盟市场。',
      href: '/news/2'
    }
  },
  {
    name: '展会及研讨会',
    href: '/resources?tab=events',
    links: [
      { label: '即将参展', href: '/resources?tab=events' },
      { label: '行业论坛', href: '/resources?tab=events' },
      { label: '研讨会报名', href: '/resources?tab=events' },
      { label: '往期活动回顾', href: '/resources?tab=events' }
    ],
    feature: {
      image: newsHq,
      title: '2026 展会日历',
      desc: '订阅我院最新展会与论坛行程，现场对接专家团队。',
      href: '/resources?tab=events'
    }
  },
  {
    name: '在线讲堂',
    href: '/courses',
    links: [
      { label: '体系标准', href: '/courses' },
      { label: '生产运营', href: '/courses' },
      { label: '职场管理', href: '/courses' },
      { label: '可持续发展', href: '/courses' },
      { label: '直播回放', href: '/courses' }
    ],
    feature: {
      image: courseTraining,
      title: 'ISO 9001:2026 新版直播解读',
      desc: '专家拆解关键变化与实施建议，预约换版专题直播。',
      href: '/courses'
    }
  },
  {
    name: '视频',
    href: '/resources?tab=videos',
    links: [
      { label: '企业宣传片', href: '/resources?tab=videos' },
      { label: '实验室探访', href: '/resources?tab=videos' },
      { label: '专家解读', href: '/resources?tab=videos' },
      { label: '服务流程指引', href: '/resources?tab=videos' }
    ],
    feature: {
      image: testingLab,
      title: '走进我院现代化实验室',
      desc: '8 分钟视频了解检测流程、仪器能力与质量管控体系。',
      href: '/resources?tab=videos'
    }
  }
]

/** 默认态(未悬停分类)中央轮播 */
export const megaBanners = [
  {
    title: '风险预警！美国防火床垫标准法规解析',
    accent: '16 CFR 1632 & 1633',
    cta: '一站式防火安全测试服务',
    sub: '助力企业降低出海合规风险，顺利进驻目标市场',
    href: '/testing',
    image: productTextile
  },
  {
    title: '新版质量管理体系标准正式发布',
    accent: 'ISO 9001:2026 直播解读',
    cta: '预约体系换版专题直播',
    sub: '专家拆解关键变化与实施建议，平稳完成换版',
    href: '/courses',
    image: heroIso
  },
  {
    title: '我院获批欧盟电池法规指定公告机构',
    accent: 'EU Battery Regulation',
    cta: '获取电池合规出海路径',
    sub: '从符合性评估、过程审核到测试发证一站式支持',
    href: '/testing',
    image: heroBattery
  }
]

/** 默认态轮播下方快捷标签 */
export const megaTags: MegaLink[] = [
  { label: 'ISO 9001', href: '/certification' },
  { label: 'PPWR解决方案', href: '/testing' },
  { label: '供应链ESG管理体系', href: '/certification' },
  { label: '欧盟电池法规', href: '/testing' },
  { label: 'ISO/IEC 42001', href: '/certification' }
]

/** 账户面板 · 展会及研讨会 */
export const megaExpoItems = [
  { title: '11月19日 | EcoVadis 资源效率实践分享', href: '/news/14' },
  { title: '邀请函 | 第十三届 FPSO & FLNG & FSRU 全球峰会', href: '/news/13' },
  { title: '欧洽会 | 携手产业各方共建可信碳数据生态', href: '/news/12' }
]

export type Slide = {
  kicker: string
  title: string
  titleAccent?: string
  subtitle: string
  cta: string
  href: string
  image: string
}

export const heroSlides: Slide[] = [
  {
    kicker: 'STANDARD UPDATE / 标准速递',
    title: '新版质量管理体系标准',
    titleAccent: 'ISO 9001:2026',
    subtitle: '9 月 16 日正式发布 · 9 月 18 日 15:00 直播解读关键变化与实施建议',
    cta: '点击预约直播',
    href: '/courses',
    image: heroIso
  },
  {
    kicker: 'EU BATTERY REGULATION / 欧盟电池法规',
    title: '我院获批成为',
    titleAccent: '欧盟电池法规指定公告机构',
    subtitle: '从符合性评估、过程审核到测试发证，一站式助力电池产品进入欧盟市场',
    cta: '查看合规路径',
    href: '/testing',
    image: heroBattery
  },
  {
    kicker: 'CLIMATE & ESG / 可持续披露',
    title: '2026 CDP 填报已正式开启',
    titleAccent: '可信 ESG 数据',
    subtitle: '我院邀您观看问卷填报季首场专题直播，从容应对气候信息披露新要求',
    cta: '预约专题直播',
    href: '/news',
    image: heroClimate
  },
  {
    kicker: 'DIGITAL TRUST / 数字信任',
    title: '构建负责任的人工智能',
    titleAccent: 'ISO/IEC 42001',
    subtitle: '全球认可的人工智能管理体系认证，帮助组织在创新与合规之间建立可信路径',
    cta: '了解认证方案',
    href: '/certification',
    image: heroAi
  },
  {
    kicker: 'HEALTHCARE / 大健康服务',
    title: '医疗器械合规出海',
    titleAccent: 'MDSAP · ISO 13485',
    subtitle: '覆盖全球主要监管机构的单一审核程序，一站式满足医疗器械认证与测试需求',
    cta: '获取出海方案',
    href: '/testing',
    image: heroMedical
  }
]

export const quickLinks = [
  { label: '价格查询', icon: 'gauge', href: '/quote' },
  { label: '检测超市', icon: 'shopping-bag', href: '/mall' },
  { label: '报告真伪', icon: 'badge-check', href: '/about' },
  { label: '展会与研讨会', icon: 'calendar', href: '/news' }
]

export const toolsLinks = [
  { label: '技术文章', icon: 'file-text', href: '/news' },
  { label: '下载资料', icon: 'download', href: '/about' },
  { label: '免费工具', icon: 'wrench', href: '/quote' }
]

export const hotNews = [
  { date: '11-17', title: '欧洽会 |我院携手产业各方共建可信碳数据生态', href: '/news/12' },
  { date: '11-12', title: '邀请函 |我院邀您相约第十三届 FPSO & FLNG & FSRU 全球峰会', href: '/news/13' },
  { date: '11-05', title: '2026 CDP 填报已正式开启！我院邀您观看首场专题直播', href: '/news/14' }
]

export type Product = {
  name: string
  desc: string
  price: number
  unit: string
  sales: string
  tag: string
  badge?: string
  image: string
}

export const products: Product[] = [
  {
    name: '纺织服装国标检测',
    desc: '纤维成分、理化性能、色牢度等常规项目',
    price: 99,
    unit: '样',
    sales: '已售 9999+',
    tag: '检测服务',
    badge: '热销',
    image: productTextile
  },
  {
    name: '纺织服装外标检测',
    desc: '出口欧盟 / 英美理化测试与合规评估',
    price: 399,
    unit: '样',
    sales: '已售 6000+',
    tag: '检测服务',
    image: productTextileExport
  },
  {
    name: '抗菌 / 防霉检测',
    desc: 'AAA 抗菌功效宣称与微生物检测',
    price: 800,
    unit: '样',
    sales: '已售 3200+',
    tag: '检测服务',
    image: productMicro
  },
  {
    name: '欧盟中国 RoHS 测试',
    desc: '电子电气产品有害物质一站式合规',
    price: 680,
    unit: '型号',
    sales: '已售 2800+',
    tag: '检测服务',
    badge: '合规',
    image: productElectronics
  },
  {
    name: 'PFAS 全氟化合物测试',
    desc: '覆盖 725 项 PFAS 物质的全球合规检测',
    price: 1000,
    unit: '样',
    sales: '已售 1900+',
    tag: '检测服务',
    image: productChemical
  },
  {
    name: '食品接触材料检测',
    desc: '欧盟 / 美国 FDA 食品级合规测试',
    price: 1200,
    unit: '样',
    sales: '已售 1500+',
    tag: '检测服务',
    image: productFood
  }
]

export const mallTabs = ['热门服务', '化学环保', '纺织服装', '美妆日化', '农产品食品', '家居百货', '培训专栏']

export const courses = [
  {
    title: 'DeepSeek 重塑职场未来',
    sub: '10 倍提升工作效率',
    tag: '职场管理',
    duration: '45 分钟',
    image: heroAi
  },
  {
    title: 'ISO 9001 质量管理体系概述',
    sub: '内审员必看课程',
    tag: '体系标准',
    duration: '60 分钟',
    image: courseAudit
  },
  {
    title: 'SA8000 欧盟新规颁布',
    sub: '制造业员工如何应对？',
    tag: '社会责任',
    duration: '35 分钟',
    image: courseFactory
  },
  {
    title: 'IATF 16949 管理体系概述',
    sub: '内审员必看课程',
    tag: '汽车行业',
    duration: '55 分钟',
    image: courseAuto
  },
  {
    title: 'APQP/CP 新版标准实战应用',
    sub: '驾驭变革浪潮',
    tag: '生产运营',
    duration: '50 分钟',
    image: heroBattery
  },
  {
    title: 'ESG 与可持续发展知识解读',
    sub: 'ESG 管理实践先导课程',
    tag: '可持续发展',
    duration: '40 分钟',
    image: heroClimate
  }
]

export const courseTabs = ['全部课程', '体系标准', '生产运营', '职场管理', '可持续发展']

export const courseFeature = {
  title: '我院在线讲堂',
  sub: '净零转型全通识学 · 把握职场进阶新机遇',
  text: '汇集体系标准、生产运营、职场管理与可持续发展系列课程，随时随地开启专业成长。',
  image: courseTraining
}

export type ServiceItem = {
  name: string
  desc?: string
  hot?: boolean
  image?: string
}

export const testingTabs: { label: string; items: ServiceItem[] }[] = [
  {
    label: '工业产品',
    items: [
      { name: '高分子材料失效分析', desc: '高效客观地识别失效原因，改善产品质量' },
      { name: '金属材料失效分析', desc: '探究材料失效原因，改善产品工艺质量' },
      { name: '建筑材料检测', desc: '提供各类建材产品检测、认证服务' },
      { name: '仪器设备计量校准', desc: '准确、高效、及时为客户提供校准服务' },
      { name: '超声衍射时差检测技术 (TOFD)', desc: '可记录超声波检测服务' },
      { name: '工业 CT', desc: '微焦点 X 射线层析成像技术', hot: true }
    ]
  },
  {
    label: '消费品',
    items: [
      { name: '家居装饰材料测试', desc: '轻工产品服务提供全面的家居装饰材料测试' },
      { name: '玩具测试', desc: '进出口强制性要求检测，保障儿童安全成长' },
      { name: '个人防护用品测试', desc: '个人防护用品测试及认证要求' },
      { name: '运输包装测试', desc: '运输包装测试、包材测试、ISTA 包装测试' },
      { name: '运动及健身器材检测', desc: '让您的产品安全、可靠与放心' },
      { name: '卫浴产品测试', desc: '保障产品符合相关标准' }
    ]
  },
  {
    label: '食品与农产品',
    items: [
      { name: '宠物食品检验检测', desc: '关注宠物食品质量与安全' },
      { name: '食品标签合规性审核', desc: '整体标签及营养成分表审核' },
      { name: '低 GI 食品检测认证服务', desc: '为有需要的企业及其食品实施低 GI 认证' },
      { name: '肉蛋水产兽药残留检测套餐', desc: '兽残检测助力企业提升品牌质量' },
      { name: '大闸蟹风险监控检测套餐', desc: '汇总大闸蟹高频抽检项目' },
      { name: '保健食品解决方案', desc: '研发、上市、检测、管理体系支撑系列服务' }
    ]
  },
  {
    label: '纺织服装',
    items: [
      { name: '纺织服装出口欧美热门检测', desc: '规避贸易风险，助力产品通行全球市场' },
      { name: '鞋类箱包配饰国标检测', desc: '助力产品顺利行销国内市场' },
      { name: '纺织品常见化学检测', desc: 'AZO 偶氮、pH 值、甲醛检测' },
      { name: '纺织品 UPF 防紫外线性能测试', desc: 'GB/T 18830、AATCC 183 等' },
      { name: '欧美市场纺织品成分法规', desc: '消费品市场法规系列微课' },
      { name: '纺织品 GB 18401 检测', desc: '中国市场的纺织品强制检测' }
    ]
  },
  {
    label: '石化与矿产',
    items: [
      { name: '非金属矿产品检测', desc: '精准测量行业数据，专业把控产品质量' },
      { name: '合金检测', desc: '数据分析及测试专家，您身边的得力助手' },
      { name: '金属矿检测', desc: '行业专家支持，专业团队协助' },
      { name: '石油化工品检测', desc: '物理化学分析测试' },
      { name: '汽油检测', desc: '把控汽油贸易质量环节，提升品质' },
      { name: '燃料油品检测', desc: '全面测试能力，全方位分析与检测' }
    ]
  }
]

export const testingFeature = {
  kicker: 'TESTING & ANALYSIS',
  title: '分析测试服务',
  text: '从材料到终端产品，我院以全球实验室网络和专业技术团队，为质量与合规提供可靠依据。',
  image: testingLab
}

export const inspectionSection = {
  kicker: 'FIELD INSPECTION',
  title: '现场检验服务',
  text: '覆盖生产终期、装船前、监装与在役检验，确保货物质量与贸易安全。',
  image: inspectionImg,
  items: [
    { name: '工业产品检验', desc: '确保产品质量，保障贸易顺利进行' },
    { name: '监装服务', desc: '确保安全正确地处理您在世界各地的货物' },
    { name: '装船前检验', desc: '确保产品符合质量标准、技术规格和合约要求' },
    { name: '食品检验服务', desc: '减少风险，确保合规' },
    { name: '化工品检验', desc: '专业化工贸易检验服务' },
    { name: '工业矿检验', desc: '工业矿贸易检验' }
  ]
}

export const clearanceSection = {
  kicker: 'CUSTOMS & TRADE',
  title: '清关与贸易支持',
  text: '出口符合性评定、清关证书与贸易核实服务，让跨境贸易更简单。',
  image: clearanceImg,
  items: [
    { name: '出口沙特阿拉伯', desc: '产品符合性证书 CoC' },
    { name: '出口乌干达', desc: '产品符合性证书 CoC' },
    { name: '出口喀麦隆', desc: '符合证明书（AC 证书）' },
    { name: '出口科特迪瓦', desc: '产品符合性证书 CoC' },
    { name: '出口科威特', desc: '产品符合性证书 TIR' },
    { name: '出口加蓬', desc: '产品符合性证书 CoC' }
  ]
}

export const certificationGroups = [
  {
    icon: 'shield',
    title: '通用体系标准认证',
    desc: '建立国际认可的管理体系基础',
    links: [
      'ISO 9001 认证',
      'ISO 14001 认证',
      'ISO 45001 认证',
      'ISO 22301 认证',
      'ISO 27001 认证',
      'ISO 37001 认证',
      'ISO 50001 认证',
      'ISO 14067 认证',
      'ISO 13485 认证',
      'IATF 16949 认证',
      'VDA 6.3',
      'ISO 20121 认证'
    ]
  },
  {
    icon: 'badge-check',
    title: '行业体系标准认证',
    desc: '面向行业特性的专业认证方案',
    links: [
      'AS/EN 9100 认证',
      'ISO 21001 认证',
      'FSC/FM 认证',
      'CoC 认证',
      'ISO 22000 / FSSC 22000',
      'BRCGS',
      'IFS',
      'HACCP',
      'ISO 15378',
      'WHO GDP',
      'EUDR 欧盟木材法规',
      'ISO 37301 合规管理'
    ]
  },
  {
    icon: 'users',
    title: '企业责任审核',
    desc: '构建负责任、可持续的供应链',
    links: [
      'BSCI 审核',
      'RBA 审核',
      'SMETA 审核',
      'WRAP 审核',
      'HHJCY COC',
      'TFS-CI 审核',
      'C-TPAT',
      'HHJCY ECA 审核',
      'amfori QMI 审核',
      'Higg Index',
      'BEPI 环境监测',
      '供应链安全审核'
    ]
  }
]

export const trainingGroups = [
  {
    number: '01',
    title: '体系标准培训',
    desc: '建立标准体系已经成为企业发展的必经之路，我们提供全行业一系列配套课程。',
    links: ['ISO 9001:2015 质量管理体系内审员', 'ISO 14001:2015 环境管理体系内审员', 'ISO 45001:2018 职业健康安全内审员']
  },
  {
    number: '02',
    title: '生产运营管理培训',
    desc: '提供研发、质量、生产、精益、供应链、6Sigma 等培训和项目服务，帮助制造型企业提升生产力。',
    links: ['新版 FMEA 失效模式培训', '传统 QC 七大手法', '精益六西格玛培训咨询']
  },
  {
    number: '03',
    title: 'E-learning 线上培训',
    desc: '丰富的在线课程，智能化的学习系统，摆脱地域和时间限制，助力个人学习和企业人才发展。',
    links: ['食品安全在线课程之生产环节合规', 'AIAG&VDA FMEA 在线培训', 'ISO 9001 内审员混合式课程']
  }
]

export const ehsGroups = [
  {
    title: '现场及实验室服务',
    links: [
      '环境空气、污染源废气检测',
      '室内空气甲醛检测',
      '水质检测',
      '废水、污泥检测',
      '固体废弃物检测',
      'VOCs 监测与减排'
    ]
  },
  {
    title: '能效与低碳服务',
    links: ['碳中和', '能源审计', '绿色产品服务', '能源管理体系服务', '温室气体调查', '热平衡'],
    extra: ['温室气体监测', 'ESG 报告']
  },
  {
    title: '咨询与培训服务',
    links: ['消防安全服务', '能效低碳定制化培训', '健康安全审核', 'EHS 专业培训', '电气安全评估', '施工安全服务'],
    extra: ['粉尘可爆性测试', '公共卫生管理服务']
  }
]

export const trustMarks = [
  'ISO 9001',
  'ISO 14001',
  'ISO 45001',
  'IATF 16949',
  'ISO 13485',
  'ISO 22000',
  'ISO/IEC 27001',
  'ISO/IEC 42001',
  'BRCGS',
  'FSC',
  'GRS',
  'ASME'
]

export const valueProps = [
  { icon: 'layers', title: '服务齐全，一站全包', text: '检验、检测、认证、培训一站式解决' },
  { icon: 'timer', title: '快捷受理，高效省时', text: '在线下单，全州业务快速响应' },
  { icon: 'award', title: '专业服务，公正权威', text: 'CMA / CNAS / CAL 资质，专业可信' },
  { icon: 'receipt', title: '官方受理，价格透明', text: '统一报价，无隐形费用' }
]

export const stats = [
  { value: '3,200+', label: '年检测批次（万）', sub: 'ANNUAL TEST BATCHES' },
  { value: '1,860', label: '在用计量标准装置', sub: 'MEASUREMENT STANDARDS' },
  { value: '42', label: '认可检测能力领域', sub: 'ACCREDITED FIELDS' },
  { value: '98.6%', label: '报告一次合格率', sub: 'FIRST-PASS RATE' }
]

export const newsTabs = ['集团新闻', '行业动态', '我院专家说', '我院合作伙伴']

export const newsArticles = [
  {
    category: '集团新闻',
    date: '2026 / 10 / 26',
    title: '我院第三季度业务量增幅创历史新高',
    desc: '我院相关负责人表示：依托专业技术能力与服务网络，检验检测业务保持稳健增长。'
  },
  {
    category: '行业动态',
    date: '2026 / 10 / 22',
    title: '我院获得 CBAM 核查资质，助力企业应对碳合规新要求',
    desc: '近日，我院正式获得欧盟碳边境调节机制（CBAM）核查资质，该认可由意大利国家认证机构 Accredia 颁发。'
  },
  {
    category: '集团新闻',
    date: '2026 / 10 / 18',
    title: '我院青岛分支机构现代轻工质量标准实验室入选青岛市质量标准实验室筑基试点',
    desc: '2026 年青岛市“质量月”主题活动期间，青岛市作为国家级、省级质量标准实验室建设试点城市公布入选名单。'
  },
  {
    category: '行业动态',
    date: '2026 / 10 / 12',
    title: '我院收购 Prescient Security，强化北美网络与数字合规布局',
    desc: '国际公认的测试、检验和认证机构我院宣布，已完成对美国知名信息合规和网络安全提供商 Prescient Security 的收购。'
  },
  {
    category: '集团新闻',
    date: '2026 / 09 / 30',
    title: '我院荣获 CDP 2025 供应商参与度“A”级评级',
    desc: '我院在 CDP 供应商参与度评估中获得最高等级，以持续推动供应链气候行动与透明披露。'
  },
  {
    category: '行业动态',
    date: '2026 / 09 / 22',
    title: '我院进一步深化与 EcoVadis 的合作，正式成为其审核合作伙伴',
    desc: '双方将围绕企业可持续发展评级与供应链审核展开更深入合作，帮助中国企业提升可持续表现。'
  },
  {
    category: '集团新闻',
    date: '2026 / 09 / 12',
    title: '我院与天合元氢达成五年战略合作，助力国产绿氢扬帆出海',
    desc: '双方将在绿氢装备检测、认证与全球市场准入方面开展长期合作，共同推动清洁能源产业高质量发展。'
  },
  {
    category: '行业动态',
    date: '2026 / 09 / 05',
    title: '欧盟发布电池法规再生材料核算验证方法草案',
    desc: '新草案明确了再生材料含量核算与验证路径，为电池企业应对欧盟电池法规提供了更清晰的技术指引。'
  },
  {
    category: '集团新闻',
    date: '2026 / 08 / 26',
    title: '我院与蓝商集团签署合作框架协议，共促新能源检测能力建设',
    desc: '双方将围绕新能源产品检测、认证与技术交流展开合作，共同提升产业链质量保障能力。'
  },
  {
    category: '行业动态',
    date: '2026 / 08 / 22',
    title: '我院成为上海市专精特新企业绿色低碳培育赋能项目第三方服务机构',
    desc: '我院将为企业提供碳核算、绿色诊断与低碳转型服务，助力专精特新企业提升绿色竞争力。'
  },
  {
    category: '集团新闻',
    date: '2026 / 08 / 18',
    title: '我院成功举办 2026 门窗玻璃澳洲认证合规测试与防火安全发展论坛',
    desc: '论坛汇聚行业专家，围绕澳洲认证要求、防火测试标准与建筑安全趋势展开深入交流。'
  },
  {
    category: '行业动态',
    date: '2026 / 08 / 15',
    title: '出口沙特提示 | SASO 将强制执行最新产品标签要求',
    desc: '沙特标准、计量和质量组织发布新规，出口企业需及时更新产品标签与符合性文件。'
  }
]

export const hotHeadlines = [
  { tag: '标准速递', title: 'ISO 9001:2026 新版标准今日正式发布！', date: '09-16' },
  { tag: '重磅喜讯', title: '我院获批成为欧盟电池法规指定公告机构！', date: '09-10' },
  { tag: '服务上新', title: '我院 PFAS 能力升级至 725 项，助力全球 PFAS 管控', date: '08-20' },
  { tag: 'MWC 2026', title: '我院授予华为 ISO/IEC 42001 人工智能管理体系认证证书', date: '08-12' },
  { tag: '案例', title: '我院为顺丰颁发 ESG 报告验证声明，携手共建可持续未来', date: '08-03' }
]

export const footerColumns = [
  {
    title: '服务与产品',
    links: ['测试与分析', '检验与现场服务', '体系认证与企业审核', '培训服务', '环境健康安全', '检测超市']
  },
  {
    title: '帮助中心',
    links: ['新手指南', '服务条款', '信息公示', '投诉流程', '服务推广', '网站地图']
  },
  {
    title: '关于我院',
    links: ['关于我院', '分支机构', '新闻中心', '集团官网', '版权声明', '信息公开']
  }
]

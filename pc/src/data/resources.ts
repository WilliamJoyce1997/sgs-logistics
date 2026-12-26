import imgChemical from '../assets/img/p-chemical.jpg'
import imgTextile from '../assets/img/p-textile.jpg'
import imgFood from '../assets/img/p-food.jpg'
import imgElectronics from '../assets/img/p-electronics.jpg'
import imgMicro from '../assets/img/p-micro.jpg'
import imgLab from '../assets/img/testing-lab.jpg'
import imgHq from '../assets/img/corporate-hq.jpg'
import imgTraining from '../assets/img/c-training.jpg'

/* ---------------- 技术文章 ---------------- */
export type ResourceArticle = {
  id: number
  title: string
  industry: string
  date: string
  readTime: string
  summary: string
  image: string
  tags: string[]
  content: string[]
}

export const resourceArticles: ResourceArticle[] = [
  {
    id: 1,
    title: 'PFAS 全成分分析：从 233 项到 725 项的方法演进',
    industry: '化学环保',
    date: '2026-11-20',
    readTime: '8 分钟',
    summary: '欧盟与北美对全氟和多氟烷基物质的管控持续加严，检测范围已从常见 233 项扩展至 725 项。本文梳理方法演进与企业排查路径。',
    image: imgChemical,
    tags: ['PFAS', '欧盟法规', '方法开发'],
    content: [
      'PFAS 是一大类含氟有机化合物，因其优异的防水、防油和耐热性能被广泛用于纺织、食品接触材料、电子电气与消防泡沫等领域。随着各国监管趋严，检测项目从早期常见的 233 项逐步扩展到覆盖短链、长链及前体物的 725 项。',
      '方法演进的核心在于样品前处理与仪器条件的优化。针对不同基体，需要选择合适的提取溶剂、净化方式与内标体系，并通过液相色谱串联质谱进行定性与定量分析。对于食品接触材料，还需同时关注总氟筛查与迁移试验。',
      '建议企业首先完成供应链物料清单排查，识别高风险材料与工艺环节；其次结合目标市场要求制定分级测试方案，优先覆盖出口产品与重点品类；最后建立持续的法规跟踪机制，避免因标准更新导致产品下架或召回。'
    ]
  },
  {
    id: 2,
    title: '新版 ISO 9001:2026 关键变化与企业换版路径',
    industry: '认证与审核服务',
    date: '2026-11-18',
    readTime: '6 分钟',
    summary: '新版标准在风险管理、数字化与可持续发展方面提出更高要求。本文拆解条款变化，并给出可执行的换版时间表。',
    image: imgHq,
    tags: ['ISO 9001', '体系换版'],
    content: [
      'ISO 9001:2026 在保留过程方法与 PDCA 循环的基础上，进一步强化了组织环境分析、风险与机遇管理以及数字化工具的应用要求。对于已建立体系的企业，换版并非推倒重来，而是对现有流程的再梳理与再对齐。',
      '企业可从差距分析入手，重点评估领导作用、变更管理、知识管理与相关方沟通四个方面的成熟度。建议成立跨部门换版小组，明确文件修订、内审员培训与记录更新计划，避免文件与实际运行脱节。',
      '换版审核关注体系运行的有效性而非文件数量。企业应通过内审与管理评审验证新要求已融入日常运营，并保留风险应对、绩效评价与持续改进的证据链。'
    ]
  },
  {
    id: 3,
    title: '食品接触材料迁移试验常见问题与整改路径',
    industry: '食品农产品',
    date: '2026-11-15',
    readTime: '7 分钟',
    summary: '迁移试验不合格往往源于原材料、工艺或使用条件识别偏差。本文总结五类高频问题及对应的整改思路。',
    image: imgFood,
    tags: ['食品接触材料', '迁移试验'],
    content: [
      '食品接触材料的迁移量受温度、时间、介质与接触面积等因素影响。实际测试中，企业常见的问题包括食品模拟物选择不当、迁移条件与实际使用场景不符，以及仅测试成品而忽视油墨、涂层等辅助材料。',
      '针对不合格结果，应先复核测试条件与判定依据，再沿供应链追溯原材料与助剂。部分案例通过调整配方、更换油墨体系或增加固化工艺时间即可实现整改，但需要重新验证迁移量与感官指标。',
      '建议在产品开发阶段引入合规评估，建立原辅料符合性声明与检测报告档案，并针对不同使用场景制定测试矩阵，降低上市后的合规风险。'
    ]
  },
  {
    id: 4,
    title: '欧盟电池法规碳足迹声明的实操要点',
    industry: '能源与低碳',
    date: '2026-11-12',
    readTime: '9 分钟',
    summary: '欧盟电池法规对碳足迹声明、回收成分与电池护照提出分阶段要求。本文梳理数据采集与核算的关键节点。',
    image: imgLab,
    tags: ['欧盟电池法规', '碳足迹'],
    content: [
      '欧盟电池法规要求动力电池与工业电池逐步提供碳足迹声明，并按照统一方法学进行核算与验证。企业需要覆盖原材料开采、正负极材料生产、电芯制造、组装与运输等生命周期阶段。',
      '实操中，数据质量是最大挑战。建议企业建立供应商数据收集模板，明确活动数据与排放因子的来源，并对关键原材料开展现场核查。对于缺失数据，应使用法规认可的保守假设并记录理由。',
      '碳足迹声明不仅是合规文件，也是供应链协同工具。通过与上游供应商共享核算方法与改进目标，企业可以识别高排放环节，制定可验证的减排路线图。'
    ]
  },
  {
    id: 5,
    title: '纺织服装出口欧盟 PFAS 限制应对指南',
    industry: '纺织服装',
    date: '2026-11-08',
    readTime: '6 分钟',
    summary: '防水、防污整理剂是 PFAS 高风险来源。本文从材料替代、测试验证到供应链声明给出应对建议。',
    image: imgTextile,
    tags: ['纺织服装', 'PFAS', '出口合规'],
    content: [
      '欧盟对纺织品中 PFAS 的限制范围持续扩大，涉及户外服装、家纺、地毯与功能性面料。由于 PFAS 可能存在于整理剂、涂层与膜材料中，仅凭成品检测难以快速定位来源。',
      '企业可优先排查防水防污整理剂、含氟膜与涂层助剂，要求供应商提供无氟声明与检测报告。在替代方案验证阶段，应同时评估拒水拒油性能、耐久性与成本，避免合规与品质失衡。',
      '建议将 PFAS 管控纳入新品开发与供应商准入流程，建立批次留样与抽检机制，并关注目标市场的最新限值与生效时间。'
    ]
  },
  {
    id: 6,
    title: '电子电气产品 RoHS 与 REACH 联合管控策略',
    industry: '电子电气',
    date: '2026-11-05',
    readTime: '5 分钟',
    summary: 'RoHS 限制物质与 REACH SVHC 清单存在交叉，企业可通过统一物料数据平台提升管控效率。',
    image: imgElectronics,
    tags: ['RoHS', 'REACH', '供应链'],
    content: [
      'RoHS 主要限制电子电气产品中的铅、镉、汞、六价铬等物质，而 REACH SVHC 清单持续更新，覆盖范围更广。两者在物料层面的数据需求高度重叠，分散管理容易造成重复检测与信息孤岛。',
      '建议企业建立统一的物料合规数据库，将供应商声明、检测报告与物质清单关联到具体物料编码，并通过风险分级确定检测优先级。对于高风险物料，可采用 XRF 筛查与化学分析结合的方式。',
      '当 SVHC 清单更新时，企业应及时触发物料复核流程，评估新增物质对在售产品的影响，并保留沟通与整改记录以应对客户审核。'
    ]
  },
  {
    id: 7,
    title: '医疗器械无菌包装验证的常见缺陷',
    industry: '制药与医疗器械',
    date: '2026-10-30',
    readTime: '7 分钟',
    summary: '无菌屏障系统验证需要覆盖包装完整性、加速老化与运输模拟。本文总结审评中常见的证据缺口。',
    image: imgMicro,
    tags: ['医疗器械', '无菌包装'],
    content: [
      '无菌医疗器械的包装验证通常包括密封强度、密封完整性、微生物屏障与加速老化试验。常见缺陷是验证样品与量产工艺不一致，或老化条件未覆盖预期货架期。',
      '企业应在工艺确认阶段确定关键参数与操作窗口，并使用代表性样品开展验证。运输模拟应结合产品实际流通环境，验证包装在振动、跌落与温湿度变化后的完整性。',
      '此外，包装材料变更、供应商变更或灭菌方式调整都可能触发再验证。建议建立变更评估清单，明确何时需要补充测试与更新技术文件。'
    ]
  },
  {
    id: 8,
    title: '绿色工厂评价中的能源数据采集要点',
    industry: '环境、健康与安全',
    date: '2026-10-26',
    readTime: '6 分钟',
    summary: '能源数据的完整性直接影响绿色工厂评价结果。本文梳理计量器具配置、数据边界与佐证材料要求。',
    image: imgLab,
    tags: ['绿色工厂', '能源管理'],
    content: [
      '绿色工厂评价关注单位产品综合能耗、能源计量器具配备率与可再生能源使用比例等指标。企业常见的问题是计量层级不足、数据边界不清，导致能耗数据无法追溯。',
      '建议按生产工序与主要用能设备配置计量器具，建立月度抄表与校验记录，并明确厂区边界与产品产量统计口径。对于外购蒸汽、压缩空气等能源介质，应保留结算凭证与折算依据。',
      '在申报前，企业可通过能源审计识别异常能耗环节，形成改进措施与节能量测算，既满足评价要求，也为后续降本提供依据。'
    ]
  },
  {
    id: 9,
    title: '化妆品出口合规：成分安全与标签要求梳理',
    industry: '美妆家清',
    date: '2026-10-22',
    readTime: '5 分钟',
    summary: '出口欧盟、东盟与北美的化妆品需同时满足成分限制、安全评估与标签声明要求。本文梳理高频合规要点。',
    image: imgChemical,
    tags: ['化妆品', '出口合规'],
    content: [
      '化妆品出口合规的核心在于成分安全与标签信息的准确性。不同市场对禁用物质、限用物质与着色剂的要求存在差异，企业需要按目标市场逐一核对配方成分。',
      '标签方面应关注成分表排序、警示语、净含量与责任人信息。部分市场还要求提供产品安全评估报告与良好生产规范证明。',
      '建议企业在配方开发阶段完成法规筛查，并保留原料安全数据与检测报告，以应对海关抽查与平台合规审核。'
    ]
  },
  {
    id: 10,
    title: '汽车零部件材料合规与可靠性验证协同',
    industry: '汽车与轨道交通',
    date: '2026-10-18',
    readTime: '6 分钟',
    summary: '材料合规与可靠性验证往往分属不同团队，通过早期协同可减少重复测试与开发返工。',
    image: imgTextile,
    tags: ['汽车零部件', '可靠性'],
    content: [
      '汽车零部件开发中，材料合规关注有害物质与回收要求，可靠性验证关注环境老化、振动与耐久性能。两者在样品准备与测试周期上高度关联。',
      '企业可在材料选型阶段同步开展法规筛查与老化试验设计，避免因材料变更导致验证结果失效。对于关键安全件，应建立完整的变更评估与再验证机制。',
      '通过统一数据平台管理材料声明、测试报告与变更记录，可以提升供应链透明度并缩短项目周期。'
    ]
  },
  {
    id: 11,
    title: '建筑涂料 VOC 与有害物质限量检测要点',
    industry: '建材与建筑',
    date: '2026-10-14',
    readTime: '5 分钟',
    summary: '内墙涂料、木器涂料与胶粘剂的 VOC 限量要求不同，检测前需明确产品类别与适用标准。',
    image: imgLab,
    tags: ['建筑涂料', 'VOC'],
    content: [
      '建筑材料的挥发性有机化合物释放直接影响室内空气质量。不同产品类别适用的限量标准与检测方法不同，送检前应确认产品分类与使用场景。',
      '除 VOC 外，甲醛、苯系物与重金属也是常见管控项目。企业在配方调整或原材料替换后，应及时评估是否需要重新检测。',
      '建议建立原辅料台账与批次检测计划，并结合绿色建材认证要求提前准备符合性文件。'
    ]
  },
  {
    id: 12,
    title: '矿产冶金产品取制样对检测结果的影响',
    industry: '矿产与冶金',
    date: '2026-10-10',
    readTime: '6 分钟',
    summary: '取样代表性不足是矿产检测争议的主要来源之一。本文解析取制样关键控制点。',
    image: imgMicro,
    tags: ['矿产冶金', '取制样'],
    content: [
      '矿产与冶金产品的检测结果高度依赖样品的代表性。取样位置、取样量、缩分方法与样品保存条件都会影响最终检测数据。',
      '对于散装物料，应按照相关标准制定取样方案，并记录批次、堆位与取样时间。制样过程中需防止交叉污染与水分变化。',
      '当贸易双方对结果存在争议时，可依据留样与取样记录进行复检，必要时引入第三方见证取样。'
    ]
  },
  {
    id: 13,
    title: '检验检测人才培养：从岗位能力到课程体系',
    industry: '教育培训与测评',
    date: '2026-10-06',
    readTime: '5 分钟',
    summary: '检验检测人员的岗位能力需要持续更新，企业可通过分层课程与实操考核建立培养机制。',
    image: imgTraining,
    tags: ['人才培养', '能力建设'],
    content: [
      '检验检测工作对人员的技术能力与质量意识要求较高。随着标准更新与设备升级，岗位能力需要持续培训与验证。',
      '建议企业按新员工、技术骨干与授权签字人分层设计课程，结合实操考核与能力确认记录，形成可追溯的培养档案。',
      '对于关键岗位，应将法规更新、方法验证与质量控制纳入年度培训计划，并通过内部分享促进经验沉淀。'
    ]
  },
  {
    id: 14,
    title: '实验室数据完整性：从记录到审计追踪',
    industry: '数字化与信息技术',
    date: '2026-09-28',
    readTime: '7 分钟',
    summary: '数据完整性是实验室合规的基础。本文从权限、审计追踪与电子签名三个维度给出落地建议。',
    image: imgElectronics,
    tags: ['数据完整性', '数字化'],
    content: [
      '实验室数据完整性要求数据可归属、清晰、同步、原始与准确。手工记录、仪器数据与 LIMS 系统之间的衔接是常见薄弱环节。',
      '建议通过账号权限分级、审计追踪开启与电子签名管理，确保数据修改可追溯。对于关键设备，应定期核查时间戳与数据备份策略。',
      '数据完整性不仅是检查要求，也是质量决策的基础。企业可通过内部审计与偏差管理持续发现并改进风险点。'
    ]
  }
]

export const articleIndustries = Array.from(new Set(resourceArticles.map((article) => article.industry)))

/* ---------------- 资料下载 ---------------- */
export type ResourceDownload = {
  id: number
  title: string
  category: string
  format: string
  size: string
  updated: string
  desc: string
}

export const resourceDownloads: ResourceDownload[] = [
  {
    id: 1,
    title: '2026 年度服务手册',
    category: '手册指南',
    format: 'PDF',
    size: '12.6 MB',
    updated: '2026-11-01',
    desc: '检验、检测、认证、培训一站式服务介绍与业务办理指引。'
  },
  {
    id: 2,
    title: '检测委托单填写指南',
    category: '手册指南',
    format: 'PDF',
    size: '3.2 MB',
    updated: '2026-10-18',
    desc: '委托信息、检测项目与样品要求的规范填写示例。'
  },
  {
    id: 3,
    title: '检验检测机构资质认定申请书',
    category: '申请文件',
    format: 'DOCX',
    size: '860 KB',
    updated: '2026-10-12',
    desc: '资质认定申请所需表格与附件清单。'
  },
  {
    id: 4,
    title: '特种设备检验报检资料清单',
    category: '申请文件',
    format: 'PDF',
    size: '1.1 MB',
    updated: '2026-09-28',
    desc: '电梯、锅炉、压力容器报检所需资料与注意事项。'
  },
  {
    id: 5,
    title: '实验室安全培训课件',
    category: '培训资料',
    format: 'PDF',
    size: '8.4 MB',
    updated: '2026-09-20',
    desc: '危险化学品管理、个人防护与应急处置培训课件。'
  },
  {
    id: 6,
    title: 'ISO 9001:2026 换版培训讲义',
    category: '培训资料',
    format: 'PDF',
    size: '6.8 MB',
    updated: '2026-11-08',
    desc: '新版标准条款变化、差距分析与换版实施要点。'
  },
  {
    id: 7,
    title: '我院服务能力宣传册',
    category: '宣传册',
    format: 'PDF',
    size: '15.2 MB',
    updated: '2026-08-15',
    desc: '实验室能力、资质范围与服务网络介绍。'
  },
  {
    id: 8,
    title: '一体化服务平台功能介绍',
    category: '演示文稿',
    format: 'PPTX',
    size: '9.6 MB',
    updated: '2026-10-08',
    desc: '企业服务中心、在线委托、报告查询等功能演示。'
  },
  {
    id: 9,
    title: '送检用户须知',
    category: '用户须知',
    format: 'PDF',
    size: '980 KB',
    updated: '2026-09-01',
    desc: '送检流程、样品要求、周期与费用说明。'
  },
  {
    id: 10,
    title: '样品包装与运输要求',
    category: '用户须知',
    format: 'PDF',
    size: '1.4 MB',
    updated: '2026-08-26',
    desc: '不同类别样品的包装、标识与运输注意事项。'
  },
  {
    id: 11,
    title: '检测报告模板（食品类）',
    category: '报告模板',
    format: 'DOCX',
    size: '420 KB',
    updated: '2026-07-30',
    desc: '食品检测报告格式与填写说明。'
  },
  {
    id: 12,
    title: '检测报告模板（电子电气类）',
    category: '报告模板',
    format: 'DOCX',
    size: '460 KB',
    updated: '2026-07-30',
    desc: '电子电气产品检测报告格式与填写说明。'
  },
  {
    id: 13,
    title: '常用标准目录清单',
    category: '其他资料',
    format: 'XLSX',
    size: '260 KB',
    updated: '2026-11-05',
    desc: '按行业整理的常用国家标准与行业标准目录。'
  }
]

export const downloadCategories = Array.from(new Set(resourceDownloads.map((item) => item.category)))

/* ---------------- 免费工具 ---------------- */
export type ResourceTool = {
  key: string
  title: string
  desc: string
  mode: 'dialog' | 'link'
  href?: string
  tag?: string
}

export const resourceTools: ResourceTool[] = [
  {
    key: 'carbon',
    title: '碳足迹计算器',
    desc: '根据用电、燃气与燃油消耗，快速估算范围一与范围二碳排放。',
    mode: 'dialog',
    tag: '热门工具'
  },
  {
    key: 'chemical',
    title: '化学品法规查询',
    desc: '查询 RoHS、REACH、POPs 与食品接触材料的限制物质及限值。',
    mode: 'dialog',
    tag: '法规速查'
  },
  {
    key: 'standards',
    title: '标准资讯查询',
    desc: '查询常用管理体系与产品标准的实施状态、换版信息与生效日期。',
    mode: 'dialog',
    tag: '标准动态'
  },
  {
    key: 'green',
    title: '绿色供应链平台',
    desc: '对接绿色供应链管理要求，获取环境绩效评估与改进建议。',
    mode: 'link',
    href: '/ehs'
  },
  {
    key: 'learning',
    title: '在线学习平台',
    desc: '体系标准、生产运营与可持续发展课程免费学习。',
    mode: 'link',
    href: '/courses'
  },
  {
    key: 'supplier',
    title: '供应商质量评估',
    desc: '参考审核与认证框架，建立供应商质量与合规评估维度。',
    mode: 'link',
    href: '/certification'
  },
  {
    key: 'hazard',
    title: '有害物质管控助手',
    desc: '梳理电子电气产品有害物质管控要求与检测方案。',
    mode: 'link',
    href: '/testing'
  }
]

export const chemicalRules = [
  { substance: '铅（Pb）', cas: '7439-92-1', regulation: 'RoHS 2.0', limit: '≤ 0.1%（1000 ppm）', scope: '电子电气产品' },
  { substance: '镉（Cd）', cas: '7440-43-9', regulation: 'RoHS 2.0', limit: '≤ 0.01%（100 ppm）', scope: '电子电气产品' },
  { substance: '汞（Hg）', cas: '7439-97-6', regulation: 'RoHS 2.0', limit: '≤ 0.1%', scope: '电子电气产品' },
  { substance: '六价铬（Cr VI）', cas: '18540-29-9', regulation: 'RoHS 2.0', limit: '≤ 0.1%', scope: '电子电气产品' },
  { substance: '全氟辛酸（PFOA）', cas: '335-67-1', regulation: 'POPs / REACH', limit: '≤ 25 ppb', scope: '食品接触材料、纺织品' },
  { substance: '全氟辛烷磺酸（PFOS）', cas: '1763-23-1', regulation: 'POPs', limit: '≤ 25 ppb', scope: '纺织品、涂层材料' },
  { substance: '邻苯二甲酸二(2-乙基己)酯（DEHP）', cas: '117-81-7', regulation: 'REACH SVHC', limit: '≤ 0.1%', scope: '塑料及制品' },
  { substance: '双酚 A（BPA）', cas: '80-05-7', regulation: '食品接触材料', limit: '迁移量 ≤ 0.05 mg/kg', scope: '食品接触材料' },
  { substance: '甲醛', cas: '50-00-0', regulation: 'REACH / 纺织品', limit: '≤ 75 mg/kg', scope: '纺织品、板材' },
  { substance: '短链氯化石蜡（SCCP）', cas: '85535-84-8', regulation: 'POPs', limit: '≤ 0.1%', scope: '塑料、橡胶、涂层' }
]

export const standardUpdates = [
  { code: 'ISO 9001:2026', name: '质量管理体系 要求', status: '即将实施', date: '2026-12-01', category: '体系标准' },
  { code: 'ISO 14001:2026', name: '环境管理体系 要求及使用指南', status: '征求意见', date: '2027-03-01', category: '体系标准' },
  { code: 'ISO 45001:2018', name: '职业健康安全管理体系 要求', status: '现行有效', date: '2018-03-12', category: '体系标准' },
  { code: 'GB 4806.7-2023', name: '食品接触用塑料材料及制品', status: '现行有效', date: '2024-09-06', category: '食品' },
  { code: 'GB 2760-2024', name: '食品添加剂使用标准', status: '现行有效', date: '2025-02-08', category: '食品' },
  { code: 'GB/T 39560-2020', name: '电子电气产品中某些物质的测定', status: '现行有效', date: '2021-07-01', category: '电子电气' },
  { code: 'IEC 62368-1:2023', name: '音视频、信息技术和通信技术设备', status: '现行有效', date: '2023-06-20', category: '电子电气' },
  { code: 'EU 2023/1542', name: '欧盟电池法规', status: '分阶段实施', date: '2024-08-17', category: '电池' }
]

/* ---------------- 展会及研讨会 ---------------- */
export type ResourceEvent = {
  id: number
  title: string
  type: string
  startDate: string
  endDate?: string
  time: string
  city: string
  venue: string
  status: '报名中' | '即将开始' | '已结束'
  seats: number
  desc: string
}

export const resourceEvents: ResourceEvent[] = [
  {
    id: 1,
    title: '2026 中国国际检验检测技术与装备博览会',
    type: '展会',
    startDate: '2026-12-10',
    endDate: '2026-12-12',
    time: '09:00 - 17:00',
    city: '上海',
    venue: '国家会展中心',
    status: '报名中',
    seats: 80,
    desc: '展示检验检测新技术、新装备与数字化解决方案，现场设置实验室能力体验区。'
  },
  {
    id: 2,
    title: '欧盟电池法规合规实践研讨会',
    type: '研讨会',
    startDate: '2026-12-18',
    time: '14:00 - 16:30',
    city: '线上',
    venue: '线上直播',
    status: '报名中',
    seats: 200,
    desc: '围绕碳足迹声明、回收成分与电池护照要求，分享企业合规落地经验。'
  },
  {
    id: 3,
    title: '西南地区食品农产品质量安全论坛',
    type: '论坛',
    startDate: '2026-12-05',
    time: '09:30 - 17:00',
    city: '昆明',
    venue: '昆明国际会展中心',
    status: '即将开始',
    seats: 12,
    desc: '聚焦食品接触材料、农残检测与供应链追溯，邀请监管、企业与检测机构共同对话。'
  },
  {
    id: 4,
    title: '医疗器械灭菌与包装验证专题沙龙',
    type: '研讨会',
    startDate: '2026-11-28',
    time: '13:30 - 17:00',
    city: '蒙自',
    venue: '红河州检验检测院学术报告厅',
    status: '即将开始',
    seats: 6,
    desc: '从无菌屏障系统验证到运输模拟，结合案例解析常见缺陷与整改路径。'
  },
  {
    id: 5,
    title: '绿色供应链与碳数据生态论坛',
    type: '论坛',
    startDate: '2026-11-15',
    time: '09:00 - 12:00',
    city: '线上',
    venue: '线上直播',
    status: '已结束',
    seats: 0,
    desc: '讨论供应链碳数据采集、核证与共享机制，推动上下游协同减排。'
  },
  {
    id: 6,
    title: '2026 年实验室开放日活动',
    type: '开放日',
    startDate: '2026-10-20',
    time: '09:00 - 16:00',
    city: '蒙自',
    venue: '红河州检验检测院实验室',
    status: '已结束',
    seats: 0,
    desc: '面向企业与社会公众开放实验室，现场演示食品、环境与特种设备检测流程。'
  }
]

export const eventTypes = ['全部', '展会', '论坛', '研讨会', '开放日']

/* ---------------- 视频 ---------------- */
export type ResourceVideo = {
  id: number
  title: string
  category: string
  duration: string
  image: string
  desc: string
  chapters: string[]
}

export const resourceVideos: ResourceVideo[] = [
  {
    id: 1,
    title: '走进我院现代化实验室',
    category: '实验室探访',
    duration: '08:24',
    image: imgLab,
    desc: '从样品受理到报告签发，8 分钟了解检测流程、仪器能力与质量管控体系。',
    chapters: ['样品受理与流转', '食品微生物实验室', '计量校准实验室', '报告审核与签发']
  },
  {
    id: 2,
    title: '一体化服务平台功能介绍',
    category: '服务流程指引',
    duration: '05:12',
    image: imgHq,
    desc: '在线委托、进度查询、报告下载与设备管理，一个账号管理全部服务。',
    chapters: ['账号注册与认证', '在线委托与报价', '业务进度查询', '报告与证书下载']
  },
  {
    id: 3,
    title: 'ISO 9001:2026 换版要点专家解读',
    category: '专家解读',
    duration: '12:38',
    image: imgTraining,
    desc: '专家拆解新版标准关键变化，给出企业差距分析与换版实施建议。',
    chapters: ['修订背景与总体变化', '组织环境与风险要求', '数字化与知识管理', '换版实施路径']
  },
  {
    id: 4,
    title: '食品接触材料合规检测流程',
    category: '服务流程指引',
    duration: '06:45',
    image: imgFood,
    desc: '从食品模拟物选择到迁移试验，完整演示食品接触材料检测关键环节。',
    chapters: ['样品与使用条件确认', '模拟物与迁移条件', '仪器分析与数据处理', '报告解读']
  },
  {
    id: 5,
    title: '碳足迹核算与绿色工厂评价',
    category: '专家解读',
    duration: '10:16',
    image: imgChemical,
    desc: '讲解核算边界、活动数据采集与排放因子选择，衔接绿色工厂评价指标。',
    chapters: ['核算边界与方法学', '活动数据与排放因子', '绿色工厂指标要求', '减排机会识别']
  },
  {
    id: 6,
    title: '我院企业宣传片',
    category: '企业宣传片',
    duration: '03:30',
    image: imgHq,
    desc: '了解我院发展历程、资质能力与服务网络，以及面向产业的综合质量服务。',
    chapters: ['发展历程', '资质与能力', '服务网络', '客户与合作']
  }
]

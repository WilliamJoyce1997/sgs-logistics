import type { QuestionConfig, QuestionOption, TestCatalog, TestGroup, TestItem } from './types'

/**
 * 第 2 步测试目录 / 项目详情问题 / 第 3 步问题（按 questionId 配置）
 *
 * 已完整覆盖规格文档实测的两套分支：
 * - 1417 塑料母粒|塑料粒子|塑料颗粒（10 个大类 / 73 个项目）
 * - 488  涂镀层制品（10 个大类 / 52 个项目）
 */

function option(label: string, extra: Partial<QuestionOption> = {}): QuestionOption {
  return { label, value: label, ...extra }
}

const tensileItemOptions = [
  '拉伸强度',
  '拉伸屈服强度',
  '拉伸屈服应变',
  '断裂伸长率',
  '断裂应力',
  '拉伸模量',
  '泊松比',
  '其他项目'
].map((label) => option(label, label === '拉伸强度' ? { recommended: true } : {}))

/** 项目详情问题：key = `${groupId}:${itemName}` */
const detailQuestionMap: Record<string, QuestionConfig[]> = {
  // ---- 分支 A：1417 ----
  'a1:重金属': [
    {
      id: 'title',
      label: '问题标题',
      type: 'textarea',
      maxlength: 250,
      clearable: true,
      placeholder: '可填写自定义标题'
    }
  ],
  'a2:力学性能': [
    {
      id: 'mechanics',
      label: '请选择力学测试项目',
      type: 'checkbox',
      required: true,
      clearable: true,
      options: [
        '拉伸测试',
        '弯曲测试',
        '悬臂梁冲击强度',
        '简支梁冲击强度',
        '多轴冲击',
        '落锤冲击',
        '落球冲击',
        '压缩测试',
        '摩擦系数（动态/静态）',
        '其他项目'
      ].map((label) => option(label)),
      conditional: {
        triggerOption: '拉伸测试',
        id: 'tensile',
        label: '请选择测试项目',
        type: 'checkbox',
        required: true,
        collapsible: true,
        options: tensileItemOptions
      }
    },
    {
      id: 'attachment',
      label: '如有相关资料（参考报告或标准文件等）请填写或上传（非必填）',
      type: 'textarea',
      maxlength: 250,
      clearable: true,
      withUpload: true
    }
  ],
  'a4:重金属迁移': [
    {
      id: 'title',
      label: '问题标题',
      type: 'textarea',
      maxlength: 250,
      clearable: true,
      placeholder: '可填写自定义标题'
    }
  ],

  // ---- 分支 B：488 ----
  'b1:拉伸测试': [
    {
      id: 'tensileType',
      label: '请选择拉伸测试类型：',
      type: 'checkbox',
      required: true,
      clearable: true,
      options: [
        option('拉伸测试'),
        option('弹性模量', { tooltip: '衡量材料在弹性范围内抵抗变形的能力' }),
        option('泊松比', { tooltip: '材料在单向受拉时横向应变与轴向应变的绝对值之比' })
      ],
      conditional: {
        triggerOption: '拉伸测试',
        id: 'tensileItems',
        label: '请选择测试项目',
        type: 'checkbox',
        required: true,
        collapsible: true,
        options: tensileItemOptions
      }
    },
    {
      id: 'temperature',
      label: '请选择测试温度：',
      type: 'radio',
      required: true,
      clearable: true,
      options: [
        option('室温（10℃-35℃）'),
        option('高温（100℃-1200℃)'),
        option('低温（-60℃~0℃）'),
        option('不清楚，后续确认', { fallback: true })
      ]
    },
    {
      id: 'standard',
      label: '请选择测试标准：',
      type: 'radio',
      required: true,
      clearable: true,
      options: [
        option('SGS推荐', { recommended: true }),
        option('ASTM A370'),
        option('ASTM E8/E8M'),
        option('(EN)ISO 6892-1'),
        option('GB/T 228.1'),
        option('JIS Z2241'),
        option('AS 1391'),
        option('其他标准')
      ]
    },
    {
      id: 'resultParams',
      label: '请选择结果参数：',
      type: 'checkbox',
      clearable: true,
      options: [
        option('SGS推荐', { recommended: true }),
        option('抗拉强度(Rm)', { tooltip: '试样拉断前承受的最大应力' }),
        option('屈服强度(Rp0.2/ReH/Ys)', { tooltip: '材料开始产生塑性变形时的应力' }),
        option('断后延伸率(A)'),
        option('断面收缩率(Z)'),
        option('其他参数'),
        option('不清楚，后续确认', { fallback: true })
      ]
    },
    {
      id: 'remark',
      label: '如您有任何其他需要告知SGS的信息，请填写：（非必填）',
      type: 'textarea',
      maxlength: 250,
      clearable: true,
      withUpload: true
    }
  ]
}

/** 未单独配置的项目：沿用「问题标题」文本域（与已实测的重金属一致） */
function defaultQuestions(): QuestionConfig[] {
  return [
    {
      id: 'title',
      label: '问题标题',
      type: 'textarea',
      maxlength: 250,
      clearable: true,
      placeholder: '可填写自定义标题'
    }
  ]
}

function makeItems(groupId: string, names: string[]): TestItem[] {
  return names.map((name, index) => ({
    itemId: `${groupId}-${index + 1}`,
    itemName: name,
    questions: detailQuestionMap[`${groupId}:${name}`] ?? defaultQuestions()
  }))
}

/** 分支 A：questionId=1417（10 个大类 / 73 个项目） */
const catalogA: TestGroup[] = [
  {
    groupId: 'a1',
    groupName: '欧盟包装法规PPWR',
    memo: '包装和包装废弃物法规(EU)2025/40',
    items: makeItems('a1', [
      '重金属',
      '总氟',
      'TOF总有机氟',
      'PFAS全项',
      'Article 6可回收性评估',
      'Article15&18包装标...',
      '技术文档Annex Ⅶ',
      'DoC符合性申明Annex Ⅶ',
      'REACH',
      'POPs'
    ])
  },
  {
    groupId: 'a2',
    groupName: '物理性能',
    memo: '依据一定的测试标准或方法对高分子材料的力学、热学、硬度以及密度等物理性能进行测试',
    items: makeItems('a2', [
      '力学性能',
      '热学性能',
      '硬度',
      '密度',
      '光学性能',
      '耐磨性能',
      '粘数',
      '吸水率',
      '模具收缩率',
      '其他项目'
    ])
  },
  {
    groupId: 'a3',
    groupName: '耐老化性能',
    memo: '塑料在使用、加工及贮存过程中，由于受到外界因素包括物理的（热、光、电、辐射能、机械应力等），化学的（氧、臭氧、雨水、潮气、酸、盐雾等）及生物的（霉菌、细菌等）各方面的作用，而会引起化学结构的破坏，使原有的优良性能丧失，这种现象，通称为老化。',
    items: makeItems('a3', ['光老化', '高温老化', '温湿度老化', '耐化学试剂', '蒸汽高压锅老化'])
  },
  {
    groupId: 'a4',
    groupName: '环保',
    memo: '测试产品中的禁限用物质或有毒有害物质，如RoHS, REACH, VOC挥发性有机物，石棉等',
    items: makeItems('a4', [
      '热门环保套餐',
      'TSCA（五种PBT物质）',
      '包装指令（热门：美国TPCH）',
      'RoHS',
      'REACH（SVHC/附录XV...',
      'POPs法规',
      'Halogen卤素',
      'PAHs多环芳香烃',
      '石棉（定性）',
      '重金属迁移',
      'VOC 挥发性有机物',
      '甲醛',
      '其他环保测试'
    ])
  },
  {
    groupId: 'a5',
    groupName: '成分分析',
    items: makeItems('a5', [
      '成分分析',
      '异物分析',
      '谱图/曲线输出',
      '分子量及分子量分布（GPC）',
      '灰分含量',
      '玻纤含量',
      '树脂含量',
      '挥发物含量',
      '水分含量',
      '其他分析项目'
    ])
  },
  {
    groupId: 'a6',
    groupName: '失效分析',
    memo: '对在产品寿命周期的各个阶段，如研发设计、来料检验、加工组装、存储环境、客户使用等，发生的关于材料的断裂、气泡、变色、分层、喷霜及腐蚀粉化等失效现象进行分析、测试，协助客户确认失效模式、分析失效机理、明确失效原因，最终给出预防对策，减少或避免失效的再次发生。',
    items: makeItems('a6', ['失效分析'])
  },
  {
    groupId: 'a7',
    groupName: '断口分析',
    items: makeItems('a7', ['断口分析'])
  },
  {
    groupId: 'a8',
    groupName: '热分析',
    memo: '热分析是在程序控制温度下，测量物质的物理性质与温度之间关系的一类技术。 最常用的热分析方法有：热重分析(TGA)、差示扫描量热法(DSC)、热机械分析(TMA)和动态热机械分析(DMA)等。',
    items: makeItems('a8', ['DSC差示扫描量热法', 'TGA热重分析', 'TMA热机械分析', 'DMA动态热机械分析', '导热测试'])
  },
  {
    groupId: 'a9',
    groupName: '阻燃性能',
    items: makeItems('a9', [
      'EN 45545 阻燃测试',
      '垂直燃烧（如V0或5VA)',
      'GB 8624 燃烧测试',
      'EN 13501 燃烧测试',
      '水平燃烧（如HB级）',
      '极限氧指数',
      '汽车内饰件水平燃烧',
      'DIN 5510-2 阻燃测试',
      'BS 6853 阻燃测试',
      'DIN 4102 燃烧测试',
      '灼热丝',
      '其他阻燃测试'
    ])
  },
  {
    groupId: 'a10',
    groupName: '电学性能',
    memo: '用于电器产品材料的绝缘性试验',
    items: makeItems('a10', ['表面电阻(率)', '体积电阻(率)', '介电常数', '击穿电压/电气强度', '耐电压', '漏电起痕'])
  }
]

/** 分支 B：questionId=488（10 个大类 / 52 个项目） */
const catalogB: TestGroup[] = [
  {
    groupId: 'b1',
    groupName: '力学性能测试',
    memo: '测定材料在不同环境（温度、介质、湿度）下，承受各种外加载荷（拉伸、压缩、弯曲、扭转、冲击、交变应力等）时所表现出的力学特征 。',
    items: makeItems('b1', ['拉伸测试', '冲击测试', '硬度测试', '弯曲测试', '压缩测试', '疲劳测试', '其他力学测试'])
  },
  {
    groupId: 'b2',
    groupName: '金相分析',
    items: makeItems('b2', ['灰铸铁', '球墨铸铁', '蠕墨铸铁', '可锻铸铁', '合金铸铁', '其他铸铁'])
  },
  {
    groupId: 'b3',
    groupName: '化学成分分析',
    memo: '测定材料中各个元素的含量，验证其是否符合标准中所规定的含量要求，是材料最基础也是最常见的性能检测项目之一。',
    items: makeItems('b3', ['成分分析'])
  },
  {
    groupId: 'b4',
    groupName: '涂覆镀层测试',
    memo: '用于验证材料表面涂镀层的质量特性（如成分、厚度、牢固度等）是否满足产品的设计及使用要求。',
    items: makeItems('b4', [
      '涂镀层成分',
      '涂镀层厚度',
      '附着力',
      '镀锌层均匀性',
      '落锤冲击',
      '落球冲击',
      '碎石冲击',
      '漆膜柔韧性',
      '耐磨性能',
      '铅笔硬度',
      '光学性能',
      '耐老化性能',
      '冷凝测试',
      '100%高湿试验',
      '气体腐蚀',
      '阻燃性能',
      '其他测试'
    ])
  },
  {
    groupId: 'b5',
    groupName: '扫描电镜分析',
    memo: '扫描电子显微镜 (SEM) 是用于表面形貌的分析设备。具有高的分辨率，有较高的放大倍数和景深，可直接观察各种试样凹凸不平表面的细微结构；配有X射线能谱仪，可以同时进行显微组织形貌的观察和微区成分分析。',
    items: makeItems('b5', ['样品表面形貌', '能谱成分分析（EDS）', '断口分析', '其他测试'])
  },
  {
    groupId: 'b6',
    groupName: '失效分析',
    memo: '根据失效模式和现象，通过分析和验证，找出失效的原因，挖掘失效的机理的活动。一般包括背景信息收集、现场调查、实验室测试、结果分析及结论几个环节。',
    items: makeItems('b6', ['综合失效分析'])
  },
  {
    groupId: 'b7',
    groupName: 'NDT无损探伤',
    memo: '无损探伤是在不损坏工件或原材料工作状态的前提下，对被检验部件的表面和内部质量进行检查。',
    items: makeItems('b7', ['VT目视检测', 'PT渗透探伤', 'MT磁粉探伤', 'RT射线探伤', 'UT超声波探伤', 'CT探伤', 'CR/DR探伤'])
  },
  {
    groupId: 'b8',
    groupName: '尺寸测量',
    memo: '使用精密测量设备，对零部件或构件尺寸、形状、轨迹进行测试及分析。',
    items: makeItems('b8', ['尺寸测量'])
  },
  {
    groupId: 'b9',
    groupName: '认证服务',
    memo: '认证是指由认证机构证明产品、服务、管理体系符合相关技术规范的强制性要求或者标准的合格评定活动。',
    items: makeItems('b9', ['CE认证/CPR指令', 'UKCA认证', 'EPD 认证服务', 'SGS COC认证', 'SGS VOC认证', '其他认证服务'])
  },
  {
    groupId: 'b10',
    groupName: '其他测试',
    items: makeItems('b10', ['电阻率/电导率/导电率', '其他测试'])
  }
]

/** 未适配 questionId 的占位目录（明确标注，避免误以为是真实配置） */
const fallbackCatalog: TestGroup[] = [
  {
    groupId: 'fallback-1',
    groupName: '物理性能',
    memo: '该类别目录尚未接入真实配置，此处为占位数据。',
    items: makeItems('fallback-1', ['力学性能', '热学性能', '其他项目'])
  },
  {
    groupId: 'fallback-2',
    groupName: '其他测试',
    items: makeItems('fallback-2', ['其他测试'])
  }
]

export const testCatalogMap: Record<number, { groups: TestGroup[]; isFallback?: boolean }> = {
  1417: { groups: catalogA },
  488: { groups: catalogB }
}

export const fallbackTestCatalog: TestCatalog = {
  questionId: 0,
  groups: fallbackCatalog,
  isFallback: true
}

/** 第 3 步问题：变体 A（1417，全部非必填） */
const step3VariantA: QuestionConfig[] = [
  {
    id: 'needJudgement',
    label: '报告是否需要判定',
    type: 'radio',
    clearable: true,
    options: [option('是，需要判定'), option('否，仅需实测值')]
  },
  {
    id: 'productDesc',
    label: '待测产品描述',
    type: 'text',
    maxlength: 250,
    placeholder: '如样品数量、样品规格、取样要求等'
  },
  {
    id: 'reportUsage',
    label: '报告用途',
    type: 'checkbox',
    clearable: true,
    options: ['内部研发', '来料检验', '客户要求', '投标竞标', '产品纠纷', '产品验证', '其他'].map((label) =>
      option(label)
    )
  },
  {
    id: 'extraInfo',
    label: '其他补充信息',
    type: 'textarea',
    maxlength: 250
  },
  {
    id: 'files',
    label: '上传文件',
    type: 'upload'
  }
]

/** 第 3 步问题：变体 B（488，报告是否需要评判必填） */
const step3VariantB: QuestionConfig[] = [
  {
    id: 'needJudgement',
    label: '报告是否需要评判？',
    type: 'radio',
    required: true,
    clearable: true,
    options: [option('是，需要评判'), option('否，仅需实测值')]
  },
  {
    id: 'productDesc',
    label: '待测产品描述：',
    type: 'textarea',
    maxlength: 250,
    placeholder: '如：规格型号，数量等（已留过的信息，可不用重填）'
  },
  {
    id: 'message',
    label: '补充留言：',
    type: 'textarea',
    maxlength: 250,
    placeholder: '项目没有找到？信息无处填写？请在此处留言'
  }
]

export const step3QuestionMap: Record<number, QuestionConfig[]> = {
  1417: step3VariantA,
  488: step3VariantB
}

/** 其他 questionId 默认使用变体 A 的结构，并带占位提示 */
export const fallbackStep3Questions: QuestionConfig[] = step3VariantA

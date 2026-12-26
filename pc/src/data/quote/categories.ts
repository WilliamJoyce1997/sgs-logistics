import type { CategoryNode, ExtraQuestionMap } from './types'

/**
 * 类目静态数据（模拟后端 catagory/qryUse 的底层数据）
 *
 * - 一级 9 个、二级为规格文档完整采集结果；
 * - 三级/四级只是"后端数据"，页面不会一次性拿到，必须通过
 *   quoteApi.qryUse({ parentId }) 按层级动态请求（见 api.ts）；
 * - 已知叶子类目的 questionId：塑料母粒=1417，涂镀层制品=488。
 */

interface RawNode {
  name: string
  questionId?: number
  children?: RawNode[]
}

const plasticRawNames = [
  '塑料母粒|塑料粒子|塑料颗粒',
  '聚乙烯|PE',
  '聚丙烯|PP',
  '丙烯腈-丁二烯-苯乙烯|ABS',
  '聚酯',
  '聚氨酯|PU',
  '聚苯乙烯|PS',
  '聚碳酸酯|PC',
  '聚碳酸酯|PC-ABS',
  '聚酰胺|尼龙|PA',
  '聚氯乙烯|PVC',
  '有机玻璃|亚克力板|PMMA',
  '聚苯硫醚|PPS',
  '聚甲醛|POM',
  '聚醚醚酮|PEEK',
  '聚偏氟乙烯|PVDF',
  '聚四氟乙烯|PTFE',
  '丙烯酸树脂',
  '不饱和聚酯',
  '酚醛树脂',
  '塑料件|塑料片|塑料块|塑料板|塑料样条',
  '塑料盖|塑料盒|塑料瓶|塑料桶',
  '塑料外壳|塑料托盘',
  '塑料膜|塑料薄膜',
  '塑料袋',
  '塑料管',
  '回料|再生塑料',
  '熔喷料',
  '其他'
]

const rawTree: RawNode[] = [
  {
    name: '高分子材料',
    children: [
      {
        name: '塑料原料及制品',
        children: plasticRawNames.map((name) =>
          name === '塑料母粒|塑料粒子|塑料颗粒' ? { name, questionId: 1417 } : { name }
        )
      },
      {
        name: '包装材料',
        children: [
          { name: '塑料包装', children: [{ name: '塑料瓶' }, { name: '塑料盒' }] },
          { name: '纸质包装' },
          { name: '复合包装' },
          { name: '其他包装材料' }
        ]
      },
      { name: '可降解材料' },
      { name: '微塑料' },
      { name: '复合材料' },
      { name: '橡胶原料及制品' },
      { name: '硅胶制品' },
      { name: '乳胶制品' },
      { name: '胶带' },
      { name: '标签标牌' },
      { name: '发泡材料' },
      { name: '其他高分子材料' }
    ]
  },
  {
    name: '金属及其制品',
    children: [
      { name: '涂镀层制品', children: [{ name: '涂镀层制品', questionId: 488 }] },
      { name: '金属原材料' },
      { name: '金属零部件' },
      { name: '紧固件' },
      { name: '焊接件' },
      { name: '建筑材料及产品' }
    ]
  },
  {
    name: '餐饮厨具',
    children: [
      { name: '厨房用品' },
      { name: '餐饮用具' },
      { name: '食品收纳' },
      { name: 'BBQ' },
      { name: '烧烤及配件' },
      { name: '一次性餐饮具' },
      { name: '其他家居产品' }
    ]
  },
  {
    name: '包装运输',
    children: [
      { name: '包装运输件（含产品）' },
      { name: '纸板和纸箱' },
      { name: '托盘' },
      { name: '纸管和纸护角' },
      { name: '蛋托' },
      { name: '周转箱' }
    ]
  },
  {
    name: '婴童产品',
    children: [
      { name: '喂食及相关配件' },
      { name: '交通出行' },
      { name: '童床寝具' },
      { name: '坐椅类' },
      { name: '清洁类用具' },
      { name: '学步及活动用具' },
      { name: '防护类' }
    ]
  },
  {
    name: '玩具',
    children: [
      { name: '玩具车|骑乘车|飞机|火车' },
      { name: '毛绒玩具' },
      { name: '牙胶|摇铃等婴幼儿玩具' },
      { name: '潮玩|动漫模型' },
      { name: '橡皮泥|粘土|史莱姆' },
      { name: '角色扮演|节日派对玩具' },
      { name: '芭比娃娃|过家家玩具' },
      { name: '科学实验玩具' },
      { name: '拼图|拼搭玩具' },
      { name: '家用|户外活动玩具' },
      { name: '玩具枪|弹射类玩具' },
      { name: '绘画用品' },
      { name: '化妆品玩具' },
      { name: '其他玩具' },
      { name: '玩具原材料' }
    ]
  },
  {
    name: '家具',
    children: [
      { name: '办公家具' },
      { name: '家用室内家具' },
      { name: '户外家具' },
      { name: '商用家具' },
      { name: '教育机构家具' },
      { name: '儿童家具' }
    ]
  },
  {
    name: '化学制品',
    children: [
      { name: '涂料及涂镀层制品' },
      { name: '油墨' },
      { name: '胶粘剂' },
      { name: '有机化学品|有机物' },
      { name: '无机化学品|无机物' },
      { name: '未知物' },
      { name: '助剂添加剂' }
    ]
  },
  {
    name: '建筑与房地产',
    children: [{ name: '电梯' }]
  }
]

let autoId = 1000
let autoQuestionId = 3000

function build(nodes: RawNode[], level: number, parentId: number, parentPath: string): CategoryNode[] {
  return nodes.map((node, index) => {
    const catagoryId = ++autoId
    const path = parentPath ? `${parentPath} >> ${node.name}` : node.name
    const children = node.children ? build(node.children, level + 1, catagoryId, path) : []
    const isEnd = children.length === 0
    return {
      catagoryId,
      parentId,
      catagoryName: node.name,
      catagoryLevel: level,
      isEnd,
      catagoryPath: path,
      questionId: isEnd ? (node.questionId ?? ++autoQuestionId) : null,
      sortShow: index + 1,
      isHide: false,
      isActive: true,
      ...(children.length ? { children } : {})
    }
  })
}

/** 全量类目树（仅 mock 数据层内部使用，页面永远拿到的是按层请求结果） */
export const categoryTree: CategoryNode[] = build(rawTree, 1, 0, '')

/** 按 catagoryId 索引，模拟后端按 parentId 返回 */
export const categoryIndex = new Map<number, CategoryNode>()
;(function index(nodes: CategoryNode[]) {
  nodes.forEach((node) => {
    categoryIndex.set(node.catagoryId, node)
    if (node.children?.length) index(node.children)
  })
})(categoryTree)

/** 类目映射的附加问题：涂镀层制品（questionId=488）在第 1 步需要选择产品材质 */
export const step1ExtraQuestionMap: ExtraQuestionMap = {
  488: [
    {
      id: 'material',
      label: '请选择产品材质：',
      type: 'radio',
      required: true,
      clearable: true,
      options: [
        '灰铁/球铁/高铬铸铁',
        '钢铁及合金',
        '铝及铝合金',
        '铜及铜合金',
        '镁及镁合金',
        '镍及镍合金',
        '钛及钛合金',
        '锌及锌合金',
        '矿及铁合金',
        '其他材质或粉末冶金'
      ].map((label) => ({ label, value: label }))
    }
  ]
}

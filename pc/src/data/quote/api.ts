import { categoryIndex, categoryTree, step1ExtraQuestionMap } from './categories'
import {
  fallbackStep3Questions,
  fallbackTestCatalog,
  step3QuestionMap,
  testCatalogMap
} from './testCatalogs'
import type {
  CategoryNode,
  ContactInfo,
  QuestionConfig,
  RegionNode,
  SelectedItem,
  TestCatalog
} from './types'

/**
 * 价格查询 - mock 接口层（唯一需要替换成真实接口的文件）
 *
 * 响应结构对齐已观测的 `POST .../ticCenter/center/catagory/qryUse`：
 * { code: '0', msg: 'success', data: CategoryNode[] }
 */

export interface ApiResponse<T> {
  code: string
  msg: string
  data: T
}

const NETWORK_DELAY = 220

function delay<T>(data: T, ms = NETWORK_DELAY): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(data), ms))
}

function ok<T>(data: T): ApiResponse<T> {
  return { code: '0', msg: 'success', data }
}

export interface QryUseParams {
  parentId?: number
  catagoryId?: number
  keyword?: string
}

/**
 * 类目查询：按 parentId 逐层返回，三级/四级必须由页面动态请求。
 * 搜索时返回命中关键词的叶子节点（最多 60 条）。
 */
export async function qryUse(params: QryUseParams = {}): Promise<ApiResponse<CategoryNode[]>> {
  const { parentId = 0, catagoryId, keyword } = params

  if (keyword?.trim()) {
    const term = keyword.trim().toLowerCase()
    const leaves: CategoryNode[] = []
    ;(function walk(nodes: CategoryNode[]) {
      nodes.forEach((node) => {
        if (leaves.length >= 60) return
        if (node.isEnd) {
          if (node.catagoryPath.toLowerCase().includes(term)) leaves.push(node)
        } else if (node.children?.length) {
          walk(node.children)
        }
      })
    })(categoryTree)
    return delay(ok(leaves))
  }

  if (typeof catagoryId === 'number') {
    const node = categoryIndex.get(catagoryId)
    return delay(ok(node ? [node] : []))
  }

  if (parentId === 0) {
    return delay(ok(categoryTree.map(stripChildren)))
  }

  const parent = categoryIndex.get(parentId)
  if (!parent?.children?.length) return delay(ok([]))
  return delay(ok(parent.children.map((node) => ({ ...node }))))
}

/** 返回去掉 children 的副本，模拟按层加载 */
function stripChildren(node: CategoryNode): CategoryNode {
  const copy = { ...node }
  delete copy.children
  return copy
}

/** 第 1 步：类目附加问题（0~N 个） */
export async function qryStep1ExtraQuestions(questionId: number): Promise<QuestionConfig[]> {
  return delay(step1ExtraQuestionMap[questionId] ?? [], 120)
}

/** 第 2 步：按 questionId 拉取测试目录 */
export async function qryTestCatalog(questionId: number): Promise<TestCatalog> {
  const config = testCatalogMap[questionId]
  if (!config) return delay({ ...fallbackTestCatalog, questionId }, 160)
  return delay({ questionId, groups: config.groups })
}

/** 第 3 步：按 questionId 拉取问题 */
export async function qryStep3Questions(questionId: number): Promise<QuestionConfig[]> {
  return delay(step3QuestionMap[questionId] ?? fallbackStep3Questions, 140)
}

/* ------------------------------ 地区级联 ------------------------------ */

const provinceNames = [
  '北京市',
  '天津市',
  '河北省',
  '山西省',
  '内蒙古自治区',
  '辽宁省',
  '吉林省',
  '黑龙江省',
  '上海市',
  '江苏省',
  '浙江省',
  '安徽省',
  '福建省',
  '江西省',
  '山东省',
  '河南省',
  '湖北省',
  '湖南省',
  '广东省',
  '广西壮族自治区',
  '海南省',
  '重庆市',
  '四川省',
  '贵州省',
  '云南省',
  '西藏自治区',
  '陕西省',
  '甘肃省',
  '青海省',
  '宁夏回族自治区',
  '新疆维吾尔自治区',
  '香港',
  '澳门',
  '台湾',
  '海外地区'
]

const cityMap: Record<string, string[]> = {
  河北省: ['石家庄市', '唐山市', '保定市', '廊坊市', '邯郸市', '秦皇岛市'],
  山西省: ['太原市', '大同市', '临汾市'],
  内蒙古自治区: ['呼和浩特市', '包头市', '鄂尔多斯市'],
  辽宁省: ['沈阳市', '大连市', '鞍山市'],
  吉林省: ['长春市', '吉林市'],
  黑龙江省: ['哈尔滨市', '齐齐哈尔市', '大庆市'],
  江苏省: ['南京市', '苏州市', '无锡市', '常州市', '南通市', '徐州市'],
  浙江省: ['杭州市', '宁波市', '温州市', '嘉兴市', '金华市', '绍兴市'],
  安徽省: ['合肥市', '芜湖市', '蚌埠市'],
  福建省: ['福州市', '厦门市', '泉州市'],
  江西省: ['南昌市', '赣州市', '九江市'],
  山东省: ['济南市', '青岛市', '烟台市', '潍坊市', '临沂市'],
  河南省: ['郑州市', '洛阳市', '新乡市'],
  湖北省: ['武汉市', '宜昌市', '襄阳市'],
  湖南省: ['长沙市', '株洲市', '湘潭市'],
  广东省: ['广州市', '深圳市', '东莞市', '佛山市', '珠海市', '中山市', '惠州市'],
  广西壮族自治区: ['南宁市', '柳州市', '桂林市'],
  海南省: ['海口市', '三亚市'],
  四川省: ['成都市', '绵阳市', '德阳市'],
  贵州省: ['贵阳市', '遵义市'],
  云南省: ['昆明市', '曲靖市'],
  西藏自治区: ['拉萨市'],
  陕西省: ['西安市', '宝鸡市', '咸阳市'],
  甘肃省: ['兰州市', '天水市'],
  青海省: ['西宁市'],
  宁夏回族自治区: ['银川市', '石嘴山市'],
  新疆维吾尔自治区: ['乌鲁木齐市', '克拉玛依市'],
  香港: ['香港特别行政区'],
  澳门: ['澳门特别行政区'],
  台湾: ['台北市', '高雄市'],
  海外地区: ['海外']
}

const districtMap: Record<string, string[]> = {
  北京市: ['东城区', '西城区', '朝阳区', '海淀区', '丰台区', '其他区'],
  上海市: ['黄浦区', '浦东新区', '徐汇区', '静安区', '其他区'],
  广州市: ['天河区', '越秀区', '海珠区', '番禺区', '其他区'],
  深圳市: ['南山区', '福田区', '宝安区', '龙岗区', '其他区'],
  杭州市: ['西湖区', '滨江区', '余杭区', '其他区'],
  苏州市: ['姑苏区', '吴中区', '工业园区', '其他区'],
  成都市: ['锦江区', '武侯区', '高新区', '其他区'],
  武汉市: ['武昌区', '洪山区', '江汉区', '其他区'],
  南京市: ['玄武区', '秦淮区', '江宁区', '其他区'],
  西安市: ['雁塔区', '碑林区', '高新区', '其他区']
}

export async function qryRegions(): Promise<RegionNode[]> {
  const regions: RegionNode[] = provinceNames.map((province) => {
    const cityNames = cityMap[province] ?? [province.includes('市') ? province : '市辖区']
    return {
      label: province,
      value: province,
      children: cityNames.map((city) => ({
        label: city,
        value: `${province}/${city}`,
        children: (districtMap[city] ?? ['市辖区', '其他区']).map((district) => ({
          label: district,
          value: `${province}/${city}/${district}`
        }))
      }))
    }
  })
  return delay(regions, 160)
}

/* ------------------------------ 短信 / 提交 ------------------------------ */

export interface SmsResult {
  /** mock 环境直接把验证码回传，便于走通流程 */
  mockCode: string
  expiresIn: number
}

export async function sendSmsCode(phone: string): Promise<SmsResult> {
  if (!/^1[3-9]\d{9}$/.test(phone)) {
    throw new Error('请输入正确的手机号码')
  }
  return delay({ mockCode: '123456', expiresIn: 60 }, 300)
}

export interface SubmitQuotePayload {
  questionId: number
  categoryPath: string
  step1Answers: Record<string, unknown>
  items: SelectedItem[]
  step3Answers: Record<string, unknown>
  contact: ContactInfo
}

export interface SubmitQuoteResult {
  quoteNo: string
  submittedAt: string
  itemCount: number
}

export async function submitQuote(payload: SubmitQuotePayload): Promise<SubmitQuoteResult> {
  return delay(
    {
      quoteNo: `QT${new Date().getFullYear()}${String(Date.now()).slice(-8)}`,
      submittedAt: new Date().toLocaleString('zh-CN'),
      itemCount: payload.items.length
    },
    520
  )
}

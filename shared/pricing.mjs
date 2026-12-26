import {businessNames} from './catalog.mjs';

/** @type {Record<string,[string,number|null][]>} */
const definitions = {
  quality: [['纤维含量',99],['色牢度',80],['食品接触材料迁移',160],['微生物指标',140],['水分测定',45],['重金属含量',180],['抗菌性能',130],['RoHS 筛查',240],['PFAS 筛查',280],['空气质量',150],['标签合规',0],['特殊限量',null],['方法复核',null]],
  meter: [['电子天平校准',160],['长度校准',120],['压力校准',180],['温度校准',140],['电学计量',200],['大型设备计量',null]],
  medicine: [['药品性状',45],['含量测定',260],['溶出度',220],['有关物质',360],['微生物限度',160]],
  special: [['电梯运行检查',280],['制动性能检测',240],['起重设备检查',380],['压力容器检测',null]]
};
export const inspectionItems = Object.entries(definitions).flatMap(([businessType, rows]) => rows.map(([name, price], i) => ({
  id: businessType+'-'+(i+1), standItemName:name, standItemCode:'DEMO-'+businessType.toUpperCase()+'-'+(i+1),
  businessType, price, priceState:price!==null?'known':name==='方法复核'?'invalid':'unknown',
  sopName:'演示方法 '+(i+1), unit:'项'
})));
export const packages = Object.keys(businessNames).flatMap(businessType => [true,false].map(stackable => {
  const selected = inspectionItems.filter(x=>x.businessType===businessType).slice(stackable?0:1,stackable?2:3);
  const originalPrice = selected.reduce((n,x)=>n+x.price,0);
  return {id:businessType+(stackable?'-basic':'-plus'), number:'DEMO-'+businessType.toUpperCase()+(stackable?'-01':'-02'),
    businessType, packageName: businessNames[businessType]+(stackable?'基础套餐':'专项套餐'),
    version:'DEMO-1', originalPrice, salePrice:Math.round(originalPrice*(stackable?90:85))/100,
    itemIds:selected.map(x=>x.id), stackable};
}));
export const policies = Object.keys(businessNames).map(businessType=>({
  id:'demo-'+businessType, name:businessNames[businessType]+'项目演示政策', businessType,
  rate:0.1, effectiveFrom:'2026-01-01', effectiveTo:'2035-12-31',
  itemIds:inspectionItems.filter(x=>x.businessType===businessType&&x.priceState==='known').map(x=>x.id)
}));
export const reportRates = Object.freeze({english:35, printing:16, shipping:12});
export const defaultReport = {language:'zh', medium:'digital', copies:1, delivery:'pickup'};
export const money = amount => '¥'+Number(amount).toFixed(2);
export const itemPriceText = item => item.priceState==='invalid'?'价格异常':item.price==null?'暂无价格':Number(item.price).toFixed(2);
const round = value => Math.round(value*100)/100;
export function quote(request, configs = {}, date = new Date().toISOString().slice(0,10)) {
  const {businessType,packageId,itemIds=[],quantity=1} = request;
  const report={...defaultReport,...request.report};
  if (!(businessType in businessNames)) throw Error('请选择业务类别');
  if (!Number.isInteger(quantity)||quantity<1||quantity>99) throw Error('检测数量须为 1 至 99');
  if (!['zh','en'].includes(report.language)||!['digital','paper'].includes(report.medium)||!['pickup','mail'].includes(report.delivery)) throw Error('报告参数无效');
  if (report.medium==='paper'&&(!Number.isInteger(report.copies)||report.copies<1||report.copies>20)) throw Error('纸质报告份数须为 1 至 20');
  const pack=packageId ? packages.find(x=>x.id===packageId&&x.businessType===businessType) : undefined;
  if (packageId&&!pack) throw Error('套餐失效或与业务分类不匹配');
  if (pack&&itemIds.length) throw Error('请选择一个套餐或自选项目');
  const selected=[...new Set(pack?.itemIds??itemIds)].map(id=>inspectionItems.find(x=>x.id===id&&x.businessType===businessType));
  if (!selected.length||selected.some(x=>!x)) throw Error('请选择当前业务类别下的检测项目');
  if (selected.some(x=>x.priceState!=='known')) throw Error('部分项目暂无有效价格，无法生成报价');
  const base=round((pack?.originalPrice??selected.reduce((n,x)=>n+x.price,0))*quantity);
  const packageDiscount=pack?round((pack.originalPrice-pack.salePrice)*quantity):0;
  const policy=policies.find(x=>x.businessType===businessType&&x.effectiveFrom<=date&&date<=x.effectiveTo&&selected.some(item=>x.itemIds.includes(item.id)));
  const applied=!!policy&&(!pack||pack.stackable);
  const eligibleAmount=pack?base-packageDiscount:selected.filter(x=>policy?.itemIds.includes(x.id)).reduce((n,x)=>n+x.price,0)*quantity;
  const policyDiscount=applied?round(eligibleAmount*policy.rate):0;
  const languageFee=report.language==='en'?reportRates.english*quantity:0;
  const printFee=report.medium==='paper'?reportRates.printing*report.copies*quantity:0;
  const deliveryFee=report.medium==='paper'&&report.delivery==='mail'?reportRates.shipping:0;
  return {version:'DEMO-1',base,packageDiscount,policyDiscount,languageFee,printFee,deliveryFee,
    total:round(base-packageDiscount-policyDiscount+languageFee+printFee+deliveryFee),
    policyAvailable:!!policy,policyApplied:applied,policyVisible:!!policy&&configs[policy.id]===true,policyName:policy?.name,
    itemIds:selected.map(x=>x.id),packageVersion:pack?.version};
}


export const businessNames = {quality:'质检', meter:'计量', medicine:'药品', special:'特种设备'};
const groups = [
  ['quality', ['纺织服装','化学环保','农产品食品','环境健康','电子电气','消费品']],
  ['meter', ['计量校准']],
  ['medicine', ['药品质量']],
  ['special', ['电梯及起重设备']]
];
export const businessCategories = groups.flatMap(([businessType, names], index) => {
  const base = 80000 + index * 100;
  const category = (id, parentId, categoryName, sort) => ({id,parentId,categoryName,sort,businessType,channel:'product',status:'0'});
  return [category(base,0,businessNames[businessType],index), ...names.map((name,i)=>category(base+i+1,base,name,i))];
});
export function classifyProduct(row, categories) {
  const category = categories.find(c=>String(c.id)===String(row.categoryId) && c.channel==='product')
    || categories.find(c=>c.categoryName===row.categoryName && c.channel==='product');
  const parent = categories.find(c=>c.id===category?.parentId);
  return {...row, categoryId:category?.id ?? null, categoryName:category?.categoryName || row.categoryName, businessType:(parent||category)?.businessType || 'quality'};
}
export const demoGoods = [
  {id:6613,productCode:'DEMO-MED',productName:'药品质量检测服务（演示）',categoryName:'药品质量',description:'演示药品检验项目及报告配置。'},
  {id:6614,productCode:'DEMO-SPECIAL',productName:'电梯专项检测服务（演示）',categoryName:'电梯及起重设备',description:'演示设备检测项目与报检关联。'}
].map((row,i)=>({...row,status:'0',unit:'项',sourceType:'local',sort:13+i}));


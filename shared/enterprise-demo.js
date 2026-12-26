import {orders,standards} from './orders.js';
import {readDemo,saveDemo} from './demo.js';
import {inspectionItems,quote} from './pricing.mjs';

const units=[
 {id:'DEMO-ORG-01',name:'红河示范实业有限公司',creditCode:'DEMO00000000000001',registered:true},
 {id:'DEMO-ORG-02',name:'红河示范设备有限公司',creditCode:'DEMO00000000000002',registered:false},
 {id:'DEMO-ORG-03',name:'红河示范设备有限公司',creditCode:'DEMO00000000000003',registered:false}
].map((unit,index)=>({...unit,pro:'云南省',city:'红河哈尼族彝族自治州',county:index===2?'个旧市':'蒙自市'}));
export function findUnits(keyword=''){
 const search=keyword.trim().toLowerCase();
 if(search==='模拟查询失败')throw Error('演示查询失败，请重试');
 return units.filter(x=>[x.name,x.creditCode].join(' ').toLowerCase().includes(search)).map(x=>({...x,registered:x.registered||readDemo('registrations',[]).includes(x.id)}));
}
export function registerUnit(creditCode,code){
 if(code!=='123456')throw Error('请填写演示验证码 123456');
 const unit=findUnits().find(x=>x.creditCode===creditCode);
 if(!unit)throw Error('未匹配院方档案，请核对名称或联系业务人员');
 if(unit.registered)throw Error('该企业已注册，请联系单位管理员');
 saveDemo('registrations',[...readDemo('registrations',[]),unit.id]);
 return unit;
}
export const instituteProducts=[
 {id:8101,productName:'演示有机大米',sampleSpeci:'500 g',cate1:'食品',categoryId:1,sampleAmountUnit:'袋',spotPackType:'1',sampleShape:'1',sampleSaveWay:'1'},
 {id:8102,productName:'演示饮用水',sampleSpeci:'350 mL',cate1:'食品',categoryId:1,sampleAmountUnit:'瓶',spotPackType:'2',sampleShape:'2',sampleSaveWay:'1'},
 {id:8103,productName:'演示茶叶',sampleSpeci:'200 g',cate1:'食品',categoryId:1,sampleAmountUnit:'袋',spotPackType:'1',sampleShape:'1',sampleSaveWay:'1'}
];
export const productKey=(name,spec)=>[name,spec].map(x=>String(x||'').normalize('NFKC').trim().toLowerCase().replace(/\s+/g,'')).join('|');

export function history(kind){
 return orders().filter(row=>row.kind===kind&&row.status!=='draft').map(row=>({
  key:row.key,no:row.projectNo,date:row.createTime,summary:kind==='meter'?row.samples.map(x=>x.sampleName).join('、'):row.sampleName
 }));
}
const qualityFields=['projectName','busiId','entrustLinkName','entrustLinkPhone','entrustStreet','entrustProvince','entrustCity','entrustRegion','entrustPostcode','reportLan','reportGet','sampleName','spotPackType','sampleSpeci','sampleRegistAmount','sampleAmountUnit','sampleShape','sampleSaveWay'];
const meterFields=['contact','phone','email','certOrgName','certOrgAddress','deliveryMethod','backMethod','mailAddress','mailContact','mailPhone','remark'];
const instrumentFields=['deviceId','sampleName','sampleRealName','modelSpec','factoryNumber','manufacturer','suitCount','standItemId','standItemName','serviceType','scope','accuracy','remark'];
const pick=(row,fields)=>Object.fromEntries(fields.filter(key=>row[key]!==undefined).map(key=>[key,row[key]]));
export function reuse(kind,key){
 const row=orders().find(x=>x.kind===kind&&x.key===key&&x.status!=='draft');
 if(!row)throw Error('历史记录不可用');
 const tests=kind==='meter'?row.samples.map(x=>x.standItemId):row.tests.map(x=>x.itemId);
 const available=tests.filter(id=>standards.some(x=>String(x.id)===String(id)));
 const legacy={
  meter:{1:'meter-1',2:'meter-2',3:'meter-3',4:'meter-4'},
  quality:{5:'quality-5',6:'quality-4',7:'quality-6'}
 };
 const catalogIds=available.map(id=>inspectionItems.find(x=>x.id===String(id)&&x.businessType===kind)?.id||legacy[kind]?.[id]).filter(Boolean);
 let currentQuote=null;
 try{if(catalogIds.length)currentQuote=quote({businessType:kind,itemIds:catalogIds});}
 catch{currentQuote=null;}
 return {fields:pick(row,kind==='meter'?meterFields:qualityFields),
  samples:kind==='meter'?row.samples.map(x=>({...pick(x,instrumentFields),standItemId:available.some(id=>String(id)===String(x.standItemId))?x.standItemId:null})):[],
  tests:kind==='quality'?row.tests.filter(x=>available.some(id=>String(id)===String(x.itemId))).map(x=>pick(x,['itemId','itemName','methodShort','limitText'])):[],
  pricing:currentQuote,warning:'已按当前演示目录校验。历史套餐、报价、编号、附件、签名和业务状态均需重新确认。'};
}
const reportStates=['issued','pending','unavailable','expired'];
export function reportList(){
 return orders().filter(o=>o.status!=='draft').flatMap((o,index)=>{
  const current=String(o.projectId)==='101'?'issued':'pending';
  const states=index===0?reportStates:[current];
  return states.map((status,i)=>({
   id:o.key+'-report-'+i,number:'DEMO-R-'+o.projectId+'-'+(i+1),projectNo:o.projectNo,kind:o.kind,
   name:o.kind==='meter'?o.samples.map(x=>x.sampleName).join('、'):o.sampleName,status,
   language:i===0?'中文':'英文',medium:i===2?'纸质报告':'电子报告',issuedAt:status==='pending'?'':o.createTime
  }));
 });
}
export function downloadDemo(name,body){
 const url=URL.createObjectURL(new Blob(['检测院平台 · 演示文件\n仅用于功能演示，无证明效力。\n\n'+body],{type:'text/plain;charset=utf-8'}));
 const a=document.createElement('a');
 a.href=url;
 a.download=name+'.txt';
 a.click();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
}


export const stages=['采购','入库','安装','检验','投入使用','维护','检修','重大修理','报废'];
export const identities=[
 {id:'owner',name:'使用单位',unit:'红河示范实业有限公司',tabs:['设备档案','报检','到期提醒','整改','报告'],actions:['采购','入库','投入使用','报废']},
 {id:'maintainer',name:'维保单位',unit:'云岭示范维保服务部',tabs:['维保计划','维保记录','故障处理'],actions:['维护','检修','重大修理']},
 {id:'installer',name:'安装单位',unit:'云岭示范安装工程部',tabs:['安装任务','安装记录','相关报检'],actions:['安装']},
 {id:'inspector',name:'检验单位',unit:'云岭示范特检中心',tabs:['报检受理','检验任务','检验记录'],actions:['检验']},
 {id:'tester',name:'检测单位',unit:'云岭示范检测中心',tabs:['检测任务','检测记录','报告'],actions:['检验']},
 {id:'regulator',name:'监管单位',unit:'云岭示范监管部门',tabs:['设备监管','异常情况','整改跟踪'],actions:[]},
 {id:'insurer',name:'保险单位',unit:'云岭示范保险服务部',tabs:['承保设备','保障期限','授权风险资料'],actions:[]}
];
export const devices=[
 {id:'DEMO-LIFT-01',name:'示范园区客梯',type:'电梯',status:'在用',due:'2027-08-30',scope:identities.map(x=>x.id)},
 {id:'DEMO-LIFT-02',name:'示范库区起重机',type:'起重机械',status:'报废',due:'',scope:['owner','regulator']},
 {id:'DEMO-LIFT-03',name:'示范实验区货梯',type:'电梯',status:'在用',due:'2027-10-10',scope:['owner','maintainer','inspector']}
];
export const demoEvents=devices.flatMap(device=>stages.filter(name=>name!=='报废'||device.status==='报废').map((stage,i)=>({
 id:device.id+'-'+i,deviceId:device.id,stage,date:'2026-'+String(i+1).padStart(2,'0')+'-15',
 owner:identities[stage==='安装'?2:stage==='检验'?3:i>=5&&i<=7?1:0].unit,
 number:device.id+'-E'+(i+1),description:'现场档案已记录（演示）',
 status:stage==='报废'?'报废':i>=4?'在用':'筹备',
 related:stage==='检验'?'DEMO-INSPECTION-01':'',attachment:stage==='检验'?'演示检验记录.txt':''
})));
export function scopedDevices(role){return devices.filter(x=>x.scope.includes(role))}
export function addEvent(role,device,values,events){
 const actor=identities.find(x=>x.id===role);
 if(!actor?.actions.includes(values.stage)||!device?.scope.includes(role))throw Error('当前身份无权登记该业务事件');
 if(device.status==='报废'||events.some(x=>x.deviceId===device.id&&x.stage==='报废'))throw Error('设备已报废，历史档案可查询');
 if(!values.date||!values.description.trim())throw Error('请填写发生日期和处理内容');
 return {...values,id:crypto.randomUUID(),deviceId:device.id,owner:actor.unit,number:'DEMO-E-'+Date.now(),status:values.stage==='报废'?'报废':values.status};
}
export function canApply(role,device){return ['owner','installer'].includes(role)&&device?.scope.includes(role)&&device.status!=='报废'}
export function nextApplication(role,status){
 if(role==='inspector'&&status==='待受理')return '待检验';
 if(role==='inspector'&&status==='待检验')return '已检验';
 return null;
}


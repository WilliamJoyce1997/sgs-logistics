import seed from './seed.json'
import {findUnits,registerUnit,instituteProducts,productKey} from './enterprise-demo.js'
import {packages,inspectionItems} from './pricing.mjs'
import {businessCategories,classifyProduct,demoGoods,businessNames} from './catalog.mjs'
import {root,prefix,company,contact,phone,id,today,standards,page,report} from './orders.js'
const parse=v=>{try{return JSON.parse(v)}catch{return v}}
const fixtures=JSON.parse(JSON.stringify(seed).replaceAll('快速报价','价格查询').replaceAll('质检委托','质检业务').replaceAll('计量委托','计量业务').replaceAll('/assets/img/',root.pathname+'assets/img/').replaceAll('/upload/history/',root.pathname+'upload/history/'))
fixtures.cms_category.push(...businessCategories)
fixtures.cms_product.push(...demoGoods)
for(const channel of ['news','article']){
 const row=fixtures.cms_article.find(x=>x.channel===channel&&x.status==='published')
 if(row)Object.assign(row,{publicationSource:'平台',miniVisible:true,attachments:[{id:'demo-'+channel,name:'演示证书样张',body:'此文件仅为证书附件下载示例。'}]})
}

const logistics=[['业务管理','/business','',0,'Box'],['收件初检','inspect','business/inspect/index',1,'Checked'],['入库管理','store','business/store/index',2,'House'],['退回管理','return','business/return/index',3,'RefreshLeft']].map(([menuName,path,component,n,icon])=>({id:5000+n,menuName,path,component,parentId:n?5000:0,menuType:n?'C':'M',sort:n||3,icon,platform:'institute',visible:'0',status:'0',perms:'business:'+path}))
fixtures.sys_menu.push(...logistics,
 {id:5091,menuName:'检测报告',path:'/enterprise/reports',parentId:0,menuType:'C',icon:'Document',platform:'enterprise',status:'0',visible:'0',perms:'enterprise:reports:list',sort:7},
 {id:5092,menuName:'特检业务',path:'/enterprise/special',parentId:0,menuType:'C',icon:'List',platform:'enterprise',status:'0',visible:'0',perms:'enterprise:special:list',sort:8})

const tree=(l,parent=0)=>l.filter(x=>x.parentId==parent).sort((a,b)=>a.sort-b.sort).map(x=>({...x,children:tree(l,x.id)}))
const routers=rows=>rows.map(x=>({...x,name:'Menu'+x.id,meta:{title:x.menuName,icon:x.icon,perms:x.perms,hidden:x.visible==='1'},children:routers(x.children)}))
function list(key) {
 const saved=JSON.parse(localStorage.getItem(prefix+key)||'null')
 const rows=saved??structuredClone(fixtures[key]||[])
 if(key==='cms_category'&&saved){
  const known=new Set(rows.map(x=>x.id))
  return [...rows,...businessCategories.filter(x=>!known.has(x.id))]
 }
 if(key==='cms_product'){
  const catalog=list('cms_category')
  return rows.map(row=>{
   const product=classifyProduct(row,catalog)
   const defaults=product.id>=6601&&product.id<=6614?packages.filter(x=>x.businessType===product.businessType).map((pack,i)=>({...pack,standardId:pack.id,checkedDefault:i===0?'1':'0',sort:i,status:'0',items:inspectionItems.filter(x=>pack.itemIds.includes(x.id))})):[]
   return {...product,packages:product.packages?.every(x=>x.standardId)?product.packages:defaults}
  })
 }
 return rows
}
const put=(k,v)=>localStorage.setItem(prefix+k,JSON.stringify(v))
const portal=k=>list('cms_'+k).filter(x=>!['1','draft','offline','disabled','unpublished'].includes(x.status)).sort((a,b)=>a.sort-b.sort)
const dict={reportGet:['现场领取','电子版','纸质邮寄'],reportLan:['中文','英文'],sampleShape:['固体','液体','粉末','气体'],societySamplePackType:['袋装','瓶装','盒装','散装'],sampleSaveWay:['常温','冷藏','冷冻'],sampleUrgent:['正常','加急'],deviceStatus:['正常','停用','报废','准用','维修']}
const options=names=>names.map((label,i)=>({value:String(i+1),label}))
const person={orgId:1,orgName:company,nickname:contact,username:'demo',userId:1,id:1,phone,roles:['企业管理员'],permissions:['*'],platform:'enterprise',userType:'enterprise_admin',passwordExpired:false,deptName:'检验部',status:'0'}
fixtures.ent_device=['电子天平','数字压力表','游标卡尺'].map((deviceName,i)=>({id:i+1,deviceCode:'SB-00'+i,serialNo:'HH-00'+i,deviceName,categoryId:1,categoryName:'计量器具',deptName:'检验部',custodianName:contact,status:'1',model:['ES-200','Y-100','L-25'][i],spec:'标准型'}))
fixtures.ent_product=[{id:1,productId:1,productName:'普洱茶',sampleSpeci:'200 g',sampleAmountUnit:'袋',cate1:'食品',categoryId:1,spotPackType:'1',sampleShape:'1',sampleSaveWay:'1',productComName:company}]
fixtures.ent_device.push({id:81001,deviceCode:'DEMO-LIFT-01',deviceName:'示范园区客梯',categoryId:2,categoryName:'特种设备',status:'1',specialEquipment:true})
fixtures.ent_user=[person]
fixtures.ent_role=[{id:1,roleName:'企业管理员',roleKey:'org_admin',status:'0',builtin:'1'}]
fixtures.ent_dept=[{id:1,deptName:'检验部',parentId:0,children:[],status:'0'}]
fixtures.sys_org=[{id:1,orgName:company,orgCode:'DEMO',contact,phone,status:'0',auditStatus:'approved'}]
fixtures.sys_user=['sysadmin','secadmin','auditadmin'].map((username,i)=>({id:i+1,username,nickname:['系统管理员','安全管理员','审计管理员'][i],platform:'institute',status:'0',roleIds:[i+1]}))
function mega(scope){return portal('mega_category').filter(c=>c.scopeType===scope).map(c=>({...c,sections:portal('mega_section').filter(s=>s.categoryId==c.id).map(s=>({...s,links:portal('mega_link').filter(l=>l.sectionId==s.id)})),promos:portal('mega_promo').filter(p=>p.categoryId==c.id)}))}
function site(){
 const blocks={}
 for(const b of portal('page_block'))(blocks[b.pageKey]??={})[b.blockKey]=parse(b.content)
 return {nav:tree(portal('nav')),mega:Object.fromEntries(['service','industry','resource'].map(k=>[k,mega(k)])),banners:Object.fromEntries(['hero','mega'].map(k=>[k,portal('banner').filter(b=>b.bannerPosition===k)])),blocks}
}
function service(key){
 const entry=portal('service_page').find(p=>p.pageKey===key)
 return {...entry,stats:parse(entry?.stats||'[]'),groups:portal('service_group').filter(g=>g.pageKey===key).map(g=>({...g,items:portal('service_item').filter(i=>i.groupId===g.id)})),blocks:portal('service_block').filter(b=>b.pageKey===key).map(b=>({...b,content:parse(b.content)}))}
}
function publicContent(path,q){
 const [, , ,kind,part]=path.split('/')
 if(kind==='service')return service(part)
 if(kind==='lessons')return {id:part,locked:false,message:'静态演示未附课程视频'}
 const key={categories:'category',news:'article',article:'article',downloads:'download',resources:'resource_item',courses:'course',schedules:'course_schedule',products:'product'}[kind]
 let data=portal(key).filter(i=>(!q.channel||i.channel===q.channel)&&(!q.category||i.categoryName===q.category||businessNames[i.businessType]===q.category)&&(!q.type||i.itemType===q.type)&&(!q.keyword||JSON.stringify(i).includes(q.keyword)))
 if(key==='article')data=data.filter(i=>i.channel===kind&&i.status==='published'&&i.guestVisible!=='0')
 if(part==='page')return page(data,q)
 if(!part)return kind==='categories'&&q.channel==='product'?data.filter(x=>!x.parentId):data
 const row=data.find(i=>i.id==part)
 if(!row)throw Error('未找到此内容')
 if(kind==='courses')return {...row,chapters:chapters(part)}
 return row
}
function chapters(n){return list('cms_course_chapter').filter(x=>x.courseId==n).map(x=>({...x,lessons:list('cms_course_lesson').filter(l=>l.chapterId==x.id)}))}
function readFile(file){
 return new Promise((resolve,reject)=>{
  if(!file||file.size>1e6)return reject(Error('演示文件最大 1 MB'))
  const reader=new FileReader()
  reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file)
 })
}
const missing=()=>{throw Error('静态演示不执行外部服务操作')}
export async function api(url,method='GET',body={},params={},download=false){
 const u=new URL(url,'https://demo.invalid'),p=u.pathname,q={...Object.fromEntries(u.searchParams),...params}
 const d=body||{},get=method.toUpperCase()==='GET',ent=p.startsWith('/enterprise/'),admin=p.startsWith('/admin/')
 const platform=ent?'enterprise':'institute'
 const menus=list('sys_menu').filter(m=>m.platform===platform&&m.status==='0').map(m=>({...m,menuName:m.menuName.replace('计量委托','计量业务').replace('质检委托','质检业务')}))
 const me=admin?{...fixtures.sys_user[0],userId:1,roles:['系统管理员'],permissions:menus.map(m=>m.perms).filter(Boolean),mfaBound:false,passwordExpired:false}:person
 if(p.includes('/auth/')){
  const op=p.split('/auth/')[1]
  if(op==='captcha')return {uuid:'demo',image:'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="108" height="38"><text x="10" y="29" fill="#8a1c24" font-size="26" letter-spacing="6">2026</text></svg>')}
  if(op==='routers')return routers(tree(menus.filter(m=>m.menuType!=='B')))
  if(op==='units')return findUnits(q.keyword)
  if(op==='register'&&d.accountType==='enterprise')registerUnit(d.creditCode,d.code)
  if(op==='sms-code')return {code:'123456',expiresIn:60}
  if(op==='me')return me
  if(op==='logout')return
  if(['login','sms-login','register'].includes(op)){
   if(admin&&d.captchaCode!=='2026')throw Error('验证码错误')
   if(op==='login'&&admin&&(d.username!=='sysadmin'||d.password!=='demo2026'))throw Error('请使用预填的演示账号')
   if(op==='login'&&ent&&(!['demo',phone].includes(d.account)||d.password!=='demo2026'))throw Error('请使用预填的演示账号')
   return {token:'local-demo',user:me,passwordExpired:false}
  }
  if(op==='mfa/recovery/status')return {remaining:0}
  return missing()
 }
 if(p==='/public/portal/site')return site()
 if(p.endsWith('/portal/about')&&get)return {profile:portal('about_profile')[0],stats:portal('about_stat'),links:portal('about_link')}
 if(p==='/admin/portal/banner'&&get)return list('cms_banner').filter(b=>!q.position||b.bannerPosition===q.position).sort((a,b)=>a.sort-b.sort)
 if(p==='/admin/portal/about/profile'&&!get)return put('cms_about_profile',[{...list('cms_about_profile')[0],...d}])
 if(p==='/public/demo-mini/articles')return list('cms_article').filter(x=>x.status==='published'&&x.miniVisible===true)
 if(p.startsWith('/public/content/'))return publicContent(p,q)
 if(p==='/enterprise/product/match')return instituteProducts.filter(x=>[x.productName,x.sampleSpeci].join(' ').includes(q.keyword||'')).map(x=>({...x,linked:list('ent_product').some(r=>r.instituteId===x.id||productKey(r.productName,r.sampleSpeci)===productKey(x.productName,x.sampleSpeci))}))
 if(p==='/enterprise/product/link'&&!get){
  const matched=instituteProducts.find(x=>x.id===Number(d.id))
  if(!matched)throw Error('院方产品已失效')
  const rows=list('ent_product')
  if(rows.some(x=>x.instituteId===matched.id||productKey(x.productName,x.sampleSpeci)===productKey(matched.productName,matched.sampleSpeci)))throw Error('该产品已关联')
  const record={...matched,id:id(),instituteId:matched.id,createTime:today(),approvalStatus:'已关联',productComName:company}
  put('ent_product',[record,...rows])
  return record.id
 }
 if(p==='/enterprise/report/quality/products')return list('ent_product').map(x=>({...x,productId:x.id})).filter(x=>[x.productName,x.sampleSpeci].join(' ').includes(q.keyword||''))
 const match=p.match(/^\/enterprise\/report\/(meter|quality)\/?(.*)$/)
 if(match){
  if(match[1]==='quality'&&match[2]==='submit'){
   const product=list('ent_product').find(x=>x.id==d.productId)
   d.productName=product?.productName||null
   const fields=['spotPackType','sampleShape','sampleSaveWay','sampleUrgent','reportGet','reportLan']
   for(const k of fields){
    const src=k in d.project?d.project:d.sample
    src[k+'Text']=dict[k==='spotPackType'?'societySamplePackType':k]?.[Number(src[k])-1]||null
   }
  }
  return report(match[1],match[2],method.toUpperCase(),d,q)
 }
 if(p.startsWith('/enterprise/dict/'))return options(dict[p.split('/').pop()]||['常规'])
 if(p.endsWith('/dashboard/stats'))return {userCount:list('sys_user').length,roleCount:list('sys_role').length,orgCount:list('sys_org').length,todayLoginCount:1,recentLogins:[],recentOpers:[]}
 if(p==='/admin/portal/nav'&&get)return tree(list('cms_nav'))
 if(p==='/admin/portal/mega')return mega(q.scope)
 if(p==='/admin/content/product/lims-stand-items')return page(inspectionItems.filter(i=>(!q.businessType||q.businessType===i.businessType)&&(!q.name||i.standItemName.includes(q.name)||i.standItemCode.includes(q.name))),q)
 if(p.match(/^\/admin\/content\/course\/\d+\/chapter$/))return chapters(p.split('/')[4])
 if(get&&p.match(/^\/admin\/content\/service\/[^/]+$/))return service(p.split('/').pop())
 if(p.endsWith('/role/menu-tree'))return tree(menus)
 if(p.endsWith('/device/options'))return {categories:categories('设备'),depts:list('ent_dept'),custodians:list('ent_user')}
 if(p.endsWith('/product/options'))return {categories:categories('产品'),orgName:company}
 if(p.startsWith('/enterprise/product/category/')||p.startsWith('/enterprise/device/category/'))return categories(p.includes('/device/')?'设备':'产品')
 if(p.endsWith('/stats')){const total=list(p.includes('/device/')?'ent_device':'ent_product').length;return {total,inUse:total,nearDue:0,overdue:0,categorized:total,withManufacturer:total,attachmentTotal:0}}
 if(p.endsWith('/org/profile')&&get)return list('sys_org')[0]
 if(/\/(verify|probe|test|reset-password|resetPwd|password|mfa|unlock|trigger|rotate)$/.test(p))return missing()
 if(p.match(/\/role\/\d+\/menus$/)){
  if(get)return list(p).length?list(p):menus.map(x=>x.id)
  return put(p,d.menuIds)
 }
 let [,area,name,...parts]=p.replace(/^\/admin/,'').split('/')
 const base=area==='enterprise'?'ent':area==='system'?'sys':area==='integration'?'intf':'cms'
 if(area==='portal'&&name==='mega')name='mega_'+(parts[0]==='sort'?d.type:parts.shift())
 if(area==='portal'&&name==='about')name='about_'+(parts[0]==='sort'?d.type:parts.shift())
 if(area==='portal'&&name==='page')name='page_block'
 if(area==='content'&&name==='resource')name='resource_item'
 if(area==='content'&&name==='course'&&['chapter','lesson','lecturer','schedule'].includes(parts[0])){
  const what=parts.shift();name=what==='lecturer'?'lecturer':'course_'+what
 }
 if(area==='content'&&name==='service')name='service_'+(['block','group','item'].includes(parts[0])?parts.shift():'page')
 if(area==='system'&&['security','dict','log'].includes(name))name+='_'+parts.shift()
 if(name==='org'&&area==='enterprise'){name='org';area='system';parts=['1']}
 const channel=['news','article'].includes(name)?name:null
 if(channel)name='article'
 const table=area==='system'&&base==='ent'?'sys_org':base+'_'+name
 const rows=list(table)
 const num=parts[0]&&/^[0-9,]+$/.test(parts[0])?parts[0]:null
 if(download&&name==='file'){
  const file=rows.find(x=>x.id==num)
  if(!file?.url?.startsWith('data:'))throw Error('没有可用的本地附件')
  return fetch(file.url).then(r=>r.blob())
 }
 if(p.includes('/attachment')||p.endsWith('/file/upload')){
  const files=list('sys_file')
  if(method==='DELETE'){put('sys_file',files.filter(f=>f.id!=parts.at(-1)));return}
  if(get&&!download)return files.filter(x=>x.productId==num)
  if(download){const f=files.find(a=>a.id==parts.at(-2));if(!f)throw Error('文件不存在');return fetch(f.url).then(r=>r.blob())}
  const f=d.get('file')||Array.from(d.values()).find(v=>v instanceof File)
  const url=await readFile(f),out={url,fileUrl:url,id:id(),fileName:f.name,originalName:f.name,fileSize:f.size,productId:num,mime:f.type,createTime:today(),fileType:d.get('fileType'),remark:d.get('remark'),bizType:d.get('bizType')}
  put('sys_file',[out,...files]);return out
 }
 if(download)return new Blob(['静态演示导出\n',JSON.stringify(rows)],{type:'text/plain'})
 if(get){
  if(parts[1]==='references')return {references:[],total:0}
  if(num&&parts[1]==='roles')return rows.find(x=>x.id==num)?.roleIds||[]
  if(num)return rows.find(x=>x.id==num)||{}
  const result=rows.filter(x=>(!channel||x.channel===channel)&&(table!=='ent_product'||!q.keyword||[x.productName,x.sampleSpeci].join(' ').includes(q.keyword))&&(name!=='page_block'||!parts[0]||x.pageKey===parts[0])&&(name!=='dict_data'||x.dictType===parts[0])&&Object.entries(q).every(([k,v])=>!v||['pageNum','pageSize','pageNo'].includes(k)||(k==='keyword'?JSON.stringify(x).includes(v):k==='categoryId'&&name==='product'&&area==='content'?String(x.categoryId)===String(v)||list('cms_category').some(c=>String(c.id)===String(x.categoryId)&&String(c.parentId)===String(v)):!(k in x)||String(x[k]).includes(v))))
  if(parts[0]==='page'||(!parts.length&&(area==='system'&&['config','user','role','org','file','export','log_login','log_oper','security_audit','security_review'].includes(name)||name==='log')))return page(result,q)
  if(name==='page_block')return result.map(x=>({...x,content:parse(x.content)}))
  if(name==='category'||(name==='dept'&&parts[0]==='tree'))return tree(result)
  return result
 }
 if(table==='cms_category'&&p.startsWith('/admin/content/category')&&!get&&((d.channel==='product')||rows.some(x=>String(x.id)===String(d.id||num)&&x.channel==='product'))){
  const existing=rows.find(x=>String(x.id)===String(d.id||num))
  if(businessCategories.some(x=>!x.parentId&&x.id===existing?.id))throw Error('一级业务分类固定为质检、计量、药品和特种设备')
  if(method==='DELETE'&&list('cms_product').some(x=>String(x.categoryId)===String(num)))throw Error('该分类仍关联商城商品，请先调整商品分类')
  if(method!=='DELETE'&&!businessCategories.some(x=>!x.parentId&&String(x.id)===String(d.parentId)))throw Error('请选择四类业务之一作为上级分类')
 }
 if(method==='DELETE'){put(table,rows.filter(x=>!(num||'').split(',').includes(String(x.id))));return}
 if(p.endsWith('/sort')){
  for(const i of d.items||d){const row=rows.find(x=>x.id==i.id);if(row)row.sort=i.sort}
  put(table,rows);return
 }
 const index=rows.findIndex(x=>name==='page_block'||name==='service_block'
  ?x.pageKey===d.pageKey&&x.blockKey===d.blockKey
  :name==='service_page'?x.pageKey===d.pageKey:x.id==(d.id||num))
 const item={...(rows[index]||{id:id(),status:'0',createTime:today()}),...d,...(channel?{channel}:{})}
 for(const k of Object.keys(item))if(/password|secret|credential|appKey|accessToken/i.test(k))delete item[k]
 if(table==='cms_article'){
  const normalized=String(item.title||'').normalize('NFKC').trim().toLowerCase()
  if(!normalized)throw Error('请填写文章标题')
  if(item.status==='published'&&rows.some(x=>x.id!==item.id&&x.status==='published'&&String(x.title).normalize('NFKC').trim().toLowerCase()===normalized))throw Error('此标题已有已发布记录，请编辑原文章')
  if(item.status==='published'){
   item.publishTime=item.publishTime||new Date().toISOString().slice(0,19).replace('T',' ')
   item.publicationSource=rows[index]?.status==='published'?rows[index].publicationSource||'平台':item.publicationSource||'平台'
  }
  if(item.categoryId)item.categoryName=list('cms_category').find(x=>String(x.id)===String(item.categoryId))?.categoryName||item.categoryName
 }
 if(table==='ent_product'){
  const name=String(d.sampleName||d.productName||'').trim()
  const spec=String(d.sampleSpeci||'').trim()
  if(!name||!spec||!d.categoryId)throw Error('请填写产品名称、规格并选择类别')
  if(rows.some(x=>x.id!==item.id&&productKey(x.productName,x.sampleSpeci)===productKey(name,spec)))throw Error('该名称与规格已存在')
  if(index<0&&instituteProducts.some(x=>productKey(x.productName,x.sampleSpeci)===productKey(name,spec)))throw Error('院方已有同款，请通过匹配入口关联')
  Object.assign(item,{productName:name,sampleName:name,sampleSpeci:spec,cate1:'食品',approvalStatus:item.approvalStatus||'演示已保存'})
 }
 if(index>=0)rows[index]=item;else rows.unshift(item)
 put(table,rows);return item.id
}
function categories(type){
 const categoryName=type==='设备'?'计量器具':'食品'
 return [{id:1,categoryId:1,parentId:0,level:1,categoryName,categoryPath:categoryName,name:categoryName,children:[],status:'0',deviceCount:3,productCount:1},...(type==='设备'?[{id:2,categoryId:2,parentId:0,level:1,categoryName:'特种设备',categoryPath:'特种设备',name:'特种设备',children:[],status:'0',deviceCount:1}]:[])]
}
export async function localFetch(path,init={}){
 try{
  const data=await api(path,init.method,typeof init.body==='string'?JSON.parse(init.body):init.body,{},path.endsWith('/download'))
  if(data instanceof Blob)return new Response(data)
  return Response.json({code:0,msg:'ok',data})
 }catch(e){return Response.json({code:400,msg:e.message})}
}

const {chromium}=require('playwright'),assert=require('node:assert/strict')
const server=require('../tools/preview.cjs')()
module.exports=async function run(test){
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const base='http://127.0.0.1:'+server.address().port+'/sgs-logistics/'
 let browser
 const errors=new Set()
 try{
 browser=await chromium.launch({executablePath:process.env.CHROME})
 const ctx=await browser.newContext({viewport:{width:1440,height:940}})
 await ctx.route('**/*',r=>{if(!r.request().url().startsWith(base)){errors.add('external '+r.request().url().slice(0,90));return r.abort()}return r.continue()})
 async function tab(){
 const p=await ctx.newPage()
 p.setDefaultTimeout(9000)
 p.on('pageerror',e=>errors.add('JS '+p.url().split('#')[1]+' '+e.stack.slice(0,195)))
 p.on('response',r=>{if(r.status()>=400)errors.add(r.status()+' '+r.url().slice(0,110))})
 return p
 }
 const p=await tab(),a=await tab()
 const btn=(p,name)=>p.getByRole('button',{name,exact:true}).first()
 const click=(p,name)=>btn(p,name).click()
 const wait=(p,t=300)=>p.waitForTimeout(t)
 const go=async(p,hash)=>{await p.bringToFront();await p.goto(base+(p===a?'admin/':'')+'#'+hash);await wait(p,450)}
 await go(p,'/login')
 await click(p,'登录')
 await click(p,'进入企业服务中心')
 await wait(p)
 await go(a,'/login')
 await a.locator('input[placeholder*="验证码"]').fill('2026')
 await a.getByRole('button',{name:/登\s*录/}).click()
 await wait(a,500)
const row=(text)=>a.locator('.el-table__body tr').filter({hasText:text}).first()
const panel=a.locator('.el-drawer:visible')
async function inspect(code,fail){
 await row(code).getByText('收件初检').click()
 const choices=panel.locator('.el-radio-group')
 for(let i=0;i<4;i++) await choices.nth(i).locator('.el-radio-button').nth(+(fail&&i===1)).click()
 if(fail){
  await click(a,'确认拒收')
  await a.getByText(/请填写初检说明/).first().waitFor()
  await panel.locator('textarea').first().fill('破损')
 }
 await click(a,fail?'确认拒收':'确认接收')
 await panel.waitFor({state:'hidden'})
 await row(code).getByText(fail?'办理退回':'登记入库').waitFor()
}
async function store(code){
 await row(code).getByText('登记入库').click()
 await panel.locator('input[placeholder*="库区"]').fill('库区B-01')
 await click(a,'确认入库')
 await panel.waitFor({state:'hidden'})
 await row(code).getByText('已入库').waitFor()
}
async function back(code,mail,tracking='BACK111234'){
 await row(code).getByText('办理退回').click()
 if(mail){
 await panel.getByText('快递退回',{exact:true}).click()
 await panel.locator('.el-select').click()
 await a.getByRole('option',{name:'中国邮政',exact:true}).click()
 await panel.getByPlaceholder('退回运单号').fill(tracking)
 }
 await click(a,'确认退回')
 await panel.waitFor({state:'hidden'})
 await row(code).getByText(mail?'运输中':'已退回',{exact:true}).waitFor()
}


async function sign(){
const canvas=p.locator('canvas').last()
await canvas.scrollIntoViewIfNeeded();const box=await canvas.boundingBox()
await p.mouse.move(box.x+30,box.y+30);await p.mouse.down()
await p.mouse.move(box.x+76,box.y+50,{steps:6});await p.mouse.up()
}
async function newMeter(){
await go(p,'/enterprise/report/meter')
await click(p,'新建委托')
await sign()
await click(p,'从设备台账添加')
for(const i of [0,1])await p.locator('tbody input[type=checkbox]').nth(i).check()
await click(p,'添加选中')
for(const i of [0,1]){
 await p.locator('[title="选择检测项目"]').first().click()
 await p.locator('tbody input[type=radio]').nth(i).check()
 await click(p,'确定')
}
}
 await test({p,a,go,wait,click,assert,row,panel,inspect,store,back,newMeter,sign,errors})
 assert.deepEqual([...errors],[])
 }finally{console.log('Errors:',[...errors].slice(0,25));await browser?.close();server.close()}
}

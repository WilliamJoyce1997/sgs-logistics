require('./browser.cjs')(async ({p,a,go,errors})=>{
const menus=require('../shared/seed.json').sys_menu
for(const m of menus.filter(x=>x.menuType==='C')){
 const admin=m.platform==='institute',u=admin?a:p
 const parent=menus.find(x=>x.id===m.parentId)
 const path=m.path.startsWith('/')?m.path:parent.path+'/'+m.path
 await go(u,path)
 if(!u.url().includes('#'+path)||u.url().includes('/404')||u.url().includes('/403')||(await u.locator('body').innerText()).length<85)errors.add('check route '+path)
}
for(const path of ['/', '/services','/testing','/inspection','/certification','/training','/ehs','/resources','/news','/news/6101','/about','/quote','/mall','/product/6601','/cart','/query','/courses','/course/6401','/industry','/government','/register','/forgot-password','/enterprise/org-profile']){
 await go(p,path)
 if((await p.locator('body').innerText()).length<100)errors.add('empty '+path)
}
for(const path of ['/business/inspect','/business/store','/business/return']){
 await go(a,path)
 await a.locator('.el-table').first().waitFor()
}
console.log('scanned original menus, public pages, logistics')
})

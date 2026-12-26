const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const root=path.resolve(__dirname,'../dist')
const types={'.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'}
const server=http.createServer((req,res)=>{
 let p
 try{p=decodeURIComponent(new URL(req.url,'http://localhost').pathname)}catch{return res.writeHead(400).end()}
 if(p==='/'||p==='/sgs-logistics'||p==='/sgs-logistics/admin')return res.writeHead(302,{Location:p==='/'?'/sgs-logistics/':p+'/'}).end()
 if(!p.startsWith('/sgs-logistics/'))return res.writeHead(404).end()
 const file=path.resolve(root,p.slice(15)+(p.endsWith('/')?'index.html':''))
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end()
 res.writeHead(200,{'content-type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'})
 fs.createReadStream(file).pipe(res)
})
module.exports=server
if(require.main===module)server.listen(5196,'127.0.0.1',()=>{
 console.log('Portal  http://127.0.0.1:5196/sgs-logistics/')
 console.log('Admin   http://127.0.0.1:5196/sgs-logistics/admin/')
 console.log('Press Ctrl+C here to stop the server.')
})

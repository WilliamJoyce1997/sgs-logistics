const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(process.env.SGS_STATIC_DIR || path.join(__dirname, '..', 'dist'));
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2','.pdf':'application/pdf'};
const subpath = '/sgs-logistics';
function createServer() {
  return http.createServer((req, res) => {
    let pathname;
    try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); }
    catch { return res.writeHead(400).end(); }
    const mount = pathname === subpath || pathname.startsWith(subpath + '/') ? subpath : '';
    const relative = pathname.slice(mount.length);
    if (relative === '' || relative === '/admin') return res.writeHead(302, {Location: pathname + '/'}).end();
    const file = path.resolve(root, '.' + relative + (relative.endsWith('/') ? 'index.html' : ''));
    if (!file.startsWith(root + path.sep) || !fs.statSync(file, {throwIfNoEntry:false})?.isFile()) return res.writeHead(404).end();
    res.writeHead(200, {'Content-Type': types[path.extname(file)] || 'application/octet-stream', 'Cache-Control':'no-store'});
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).pipe(res);
  });
}
module.exports = createServer;
if (require.main === module) {
  const hostIndex = process.argv.indexOf('--host');
  const host = hostIndex === -1 ? '127.0.0.1' : process.argv[hostIndex + 1];
  const portIndex = process.argv.indexOf('--port');
  const port = Number(portIndex === -1 ? process.env.PORT || 3015 : process.argv[portIndex + 1]);
  createServer().listen(port, host, () => console.log('SGS preview http://' + host + ':' + port + '/ · Ctrl+C to stop'));
}

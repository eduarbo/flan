// Serves docs/ at /flan/, as GitHub Pages does, for the home and explorer checks.
// FLAN_SITE_ROOT serves a folder staged by tools/stage_site.py instead: what Pages publishes.
// SPDX-License-Identifier: GPL-3.0-or-later
const fs=require('fs'),path=require('path'),http=require('http');
const docs=path.resolve(process.env.FLAN_SITE_ROOT||path.join(__dirname,'../docs'));
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.bin':'application/octet-stream','.json':'application/json','.mjs':'text/javascript','.wasm':'application/wasm'};
module.exports=async function serve(){
  const server=http.createServer((req,res)=>{
    let p=decodeURIComponent(new URL(req.url,'http://x').pathname).replace(/^\/flan/,'');if(p.endsWith('/'))p+='index.html';
    const file=path.join(docs,p);if(!file.startsWith(docs)||!fs.existsSync(file)||fs.statSync(file).isDirectory()){res.writeHead(404);res.end();return;}
    res.writeHead(200,{'content-type':types[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res);
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  return {base:`http://127.0.0.1:${server.address().port}/flan/`,close:()=>server.close()};
};

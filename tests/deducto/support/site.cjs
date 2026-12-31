'use strict';
// Runs the real server code (src/index.js) in memory: SQLite stands in for the
// database and a Map for file storage. Nothing here touches the live library.
const fs=require('node:fs'),path=require('node:path'),{DatabaseSync}=require('node:sqlite'),{createHash}=require('node:crypto');
const ROOT=path.join(__dirname,'../../..'),ORIGIN='https://preview.bethanydoesthings.com',TOKEN='t'.repeat(64);
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png'};
module.exports=async function site(){
 const source=fs.readFileSync(path.join(ROOT,'src/index.js'),'utf8'),worker=(await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'))).default;
 const db=new DatabaseSync(':memory:'),files=new Map();
 db.exec(fs.readFileSync(path.join(ROOT,'migrations/0003_deducto_map_library.sql'),'utf8'));
 db.exec('CREATE TABLE deducto_admin_sessions (token_hash TEXT PRIMARY KEY, created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL)');
 db.prepare('INSERT INTO deducto_admin_sessions VALUES (?,0,99999999999)').run(createHash('sha256').update(TOKEN).digest('hex'));
 const prepare=(sql,args=[])=>({bind:(...a)=>prepare(sql,a),first:async()=>db.prepare(sql).get(...args)??null,all:async()=>({results:db.prepare(sql).all(...args)}),run:async()=>({meta:{changes:db.prepare(sql).run(...args).changes}})});
 const env={DEDUCTO_DB:{prepare},DEDUCTO_STORAGE:{
   put:async(k,body,o)=>{files.set(k,{bytes:Buffer.from(await new Response(body).arrayBuffer()),httpMetadata:o?.httpMetadata});},
   get:async k=>files.has(k)?{body:files.get(k).bytes,httpMetadata:files.get(k).httpMetadata}:null,delete:async k=>{files.delete(k);}},
  ASSETS:{fetch:async r=>{let p=decodeURIComponent(new URL(r.url).pathname);if(p.endsWith('/'))p+='index.html';const f=path.join(ROOT,'public',p);
   return fs.existsSync(f)&&fs.statSync(f).isFile()?new Response(fs.readFileSync(f),{headers:{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'}}):new Response('Not found',{status:404});}}};
 const call=(url,{admin=false,...init}={})=>worker.fetch(new Request(new URL(url,ORIGIN),{...init,headers:{Origin:ORIGIN,...(admin?{Cookie:'deducto_admin_session='+TOKEN}:{}),...init.headers}}),env);
 return {call,ORIGIN,TOKEN,files,db};
};

const fs=require('fs'),path=require('path'),crypto=require('crypto'),a=require('assert/strict');
(async()=>{
 const root=path.resolve(__dirname,'..'),changes=require('../alteracoes128.json'),rows=[];
 await Promise.all(Object.entries(changes).map(async([n,change])=>{
  const response=await fetch('https://imunodef.pages.dev/'+n.replace(/^jogo\//,'')+'?verify128='+Date.now());a.equal(response.status,200,n);
  const content=(await response.text()).replaceAll('\r\n','\n'),sha=crypto.createHash('sha256').update(content).digest('hex');a.equal(sha,change.after,n);rows.push({file:n,status:response.status,sha});
 }));
 fs.writeFileSync(path.join(root,'validacao/hash-online128.json'),JSON.stringify({url:'https://imunodef.pages.dev/',observedAt:new Date().toISOString(),files:rows.sort((a,b)=>a.file.localeCompare(b.file))},null,2));console.log('All 14 changed runtime files match production hashes');
})().catch(e=>{console.error(e);process.exitCode=1;});

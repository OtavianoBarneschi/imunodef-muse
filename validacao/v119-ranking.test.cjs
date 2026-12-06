const test=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {DatabaseSync}=require('node:sqlite');
const handler=import('../functions/api/endless/[[path]].js');
function database(){const db=new DatabaseSync(':memory:');db.exec(fs.readFileSync(path.join(__dirname,'../migrations/0001.sql'),'utf8'));return {db,prepare(sql){return {sql,params:[],bind(...p){this.params=p;return this;},async first(){return db.prepare(sql).get(...this.params)||null;},async all(){return {results:db.prepare(sql).all(...this.params)};},async run(){return db.prepare(sql).run(...this.params);}};},async batch(statements){db.exec('BEGIN');try{const result=statements.map(x=>db.prepare(x.sql).run(...x.params));db.exec('COMMIT');return result;}catch(e){db.exec('ROLLBACK');throw e;}}};}
async function call(db,route,body,options={}){const {onRequest}=await handler;const headers={Origin:'https://test.invalid','CF-Connecting-IP':options.ip||'1.2.3.4',...options.headers};if(body)headers['Content-Type']='application/json';if(options.token)headers.Authorization='Bearer '+options.token;const response=await onRequest({env:db?{DB:db}:{},params:{path:[route]},request:new Request('https://test.invalid/api/endless/'+route+(options.balance?'?balance='+encodeURIComponent(options.balance):''),{method:body?'POST':'GET',headers,body:body?JSON.stringify(body):undefined})});return {status:response.status,...await response.json()};}
test('D1 handler with real SQLite: central best, kill-only ties, personal rank, duplicate and conflicting submissions',async()=>{
 const db=database();const p=await call(db,'identity',{}),q=await call(db,'identity',{});a.ok(p.token);a.notEqual(p.token,q.token);
 for(const [player,kills,time]of [[p,10,10],[q,10,11]]){const run=await call(db,'start',{token:player.token,balance:'endless31-1'});db.db.prepare('UPDATE runs SET started=started-20000 WHERE id=?').run(run.id);const submit={token:player.token,balance:'endless31-1',name:player===p?'Ágata':'Bruno',kills,time,runId:run.id};const res=await call(db,'submit',submit);a.equal(res.status,200);a.equal(res.position,player===p?1:2);a.equal((await call(db,'submit',submit)).position,res.position);a.equal((await call(db,'submit',{...submit,kills:11})).status,409);}
 const ranking=await call(db,'ranking',null,{token:p.token});a.equal(ranking.top.length,2);a.equal(ranking.top[0].name,'Ágata');a.equal(ranking.me.position,1);a.equal(ranking.top[0].mine,true);a.equal(Object.hasOwn(ranking.top[0],'player_id'),false);
 const run=await call(db,'start',{token:p.token,balance:'endless31-1'});db.db.prepare('UPDATE runs SET started=started-20000 WHERE id=?').run(run.id);a.equal((await call(db,'submit',{token:p.token,balance:'endless31-1',name:'Ágata',kills:9,time:10,runId:run.id})).kills,10);
});
test('reject forged/invalid names, impossible kills, elapsed time, seasons, origin and identity; explicit absent DB',async()=>{
 const db=database(),p=await call(db,'identity',{}),run=await call(db,'start',{token:p.token,balance:'endless31-1'}),base={token:p.token,balance:'endless31-1',name:'Defensor',kills:1,time:1,runId:run.id};
 for(const change of [{name:'<script>'},{name:'p u t a'},{kills:-1},{kills:9999},{time:99999},{kills:1.2}])a.equal((await call(db,'submit',{...base,...change})).status,400);
 a.equal((await call(db,'submit',{...base,balance:'endless16'})).status,409);a.equal((await call(db,'submit',base,{headers:{Origin:'https://evil.invalid'}})).status,403);a.equal((await call(db,'submit',{...base,token:'fake'})).status,401);a.equal((await call(null,'ranking')).status,503);
});
test('persistent IP rate limit on anonymous identities',async()=>{const db=database();for(let i=0;i<5;i++)a.equal((await call(db,'identity',{})).status,200);a.equal((await call(db,'identity',{})).status,429);});
test('top 100 limit preserves a personal position outside top 100',async()=>{const db=database(),player=await call(db,'identity',{}),run=await call(db,'start',{token:player.token,balance:'endless31-1'});a.equal((await call(db,'submit',{token:player.token,runId:run.id,name:'Defensor',kills:1,time:1,balance:'endless31-1'})).status,200);for(let i=0;i<105;i++){db.db.prepare('INSERT INTO players VALUES(?,?,?)').run('fixture'+i,'hash'+i,i);db.db.prepare('INSERT INTO records VALUES(?,?,?,?,?,?)').run('fixture'+i,'endless31-1','QA '+i,200-i,20,i);}const result=await call(db,'ranking',null,{token:player.token});a.equal(result.top.length,100);a.equal(result.top[0].kills,200);a.equal(result.top[99].position,100);a.equal(result.me.position,106);});

test('historical balances share one board and distinct run and personal positions',async()=>{
 const db=database(),player=await call(db,'identity',{}),other=await call(db,'identity',{}),now=Date.now();
 const seed=db.db.prepare('INSERT INTO records VALUES(?,?,?,?,?,?)');
 seed.run(player.id,'endless18-1','Legado',100,20,now-20000);
 seed.run(player.id,'endless19-1','Legado',110,20,now-19000);
 seed.run(other.id,'endless31-1','Rival',90,20,now-18000);
 const before=await call(db,'ranking',null,{token:player.token});
 for(const balance of ['endless18-1','endless19-1','endless31-1'])a.deepEqual(await call(db,'ranking',null,{token:player.token,balance}),before);
 a.deepEqual(before.top.map(row=>row.kills),[110,90]);
 const prepare=db.db.prepare('INSERT INTO runs(id,player_id,balance,started,expires,consumed) VALUES(?,?,?,?,?,0)');
 prepare.run('legacy-run',player.id,'endless18-1',now-25000,now+100000);
 const oldResult=await call(db,'submit',{token:player.token,balance:'endless18-1',runId:'legacy-run',name:'Legado',kills:120,time:20});
 a.deepEqual([oldResult.status,oldResult.runPosition,oldResult.position,oldResult.kills],[200,1,1,120]);
 const run=await call(db,'start',{token:player.token,balance:'endless31-1'});
 const body={token:player.token,balance:'endless31-1',runId:run.id,name:'Legado',kills:1,time:1};
 const lower=await call(db,'submit',body);
 a.deepEqual([lower.status,lower.runPosition,lower.position,lower.kills],[200,2,1,120]);
 a.deepEqual(await call(db,'submit',body),lower);
 a.equal((await call(db,'name',{token:player.token,name:'Defensor'})).status,200);
 const after=await call(db,'ranking',null,{token:player.token});
 a.deepEqual(after.top.map(x=>[x.name,x.kills]),[['Defensor',120],['Rival',90]]);
 a.equal(db.db.prepare("SELECT count(*) AS n FROM records WHERE player_id=? AND balance<>'global'").get(player.id).n,2);
});

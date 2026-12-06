const test=require('node:test'),a=require('node:assert/strict'),engine=require('./engine119.cjs');
test('Hard common enemies grant 5 nutrients without boss events; actual first boss award remains unique',()=>{
 const {D}=engine(),p=D.newProfile();p.ratings[0]=3;p.mode='hard';const events=[],g=new D.Battle(p,(...x)=>events.push(x));
 const enemy=D.createEnemy('imp',1,300,1,'hard',false,19);enemy.scheduleIndex=0;g.hurtEnemy(enemy,enemy.maxHp);
 a.equal(g.earned,'5');a.equal(events.filter(x=>x[0]==='bossReward').length,0);
 const q=D.newProfile();q.stage=5;q.highestUnlocked=5;const bossEvents=[],b=new D.Battle(q,(...x)=>bossEvents.push(x));
 const boss=D.createEnemy('boss',5,300,1,'normal',false,19);boss.scheduleIndex=0;b.hurtEnemy(boss,boss.maxHp);
 a.equal(b.bossReward,'500');a.equal(bossEvents.filter(x=>x[0]==='bossReward').length,1);b.hurtEnemy(boss,100);a.equal(bossEvents.filter(x=>x[0]==='bossReward').length,1);
});
test('An offline personal best does not block a lower validated score from publication',()=>{
 const {D}=engine(),p=D.newProfile();p.highestUnlocked=4;p.completed=[1,2,3];p.ratings[2]=1;p.mode='endless';const m=D.meta119(p),best={id:'offline',balance:'endless19-1',kills:1000,time:60,online:false};m.best=best;m.pending=best;
 const g=new D.Battle(p);g.kills=10;g.time=10;g.rankTicket={id:'online',balance:'endless19-1'};D.recordEndless118(g);
 a.equal(m.best,best);a.equal(m.pending.id,'online');a.equal(m.pending.kills,10);a.equal(g.newPersonalBest,false);
 const pending=m.pending;g.rankTicket=undefined;g.kills=11;D.recordEndless118(g);a.equal(m.pending,pending);
});
test('CORS allows local file and loopback clients, rejects foreign websites, includes errors',async()=>{
 const {onRequest}=await import('../functions/api/endless/[[path]].js');
 for(const origin of ['null','http://localhost:4173','http://127.0.0.1:4250','http://[::1]:8080']){
  const request=new Request('https://imunodef.pages.dev/api/endless/submit',{method:'OPTIONS',headers:{Origin:origin,'Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'content-type'}});
  const response=await onRequest({request,env:{},params:{path:['submit']}});a.equal(response.status,204);a.equal(response.headers.get('Access-Control-Allow-Origin'),origin);
  const error=await onRequest({request:new Request(request.url,{headers:{Origin:origin}}),env:{},params:{path:['submit']}});a.equal(error.status,503);a.equal(error.headers.get('Access-Control-Allow-Origin'),origin);
 }
 for(const origin of ['https://evil.invalid','http://localhost.evil.invalid','http://127.0.0.1.evil.invalid']){
  const response=await onRequest({request:new Request('https://imunodef.pages.dev/api/endless/start',{method:'OPTIONS',headers:{Origin:origin}}),env:{},params:{path:['start']}});a.equal(response.status,403);a.equal(response.headers.get('Access-Control-Allow-Origin'),null);
 }
});

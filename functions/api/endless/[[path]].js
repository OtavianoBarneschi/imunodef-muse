// Cloudflare Pages Function. Binding DB must be a D1 database with migrations/0001.sql.
const BALANCE='endless31-1',TICKET_BALANCES=['endless18-1','endless19-1',BALANCE],json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const hash=async value=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))),n=>n.toString(16).padStart(2,'0')).join('');
const totalAt=t=>{const r=[1,2,3,5,8,13,21,34,55,89],w=Math.floor(t);return r.slice(0,Math.min(10,w)).reduce((a,b)=>a+b,0)+Math.max(0,w-10)*89+Math.min(r[Math.min(9,w)],Math.floor((t-w)*r[Math.min(9,w)]+.5+1e-8));};
export function validName(value){if(typeof value!=='string')return null;const name=value.normalize('NFKC').trim().replace(/\s+/g,' ');if(!/^[\p{L}\p{N} ._-]{2,20}$/u.test(name))return null;const folded=name.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[ ._-]/g,'');if(/(fuck|shit|puta|caralho|porra|nazista|hitler|nigger|faggot)/.test(folded))return null;return name;}
// Local copies use bearer tokens, never cookies. Restrict CORS to file:// and loopback origins.
const localOrigin=origin=>origin==='null'||/^http:\/\/(localhost|127\.0\.0\.1|\[::1\])(:[0-9]+)?$/.test(origin||'');
export async function onRequest(context){
 const {request}=context,origin=request.headers.get('Origin'),same=origin===new URL(request.url).origin,allowed=same||localOrigin(origin);
 if(request.method==='OPTIONS'){
  if(!allowed)return json({error:'Origem inválida.'},403);
  return new Response(null,{status:204,headers:{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type, Authorization','Access-Control-Max-Age':'600','Vary':'Origin'}});
 }
 const response=await handleRequest(context);
 if(localOrigin(origin)){response.headers.set('Access-Control-Allow-Origin',origin);response.headers.set('Vary','Origin');}
 return response;
}
async function handleRequest({request,env,params}){
 if(!env.DB)return json({error:'Ranking global indisponível: banco D1 não configurado.'},503);
 const url=new URL(request.url),path=Array.isArray(params.path)?params.path.join('/'):params.path;
 if(request.method==='POST'&&request.headers.get('Origin')!==url.origin&&!localOrigin(request.headers.get('Origin')))return json({error:'Origem inválida.'},403);
 if(!['GET','POST'].includes(request.method))return json({error:'Método inválido.'},405);
 try{
  let body={};if(request.method==='POST'){if(!request.headers.get('Content-Type')?.startsWith('application/json'))return json({error:'Formato inválido.'},415);const reader=request.body?.getReader(),decoder=new TextDecoder();let text='',bytes=0;if(reader)while(true){const part=await reader.read();if(part.done)break;bytes+=part.value.byteLength;if(bytes>2048){await reader.cancel();return json({error:'Envio muito grande.'},413);}text+=decoder.decode(part.value,{stream:true});}text+=decoder.decode();try{body=JSON.parse(text);}catch{return json({error:'JSON inválido.'},400);}}
  const now=Date.now(),db=env.DB;
  if(request.method==='GET'){
   const key='read:'+await hash((request.headers.get('CF-Connecting-IP')||'unknown')+':'+Math.floor(now/60000));
   const rate=await db.prepare('INSERT INTO limits(key,count,expires) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1 RETURNING count').bind(key,now+120000).first();
   if(rate.count>120)return json({error:'Muitas consultas. Tente novamente em um minuto.'},429);
  }
  if(request.method==='POST'){
   const ip=await hash((request.headers.get('CF-Connecting-IP')||'unknown')+':'+Math.floor(now/3600000));
   const limit=path==='identity'?5:path==='start'?30:60;
   const rate=await db.prepare('INSERT INTO limits(key,count,expires) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1 RETURNING count').bind(path+':'+ip,now+3600000).first();
   if(rate.count>limit)return json({error:'Limite de envios atingido. Tente mais tarde.'},429);
   await db.batch([db.prepare('DELETE FROM limits WHERE expires < ?').bind(now),db.prepare('DELETE FROM runs WHERE expires < ?').bind(now)]);
  }
  if(path==='identity'&&request.method==='POST'){
   const token=crypto.randomUUID()+crypto.randomUUID(),id=crypto.randomUUID();await db.prepare('INSERT INTO players(id,token_hash,created) VALUES(?,?,?)').bind(id,await hash(token),now).run();return json({id,token});
  }
  const token=body.token||request.headers.get('Authorization')?.replace(/^Bearer /,'');
  const player=typeof token==='string'&&token.length<=100?await db.prepare('SELECT id FROM players WHERE token_hash=?').bind(await hash(token)).first():null;
  const bestRecords=`WITH personal AS (
    SELECT *, ROW_NUMBER() OVER(PARTITION BY player_id ORDER BY kills DESC, achieved ASC, balance ASC) AS best
    FROM records
  ), ranked AS (
    SELECT player_id,name,kills,time,
      ROW_NUMBER() OVER(ORDER BY kills DESC, achieved ASC, player_id ASC) AS position
    FROM personal WHERE best=1
  )`;
  if(path==='ranking'&&request.method==='GET'){
   // Older clients may still send their balance. Every request sees the same board.
   const top=await db.prepare(`${bestRecords} SELECT * FROM ranked ORDER BY position LIMIT 100`).all();
   const me=player?await db.prepare(`${bestRecords} SELECT * FROM ranked WHERE player_id=?`).bind(player.id).first():null;
   return json({top:top.results.map(({player_id,...row})=>({...row,mine:player_id===player?.id})),me:me?{position:me.position,kills:me.kills,time:me.time,name:me.name}:null});
  }
  if(!player)return json({error:'Identidade inválida. Reinicie a conexão do ranking.'},401);
  const balance=body.balance;
  if(path==='name'&&request.method==='POST'){
   const name=validName(body.name);if(!name)return json({error:'Escolha um nome de 2 a 20 letras ou números.'},400);
   await db.prepare('UPDATE records SET name=? WHERE player_id=?').bind(name,player.id).run();return json({name});
  }
  if(!TICKET_BALANCES.includes(balance))return json({error:'Tentativa incompatível. Recorde local preservado.'},409);
  if(path==='start'&&request.method==='POST'){
   if(balance!==BALANCE)return json({error:'Inicie uma nova tentativa na versão atual.'},409);
   const recent=await db.prepare('SELECT started FROM runs WHERE player_id=? ORDER BY started DESC LIMIT 1').bind(player.id).first();if(recent&&now-recent.started<3000)return json({error:'Aguarde antes de iniciar outra tentativa online.'},429);
   const id=crypto.randomUUID();await db.prepare('INSERT INTO runs(id,player_id,balance,started,expires,consumed) VALUES(?,?,?,?,?,0)').bind(id,player.id,BALANCE,now,now+7*86400000).run();return json({id,balance:BALANCE});
  }
  if(path==='submit'&&request.method==='POST'){
   const name=validName(body.name),{kills,time,runId}=body;
   if(!name||!Number.isSafeInteger(kills)||kills<0||!Number.isFinite(time)||time<0||time>7*86400||kills>totalAt(time)+(balance===BALANCE?[10,30,50,70].filter(t=>time>=t).length:0)||typeof runId!=='string'||runId.length>100)return json({error:'Nome ou pontuação inválidos.'},400);
   const run=await db.prepare('SELECT * FROM runs WHERE id=? AND player_id=?').bind(runId,player.id).first();if(!run||run.balance!==balance||run.expires<now||time*1000>now-run.started+5000)return json({error:'Tentativa incompatível com o relógio do servidor.'},400);
   if(run.consumed&&!(run.kills===kills&&run.time===time))return json({error:'Tentativa já enviada com outro resultado.'},409);
   // A D1 batch is atomic. Duplicate identical submissions return the same personal rank.
   if(!run.consumed)await db.batch([
    db.prepare(`INSERT INTO records(player_id,balance,name,kills,time,achieved)
      SELECT run.player_id,'global',?,?,?,? FROM runs run
      WHERE run.id=? AND run.consumed=0 AND NOT EXISTS (
        SELECT 1 FROM records WHERE player_id=run.player_id AND kills>=?
      )
      ON CONFLICT(player_id,balance) DO UPDATE SET name=excluded.name,kills=excluded.kills,time=excluded.time,achieved=excluded.achieved
    `).bind(name,kills,time,now,runId,kills),
    db.prepare('UPDATE runs SET consumed=1,kills=?,time=? WHERE id=? AND consumed=0').bind(kills,time,runId)
   ]);
   const accepted=await db.prepare('SELECT kills,time FROM runs WHERE id=?').bind(runId).first();
   if(accepted.kills!==kills||accepted.time!==time)return json({error:'Tentativa já enviada com outro resultado.'},409);
   const me=await db.prepare(`${bestRecords} SELECT * FROM ranked WHERE player_id=?`).bind(player.id).first();
   // A run below the player's best is evaluated against the other players' bests.
   // Existing equal scores precede it under the board's earliest-score tiebreak.
   const runPosition=me.kills===kills&&me.time===time?me.position:(await db.prepare(
    `${bestRecords} SELECT COUNT(*)+1 AS position FROM ranked WHERE player_id<>? AND kills>=?`
   ).bind(player.id,kills).first()).position;
   return json({position:me.position,kills:me.kills,time:me.time,runPosition});
  }
  return json({error:'Rota indisponível.'},404);
 }catch(error){return json({error:'Ranking temporariamente indisponível. Recorde local preservado.'},503);}
}

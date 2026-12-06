(function(D){const check=(ok,msg)=>{if(!ok)throw Error(msg);};
 const codec={
  pack(p){
   if(p.battle?.mode!=='endless'||![18,19].includes(p.battle.rulesVersion))return p;
   const numbers=[],lookup=new Map();
   const dictionary=n=>{if(!lookup.has(n)){lookup.set(n,numbers.length);numbers.push(n);}return lookup.get(n);};
   const entities=p.battle.enemies.map(e=>{
    const origin=D.Endless18.entry(e.scheduleIndex),stop=D.CONFIG.wallX+e.radius*.65;
    const row=[e.scheduleIndex,e.x===stop?null:e.x,e.hp===e.maxHp?null:e.hp,dictionary(e.attack),e.freeze,e.stun,e.flash,e.y===origin.y?null:e.y];
    while(row.length>4&&(row.at(-1)===0||row.at(-1)===null))row.pop();return row;
   });
   return {codec:'imunodef-endless'+p.battle.rulesVersion,profile:{...p,battle:{...p.battle,enemies:{numbers,entities}}}};
  },
  unpack(value){
   if(!['imunodef-endless18','imunodef-endless19'].includes(value?.codec))return value;
   check(Object.keys(value).length===2,'Envelope de save inválido.');
   const p=value.profile,b=p?.battle,packed=b?.enemies;
   check(p.release==='1.16'&&b.mode==='endless'&&Array.isArray(packed?.numbers)&&packed.numbers.every(Number.isFinite)&&Array.isArray(packed.entities),'Save compacto inválido.');
   b.enemies=packed.entities.map(row=>{
    check(Array.isArray(row)&&row.length>=4&&row.length<=8&&Number.isSafeInteger(row[0])&&row[0]>=0&&row[0]<b.spawned&&Number.isSafeInteger(row[3])&&row[3]>=0&&row[3]<packed.numbers.length,'Entidade compacta inválida.');
    const origin=D.Endless18.entry(row[0]),e=D.Endless18.scale(D.createEnemy(origin.type,p.stage,row[7]??origin.y,row[0]+1,'endless',false,b.rulesVersion),origin.second);
    e.scheduleIndex=row[0];e.x=row[1]??(D.CONFIG.wallX+e.radius*.65);e.hp=row[2]??e.maxHp;e.attack=packed.numbers[row[3]];e.freeze=row[4]??0;e.stun=row[5]??0;e.flash=row[6]??0;e.dead=e.hp===0;return e;
   });return p;
  }
 };
const legacy=D.SaveCodec;D.SaveCodec={pack:p=>[18,19].includes(p.battle?.rulesVersion)?codec.pack(p):legacy.pack(p),unpack:p=>['imunodef-endless18','imunodef-endless19'].includes(p?.codec)?codec.unpack(p):legacy.unpack(p)};})(window.Defender);

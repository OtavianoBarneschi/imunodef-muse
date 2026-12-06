// Exact nonnegative currency arithmetic. JSON boundary: canonical decimal strings.
(function(D){
  const decimal=/^(0|[1-9][0-9]{0,999})$/;
  function amount(value){
    if(typeof value==='bigint' && value>=0n)return value;
    if(typeof value==='number' && Number.isSafeInteger(value) && value>=0)return BigInt(value);
    if(typeof value==='string' && decimal.test(value))return BigInt(value);
    throw Error('Valor econômico inválido.');
  }
  const costs=[1n,2n];
  function cost(level){
    if(!Number.isSafeInteger(level)||level<0||level>1000)throw Error('Nível fora do limite.');
    while(costs.length<=level)costs.push(costs.at(-1)+costs.at(-2));
    return costs[level];
  }
  function sum(from,count){if(!Number.isSafeInteger(from)||from<0||!Number.isSafeInteger(count)||count<0||from+count>1001)throw Error('Lote econômico inválido.');let total=0n;for(let i=0;i<count;i++)total+=cost(from+i);return total;}
  function credit(p,value){const n=amount(value);p.gold=(amount(p.gold)+n).toString();p.economy.earned=(amount(p.economy.earned)+n).toString();}
  function spend(p,value){const n=amount(value);if(amount(p.gold)<n)return false;p.gold=(amount(p.gold)-n).toString();return true;}
  function investments(p,currency){return Object.values(p.investments).flat().filter(x=>x.currency===currency).reduce((n,x)=>n+amount(x.cost),0n);}
  D.Economy={amount,cost,sum,credit,spend,investments,
    format:value=>amount(value).toLocaleString('pt-BR'),
    serialize:value=>amount(value).toString(),validString:value=>typeof value==='string'&&decimal.test(value)};
  D.transact=(p,change)=>{
    if(p.battle || D.Save.rejected)return false;
    const next=structuredClone(p);if(change(next)===false)return false;
    const improved=Object.keys(next.levels).some(k=>next.levels[k]>p.levels[k])||next.redUpgrades.length>p.redUpgrades.length||next.owned.length>p.owned.length||Object.keys(next.specializations||{}).some(k=>(next.specializations[k]?.length||0)>(p.specializations?.[k]?.length||0));
    if(improved)next.history.v130={purchased:true,losses:0};
    D.Save.validate(next);
    if(!D.Save.write(next))return false;
    Object.assign(p,next);return true;
  };
})(window.Defender);

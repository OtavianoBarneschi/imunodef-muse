(function (D) {
  'use strict';
  const bossStages = [5, 10, 16, 22];
  const countsB = [22,38,55,80,100,150,200,260,220,300,380,460,550,650,770,900,1050,1200,1400,1650,1900,2200];
  const timesB = [14.5,21.6,30,37,60,46,50,55,80,90,100,105,110,115,120,130,105,125,135,145,155,170];
  const countsC = [22,38,55,80,100,170,225,285,250,300,420,500,600,650,770,900,1050,1200,1400,1650,1900,2000];
  const timesC = [14.5,21.6,30,37,60,46,50,55,80,90,100,105,110,115,120,130,105,125,135,145,155,185];
  const nutrients = stage => stage <= 4 ? 1 : stage <= 10 ? 2 : stage <= 16 ? 3 : 5;
  const original = Array.from({length:22}, (_, i) => {
    const stage = i + 1, boss = bossStages.includes(stage);
    return {count:D.DATA133.stages[i][0],lastAt:+D.makeWaveLegacy(stage).at(-1).at.toFixed(3),nutrients:1,
      bossHp:boss ? D.DATA133.bossHp[stage][0] : null,
      bossAtk:boss ? D.DATA131.bosses[stage].damage : null};
  });
  const make = (counts, times, experimental=false) => original.map((row,i) => ({...row,
    count:counts[i],lastAt:times[i],nutrients:nutrients(i+1),
    bossAtk:experimental && i===9 ? 25 : row.bossAtk}));
  const presets = {A:original,B:make(countsB,timesB),C:make(countsC,timesC,true)};
  const key = 'imunodef-v137-balance';
  function validate(value) {
    if (!value || value.schema!==1 || !['A','B','C','custom'].includes(value.preset) || !Array.isArray(value.stages) || value.stages.length!==22)
      throw Error('Configuração de balanceamento inválida.');
    value.stages.forEach((row,i) => {
      const boss=bossStages.includes(i+1);
      if (!row || Object.keys(row).sort().join(',')!=='bossAtk,bossHp,count,lastAt,nutrients' ||
          !Number.isSafeInteger(row.count) || row.count<2 || row.count>10000 ||
          !Number.isFinite(row.lastAt) || row.lastAt<2 || row.lastAt>600 ||
          !Number.isSafeInteger(row.nutrients) || row.nutrients<1 || row.nutrients>100 ||
          (boss ? !Number.isSafeInteger(row.bossHp)||row.bossHp<100||row.bossHp>100000||
                  !Number.isSafeInteger(row.bossAtk)||row.bossAtk<1||row.bossAtk>500
                : row.bossHp!==null || row.bossAtk!==null))
        throw Error(`Parâmetros inválidos na fase ${i+1}.`);
    });
    if(value.preset!=='custom'&&JSON.stringify(value.stages)!==JSON.stringify(presets[value.preset]))
      throw Error('Preset oficial alterado; use Personalizado para editar.');
    return {schema:1,preset:value.preset,stages:value.stages.map(row=>({...row}))};
  }
  const preset = name => validate({schema:1,preset:name,stages:structuredClone(presets[name])});
  function read() {
    const raw=localStorage.getItem(key);
    if (!raw) return preset('C');
    return validate(JSON.parse(raw));
  }
  function write(value) {
    const clean=validate(value);
    localStorage.setItem(key,JSON.stringify(clean));
    return clean;
  }
  let current,warning='';
  try{current=read();}catch(error){current=preset('C');warning=error.message;}
  D.Balance137={key,presets,bossStages,preset,read,write,validate,current,warning};
})(window.Defender);

const fs=require('node:fs'),path=require('node:path'),a=require('node:assert/strict');
const {D}=require('../validacao/engine133.cjs')();
const file=process.argv[2];
if(!file)throw Error('Uso: node scripts/balance133.cjs <JSON anexo> [diretório de auditoria]');
const source=JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''));
const root=path.resolve(__dirname,'..');
const out=path.resolve(process.argv[3]||path.join(root,'auditoria/v133'));
const types=[...D.DATA133.types],editor=source.editor_data;
const conflicts=[],stageRows=[],hpRows=[];
const vector=(row)=>types.map(t=>row[t]);
const total=xs=>xs.reduce((n,x)=>n+x,0);
const fmt=xs=>xs.join(' / ');
const hp=(type,stage,mode,rules)=>D.createEnemy(type,stage,350,1,mode,false,rules).maxHp;
function counts(wave){
  const counts=Object.fromEntries(types.map(t=>[t,0]));
  for(const e of wave)if(!D.isBossEnemy(e))counts[e.type]++;
  return counts;
}
for(const row of source.stages){
  const {stage,common_enemy_count:n,percentages,estimated_counts,boss,reference_v132}=row;
  const [actualN,actualPct,actualBoss]=D.DATA133.stages[stage-1];
  a.equal(total(vector(percentages)),100);
  a.deepEqual([actualN,[...actualPct],actualBoss],[n,vector(percentages),boss?.type??null]);
  const oldWave=D.makeWave(stage,undefined,6),wave=D.makeWave(stage);
  const before=counts(oldWave),after=counts(wave);
  const old=total(vector(before));
  a.equal(total(vector(after)),n);
  const differences=types.filter(t=>after[t]!==estimated_counts[t]);
  if(differences.length)conflicts.push(`Fase ${stage}, estimativas: ${differences.map(t=>`${t} ${estimated_counts[t]} → ${after[t]}`).join(', ')}. Valem os maiores restos a partir dos percentuais; empate segue a ordem dos tipos.`);
  const historicalDifferences=types.filter(t=>before[t]!==reference_v132.counts[t]);
  if(historicalDifferences.length)conflicts.push(`Fase ${stage}, referência histórica difere da agenda V1.32 em ${historicalDifferences.join(', ')}. O comparativo usa a agenda real.`);
  const oldBoss=oldWave.find(D.isBossEnemy),newBoss=wave.find(D.isBossEnemy);
  a.deepEqual(newBoss,oldBoss);
  stageRows.push([stage,old,n,fmt(vector(D.DATA131.composition[stage-1])),fmt(vector(percentages)),fmt(vector(before)),fmt(vector(after)),fmt(vector(estimated_counts)),boss?.name||'—',newBoss?.at.toFixed(3)||'—']);
}
a.equal(stageRows.length,22);
for(const [type,row] of Object.entries(editor.common_enemies))record(row,type,1,source.stats.enemies[type]);
for(const [stage,row] of Object.entries(editor.bosses_by_stage))record(row,row.type,+stage,source.stats.bosses_by_stage[stage]);
function record(row,type,stage,reference){
  const values=['normal','hard'].flatMap(mode=>{
    const expected=row.modes[mode].hp;
    a.equal(hp(type,stage,mode,33),expected);
    return [hp(type,stage,mode,31),expected];
  });
  if(reference.hp!==row.modes.normal.hp)conflicts.push(`${row.name}: stats.hp (${reference.hp}) diverge de editor_data (${row.modes.normal.hp}). Usado editor_data.`);
  hpRows.push([row.name,...values]);
}
const stagesHead=['Fase','Comuns V1.32','Comuns JSON','% V1.32','% JSON','Abates-base V1.32','Abates-base V1.33','Estimativa JSON','Chefe','Entrada (s)'];
const hpHead=['Inimigo','Normal V1.32','Normal JSON','Severa V1.32','Severa JSON'];
const table=(head,rows)=>[head,head.map(()=>'---'),...rows].map(row=>'| '+row.join(' | ')+' |').join('\n');
const csv=(head,rows)=>[head,...rows].map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n';
const notes=[
  'Os cinco totais novos prevalecem sobre a indicação histórica `rules.keep_common_count_per_stage` e sobre `reference_v132.counts`.',
  'Os percentuais somam 100% nas 22 fases. Chefes e invocados ficam fora dos totais e percentuais. Slots removidos foram distribuídos ao longo da agenda original; as entradas dos chefes mantêm horário e posição.',
  'As tabelas de HP duplicadas em `stats` e `editor_data` concordam no Normal. Os HPs da Severa vêm dos campos explícitos `editor_data.*.modes.hard.hp`. As fichas de invocados repetem os mesmos HPs de imp e hound.',
  'O anexo descreve velocidade da Bactéria 30/60, dano do Fungo 8/80 e invocação da Colônia Alfa a cada 2 s. O código V1.32 tem velocidade 35/70, dano-base do Fungo 11/110 (impacto na barreira ×0,7) e primeira invocação/intervalo de 12 s. Os valores do motor foram preservados por estarem fora dos campos solicitados.',
  'O anexo ainda lista 10% de Antígeno na Severa. A decisão explícita desta entrega estabelece 100%. A chance no Normal continua em 10%.',
  ...conflicts
];
const md=`# Balanceamento V1.32 → V1.33

Ordem das oito colunas agrupadas: ${types.map(t=>'\`'+t+'\`').join(', ')}.
Os percentuais anteriores são os pesos da agenda V1.32 antes do arredondamento.

## As 22 fases

${table(stagesHead,stageRows)}

## HP dos oito comuns e quatro chefes

${table(hpHead,hpRows)}

## Precedência e divergências

${notes.map(n=>'- '+n).join('\n')}
`;
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(root,'BALANCEAMENTO-V1.33.md'),md);
fs.writeFileSync(path.join(out,'fases.csv'),csv(stagesHead,stageRows));
fs.writeFileSync(path.join(out,'hp.csv'),csv(hpHead,hpRows));
console.log(`Auditadas ${stageRows.length} fases e ${hpRows.length} fichas. Divergências de contagem/HP em campos de conferência: ${conflicts.length}.`);

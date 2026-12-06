const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
const folder=path.resolve(__dirname,'../validacao');
const files=fs.readdirSync(folder).filter(file=>/^v(119|120|12[5-9]|13[0-5]|137|138|139|140).*\.test\.cjs$/.test(file)&&!file.includes('-preservation.'))
  .sort().map(file=>path.join(folder,file));
const result=spawnSync(process.execPath,['--test',...files],{stdio:'inherit'});
process.exit(result.status??1);

const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
module.exports=options=>{const engine=require('./engine118.cjs')(options);if(options?.source)return engine;vm.runInContext(fs.readFileSync(path.join(__dirname,'../jogo/src/progression119.js'),'utf8'),engine.ctx);return engine;};

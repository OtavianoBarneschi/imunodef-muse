const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
module.exports=options=>{
  const engine=require('./engine131.cjs')(options);
  for(const name of ['data133','rules133']){
    const file=path.join(__dirname,'../jogo/src',name+'.js');
    vm.runInContext(fs.readFileSync(file,'utf8'),engine.ctx,{filename:file});
  }
  return engine;
};

const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
module.exports = function engine(options = {}) {
  const memory = new Map(Object.entries(options.initial || {}));
  let fail = !!options.fail;
  const ctx = vm.createContext({ window: {}, structuredClone, Math, localStorage: {
    getItem: (key) => memory.get(key) ?? null,
    setItem: (key, value) => { if (fail) throw Error('quota'); memory.set(key, value); },
  }});
  for (const file of ['config','campaign','red-stars','economy','save','upgrades','waves','enemies','combat','red-combat',...(!options.source?['progression116']:[])]) {
    if(options.source && file.startsWith('red-')&&!fs.existsSync(path.join(options.source,file+'.js')))continue;
    vm.runInContext(fs.readFileSync(path.join(options.source || path.join(__dirname, '../jogo/src'), file + '.js'), 'utf8'), ctx);
  }
  return { D: ctx.window.Defender, memory, ctx, setFail(value) { fail = value; } };
};

// Offline authoring. The input is the approved four-boss preview HTML.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {execFileSync} = require('node:child_process');
const {chromium} = require(process.env.QA_PLAYWRIGHT || path.join(os.tmpdir(), 'imunodef-qa/node_modules/playwright'));
const [input, target] = process.argv.slice(2);
if (!input || !target) throw new Error('Informe o HTML da prévia e o diretório jogo.');
const artDir = path.join(target, 'assets', 'chefes151');
const soundDir = path.join(target, 'assets', 'premium120');
const stages = [5, 10, 16, 22];
const frames = 24;
const cell = 256;
const columns = 6;
const area = 610;

async function bake() {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.goto(pathToFileURL(path.resolve(input)).href);
    await page.waitForFunction(() => typeof ready !== 'undefined' && ready);
    fs.mkdirSync(artDir, {recursive: true});
    for (const [index, stage] of stages.entries()) {
      const {image, audio} = await page.evaluate(({index, frames, cell, columns, area}) => {
        const sheet = surface(columns * cell, Math.ceil(frames / columns) * cell);
        const context = sheet.getContext('2d');
        // The battle spawns the real bacilli. The atlas only contains the boss's remains.
        const oldBacilli = bacilli;
        bacilli = () => {};
        for (let frame = 0; frame < frames; frame++) {
          const fraction = frame / (frames - 1);
          const phase = 1.21 * fraction;
          context.save();
          context.translate(frame % columns * cell, Math.floor(frame / columns) * cell);
          context.beginPath();
          context.rect(0, 0, cell, cell);
          context.clip();
          context.scale(cell / area, cell / area);
          context.translate(area / 2 - CX, area / 2 - CY);
          if (frame === 0) {
            skin(context, pieces[bosses[index].body].all);
          } else {
            // Near-white halo on the wall belongs to the running renderer.
            finishers[index](context, bosses[index], phase, Math.min(.99, .32 + fraction * .65), 1);
          }
          context.restore();
        }
        bacilli = oldBacilli;
        return {image: sheet.toDataURL('image/png').split(',')[1], audio: assets['mix' + index].split(',')[1]};
      }, {index, frames, cell, columns, area});
      const png = Buffer.from(image, 'base64');
      const mp3 = Buffer.from(audio, 'base64');
      const stem = 'boss151-' + stage;
      execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'pipe:0', '-c:v', 'libwebp', '-quality', '87',
        path.join(artDir, stage + '.webp')], {input: png});
      for (const [codec, ext] of [['libvorbis', 'ogg'], ['libmp3lame', 'mp3']]) {
        execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'pipe:0', '-ss', '0.315', '-t', '0.79',
          '-af', 'highpass=f=44,afade=t=out:st=0.67:d=0.12', '-c:a', codec, '-q:a', '3',
          path.join(soundDir, stem + '.' + ext)], {input: mp3});
      }
    }
  } finally {
    await browser.close();
  }
}

bake().catch(error => { console.error(error); process.exitCode = 1; });

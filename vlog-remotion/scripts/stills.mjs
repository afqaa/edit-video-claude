// Guna: node scripts/stills.mjs <folder> <saat...>  -> render still (dengan garis safe zone) pada masa tertentu
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
const [outDir, ...times] = process.argv.slice(2);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id: 'VlogSafeZone'});
for (const t of times) {
  await renderStill({serveUrl, composition, frame: Math.round(Number(t) * 30), output: path.join(outDir, `s_${t}.jpg`), imageFormat: 'jpeg', scale: 0.25});
  console.log('ok', t);
}

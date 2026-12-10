// Render frames [from, to) of the film as JPEGs at t = k/24, skipping frames that already exist (so a run can be resumed).
// For machines where one command may not run long (e.g. 1 CPU, software WebGL): split the 360 frames into chunks.
// usage (repo root): LEMO_ANGLE=swiftshader node styles/storybook-diorama/demo/render_chunk.mjs <from> <to> [outdir]
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { openDemo, closeServer } from '../../../core/render/page.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const [from, to, out = '/tmp/sbd_frames'] = process.argv.slice(2); const FPS = 24;
fs.mkdirSync(out, { recursive: true });
const { browser, page } = await openDemo(here, { w: 1920, h: 1080, q: '', warnings: true });
const t0 = Date.now(); let n = 0;
for (let k = +from; k < +to; k++) {
  const f = path.join(out, `f_${String(k).padStart(4, '0')}.jpg`); if (fs.existsSync(f)) continue;
  await page.evaluate(t => window.render(t), +(k / FPS).toFixed(5));
  await page.screenshot({ path: f, type: 'jpeg', quality: 95 }); n++;
}
console.log(`rendered ${n} frames [${from}, ${to}) in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
await browser.close(); closeServer();

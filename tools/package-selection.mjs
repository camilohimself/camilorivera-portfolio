// A portable copy of the review page, including the artist's unmodified image bytes.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
const root = new URL('../', import.meta.url);
const output = process.argv[2];
if (!output) throw new Error('Usage: node tools/package-selection.mjs /absolute/output.html');
const read = file => readFileSync(new URL(file, root), 'utf8');
const data = (file, mime) => `data:${mime};base64,${readFileSync(new URL(file, root)).toString('base64')}`;
const works = JSON.parse(read('works.json')).filter(work => ['paintings', 'encres'].includes(work.category));
const images = {};
for (const work of works) {
  for (const width of [null, 480, 800]) {
    const file = `${work.category}/${work.file.replace(/\.webp$/, width ? `-${width}.webp` : '.webp')}`;
    if (existsSync(new URL(`images/${file}`, root))) images[file] = data(`images/${file}`, 'image/webp');
  }
}
let css = read('css/selection.css').replace(/url\('\.\.\/fonts\/([^']+)'\)/g, (_, file) => `url('${data(`fonts/${file}`, 'font/woff2')}')`);
let html = read('selection/index.html')
  .replace(/  <script[^>]*src=[^\n]+\n/g, '')
  .replace(/  <link rel="preload"[^\n]+\n/g, '')
  .replace(/  <link rel="stylesheet"[^\n]+/, `<style>${css}</style>`)
  .replace('href="../favicon.svg"', `href="${data('favicon.svg', 'image/svg+xml')}"`)
  .replaceAll('href="../index.html"', 'href="https://www.camilorivera.ch/"')
  .replaceAll('href="../oeuvres/index.html', 'href="https://www.camilorivera.ch/oeuvres/');
const safeScript = code => code.replace(/<\/script/gi, '<\\/script');
const script = `window.CR_SELECTION_STANDALONE = true;\nwindow.CR_SELECTION_CATALOGUE = ${JSON.stringify(works)};\nwindow.CR_SELECTION_IMAGES = ${JSON.stringify(images)};\n${read('js/dims.generated.js')}\n${read('js/selection.js')}`;
html = html.replace('</body>', `<script>${safeScript(script)}</script>\n</body>`);
writeFileSync(resolve(output), html);
console.log(`${works.length} works, ${Object.keys(images).length} images, ${(Buffer.byteLength(html) / 1024 / 1024).toFixed(1)} MiB: ${resolve(output)}`);

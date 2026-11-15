/* Prepare the files the visitor can request; working tools stay in the repository. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {elements, routes} from './validate-journal.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(repo, 'dist');
const origin = 'https://www.camilorivera.ch';
const files = new Set([
  ...routes,
  'works.json', 'journal/archives.json',
  'favicon.ico', 'favicon.svg', 'apple-touch-icon.png', 'robots.txt', 'sitemap.xml', '_headers'
]);
const assetTypes = {
  images: new Set(['.webp', '.svg', '.png', '.jpg', '.jpeg', '.avif', '.gif']),
  videos: new Set(['.mp4', '.webm']),
  fonts: new Set(['.woff', '.woff2', '.ttf', '.otf'])
};

function localFile(raw, from) {
  if (!raw || raw.startsWith('#') || /^(?:data|mailto|tel|javascript):/i.test(raw)) return null;
  const url = new URL(raw, `${origin}/${from}`);
  if (url.origin !== origin) return null;
  const filename = decodeURIComponent(url.pathname).replace(/^\//, '');
  return !filename || filename.endsWith('/') ? filename + 'index.html' : filename;
}

function assertSource(filename) {
  const full = path.resolve(repo, filename);
  assert.ok(full.startsWith(repo + path.sep) && full !== output, `Ressource hors du site : ${filename}`);
  const stat = fs.lstatSync(full);
  assert.ok(stat.isFile() && !stat.isSymbolicLink(), `Ressource publique invalide : ${filename}`);
  assert.ok(stat.size > 0, `Ressource publique vide : ${filename}`);
}

function collectAssets(directory, extensions) {
  for (const entry of fs.readdirSync(path.join(repo, directory), {withFileTypes: true})) {
    if (entry.name.startsWith('.')) continue;
    const filename = `${directory}/${entry.name}`;
    assert.ok(!entry.isSymbolicLink(), `Lien symbolique dans les médias : ${filename}`);
    if (entry.isDirectory()) collectAssets(filename, extensions);
    else if (extensions.has(path.extname(entry.name).toLowerCase())) files.add(filename);
  }
}

// The existing checks validate routes, fragments, source media and responsive variants.
execFileSync(process.execPath, ['tools/validate-portfolio.mjs'], {cwd: repo, stdio: 'inherit'});
for (const [directory, extensions] of Object.entries(assetTypes)) collectAssets(directory, extensions);

// Only runtime sheets and scripts referenced by a public page are shipped.
const documents = new Map(routes.map(route => [route, elements(fs.readFileSync(path.join(repo, route), 'utf8'))]));
for (const [route, tags] of documents) {
  for (const {tag, attrs} of tags) {
    const resource = tag === 'script' ? attrs.src : tag === 'link' && attrs.rel === 'stylesheet' ? attrs.href : null;
    const filename = resource && localFile(resource, route);
    if (filename) {
      assert.ok(/^(?:css|js)\/[^/]+\.(?:css|js)$/.test(filename), `Code public inattendu : ${filename}`);
      assert.ok(!filename.includes('selection'), `Outil de sélection lié à une page publique : ${filename}`);
      files.add(filename);
    }
  }
}

function assertIncluded(raw, from) {
  const filename = localFile(raw, from);
  if (filename) assert.ok(files.has(filename), `${from} : ressource exclue du paquet public : ${filename}`);
}
for (const [route, tags] of documents) {
  for (const {attrs} of tags) {
    for (const name of ['href', 'src', 'poster', 'data-mobile-src', 'data-desktop-src']) {
      if (attrs[name]) assertIncluded(attrs[name], route);
    }
    if (attrs.srcset) for (const candidate of attrs.srcset.split(',')) assertIncluded(candidate.trim().split(/\s+/)[0], route);
  }
}
for (const filename of [...files].filter(file => file.endsWith('.css'))) {
  const css = fs.readFileSync(path.join(repo, filename), 'utf8');
  for (const match of css.matchAll(/url\(\s*['"]?([^'"\s)]+)['"]?\s*\)/g)) assertIncluded(match[1], filename);
}
for (const filename of files) assertSource(filename);

// dist is generated afresh, so an old tool or page cannot survive a later build.
assert.ok(!fs.existsSync(output) || !fs.lstatSync(output).isSymbolicLink(), 'Le dossier dist ne peut pas être un lien symbolique.');
fs.rmSync(output, {recursive: true, force: true});
fs.mkdirSync(output, {recursive: true});
let bytes = 0;
for (const filename of [...files].sort()) {
  const source = path.join(repo, filename);
  const target = path.join(output, filename);
  fs.mkdirSync(path.dirname(target), {recursive: true});
  fs.copyFileSync(source, target);
  bytes += fs.statSync(target).size;
}
for (const excluded of ['selection', 'tools', 'docs', 'v01', '.curation', '.git', 'js/selection.js', 'js/selection-catalogue.generated.js', 'css/selection.css']) {
  assert.ok(!fs.existsSync(path.join(output, excluded)), `Fichier de travail dans dist : ${excluded}`);
}
execFileSync(process.execPath, ['tools/validate-publication.mjs', output], {cwd: repo, stdio: 'inherit'});
console.log(`OK — paquet public : ${routes.length} pages, ${files.size} fichiers, ${(bytes / 1024 / 1024).toFixed(1)} Mio dans dist/.`);
console.log('OK — outils, sélection locale, documentation et prototype exclus ; originaux copiés sans transformation.');

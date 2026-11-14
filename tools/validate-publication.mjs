import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

// Use the checkout by default, or inspect the exact static directory to publish.
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const root = fs.realpathSync(path.resolve(process.argv[2] || repo));
const site = 'https://www.camilorivera.ch/';
const routes = ['index.html', 'oeuvres/index.html', 'traversees/index.html', 'carnet/index.html', 'journal/index.html',
  ...['carnets', 'matieres', 'les-caves', 'traces', 'reserves'].map(name => `journal/${name}/index.html`)];
const decode = value => value.replace(/&(?:amp|quot|apos|lt|gt|#\d+|#x[\da-f]+);/gi, entity => {
  const named = {'&amp;': '&', '&quot;': '"', '&apos;': "'", '&lt;': '<', '&gt;': '>'};
  if (entity.startsWith('&#')) return String.fromCodePoint(parseInt(entity.slice(entity[2].toLowerCase() === 'x' ? 3 : 2, -1), entity[2].toLowerCase() === 'x' ? 16 : 10));
  return named[entity.toLowerCase()];
});
const attributes = source => {
  const result = {};
  for (const match of source.matchAll(/([^\s=<>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g)) {
    const key = match[1].toLowerCase();
    assert.ok(!Object.hasOwn(result, key), `Attribut dupliqué : ${key}`);
    result[key] = decode(match[2] ?? match[3] ?? match[4] ?? '');
  }
  return result;
};
const fileAt = (relative, label) => {
  const file = path.resolve(root, relative);
  assert.ok(file.startsWith(root + path.sep), `${label} : chemin hors du site`);
  assert.ok(fs.existsSync(file) && fs.statSync(file).isFile(), `${label} : fichier absent (${relative})`);
  assert.ok(fs.realpathSync(file).startsWith(root + path.sep), `${label} : lien hors du site`);
  assert.ok(fs.statSync(file).size > 0, `${label} : fichier vide`);
  return file;
};
const localAsset = (raw, route) => {
  const url = new URL(raw, site + route);
  assert.equal(url.origin, new URL(site).origin, `${route} : ressource de présentation externe (${raw})`);
  return fileAt(decodeURIComponent(url.pathname).replace(/^\//, ''), `${route} : ${raw}`);
};

// Read intrinsic dimensions from the published bytes, not a possibly stale index.
function webpSize(file) {
  const data = fs.readFileSync(file);
  assert.ok(data.length >= 12 && data.toString('ascii', 0, 4) === 'RIFF' && data.toString('ascii', 8, 12) === 'WEBP', `${file} : image WebP invalide`);
  for (let offset = 12; offset + 8 <= data.length;) {
    const kind = data.toString('ascii', offset, offset + 4);
    const length = data.readUInt32LE(offset + 4);
    const start = offset + 8;
    assert.ok(start + length <= data.length, `${file} : bloc WebP tronqué`);
    if (kind === 'VP8X' && length >= 10) return [data.readUIntLE(start + 4, 3) + 1, data.readUIntLE(start + 7, 3) + 1];
    if (kind === 'VP8 ' && length >= 10) {
      assert.ok(data[start + 3] === 0x9d && data[start + 4] === 1 && data[start + 5] === 0x2a, `${file} : en-tête VP8 invalide`);
      return [data.readUInt16LE(start + 6) & 0x3fff, data.readUInt16LE(start + 8) & 0x3fff];
    }
    if (kind === 'VP8L' && length >= 5) {
      assert.equal(data[start], 0x2f, `${file} : en-tête VP8L invalide`);
      const bits = data.readUInt32LE(start + 1);
      return [(bits & 0x3fff) + 1, ((bits >>> 14) & 0x3fff) + 1];
    }
    offset = start + length + (length % 2);
  }
  assert.fail(`${file} : dimensions WebP absentes`);
}

const titles = new Set();
const englishTitles = new Set();
const descriptions = new Set();
const englishDescriptions = new Set();
const indexed = new Set();
let localAssets = 0;
for (const route of routes) {
  const html = fs.readFileSync(fileAt(route, route), 'utf8');
  const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1];
  assert.ok(head, `${route} : en-tête absent`);
  const titleNodes = [...head.matchAll(/<title\b((?:"[^"]*"|'[^']*'|[^'">])*)>([\s\S]*?)<\/title>/gi)];
  assert.equal(titleNodes.length, 1, `${route} : un seul titre requis`);
  const title = decode(titleNodes[0][2]).trim();
  const titleEN = attributes(titleNodes[0][1])['data-en']?.trim();
  assert.ok(title && titleEN, `${route} : titres FR/EN requis`);
  assert.ok(!titles.has(title), `${route} : titre partagé avec une autre page`);
  assert.ok(!englishTitles.has(titleEN), `${route} : titre anglais partagé avec une autre page`);
  titles.add(title);
  englishTitles.add(titleEN);

  const scripts = [...head.matchAll(/<script\b((?:"[^"]*"|'[^']*'|[^'">])*)>([\s\S]*?)<\/script>/gi)];
  const structured = scripts.filter(match => attributes(match[1]).type === 'application/ld+json');
  assert.equal(structured.length, 1, `${route} : un bloc de données structurées requis`);
  const json = JSON.parse(structured[0][2]);
  assert.equal(json['@context'], 'https://schema.org', `${route} : contexte JSON-LD incorrect`);
  const graph = json['@graph'] || [json];
  assert.ok(Array.isArray(graph), `${route} : graphe JSON-LD incorrect`);
  const pageNodes = graph.filter(node => ['WebPage', 'CollectionPage'].includes(node['@type']));
  assert.equal(pageNodes.length, 1, `${route} : une page structurée requise`);

  const markup = head.replace(/<script\b((?:"[^"]*"|'[^']*'|[^'">])*)>[\s\S]*?<\/script>/gi, '');
  const tags = [...markup.matchAll(/<(meta|link)\b((?:"[^"]*"|'[^']*'|[^'">])*)>/gi)].map(match => ({tag: match[1].toLowerCase(), attrs: attributes(match[2])}));
  const metadata = new Map();
  tags.filter(tag => tag.tag === 'meta').forEach(({attrs}) => {
    const key = attrs.name || attrs.property;
    if (!key) return;
    assert.ok(!metadata.has(key), `${route} : métadonnée dupliquée (${key})`);
    metadata.set(key, attrs);
  });
  const value = key => {
    const result = metadata.get(key)?.content?.trim();
    assert.ok(result, `${route} : métadonnée absente (${key})`);
    return result;
  };
  const description = value('description');
  const descriptionEN = metadata.get('description')['data-content-en']?.trim();
  assert.ok(descriptionEN, `${route} : description anglaise absente`);
  assert.ok(!descriptions.has(description), `${route} : description partagée avec une autre page`);
  assert.ok(!englishDescriptions.has(descriptionEN), `${route} : description anglaise partagée avec une autre page`);
  descriptions.add(description);
  englishDescriptions.add(descriptionEN);
  const canonicalLinks = tags.filter(tag => tag.tag === 'link' && tag.attrs.rel === 'canonical');
  assert.equal(canonicalLinks.length, 1, `${route} : une seule URL canonique requise`);
  const canonical = site + (route === 'index.html' ? '' : route.replace(/index\.html$/, ''));
  assert.equal(canonicalLinks[0].attrs.href, canonical, `${route} : URL canonique incorrecte`);
  assert.equal(value('og:url'), canonical, `${route} : URL de partage incorrecte`);
  assert.equal(value('og:type'), 'website', `${route} : type Open Graph incorrect`);
  assert.equal(value('og:site_name'), 'Camilo Rivera', `${route} : nom du site incorrect`);
  assert.equal(value('og:locale'), 'fr_CH', `${route} : langue source incorrecte`);
  assert.equal(metadata.get('og:locale')['data-content-en'], 'en_GB', `${route} : langue anglaise du partage absente`);
  assert.equal(value('twitter:card'), 'summary_large_image', `${route} : carte de partage incorrecte`);
  for (const key of ['og:title', 'twitter:title']) {
    assert.equal(value(key), title, `${route} : titre de partage incohérent`);
    assert.equal(metadata.get(key)['data-content-en'], titleEN, `${route} : titre anglais incohérent`);
  }
  for (const key of ['og:description', 'twitter:description']) {
    assert.equal(value(key), description, `${route} : description de partage incohérente`);
    assert.equal(metadata.get(key)['data-content-en'], metadata.get('description')['data-content-en'], `${route} : description anglaise incohérente`);
  }
  for (const key of ['description', 'og:image:alt', 'twitter:image:alt']) assert.ok(metadata.get(key)?.['data-content-en']?.trim(), `${route} : traduction absente (${key})`);
  assert.equal(value('og:image:alt'), value('twitter:image:alt'), `${route} : description d’image incohérente`);
  const imageURL = value('og:image');
  assert.ok(imageURL.startsWith(site + 'images/'), `${route} : image de partage HTTPS absolue requise`);
  assert.equal(value('twitter:image'), imageURL, `${route} : image de partage incohérente`);
  assert.equal(value('og:image:type'), 'image/webp', `${route} : type d’image incorrect`);
  const image = localAsset(imageURL, route);
  assert.ok(fs.statSync(image).size <= 5 * 1024 * 1024, `${route} : image de partage supérieure au budget de 5 Mo`);
  const size = webpSize(image);
  assert.deepEqual([Number(value('og:image:width')), Number(value('og:image:height'))], size, `${route} : dimensions de partage différentes de l’image`);
  const page = pageNodes[0];
  assert.equal(page.url, canonical, `${route} : URL JSON-LD incorrecte`);
  assert.equal(page.name, title, `${route} : titre JSON-LD incohérent`);
  assert.equal(page.description, description, `${route} : description JSON-LD incohérente`);
  assert.deepEqual(page.inLanguage, ['fr-CH', 'en'], `${route} : langues JSON-LD incohérentes`);
  assert.equal(page.primaryImageOfPage?.url, imageURL, `${route} : image JSON-LD incohérente`);
  assert.deepEqual([page.primaryImageOfPage?.width, page.primaryImageOfPage?.height], size, `${route} : dimensions JSON-LD incohérentes`);
  if (route === 'index.html') {
    assert.ok(graph.some(node => node['@type'] === 'Person' && node['@id'] === site + '#artist' && node.name === 'Camilo Rivera'), 'Accueil : artiste absent du graphe');
    assert.ok(graph.some(node => node['@type'] === 'WebSite' && node['@id'] === site + '#website' && node.url === site), 'Accueil : site absent du graphe');
  }
  const noindex = /(?:^|,)\s*noindex\s*(?:,|$)/i.test(value('robots'));
  assert.equal(noindex, route === 'carnet/index.html', `${route} : directive d’indexation incorrecte`);
  if (!noindex) indexed.add(canonical);
  for (const {attrs} of tags.filter(tag => tag.tag === 'link' && ['stylesheet', 'preload', 'icon', 'apple-touch-icon'].includes(tag.attrs.rel))) {
    localAsset(attrs.href, route); localAssets++;
  }
  for (const match of scripts) {
    const attrs = attributes(match[1]);
    if (attrs.src) { localAsset(attrs.src, route); localAssets++; }
  }
}

const selection = path.join(root, 'selection/index.html');
if (fs.existsSync(selection)) {
  const head = fs.readFileSync(selection, 'utf8').split('</head>')[0];
  const robots = [...head.matchAll(/<meta\b((?:"[^"]*"|'[^']*'|[^'">])*)>/gi)].map(match => attributes(match[1])).find(attrs => attrs.name === 'robots');
  assert.ok(/(?:^|,)\s*noindex\s*(?:,|$)/i.test(robots?.content || ''), 'La planche de sélection doit rester non indexable');
}
const sitemap = fs.readFileSync(fileAt('sitemap.xml', 'Sitemap'), 'utf8');
assert.ok(/<urlset\b[^>]*xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9"[^>]*>/.test(sitemap), 'Sitemap : espace de noms incorrect');
const entries = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)];
const urls = entries.map(([, entry]) => {
  const loc = [...entry.matchAll(/<loc>([^<]+)<\/loc>/g)];
  assert.equal(loc.length, 1, 'Sitemap : une adresse par entrée requise');
  const modified = entry.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];
  assert.ok(modified && /^\d{4}-\d{2}-\d{2}$/.test(modified) && new Date(modified).toISOString().slice(0, 10) === modified, 'Sitemap : date de modification invalide');
  return decode(loc[0][1]);
});
assert.equal(urls.length, 9, 'Sitemap : neuf pages publiques requises');
assert.equal(new Set(urls).size, urls.length, 'Sitemap : URL dupliquée');
assert.deepEqual([...urls].sort(), [...indexed].sort(), 'Sitemap : pages publiques absentes ou pages non indexables incluses');
const robots = fs.readFileSync(fileAt('robots.txt', 'Robots'), 'utf8');
assert.ok(new RegExp('^Sitemap:\\s*' + site.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + 'sitemap\\.xml\\s*$', 'm').test(robots), 'Robots : adresse du sitemap absente');
assert.ok(/^User-agent:\s*\*\s*$/mi.test(robots) && /^Allow:\s*\/\s*$/mi.test(robots), 'Robots : accès général aux pages requis');
const disallowed = [...robots.matchAll(/^Disallow:\s*(\S+)\s*$/gmi)].map(match => match[1]);
for (const url of urls) {
  const pathname = new URL(url).pathname;
  assert.ok(!disallowed.some(rule => rule === '/' || pathname.startsWith(rule.replace(/\*.*$/, ''))), `Robots : page publique bloquée (${pathname})`);
}
console.log(`OK — ${routes.length} pages : titres et descriptions FR/EN uniques, canoniques, indexation et données structurées cohérents.`);
console.log(`OK — images de partage WebP vérifiées dans les fichiers, ${localAssets} ressources d’en-tête locales et 9 URL publiques dans le sitemap.`);

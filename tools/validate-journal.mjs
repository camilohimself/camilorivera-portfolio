import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {assetReferences, fingerprint, versionPattern} from './version-assets.mjs';

export const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const routes = ['index.html', 'oeuvres/index.html', 'journal/index.html', 'traversees/index.html', 'carnet/index.html', ...['carnets', 'matieres', 'les-caves', 'traces', 'reserves', 'hors-cadre'].map(chapter => `journal/${chapter}/index.html`), 'confidentialite/index.html'];
export const read = file => fs.readFileSync(path.join(repo, file), 'utf8');

const decode = value => value.replace(/&(?:amp|quot|apos|lt|gt|nbsp|#\d+|#x[\da-f]+);/gi, entity => {
  const named = {'&amp;': '&', '&quot;': '"', '&apos;': "'", '&lt;': '<', '&gt;': '>', '&nbsp;': '\u00a0'};
  if (entity.startsWith('&#')) return String.fromCodePoint(parseInt(entity.slice(entity[2].toLowerCase() === 'x' ? 3 : 2, -1), entity[2].toLowerCase() === 'x' ? 16 : 10));
  return named[entity.toLowerCase()];
});

// Quoted translations can contain HTML. They must not become page elements.
export function elements(html) {
  const markup = html.replace(/<!--[\s\S]*?-->/g, '').replace(/(<script\b(?:(?:"[^"]*"|'[^']*'|[^'">])*)>)[\s\S]*?<\/script>/gi, '$1</script>');
  return [...markup.matchAll(/<([a-z][\w:-]*)\b((?:"[^"]*"|'[^']*'|[^'">])*)>/gi)].map(match => {
    const attrs = {};
    for (const attribute of match[2].matchAll(/([^\s=<>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g)) {
      const name = attribute[1].toLowerCase();
      assert.ok(!Object.hasOwn(attrs, name), `Attribut HTML dupliqué : ${name}`);
      attrs[name] = decode(attribute[2] ?? attribute[3] ?? attribute[4] ?? '');
    }
    return {tag: match[1].toLowerCase(), attrs};
  });
}

const meta = (tags, name) => tags.find(tag => tag.tag === 'meta' && (tag.attrs.property === name || tag.attrs.name === name))?.attrs.content;

const hasClass = (element, name) => (element.attrs.class || '').split(/\s+/).includes(name);
const localURL = (raw, route) => {
  if (/^(?:[a-z][\w+.-]*:|\/\/)/i.test(raw)) return null;
  const url = new URL(raw, `https://local.test/${route}`);
  let target = decodeURIComponent(url.pathname).replace(/^\//, '');
  if (!target || target.endsWith('/')) target += 'index.html';
  return {url, target};
};
const requireFile = (target, message) => {
  const file = path.resolve(repo, target);
  assert.ok(file.startsWith(repo + path.sep), message + ' : ressource hors du site');
  assert.ok(fs.existsSync(file) && fs.statSync(file).isFile(), message + ' : fichier absent');
  assert.ok(fs.statSync(file).size > 0, message + ' : fichier vide');
};

// Keep source nesting: a browser repairs nested links before a DOM audit can see them.
function sourceTree(html) {
  const root = {tag: '#document', attrs: {}, children: [], parent: null};
  const stack = [root];
  const nodes = [];
  const voidTags = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
  const markup = html.replace(/<!--[\s\S]*?-->/g, '').replace(/(<(?:script|style)\b(?:(?:"[^"]*"|'[^']*'|[^'">])*)>)[\s\S]*?(<\/(?:script|style)>)/gi, '$1$2');
  for (const match of markup.matchAll(/<\/?([a-z][\w:-]*)\b((?:"[^"]*"|'[^']*'|[^'">])*)>|([^<]+)/gi)) {
    if (match[3] !== undefined) {
      stack.at(-1).children.push({text: decode(match[3])});
      continue;
    }
    const tag = match[1].toLowerCase();
    if (match[0].startsWith('</')) {
      const index = stack.findLastIndex(node => node.tag === tag);
      if (index > 0) stack.length = index;
      continue;
    }
    const node = {...elements(match[0])[0], children: [], parent: stack.at(-1)};
    node.parent.children.push(node);
    nodes.push(node);
    if (!voidTags.has(tag) && !/\/\s*>$/.test(match[0])) stack.push(node);
  }
  return nodes;
}

export function auditArtFragments(html, route, workById) {
  const nodes = sourceTree(html);
  const byId = new Map(nodes.filter(node => node.attrs.id).map(node => [node.attrs.id, node]));
  const descendants = node => node.children.flatMap(child => child.tag ? [child, ...descendants(child)] : []);
  const textContent = node => {
    if ('text' in node) return node.text;
    if (node.attrs['aria-hidden'] === 'true' || 'hidden' in node.attrs) return '';
    return node.tag === 'img' ? node.attrs.alt || '' : node.children.map(textContent).join(' ');
  };
  const fragments = nodes.filter(node => hasClass(node, 'art-fragment') || 'data-source-work' in node.attrs);
  for (const node of fragments) {
    const {tag, attrs} = node;
    const slug = attrs['data-source-work'];
    const context = `${route} : fragment ${slug || '(sans source)'}`;
    assert.ok(hasClass(node, 'art-fragment') && slug, context + ' : classe et source d’œuvre requises');
    assert.equal(tag, 'a', context + ' : le fragment doit être un lien');
    const work = workById.get(slug);
    assert.ok(work, context + ' : œuvre inconnue');
    assert.notEqual(work.published, false, context + ' : œuvre retirée de la sélection');
    const destination = attrs.href && localURL(attrs.href, route);
    assert.equal(destination?.target, 'oeuvres/index.html', context + ' : lien vers la collection complète requis');
    assert.deepEqual(destination.url.searchParams.getAll('collection'), [work.category], context + ' : collection incohérente');
    assert.equal(decodeURIComponent(destination.url.hash), '#oeuvre/' + slug, context + ' : lien vers une autre œuvre');

    const content = descendants(node);
    assert.ok(!content.some(child => child.tag === 'a'), context + ' : lien imbriqué dans le fragment');
    for (let ancestor = node; ancestor; ancestor = ancestor.parent) {
      assert.ok(ancestor === node || ancestor.tag !== 'a', context + ' : fragment imbriqué dans un lien');
      assert.ok(ancestor.attrs['aria-hidden'] !== 'true' && !('hidden' in ancestor.attrs), context + ' : lien masqué aux technologies d’assistance');
    }
    const labelledBy = attrs['aria-labelledby']?.trim();
    let name = attrs['aria-label']?.trim() || textContent(node).trim();
    if (labelledBy) {
      name = labelledBy.split(/\s+/).map(id => {
        assert.ok(byId.has(id), context + ' : libellé accessible absent : ' + id);
        return textContent(byId.get(id));
      }).join(' ').trim();
    }
    assert.ok(name, context + ' : nom accessible absent');

    // works.json identifies originals. The image pipeline generates only -480/-800.
    const original = `images/${work.category}/${work.file}`;
    const allowed = new Set([original, ...[480, 800].map(width => original.replace(/\.webp$/, `-${width}.webp`))]);
    const images = content.filter(child => child.tag === 'img');
    assert.ok(images.length, context + ' : image source absente');
    for (const child of content.filter(child => ['img', 'source'].includes(child.tag))) {
      if (child.tag === 'img') assert.ok(child.attrs.src, context + ' : source d’image absente');
      const urls = [child.attrs.src, ...(child.attrs.srcset || '').split(',').map(candidate => candidate.trim().split(/\s+/)[0])].filter(Boolean);
      for (const raw of urls) {
        const target = localURL(raw, route)?.target;
        assert.ok(allowed.has(target), context + ' : image étrangère à l’œuvre : ' + raw);
        requireFile(target, context + ' → ' + raw);
      }
    }
  }
  return fragments.length;
}

export function auditTraverses(html, workById) {
  const route = 'traversees/index.html';
  const nodes = sourceTree(html);
  const descendants = node => node.children.flatMap(child => child.tag ? [child, ...descendants(child)] : []);
  const visibleWithoutScript = (node, message) => {
    for (let ancestor = node; ancestor; ancestor = ancestor.parent) {
      assert.ok(!('hidden' in ancestor.attrs) && ancestor.attrs['aria-hidden'] !== 'true', message);
    }
  };
  const expected = ['corps', 'matiere', 'memoire'];
  const trails = nodes.filter(node => 'data-trail' in node.attrs);
  assert.deepEqual(trails.map(node => node.attrs['data-trail']).sort(), expected, 'Traversées : les trois parcours nommés doivent être présents une fois');
  const picker = nodes.filter(node => 'data-trail-picker' in node.attrs);
  assert.equal(picker.length, 1, 'Traversées : un sélecteur de parcours');
  const choices = descendants(picker[0]).filter(node => 'data-trail-link' in node.attrs);
  assert.deepEqual(choices.map(node => node.attrs['data-trail-link']).sort(), expected, 'Traversées : choix de parcours complets');
  for (const choice of choices) {
    assert.equal(choice.tag, 'a', 'Traversées : le choix doit rester un lien sans script');
    const destination = choice.attrs.href && localURL(choice.attrs.href, route);
    assert.equal(destination?.target, route, 'Traversées : choix hors de la page');
    assert.equal(destination.url.hash, '#' + choice.attrs['data-trail-link'], 'Traversées : choix pointant sur un autre parcours');
  }
  let stopCount = 0;
  for (const trail of trails) {
    const name = trail.attrs['data-trail'];
    const context = `Traversée ${name}`;
    assert.equal(trail.tag, 'section', context + ' : section de lecture requise');
    assert.equal(trail.attrs.id, name, context + ' : ancre incohérente');
    visibleWithoutScript(trail, context + ' : parcours invisible sans script');
    const content = descendants(trail);
    const stops = content.filter(node => 'data-trail-stop' in node.attrs);
    assert.ok(stops.length >= 2, context + ' : plusieurs étapes de lecture requises');
    stops.forEach((stop, index) => {
      assert.equal(stop.attrs.id, `${name}-${index + 1}`, context + ' : identifiant d’étape incohérent avec l’ordre de lecture');
      visibleWithoutScript(stop, context + ' : étape invisible sans script');
      const links = descendants(stop).filter(node => node.tag === 'a' && node.attrs.href);
      assert.ok(links.length, context + ' : étape sans lien vers sa source');
      for (const link of links) {
        const destination = localURL(link.attrs.href, route);
        if (destination?.url.hash.startsWith('#oeuvre/')) {
          assert.equal(destination.url.searchParams.get('etape'), stop.attrs.id, context + ' : la reprise doit retrouver cette étape');
        }
      }
    });
    stopCount += stops.length;
    for (const link of content.filter(node => node.tag === 'a' && node.attrs.href)) {
      const destination = localURL(link.attrs.href, route);
      if (!destination) continue;
      assert.notEqual(destination.target, 'journal/les-caves/index.html', context + ' : les Caves gardent leur parcours distinct');
      if (!destination.url.hash.startsWith('#oeuvre/')) continue;
      const slug = decodeURIComponent(destination.url.hash.slice(8));
      const work = workById.get(slug);
      assert.ok(work && work.published !== false, context + ' : œuvre inconnue ou retirée : ' + slug);
      assert.equal(destination.target, 'oeuvres/index.html', context + ' : destination de l’œuvre invalide');
      assert.equal(destination.url.searchParams.get('collection'), work.category, context + ' : collection incohérente pour ' + slug);
    }
  }
  return stopCount;
}

export function auditSite() {
  const sources = new Map(routes.map(route => [route, read(route)]));
  const pages = new Map([...sources].map(([route, html]) => [route, elements(html)]));
  const ids = new Map([...pages].map(([route, tags]) => [route, tags.filter(tag => 'id' in tag.attrs).map(tag => tag.attrs.id)]));
  const archives = JSON.parse(read('journal/archives.json'));
  // Hors cadre (12.09) garde son propre inventaire de photographies personnelles.
  const personal = JSON.parse(read('journal/hors-cadre/media.json'));
  const works = JSON.parse(read('works.json'));
  const archiveById = new Map([...archives, ...personal].map(archive => [archive.id, archive]));
  const workById = new Map(works.map(work => [work.slug, work]));
  const usedArchives = new Set();
  const graph = new Map(routes.map(route => [route, new Set()]));
  const resources = new Set();
  let localLinks = 0;
  let sourceVariants = 0;
  const sharedImages = new Set();
  let artFragments = 0;
  let trailStops = 0;

  function reference(raw, route, navigation = false) {
    const local = localURL(raw, route);
    if (!local) return null;
    const {url, target} = local;
    requireFile(target, `${route} → ${raw}`);
    if (target.endsWith('.html')) {
      const targetTags = pages.get(target) || elements(read(target));
      const targetIds = ids.get(target) || targetTags.filter(tag => 'id' in tag.attrs).map(tag => tag.attrs.id);
      if (url.hash) {
        const anchor = decodeURIComponent(url.hash.slice(1));
        const detail = /^(oeuvre|fragment)\/(.+)$/.exec(anchor);
        if (detail) {
          assert.ok((detail[1] === 'oeuvre' ? workById : archiveById).has(detail[2]), `${route} → ${raw} : référence d’image inconnue`);
          if (detail[1] === 'oeuvre') assert.ok(['index.html', 'oeuvres/index.html'].includes(target), `${route} → ${raw} : page sans catalogue d’œuvres`);
          else if (target.startsWith('journal/')) assert.ok(targetTags.some(tag => tag.attrs['data-photo'] === detail[2]), `${route} → ${raw} : fragment absent de cette page`);
        } else assert.ok(targetIds.includes(anchor), `${route} → ${raw} : ancre absente`);
      }
      if (url.searchParams.has('collection')) {
        assert.ok(['index.html', 'oeuvres/index.html'].includes(target), `${route} → ${raw} : collection sur une mauvaise page`);
        assert.ok(['all', 'paintings', 'encres', 'shooting', 'memories'].includes(url.searchParams.get('collection')), `${route} → ${raw} : filtre de collection inconnu`);
      }
      if (url.searchParams.has('regard')) {
        assert.equal(target, 'journal/reserves/index.html', `${route} → ${raw} : regard hors de la réserve`);
        assert.ok(targetTags.some(tag => tag.attrs['data-regard'] === url.searchParams.get('regard')), `${route} → ${raw} : regard inconnu`);
      }
      if (navigation && graph.has(target)) graph.get(route).add(target);
    } else resources.add(target);
    localLinks++;
    return target;
  }

  for (const [route, tags] of pages) {
    artFragments += auditArtFragments(sources.get(route), route, workById);
    if (route === 'traversees/index.html') trailStops = auditTraverses(sources.get(route), workById);
    assert.equal(tags.filter(tag => tag.tag === 'h1').length, 1, route + ' : un titre principal');
    const canonical = tags.find(tag => tag.tag === 'link' && tag.attrs.rel === 'canonical');
    assert.equal(canonical?.attrs.href, 'https://www.camilorivera.ch/' + route.replace(/index\.html$/, ''), route + ' : adresse canonique');
    assert.ok(tags.some(tag => tag.tag === 'meta' && tag.attrs.name === 'description' && tag.attrs.content), route + ' : description');
    assert.ok(tags.some(tag => tag.tag === 'meta' && tag.attrs.name === 'viewport' && tag.attrs.content.includes('viewport-fit=cover')), route + ' : marges de sécurité mobile');
    assert.equal(new Set(ids.get(route)).size, ids.get(route).length, route + ' : identifiants uniques');
    const documentRoot = tags.find(tag => tag.tag === 'html')?.attrs['data-site-root'];
    assert.ok(documentRoot !== undefined, route + ' : racine du site déclarée');
    assert.equal(localURL(documentRoot + '/', route).target, 'index.html', route + ' : racine du site correcte');
    assert.ok(tags.some(tag => tag.tag === 'header' && hasClass(tag, 'topbar')), route + ' : navigation commune');
    // Image de partage : l’œuvre ou la photographie de la page, en WebP, décrite, sous l’adresse publique du site
    // (choix du 15.11.2026, docs/DECISIONS.md). Ses dimensions réelles sont vérifiées dans dist/ par tools/validate-publication.mjs.
    const shareImage = meta(tags, 'og:image') || '';
    assert.ok(shareImage.startsWith('https://www.camilorivera.ch/images/') && shareImage.endsWith('.webp'), route + ' : image de partage WebP');
    requireFile(decodeURIComponent(shareImage.replace('https://www.camilorivera.ch/', '')), route + ' : image de partage');
    assert.equal(meta(tags, 'og:image:type'), 'image/webp', route + ' : type de l’image de partage déclaré');
    assert.ok(/^\d+$/.test(meta(tags, 'og:image:width') || '') && /^\d+$/.test(meta(tags, 'og:image:height') || ''), route + ' : dimensions de l’image de partage déclarées');
    assert.ok(meta(tags, 'og:image:alt'), route + ' : description de l’image de partage');
    assert.equal(meta(tags, 'og:site_name'), 'Camilo Rivera', route + ' : nom du site');
    assert.equal(meta(tags, 'og:url'), canonical?.attrs.href, route + ' : adresse partagée identique à l’adresse canonique');
    assert.ok(meta(tags, 'og:title') && meta(tags, 'og:description'), route + ' : titre et description de partage');
    sharedImages.add(route);
    const icons = tags.filter(tag => tag.tag === 'link' && ['icon', 'apple-touch-icon'].includes(tag.attrs.rel)).map(tag => localURL(tag.attrs.href, route)?.target);
    for (const icon of ['favicon.ico', 'favicon.svg', 'apple-touch-icon.png']) assert.ok(icons.includes(icon), `${route} : icône ${icon} déclarée`);
    assert.ok(tags.some(tag => tag.tag === 'button' && 'data-open-map' in tag.attrs), route + ' : accès à l’index');
    const styles = tags.filter(tag => tag.tag === 'link' && tag.attrs.rel === 'stylesheet').map(tag => localURL(tag.attrs.href, route)?.target);
    const scripts = tags.filter(tag => tag.tag === 'script' && tag.attrs.src).map(tag => localURL(tag.attrs.src, route)?.target);
    for (const sheet of ['journey', 'journey-space', 'journey-site']) assert.ok(styles.includes(`css/${sheet}.css`), `${route} : feuille ${sheet} présente`);
    for (const retired of ['journal', 'intensity', 'accrochages']) assert.ok(!styles.includes(`css/${retired}.css`), `${route} : ancienne feuille ${retired} encore chargée`);
    assert.ok(scripts.includes('js/journey-nav.js'), route + ' : navigation commune chargée');
    if (tags.some(tag => hasClass(tag, 'chromatic-field'))) {
      assert.ok(scripts.includes('js/chromatic.js'), route + ' : animation des champs chromatiques chargée');
    }
    if (route === 'carnet/index.html') {
      assert.ok(styles.includes('css/carnet.css'), route + ' : mise en page du carnet du visiteur');
      for (const script of ['journey-preferences', 'dims.generated', 'motion', 'carnet', 'carnet-page']) {
        assert.ok(scripts.includes(`js/${script}.js`), `${route} : script ${script} présent`);
      }
      for (const id of ['status', 'retry', 'empty', 'hanging', 'works', 'summary', 'undo', 'actions', 'reverse', 'print']) {
        assert.ok(ids.get(route).includes('carnet-' + id), `${route} : élément carnet-${id} absent`);
      }
      assert.ok(tags.some(tag => tag.tag === 'noscript'), route + ' : aide sans script présente');
      assert.ok(tags.some(tag => tag.tag === 'a' && localURL(tag.attrs.href || '', route)?.target === 'oeuvres/index.html'), route + ' : accès direct aux œuvres sans script');
    } else if (route === 'traversees/index.html') {
      for (const sheet of ['journey-journal', 'traversees']) assert.ok(styles.includes(`css/${sheet}.css`), `${route} : feuille ${sheet} présente`);
      for (const script of ['journal', 'motion', 'traversees']) assert.ok(scripts.includes(`js/${script}.js`), `${route} : script ${script} présent`);
    } else if (route.startsWith('journal/')) {
      assert.ok(styles.includes('css/journey-journal.css'), route + ' : mise en page des chapitres');
      for (const script of ['journal', 'journey-scroll']) assert.ok(scripts.includes(`js/${script}.js`), `${route} : script ${script} présent`);
    } else if (['index.html', 'oeuvres/index.html'].includes(route)) {
      assert.ok(styles.includes('css/journey-catalogue.css'), route + ' : mise en page de la collection');
      assert.ok(scripts.includes('js/collection.js'), route + ' : catalogue partagé');
    }
    // Panneau de confidentialité, lien vers la déclaration et crédit de scénographie, sur chaque page.
    assert.ok(styles.includes('css/privacy-drop.css') && scripts.includes('js/privacy-drop.js'), route + ' : panneau de confidentialité');
    assert.ok(tags.some(tag => tag.tag === 'a' && localURL(tag.attrs.href || '', route)?.target === 'confidentialite/index.html'), route + ' : lien vers la confidentialité');
    assert.ok(tags.some(tag => tag.tag === 'a' && tag.attrs.href === 'https://www.osom.ch' && /(?:^|\s)osom-credit(?:\s|$)/.test(tag.attrs.class || '')), route + ' : crédit de scénographie');
    for (const {tag, attrs} of tags) {
      for (const attribute of ['aria-labelledby', 'aria-describedby', 'aria-controls']) {
        if (attrs[attribute]) for (const id of attrs[attribute].split(/\s+/)) assert.ok(ids.get(route).includes(id), `${route} : référence accessible absente : ${id}`);
      }
      if (tag === 'label' && attrs.for) assert.ok(ids.get(route).includes(attrs.for), route + ' : champ de formulaire absent : ' + attrs.for);
      for (const attribute of ['href', 'src', 'poster', 'data-mobile-src', 'data-desktop-src']) {
        if (attrs[attribute]) reference(attrs[attribute], route, tag === 'a' && attribute === 'href');
      }
      if (attrs.srcset) for (const candidate of attrs.srcset.split(',')) {
        reference(candidate.trim().split(/\s+/)[0], route); sourceVariants++;
      }
      if (tag === 'img') assert.ok('alt' in attrs, route + ' : alternative d’image absente');
      if ('data-carnet-work' in attrs) {
        assert.equal(tag, 'button', route + ' : une commande de carnet doit être un bouton');
        assert.equal(attrs.type, 'button', route + ' : commande de carnet indépendante d’un formulaire');
        const slug = attrs['data-carnet-work'];
        if (slug) {
          const work = workById.get(slug);
          assert.ok(work && work.published !== false && ['paintings', 'encres'].includes(work.category), `${route} : œuvre non retenable dans le carnet : ${slug}`);
        } else {
          assert.equal(attrs.id, 'artwork-save', route + ' : seule la visionneuse peut attendre une œuvre pour son carnet');
          assert.ok('hidden' in attrs, route + ' : commande sans œuvre masquée au départ');
        }
        assert.ok(scripts.includes('js/carnet.js'), route + ' : commandes du carnet sans leur contrôleur');
      }
      for (const attribute of ['data-photo', 'data-memory', 'data-piece', 'data-work']) {
        if (!(attribute in attrs)) continue;
        const isArchive = ['data-photo', 'data-memory'].includes(attribute);
        const item = (isArchive ? archiveById : workById).get(attrs[attribute]);
        assert.ok(item, `${route} : ${attribute} inconnu : ${attrs[attribute]}`);
        assert.equal(tag, 'a', `${route} : l’image ${attrs[attribute]} doit être un lien sans script`);
        assert.ok(attrs.href, `${route} : lien d’image absent : ${attrs[attribute]}`);
        const file = isArchive ? item.file : `images/${item.category}/${item.file}`;
        assert.equal(localURL(attrs.href, route)?.target, file, `${route} : source incohérente pour ${attrs[attribute]}`);
        if (isArchive) usedArchives.add(item.id);
      }
      if (tag === 'video') {
        assert.ok('muted' in attrs && 'playsinline' in attrs && attrs.preload === 'none', route + ' : vidéo silencieuse à la demande');
        assert.ok(!('src' in attrs), route + ' : pas de source vidéo directe initiale');
      }
    }
  }

  // Follow ordinary links, independently of the index created by JavaScript.
  for (const start of routes) {
    const reached = new Set(); const pending = [start];
    while (pending.length) {
      const route = pending.pop();
      if (reached.has(route)) continue;
      reached.add(route); pending.push(...graph.get(route));
    }
    for (const route of routes) assert.ok(reached.has(route), `${start} : page inaccessible sans script : ${route}`);
  }
  for (const stylesheet of [...resources].filter(file => file.endsWith('.css'))) {
    for (const match of read(stylesheet).matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^\s)]+))\s*\)/g)) reference(match[1] ?? match[2] ?? match[3], stylesheet);
  }
  assert.equal(sharedImages.size, routes.length, 'Une image de partage par page');
  return {sources, pages, ids, archives, personal, works, usedArchives, sharedImages, localLinks, sourceVariants, resources, artFragments, trailStops};
}

// Fichiers présents dans le dépôt mais chargés par aucune page : ils ne sont pas contrôlés,
// et le contrôle échoue si l’un d’eux redevient chargé sans avoir été nettoyé.
// La planche de sélection (selection/) est un outil local, exclu de dist/ par tools/prepare-public-site.mjs.
export const unloaded = ['js/app.js', 'css/reverie.css', 'css/intensity.css', 'css/accrochages.css', 'css/journal.css', 'js/selection.js', 'js/selection-catalogue.generated.js', 'css/selection.css'];
// Flèches, signes techniques, formes géométriques, symboles divers, dingbats, emoji, chiffres romains,
// signe de multiplication et sélecteur de présentation emoji. Les signes typographiques restent permis.
const forbiddenSymbol = /[\u2190-\u21FF\u2300-\u23FF\u25A0-\u25FF\u2600-\u27BF\u2B00-\u2BFF\u2160-\u217F\u00D7\uFE0F\u{1F000}-\u{1FAFF}]/u;

export function checkSymbols(site) {
  const loaded = new Set([...site.resources].filter(file => /\.(css|js)$/.test(file)));
  for (const file of unloaded) assert.ok(!loaded.has(file), `${file} est de nouveau chargé : le relire avant de le retirer de la liste`);
  const served = [...routes];
  for (const folder of ['css', 'js']) {
    for (const name of fs.readdirSync(path.join(repo, folder)).sort()) {
      const file = `${folder}/${name}`;
      if (/\.(css|js)$/.test(name) && !unloaded.includes(file)) served.push(file);
    }
  }
  for (const file of served) {
    read(file).split('\n').forEach((line, index) => {
      const found = forbiddenSymbol.exec(line);
      assert.ok(!found, `${file}:${index + 1} : symbole U+${found?.[0].codePointAt(0).toString(16).toUpperCase().padStart(4, '0')} ; utiliser une icône SVG`);
    });
  }
  // Une seule définition des icônes, identique sur chaque page ; chaque appel la retrouve.
  const definitions = routes.map(route => [route, /<svg class="svg-defs"[\s\S]*?<\/svg>/.exec(site.sources.get(route))?.[0]]);
  for (const [route, block] of definitions) {
    assert.ok(block, route + ' : définitions des icônes absentes');
    assert.equal(block, definitions[0][1], route + ' : définitions des icônes différentes de ' + definitions[0][0]);
  }
  const symbols = new Set([...definitions[0][1].matchAll(/<symbol id="([^"]+)"/g)].map(match => match[1]));
  for (const route of routes) {
    for (const match of site.sources.get(route).matchAll(/<use href="#([^"]+)"/g)) assert.ok(symbols.has(match[1]), `${route} : icône inconnue #${match[1]}`);
  }
  for (const file of served.filter(name => name.endsWith('.js'))) {
    for (const match of read(file).matchAll(/icon\('([a-z-]+)'\)/g)) assert.ok(symbols.has('icon-' + match[1]), `${file} : icône inconnue ${match[1]}`);
  }
  return {files: served.length, symbols: symbols.size};
}

// Langue enregistrée et goutte de confidentialité posées avant le premier rendu : un même script en fin
// de page, puis le repère que Chrome attend (<link rel="expect" blocking="render">) avant de peindre la page.
// La goutte (js/privacy-drop.js) est chargée sans defer en tête, pour que ce script puisse la poser.
export function checkEarlyLanguage(site) {
  const marker = '<template id="first-frame"></template>';
  const blocks = routes.map(route => {
    const html = site.sources.get(route);
    const head = html.slice(0, html.indexOf('</head>'));
    assert.equal(head.split('<link rel="expect" href="#first-frame" blocking="render">').length, 2, route + ' : premier rendu retenu jusqu’au repère');
    const scripts = [...html.matchAll(/<script>\n\/\* Langue enregistrée[\s\S]*?<\/script>/g)];
    assert.equal(scripts.length, 1, route + ' : script de langue en fin de page');
    assert.ok(scripts[0][0].includes('window.CamiloPrivacyDrop?.();'), route + ' : goutte de confidentialité posée par le script de fin de page');
    const drop = [...head.matchAll(/<script src="[./]*js\/privacy-drop\.js[^"]*"([^>]*)>/g)];
    if (route !== 'confidentialite/index.html') assert.ok(drop.length === 1 && !/\b(?:defer|async)\b/.test(drop[0][1]), route + ' : goutte de confidentialité chargée sans defer en tête');
    const end = scripts[0].index + scripts[0][0].length;
    assert.equal(html.split(marker).length, 2, route + ' : repère du premier rendu unique');
    assert.ok(html.indexOf(marker) > end, route + ' : repère après le script de langue');
    assert.ok(/^\s*<\/body>/.test(html.slice(html.indexOf(marker) + marker.length)), route + ' : repère en fin de contenu');
    return [route, scripts[0][0]];
  });
  for (const [route, block] of blocks) assert.equal(block, blocks[0][1], route + ' : script de langue différent de ' + blocks[0][0]);
  return blocks.length;
}

// Transitions entre pages : l’opt-in vit en ligne, en tête de chaque page, avant toute feuille et tout script.
// Chromium lit l’opt-in de la page d’arrivée tel qu’il était à la dernière mise à jour des feuilles actives
// (insertion du body, puis recalcul de style) : une règle venue d’une feuille encore en revalidation à ce
// moment-là peut manquer au premier rendu, et la goutte est sautée (mesuré le 17.10.2026, docs/DECISIONS.md).
export const viewTransitionOptIn = '<style>@view-transition{navigation:auto}</style>';
export function checkViewTransitionOptIn(site) {
  for (const route of routes) {
    const html = site.sources.get(route);
    const head = html.slice(0, html.indexOf('</head>'));
    assert.equal(html.split(viewTransitionOptIn).length, 2, route + ' : transitions entre pages déclarées une fois');
    const at = head.indexOf(viewTransitionOptIn);
    assert.ok(at > 0, route + ' : transitions entre pages déclarées dans le head');
    const before = head.slice(head.indexOf('<head>') + '<head>'.length, at);
    assert.ok(!/<(?!meta\b)[a-z]/i.test(before), route + ' : déclaration des transitions avant tout titre, toute feuille et tout script');
    // Un retrait (noscript de Hors cadre) doit venir après : la dernière règle @view-transition l’emporte.
    for (const match of html.matchAll(/@view-transition\s*\{\s*navigation\s*:\s*none/g)) assert.ok(match.index > at, route + ' : retrait des transitions placé avant la déclaration');
  }
  const sheets = [...site.resources].filter(file => file.endsWith('.css'));
  for (const file of sheets) assert.ok(!/@view-transition\s*\{/.test(read(file).replace(/\/\*[\s\S]*?\*\//g, '')), file + ' : règle @view-transition dans une feuille ; elle vit en ligne dans les pages');
  return routes.length;
}

// Feuilles et scripts servis un an en cache (_headers, immutable) : chaque référence locale porte l’empreinte
// de son contenu, posée par node tools/version-assets.mjs --write. Une empreinte périmée laisserait l’ancien
// fichier chez les visiteurs pendant un an.
export function checkAssetVersions(site) {
  const files = new Set();
  let count = 0;
  for (const route of routes) {
    for (const ref of assetReferences(route, site.sources.get(route))) {
      assert.ok(versionPattern.test(ref.query), `${route}:${ref.line} : ${ref.raw} sans version tirée du contenu ; lancer node tools/version-assets.mjs --write`);
      assert.equal(ref.query.slice(3), fingerprint(ref.target), `${route}:${ref.line} : ${ref.raw} : empreinte périmée, ${ref.target} a changé ; lancer node tools/version-assets.mjs --write`);
      files.add(ref.target);
      count++;
    }
  }
  // Même relevé que les balises lues par elements() : aucune référence ne passe à côté de l’outil.
  const local = value => value && !/^(?:[a-z][\w+.-]*:|\/\/)/i.test(value) && /\.(?:css|js)(?:[?#]|$)/.test(value);
  const tagged = [...site.pages.values()].flatMap(tags => tags.flatMap(tag => [tag.attrs.href, tag.attrs.src].filter(local))).length;
  assert.equal(count, tagged, `Références CSS et JS : ${count} vues par l’outil, ${tagged} dans les balises`);
  // Chemins que ce contrôle ne voit pas : @import ou url() vers une feuille ou un script, chargement par script.
  for (const file of files) {
    const text = read(file);
    if (file.endsWith('.css')) assert.ok(!/@import|url\(\s*['"]?[^'")]*\.(?:css|js)\b/i.test(text), file + ' : feuille ou script chargé depuis une feuille, hors du contrôle des versions');
    else assert.ok(!/['"`][^'"`\s]*\.(?:css|js)(?:\?[^'"`]*)?['"`]/.test(text), file + ' : feuille ou script chargé par un script, hors du contrôle des versions');
  }
  return {count, files: files.size};
}

export function validateJournal() {
  const site = auditSite();
  const {sources, pages, archives, personal, usedArchives} = site;
  let imageVariants = 0;
  assert.equal(archives.length, 129, 'Nombre d’archives conservé : 114, plus les quinze feuilles des cahiers');
  assert.equal(archives.filter(archive => archive.group === 'reserves').length, 73, 'Nombre de fragments de réserve conservé');
  assert.equal(new Set(archives.map(archive => archive.id)).size, 129, 'Identifiants d’archives uniques');
  assert.equal(personal.length, 84, 'Photographies personnelles de Hors cadre');
  assert.equal(new Set([...archives, ...personal].map(archive => archive.id)).size, 213, 'Identifiants uniques entre journal et Hors cadre');
  assert.ok(!personal.some(archive => archive.id === 'hc-75'), 'La photographie écartée ne doit pas être réexportée');
  for (const file of ['hc-75.webp', 'hc-75-480.webp', 'hc-75-900.webp']) assert.ok(!fs.existsSync(path.join(repo, 'images/hors-cadre', file)), 'Export écarté absent : ' + file);
  for (const archive of [...archives, ...personal]) {
    assert.ok(usedArchives.has(archive.id), 'Archive non utilisée : ' + archive.id);
    assert.ok(archive.width > 0 && archive.height > 0 && archive.alt.fr && archive.alt.en, 'Métadonnées manquantes : ' + archive.id);
    for (const file of [archive.file, ...archive.variants.map(variant => variant.file)]) {
      requireFile(file, 'Image d’archive : ' + file); imageVariants++;
    }
    if (archive.group === 'les-caves') assert.ok(archive.credit?.includes('David Zuber'), 'Crédit des caves : ' + archive.id);
  }
  const caves = sources.get('journal/les-caves/index.html');
  for (const fact of ['Provins', 'St-Léonard', 'David Zuber', 'Alban Reynard', 'détruit']) assert.ok(caves.includes(fact), 'Contexte des caves manquant : ' + fact);
  const poster = sources.get('journal/traces/index.html');
  for (const fact of ['Sabine Leyat Filliez', 'La Tour Lombarde', '2 juin au 2 juillet 2017']) assert.ok(poster.includes(fact), 'Affiche : ' + fact);
  const reserve = pages.get('journal/reserves/index.html');
  const fragments = reserve.filter(tag => 'data-reserve-item' in tag.attrs);
  assert.equal(fragments.length, 73, 'Accrochage des archives sans script');
  assert.ok(fragments.every(tag => /^[1-8]$/.test(tag.attrs['data-hang'])), 'Placement des 73 archives conservé');
  for (const [kind, expected] of Object.entries({figures: 37, atelier: 15, expositions: 14, 'a-cote': 7})) {
    assert.equal(fragments.filter(tag => tag.attrs['data-kind'] === kind).length, expected, 'Fragments de réserve : ' + kind);
    assert.ok(reserve.some(tag => tag.attrs['data-regard'] === kind), 'Filtre de réserve absent : ' + kind);
  }
  assert.equal(pages.get('journal/carnets/index.html').filter(tag => tag.tag === 'video').length, 2, 'Deux films des carnets conservés');
  const personalPage = sources.get('journal/hors-cadre/index.html');
  assert.equal((personalPage.match(/data-photo="hc-/g) || []).length, 84, 'Chaque archive personnelle présente une fois');
  assert.ok(!personalPage.includes('hc-75'), 'Photographie écartée absente de la page');
  assert.equal((personalPage.match(/class="paint-sequence"/g) || []).length, 5, 'Cinq suites de peinture');
  assert.ok(personalPage.includes('luigigrieco.photogr'), 'Attribution de l’image de référence');
  const sheets = pages.get('journal/carnets/index.html').filter(tag => tag.tag === 'div' && /(?:^|\s)p\d+(?:\s|$)/.test(tag.attrs.class || ''));
  assert.equal(sheets.length, 20, 'Vingt pièces des cahiers posées');
  const firstWorks = pages.get('index.html').filter(tag => 'data-piece' in tag.attrs);
  assert.ok(new Set(firstWorks.map(tag => tag.attrs['data-piece'])).size >= 3, 'Premières œuvres accessibles sans script');
  console.log(`OK — ${routes.length} pages reliées sans script, ${site.localLinks} références locales, aucune ancre manquante.`);
  console.log(`OK — ${archives.length + personal.length} archives utilisées (${archives.length} du journal, ${personal.length} de Hors cadre), ${imageVariants} images et variantes, descriptions FR et EN, 73 fragments et filtres déclarés.`);
  console.log('OK — crédits des caves, hommage, affiche de 2017, deux films des carnets et vidéos configurées à la demande.');
  console.log('OK — ressources du voyage, références photo/souvenir/œuvre et absence des anciennes feuilles de présentation.');
  const symbols = checkSymbols(site);
  console.log(`OK — aucun symbole ni emoji dans ${symbols.files} fichiers servis ; ${symbols.symbols} icônes SVG définies à l’identique sur les ${routes.length} pages.`);
  console.log(`OK — ${site.sharedImages.size} images de partage WebP déclarées et décrites ; icônes .ico, .svg et iOS sur chaque page.`);
  console.log(`OK — panneau de confidentialité, lien vers la déclaration et crédit de scénographie sur les ${routes.length} pages.`);
  console.log(`OK — langue enregistrée et goutte de confidentialité posées avant le premier rendu par un script identique sur les ${checkEarlyLanguage(site)} pages.`);
  console.log(`OK — transitions entre pages déclarées en ligne en tête des ${checkViewTransitionOptIn(site)} pages, avant toute feuille et tout script.`);
  const versions = checkAssetVersions(site);
  console.log(`OK — ${versions.count} références à ${versions.files} feuilles et scripts locaux, toutes versionnées par l’empreinte de leur contenu.`);
  console.log(`OK — ${site.artFragments} fragments liés à leurs œuvres publiées, sources fidèles et liens accessibles sans imbrication.`);
  console.log(`OK — 3 traversées, ${site.trailStops} étapes accessibles sans script, choix et destinations cohérents.`);
  return site;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) validateJournal();

# Camilo Rivera — Espace intérieur

Site personnel bilingue de Camilo Rivera, artiste peintre à Bramois, Valais. La branche `version-astra` transpose l’ensemble du portfolio dans l’univers V01 : contrastes blanc/noir, couleurs liquides, grandes images et parcours entre œuvres et souvenirs.

Huit pages composent le voyage : l’accueil, la collection, le journal, les carnets, la matière, les caves, les traces et la réserve. Un index commun permet de changer de chemin. Le logo `cr.` et la typographie inversée accompagnent tout le site.

## Aperçu local

Le site est statique, sans dépendance ni compilation. Depuis la racine du dépôt :

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Ouvrir `http://127.0.0.1:8000/`. Un serveur HTTP est nécessaire au chargement des inventaires JSON. Le dossier `v01/` conserve la première exploration ; l’expérience complète est maintenant à la racine.

## Contenus conservés

- `works.json` : 115 entrées, dont 29 peintures, 26 encres et 60 photographies d’atelier. Identifiants et métadonnées existants inchangés.
- `journal/archives.json` : 114 souvenirs, leurs variantes, descriptions françaises et anglaises et crédits connus.
- `journal/reserves/` : 73 fragments, affichés progressivement par lots de seize et filtrables par regard.
- Les textes personnels du journal, la présentation de Camilo, les photographies des caves créditées à David Zuber, l’hommage à Alban Reynard et l’affiche de La Tour Lombarde sont conservés.
- Les trois films du geste sont rejoints par le film d’espace intérieur. Les fichiers sources fournis ne sont pas modifiés.

Les valeurs inconnues du catalogue restent vides. Les œuvres ouvertes sont montrées dans leurs proportions complètes, avec accès au fichier original web. La collection propose les œuvres, peintures, encres, photos d’atelier et souvenirs par lots de dix-huit.

## Architecture

- `index.html` : entrée, rivière d’œuvres, souvenirs, passages vers les chapitres, films, présentation et contact.
- `oeuvres/index.html` : collection complète, navigation et visionneuse.
- `journal/` : six pages reliées, avec leurs textes, images et films.
- `css/journey.css`, `journey-space.css`, `journey-site.css` : langage visuel commun et accueil.
- `css/journey-journal.css`, `journey-catalogue.css` : compositions des chapitres, collection et visionneuses.
- `js/chromatic.js` : champs de couleur WebGL, palettes et variations entre chapitres ; fond CSS de repli.
- `js/journey-home.js`, `journey-scroll.js` : transformations liées au défilement natif.
- `js/journey-nav.js` : index partagé des huit pages.
- `js/collection.js` : filtres, progression, visionneuse, zoom, glissement, historique et liens directs.
- `js/journey-preferences.js` : langue et mouvement de la collection ; l’accueil et le journal partagent les mêmes préférences.
- `js/journal.js`, `reserve.js`, `viewer-motion.js` : interactions des souvenirs et de la réserve.
- `js/films.js` : lecture silencieuse des films du geste, mise en pause hors écran et derrière une fenêtre ouverte.
- `css/motion.css`, `js/motion.js` : transitions entre pages et réponses tactiles.

Les anciennes feuilles de composition restent dans le dépôt pour l’historique. Les huit pages actives utilisent les nouvelles compositions ; elles n’affichent plus les décors kraft/ciel.

## Navigation et mouvement

L’index, les liens entre chapitres et les retours vers la collection permettent une lecture libre. Les adresses `?collection=paintings#gallery`, `?collection=encres#gallery`, `?collection=shooting#gallery` et `?collection=memories#gallery` sélectionnent la collection. Les œuvres et souvenirs ont des liens directs ; les anciens liens de l’accueil restent pris en charge. La réserve conserve `?regard=atelier#inventaire`.

Les préférences FR/EN et de mouvement sont mémorisées localement. Le réglage système de réduction des animations est prioritaire. Les champs liquides se stabilisent au repos et s’arrêtent hors écran, dans un onglet masqué ou derrière une fenêtre. Le défilement reste natif.

Les films se lancent sans son lorsqu’ils entrent dans l’écran. Le film d’espace intérieur occupe tout le fond de la section 03 : un clic sur la vidéo ou sa commande permet de le mettre en pause et de le relancer. Une pause volontaire est conservée pendant la visite, même après un aller-retour dans la page. En mouvement réduit ou économie de données, la lecture attend un geste volontaire. Les commandes de contact ouvrent un courrier avec la référence sans l’envoyer. Les liens des images et des chapitres restent utilisables sans JavaScript ; les fonds CSS remplacent WebGL si nécessaire.

## Contrôles locaux

```sh
node tools/validate-portfolio.mjs
node tools/validate-journal.mjs
node --check js/chromatic.js
node --check js/collection.js
node --check js/journey-home.js
node --check js/journey-nav.js
node --check js/journey-scroll.js
node --check js/journey-preferences.js
git diff --check
```

Les validateurs contrôlent les inventaires, ressources, identifiants et liens locaux. Les interactions et le rendu doivent également être examinés dans un navigateur. Les essais réellement exécutés et leurs limites figurent dans `docs/VERIFICATION.md` ; les choix de conception dans `docs/DECISIONS.md`.

Consulter `works.README.md` pour enrichir le catalogue. `RAPPORT-PORTFOLIO-2026.md` documente une version antérieure.

## Publication

Travail local sur `version-astra`. Aucun envoi, fusion vers Main ou déploiement n’est effectué par cette refonte.

# Camilo Rivera — Espace intérieur

Site personnel bilingue de Camilo Rivera, artiste peintre à Bramois, Valais. La version validée est préparée sur la branche `portfolio-valide-2026-11-15` : contrastes blanc/noir, couleurs liquides, grandes images et parcours entre œuvres et souvenirs.

Onze pages composent le voyage : l’accueil, la collection, les traversées, le carnet du visiteur, le journal, les carnets, la matière, les caves, les traces, la réserve et Hors cadre. Un index commun permet de changer de chemin. Le logo `cr.` et la typographie inversée accompagnent tout le site. Une douzième page, `/confidentialite/`, hors du voyage, dit ce que le site garde sur l’appareil du visiteur ; chaque pied de page la relie, avec le crédit « Scénographie : OSOM Labs ».

## Aperçu local

### Planche de sélection des œuvres

`selection/index.html` permet de choisir parmi les 29 peintures et 35 encres : cocher **Retirer**, ou marquer **En avant**. Les deux choix s’excluent. La planche propose des filtres, une recherche, deux tailles d’affichage, un agrandissement au clavier ou par balayage, une annulation et un récapitulatif. Aucune action de cette page ne modifie le catalogue public ni les originaux.

Pour enregistrer les choix directement dans ce checkout, lancer `python3 tools/preview-selection.py --port 8011 --open`, ou ouvrir `http://127.0.0.1:8011/selection/`. Les brouillons et la sélection confirmée sont conservés dans `.curation/selection.json`, hors Git. Pour la refonte suivante, lire ce fichier et vérifier `confirmedAt` avant d’appliquer les retraits.

Sans serveur, ouvrir directement `selection/index.html` : les choix sont mémorisés dans le navigateur ; **Valider ma sélection** confirme les choix dans le navigateur ; **Copier ma sélection** prépare un texte à coller dans la conversation. Si le presse-papiers est indisponible, le texte apparaît dans une zone sélectionnable. **Exporter mes choix** permet aussi de télécharger `camilo-rivera-selection.json`. La persistance dépend du navigateur et de son mode de confidentialité.

Après un changement de catalogue, lancer `node tools/prepare-selection.mjs` pour actualiser la copie utilisée par l’ouverture directe. `node tools/package-selection.mjs /chemin/absolu/camilo-selection.html` crée une version autonome, avec les polices et les images intégrées sans modifier leurs octets. Cette page de travail n’est pas liée dans la navigation publique et porte `noindex` ; cela ne constitue pas une restriction d’accès si elle est déployée.

Le site est statique, sans dépendance d’exécution ni compilation. Depuis la racine du dépôt :

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Ouvrir `http://127.0.0.1:8000/`. Un serveur HTTP est nécessaire au chargement des inventaires JSON. Le dossier `v01/` conserve la première exploration ; l’expérience complète est maintenant à la racine.

## Galeries Peintures et Encres

La sélection confirmée du 14 novembre 2026 conserve 24 peintures et 26 encres. Abstrait 200, 667, 706, 265 et 243 portent `published:false` dans `works.json` et ne sont plus proposés dans les galeries ni les liens directs de la visionneuse. Leurs entrées et images sont conservées. L’outil de sélection continue de montrer les 55 œuvres pour permettre de revenir sur les choix. Neuf encres ont été ajoutées le 15 novembre 2026 : les galeries publient désormais 24 peintures et 35 encres, et l’outil de sélection montre 64 œuvres.

`/oeuvres/` propose **Accrochage** (formats entiers, panoramiques pleine largeur, une œuvre par rangée sur téléphone) et **Vue d’ensemble** (planche comparative). Le mode choisi est mémorisé. Les filtres principaux affichent leurs effectifs ; atelier et souvenirs restent accessibles dans un menu. `data-opening-works` et `data-lead-works` sur la section collection déclarent l’ordre d’ouverture et l’emphase, sans changer les identifiants.

La visionneuse, partagée avec l’accueil, conserve les transitions d’ouverture et de glissement. Elle gère le chargement, les erreurs et la nouvelle tentative, le zoom, le retour du focus, le partage et les actions secondaires dans un menu compact. Les essais réalisés sont consignés dans `docs/VERIFICATION.md`.

## Fragments dans le voyage

Seize détails et présences monumentales des œuvres retenues accompagnent six pages du parcours. Les Caves conservent leur traitement original, sans fragments ajoutés. Trois peintures occupent désormais toute la largeur : Abstrait 682 dans l’accueil, Abstrait 532 dans Matières et Abstrait 914 à la fin du journal. Les recadrages sont faits en CSS ; les images sources restent intactes. Chaque fragment est un lien vers l’œuvre entière dans la collection. Les compositions et les tailles sont adaptées au téléphone, avec un déplacement discret au défilement qui respecte le mouvement réduit.

`css/art-fragments.css` et `js/art-fragments.js` portent les comportements communs. Les trois feuilles `fragments-home-cover.css`, `fragments-carnets-matieres.css` et `fragments-memory.css` définissent les placements propres aux pages. `data-source-work` rattache chaque découpe à son entrée du catalogue ; le validateur du journal vérifie publication, image fidèle, destination et nom accessible.

## Trois traversées

`/traversees/` propose trois chemins de quatre étapes, composés à partir des œuvres et archives déjà présentes. Les liens ouvrent chaque œuvre, photographie ou film dans son contexte d’origine.

| Chemin | Les quatre étapes |
| --- | --- |
| Le corps | Encre 356 → Pages ouvertes → Crier sur tous les toits. → Encre 723 |
| La matière | Abstrait 682 → Sur la palette → Abstrait 914 → Abstrait 532 |
| La mémoire | La main → À l’atelier → Une affiche, 2017 → Autour des œuvres |

Les compositions alternent texte et grandes images sur ordinateur, puis suivent une seule colonne sur téléphone. La peinture panoramique 532 termine La matière sur fond noir. Chaque étape conserve les proportions de son image. Le repère de lecture indique la position et permet de passer à l’étape précédente ou suivante ; en fin de chemin, d’autres traversées sont proposées.

L’index commun et le journal donnent accès aux trois chemins. « Suivre la matière » rejoint l’étape correspondante depuis les grandes peintures : Abstrait 682 dans l’accueil (`#matiere-1`), Abstrait 914 dans le journal (`#matiere-3`) et Abstrait 532 dans Matières (`#matiere-4`). Les liens directs, le retour du navigateur, les préférences FR/EN et le mouvement réduit sont pris en charge. Sans JavaScript, les trois chemins et leurs liens restent visibles dans le document.

## Le carnet du visiteur

`/carnet/` rassemble les peintures et encres que le visiteur choisit avec **Retenir l’œuvre**, depuis la visionneuse de l’accueil ou de la collection, les traversées et les propositions du carnet vide. **Votre carnet** figure dans l’index commun ; cette page est distincte des carnets de dessin de Camilo dans `/journal/carnets/`.

Le visiteur peut placer une œuvre en ouverture, inverser l’ordre, retirer une œuvre puis annuler le dernier retrait, ouvrir chaque image dans la collection et imprimer son carnet. L’accrochage tient compte des proportions, donne toute la largeur aux paysages et suit une colonne sur téléphone. Les commandes sont disponibles en FR/EN et respectent le mouvement réduit. L’impression conserve les images, titres et techniques, en retirant les commandes de navigation.

Seuls les identifiants des œuvres choisies et leur ordre sont enregistrés dans ce navigateur, sans compte ni envoi de la sélection au serveur. Le carnet accepte jusqu’à 50 œuvres et n’affiche que les peintures et encres publiées. Il n’est pas synchronisé entre appareils ; effacer les données du navigateur efface aussi la sélection. Si le stockage est refusé, un message précise que les choix restent disponibles sur la page en cours seulement. Une erreur de chargement du catalogue propose **Réessayer** sans effacer les choix.

La page porte `noindex,follow` pour éviter d’indexer cet espace personnel ; ce réglage ne constitue pas un contrôle d’accès. Sans JavaScript, les trois images de départ et leurs liens restent accessibles, avec une explication de la fonction de mémorisation.

## Contenus conservés

- `works.json` : 124 entrées, dont 29 peintures, 35 encres et 60 photographies d’atelier. Identifiants et métadonnées existants inchangés.
- `journal/archives.json` : 129 souvenirs — les 114 d’origine et les quinze feuilles de carnet photographiées le 13 septembre 2026 —, leurs variantes, descriptions françaises et anglaises et crédits connus.
- `journal/hors-cadre/media.json` : les 84 photographies personnelles de Hors cadre, avec leurs recadrages, descriptions et dimensions d’export. La photographie `hc-75` reste écartée.
- `journal/reserves/` : 73 fragments, affichés progressivement par lots de seize et filtrables par regard.
- Les textes personnels du journal, la présentation de Camilo, les photographies des caves créditées à David Zuber, l’hommage à Alban Reynard et l’affiche de La Tour Lombarde sont conservés.
- Les trois films du geste sont rejoints par le film d’espace intérieur. Les fichiers sources fournis ne sont pas modifiés.

Les valeurs inconnues du catalogue restent vides. Les œuvres ouvertes sont montrées dans leurs proportions complètes, avec accès au fichier original web. La collection propose les œuvres, peintures, encres, photos d’atelier et souvenirs par lots de dix-huit.

## Parcours de l’accueil

L’accueil alterne six temps, dans un défilement vertical natif :

1. `#entree` : le film d’espace intérieur remplit l’écran sans voile dégradé. Le nom se compose en noir et blanc au-dessus de l’image ; des ouvertures fines dans les lettres laissent le film les traverser. Au défilement, le « o » de Camilo s’agrandit jusqu’à devenir un passage, puis une coulure blanche ouvre sur les œuvres. Le bouton « Voir les œuvres » conduit directement à la sélection.
2. `#oeuvres` : cinq œuvres dans une composition plus calme, avec « Abstrait 996 » en premier, puis quatre peintures et encres.
3. `#geste` : le film original du geste à l’encre et la parole de Camilo relient les œuvres à leur fabrication.
4. `#memoire` : six fragments de mémoire, accompagnés des liens vers les chapitres correspondants. Les portes du journal sont intégrées à ce passage, sans seconde galerie des mêmes images.
5. `#about` : le portrait et la présentation de Camilo.
6. `#contact` : la conversation et les chemins pour poursuivre la visite.

L’en-tête fixe conserve le monogramme `cr.`, l’accès direct à la collection et l’index. Les visiteurs peuvent suivre le voyage ou rejoindre les œuvres à tout moment. L’ancien déplacement horizontal de la rivière d’œuvres est supprimé ; les œuvres se regardent dans le fil vertical de la page.

## Ce que la branche reprend de `main`

La fusion du 1er octobre 2026 rejoint les neuf commits publiés sur `main` entre le 10 et le 13 septembre. Le rendu d’Astra reste la référence ; les contenus de `main` y prennent place :

- **Hors cadre** (`journal/hors-cadre/`) : sixième chapitre du journal, avec ses compositions, ses deux films d’encre et ses cinq suites de peinture. La page reçoit l’en-tête, l’index, la signature `cr.`, la palette et les caractères du voyage.
- **Les quinze feuilles des cahiers** (`#feuilles` dans les carnets) : vingt pièces éparpillées dans une chambre sombre, avec les traitements de `main` (détail agrandi, saturation, retournement, négatif) ; chaque lien ouvre la feuille entière.
- **Le maillage** : chapitres numérotés sur six, accès rapide sous l’ouverture du journal, entrée 06 du sommaire, passages vers Hors cadre, échos entre chapitres, parcours « dans le rouge » de la matière, trois rapprochements avant les 73 fragments de la réserve. Les chapitres se suivent des carnets à Hors cadre, qui ouvre ensuite sur la collection.
- **Les médias** : 377 visuels réencodés depuis les originaux et le film du geste réencodé, aux mêmes dimensions.

Les titres et compositions que `main` avait réécrits pour sa version « rêverie » (petits titres, titres masqués, tailles d’images) ne sont pas repris : les blocs communs gardent le rendu d’Astra. Le détail figure dans `docs/DECISIONS.md`.

## Architecture

- `index.html` : entrée vidéo, œuvres, geste, mémoire et passages vers les chapitres, présentation et contact.
- `oeuvres/index.html` : collection complète, navigation et visionneuse.
- `traversees/index.html` : trois chemins de quatre étapes entre œuvres, carnets, film et souvenirs.
- `carnet/index.html` : accrochage personnel des peintures et encres retenues par le visiteur.
- `journal/` : sept pages reliées, avec leurs textes, images et films.
- `css/journey.css`, `journey-space.css`, `journey-site.css` : langage visuel commun et accueil.
- `css/journey-homepage.css` : séquence de l’accueil, scène d’entrée immersive, œuvres posées et souvenirs reliés aux chapitres.
- `css/hero-immersion.css` : scène du nom, passage au défilement, coulure blanche et présentation adaptée au mouvement réduit.
- `css/journey-journal.css`, `journey-catalogue.css` : compositions des chapitres, collection et visionneuses.
- `css/traversees.css`, `css/traverse-links.css` : compositions des traversées et passages depuis les grandes peintures et le journal.
- `css/carnet.css`, `css/carnet-controls.css` : carnet du visiteur, impression et commandes de mémorisation partagées.
- `js/chromatic.js` : champs de couleur WebGL, palettes et variations entre chapitres ; fond CSS de repli.
- `js/journey-home.js`, `journey-scroll.js` : transformations liées au défilement natif.
- `js/hero-immersion.js` : composition du nom sur un calque transparent, passage par le « o » et liaison du premier écran au défilement.
- `js/journey-nav.js` : index partagé des onze pages.
- `js/traversees.js` : choix du chemin, repère de lecture, étapes et historique des traversées.
- `js/carnet.js`, `js/carnet-page.js` : choix locaux, ordre, accrochage, retrait réversible et impression du carnet.
- `js/collection.js` : filtres, progression, visionneuse, zoom, glissement, historique et liens directs.
- `js/journey-preferences.js` : langue et mouvement de la collection ; l’accueil et le journal partagent les mêmes préférences.
- `js/journal.js`, `reserve.js`, `viewer-motion.js` : interactions des souvenirs et de la réserve.
- `js/films.js` : lecture silencieuse des films du geste, mise en pause hors écran et derrière une fenêtre ouverte.
- `css/motion.css`, `js/drop.js` : transitions en gouttes entre les pages et à l’ouverture des panneaux ; `js/drop.js` est chargé sans `defer` dans l’en-tête de chaque page.
- `js/motion.js` : réponses tactiles et entrées des fragments.
- `css/privacy-drop.css`, `js/privacy-drop.js` : la goutte qui dit ce que le site garde, à la première page de la visite, et la mise en page de `/confidentialite/`.
- `<svg class="svg-defs">`, en tête de chaque page : les seize icônes au trait du site, identiques sur les dix pages. Aucune flèche ni aucun symbole n’est écrit comme caractère.
- `journal/hors-cadre/index.html`, `css/art-digital.css`, `js/art-digital.js` : Hors cadre, ses films d’encre et ses suites de peinture. `selection.json` et `media.json` tracent les choix éditoriaux et les exports.
- `css/journey-journal.css`, fin de feuille : feuilles des cahiers, passages vers Hors cadre, échos, accès rapide, parcours dans le rouge et rapprochements.

Les anciennes feuilles de composition restent dans le dépôt pour l’historique, comme `css/reverie.css`, `css/intensity.css`, `css/accrochages.css` et `js/app.js` venus de `main`. Les pages actives utilisent les nouvelles compositions ; elles n’affichent plus les décors kraft/ciel. Les parcours `tools/verify-hors-cadre.mjs` et `tools/verify-reverie.mjs` décrivent la version de `main` et ne valident plus ce rendu.

## Partage et icônes

Chaque page déclare comme image de partage l’œuvre ou la photographie qui la représente, en WebP, avec ses dimensions réelles et une description en français et en anglais, reprise dans ses données structurées ; `tools/validate-publication.mjs` le vérifie dans `dist/`. Les cartes JPEG de 1200 × 630 pixels du 1er octobre ont été retirées le 15 novembre 2026 (voir `docs/DECISIONS.md`).

Le favicon reprend le monogramme `cr.` de l’en-tête, tracé depuis `fonts/dm-sans-400.woff2` avec le même interlettrage : `favicon.svg` (inversé en mode sombre), `favicon.ico` (16, 32 et 48 pixels) et `apple-touch-icon.png` (180 pixels). `tools/generate-icons.py` les régénère (fontTools, brotli et ImageMagick du poste).

Une application peut garder l’ancien aperçu d’une adresse déjà partagée pendant un temps ; les nouveaux partages lisent les nouvelles balises.

## Navigation et mouvement

L’index, les liens entre chapitres et les retours vers la collection permettent une lecture libre. Les adresses `?collection=paintings#gallery`, `?collection=encres#gallery`, `?collection=shooting#gallery` et `?collection=memories#gallery` sélectionnent la collection. Les œuvres et souvenirs ont des liens directs. Les anciens liens de l’accueil restent pris en charge : `#mouvement` rejoint désormais l’entrée vidéo, `#gallery` les œuvres, `#journal` et `#hors-cadre` la mémoire, `#seuil` le contact. La réserve conserve `?regard=atelier#inventaire`.

Les préférences FR/EN et de mouvement sont mémorisées localement (`cr-language`, `cr-motion`) quand le visiteur les change, jamais au chargement. Avec « Ne rien garder », elles ne vivent que dans l’onglet (stockage de session). La réponse au message de confidentialité est gardée dans `cr-notice`. Le réglage système de réduction des animations est prioritaire.

Chaque page s’ouvre dans une goutte née au point du clic et se referme vers lui au retour ; l’index, les visionneuses et la collection de l’accueil font de même depuis leur bouton. Pour passer ce point d’une page à l’autre, `js/drop.js` écrit au départ une seule clé de session, `cr-drop` (position relative du geste, heure, sens), et la supprime à l’arrivée ; le point d’ouverture d’une page reste ensuite attaché à son entrée d’historique. Sans API Navigation (Safari 18.2 à 26.1), il est gardé dans une seconde clé de session, `cr-drop-pages` (adresse et point de chaque page, douze pages au plus), et le sens d’un retour ou d’une avance suit l’ordre des chapitres, comme pour un lien. En mouvement réduit, un fondu de 180 ms remplace la goutte. Détails dans `docs/DECISIONS.md`. Les champs liquides se stabilisent au repos et s’arrêtent hors écran, dans un onglet masqué ou derrière une fenêtre. Le défilement reste natif.

L’entrée reste temporairement ancrée à l’écran pendant le passage à travers le nom ; avancer ou remonter dans la page fait évoluer la même composition. Le monogramme `cr.`, les commandes du film et l’accès aux œuvres restent disponibles. Le nom dessiné sur canvas complète un véritable titre `h1`, conservé pour l’accessibilité et comme repli si le rendu n’est pas disponible. Le calque transparent révèle la vidéo existante sans second lecteur ni second décodage. En mouvement réduit, l’entrée occupe un seul écran et la transformation liée au défilement disparaît. Ce travail concerne uniquement l’entrée de l’accueil : ordre des sections, catalogue et photographies de souvenirs restent inchangés.

Les films se lancent sans son lorsqu’ils entrent dans l’écran. Le film d’espace intérieur occupe tout le fond du premier écran et démarre à l’arrivée : un clic sur la vidéo ou sa commande permet de le mettre en pause et de le relancer. Une pause volontaire est conservée pendant la visite, même après un aller-retour dans la page. En mouvement réduit ou économie de données, la lecture attend un geste volontaire.

L’ouverture de l’index met les films en pause, y compris ceux des carnets ; sa fermeture reprend seulement une lecture qui reste autorisée par la visibilité et les préférences du visiteur. Une pause volontaire reste respectée. L’affiche du film d’accueil est préchargée pour le premier écran ; les fichiers vidéo sont affectés à la demande.

La vidéo d’entrée dispose de deux fichiers adaptés à l’écran : `videos/espace-interieur-desktop.mp4` (740 × 1000 pixels, 3 800 047 octets) et `videos/espace-interieur-mobile.mp4` (540 × 730 pixels, 1 848 689 octets). La source est affectée à la première lecture. Ces versions conservent les 313 images à 24 images par seconde, les 13,041667 secondes et la piste audio du fichier fourni ; le lecteur impose le silence. Les originaux restent inchangés.

Les commandes de contact ouvrent un courrier avec la référence sans l’envoyer. Les liens des images et des chapitres restent utilisables sans JavaScript ; les fonds CSS remplacent WebGL si nécessaire.

## Contrôles locaux

```sh
node tools/validate-portfolio.mjs
node tools/validate-journal.mjs
node tools/validate-publication.mjs
node --check js/chromatic.js
node --check js/collection.js
node --check js/journey-home.js
node --check js/hero-immersion.js
node --check js/journey-nav.js
node --check js/journey-scroll.js
node --check js/journey-preferences.js
node --check js/films.js
node --check js/motion.js
node --check js/drop.js
node --check js/art-digital.js
node --check js/traversees.js
node --check js/carnet.js
node --check js/carnet-page.js
git diff --check
```

Après toute modification d’un fichier CSS ou JS : `node tools/version-assets.mjs --write`. Il remplace le `?v=` de chaque référence des dix pages par l’empreinte du contenu du fichier (10 premiers caractères du SHA-256) ; sans `--write`, il montre seulement ce qu’il changerait. `_headers` sert ces fichiers un an en cache : sans nouvelle empreinte, les visiteurs garderaient l’ancien. `tools/validate-journal.mjs` échoue sur une référence sans version ou dont l’empreinte ne correspond plus au fichier.

Les validateurs contrôlent les inventaires, ressources, identifiants et liens locaux. Les interactions et le rendu doivent également être examinés dans un navigateur. Les essais réellement exécutés et leurs limites figurent dans `docs/VERIFICATION.md` ; les choix de conception dans `docs/DECISIONS.md`.

Consulter `works.README.md` pour enrichir le catalogue. `RAPPORT-PORTFOLIO-2026.md` documente une version antérieure.

## Préparation de la publication

Les dix pages disposent de titres et descriptions propres en français et en anglais, d’une URL canonique, de métadonnées Open Graph et Twitter et de données structurées fondées sur les informations existantes. Les images de partage proviennent des sources du site : Abstrait 682 pour l’accueil, photographie créditée à David Zuber pour les Caves. Le français reste la langue du HTML initial ; la bascule de langue actualise aussi le titre et les métadonnées dans le navigateur. Le sitemap contient neuf pages ; le carnet personnel porte `noindex,follow` et n’y figure pas, pas plus que l’outil de sélection.

Le paquet public se prépare avec Node 24, sans publier le site :

```sh
node tools/prepare-public-site.mjs
node tools/validate-publication.mjs dist
```

`tools/prepare-public-site.mjs` reconstruit `dist/` à partir des dix pages actives, de leurs feuilles et scripts, des inventaires et des médias. Les originaux sont copiés sans transformation. Une liste explicite de fichiers autorisés écarte notamment `selection/`, les outils, la documentation, `v01/`, `.curation/` et Git. Le dossier généré est ignoré par Git ; les modifications se font dans les sources, puis le paquet est recréé.

`netlify.toml` déclare Node 24, cette commande de préparation et `dist` comme dossier public. `_headers` prévoit la revalidation des pages et inventaires, y compris les routes imbriquées du journal, un cache d’un an sans revalidation pour les feuilles et scripts (chaque référence porte l’empreinte `?v=` de son contenu), et un cache long pour les médias et polices. Le carnet reçoit aussi une directive HTTP `noindex`.

Les sources de `portfolio-valide-2026-11-15` sont fusionnées dans `main` avec le travail déjà en ligne (Hors cadre, confidentialité, transitions). La construction du paquet n’effectue ni envoi ni déploiement. Les aperçus des plateformes de partage, l’indexation et les en-têtes servis par l’hébergeur restent à vérifier après une publication autorisée.

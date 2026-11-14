## Paroles de Camilo — Vérification des fragments

- Accueil, Matières et Traces parcourus en français et en anglais à 390 et 1440 pixels dans Chromium, avec mouvement réduit : aucune erreur JavaScript, aucun débordement horizontal et aucun texte ajouté hors écran. Le retour au français restaure les textes. Captures de l’ouverture de Matières et de la pause critique inspectées sur les deux formats.
- Relecture éditoriale : fidélité au témoignage, critique formulée comme un regard personnel, chronologie actualisée et absence d’association avec une exposition nommée. Les deux anciennes formules et l’ancien paragraphe introductif sont retirés des pages actives.
- `node tools/prepare-public-site.mjs`, `node tools/validate-journal.mjs` et `git diff --check` passent. Dix pages, 1382 références locales, 205 ressources d’en-tête et 758 fichiers dans le paquet ; la nouvelle feuille `artist-words.css` est incluse automatiquement. Les compositions d’œuvres et les données du catalogue restent inchangées.
- Limite : formats simulés dans Chromium ; aucun déploiement public effectué.

## 15 novembre 2026 — Finition technique et préparation publique

- Source : `node tools/validate-portfolio.mjs`, `node tools/validate-journal.mjs`, `node tools/validate-publication.mjs` et les contrôles de syntaxe de `js/journey-home.js` et `js/films.js` passent. Dix pages, 1381 références locales, 501 sources responsive et neuf URL dans le sitemap. Le contrôle de publication vérifie titres et descriptions FR/EN, canoniques, règles d’indexation, données structurées, dimensions des images de partage dans les fichiers et 204 ressources locales d’en-tête.
- Chromium, largeur mobile simulée de 390 pixels et mouvement réduit : les dix routes ont été parcourues sans erreur JavaScript, image cassée ni débordement horizontal. Titres, descriptions, langue Open Graph et nom accessible du logo vérifiés en français, en anglais puis après retour au français sur les dix pages.
- Lecture normale sur mobile : l’accueil charge son fichier vidéo mobile de 1 848 689 octets ; le film du geste hors écran ne se télécharge pas automatiquement. L’index met le film d’accueil en pause et rend le focus à sa commande à la fermeture. Dans les carnets, un film visible en lecture automatique s’arrête à l’ouverture de l’index et reprend à sa fermeture ; une pause choisie par le visiteur reste conservée.
- Économie de données simulée : aucune requête `.mp4` ni lecture automatique sur l’accueil et les carnets avant une action volontaire. Ces constats portent sur les requêtes et comportements observés ; ils ne constituent pas une mesure de vitesse sur réseau mobile réel.
- Liens externes : réponses HTTP 200 obtenues pour OSOM et Instagram. Le lien de courrier existant vers `camrivera@protonmail.com` a été vérifié ; aucun message n’a été envoyé.
- Livrable : les dix routes de `dist/` répondent en HTTP 200 et s’ouvrent dans Chromium mobile sans erreur JavaScript, ressource manquante ni débordement. Les chemins de sélection, outils, documentation, prototype et script de sélection répondent en HTTP 404 dans ce paquet. La construction intègre désormais le validateur de publication sur les fichiers effectivement copiés.
- Limites : Chromium et formats simulés, sans appareil physique, sans score Lighthouse ni mesure de performance sur réseau réel. Aucun déploiement ; les aperçus sur les plateformes de partage, l’indexation et les en-têtes réellement servis en production ne sont pas encore vérifiés.

## 14 novembre 2026 — Carnet du visiteur

- Contrôles de source exécutés : syntaxe de `js/carnet.js` et `js/carnet-page.js`, validateurs portfolio et journal. Dix pages reliées, 1380 références locales, 501 sources responsive ; les 115 entrées et les 24 peintures et 26 encres publiées restent cohérentes. Les contrôles du journal vérifient notamment les commandes de mémorisation, leurs œuvres admissibles, les scripts du carnet et les accès sans JavaScript.
- Relecture de l’implémentation : stockage limité aux identifiants ordonnés, message de repli quand le navigateur refuse l’écriture, filtrage des peintures et encres publiées lors de l’affichage, retrait réversible, impression et reprise après erreur de chargement du catalogue. Cette relecture ne remplace pas les essais d’interaction dans le navigateur.

- Parcours navigateur vérifié dans des contextes isolés : retenir depuis la visionneuse et une traversée, retrouver les choix dans le carnet et dans la visionneuse de l’accueil ; ouverture du carnet depuis le menu de l’œuvre. Le premier ajout donne le focus au titre de l’œuvre ; choix d’ouverture, inversion, retrait et annulation conservent l’ordre attendu.
- Rechargement et synchronisation entre deux onglets vérifiés. Bascule FR/EN appliquée aux commandes et au carnet. Aucun débordement horizontal à 320, 390, 768 et 1440 pixels ; captures de l’état vide, de l’accrochage et de la visionneuse sur téléphone inspectées. Zoom et navigation précédente/suivante vérifiés au clavier et au pointeur ; les œuvres retirées et photographies d’atelier n’affichent pas la commande de carnet.
- Échec réseau simulé : les choix restent stockés, puis le bouton Réessayer recharge le carnet. Après chargement d’un catalogue valide, les références retirées ou inconnues sont écartées. Stockage refusé simulé : avertissement visible, choix limités à la page courante. Sans JavaScript, les trois images de départ et les liens restent accessibles et les commandes inactives sont masquées.
- Média d’impression contrôlé : commandes masquées et œuvres protégées des coupures internes ; aucun travail d’impression envoyé. Les vérifications restent limitées à Chromium et aux formats mobiles simulés, sans appareil physique ni nouvelle publication.

## 14 novembre 2026 — Trois traversées

- Contrôles de source exécutés : `node tools/validate-journal.mjs` et `node --check js/traversees.js` passent. Le validateur compte neuf pages reliées sans script, 1329 références locales, 21 liens de compositions vers des œuvres publiées et trois traversées de douze étapes au total.
- Les contrôles des traversées couvrent les identifiants des chemins et des étapes, leur ordre, les choix de navigation, les destinations, les œuvres conservées et la présence des étapes dans le HTML sans masquage initial. Les liens de retour vers les archives et le film utilisent leurs ancres existantes.
- Relecture des points d’entrée : Abstrait 682 dans l’accueil rejoint `#matiere-1`, Abstrait 914 à la fin du journal rejoint `#matiere-3`, Abstrait 532 dans Matières rejoint `#matiere-4`. L’index commun et l’invitation du journal donnent accès aux trois chemins.

- Contrôles dans Chromium : trois parcours mesurés à 320, 390, 768 et 1440 pixels, aucun débordement horizontal ni erreur JavaScript. Les douze images ont été chargées et décodées. Captures d’ouverture desktop/mobile, première peinture mobile et peinture panoramique desktop inspectées.
- Navigation vérifiée : étapes successives, passage au parcours suivant, choix alternatif avec focus sur son titre, retour navigateur à l’étape précédente, liens des trois peintures vers leurs étapes 1, 3 et 4. Une œuvre s’ouvre dans la galerie, une page de carnet dans sa visionneuse, et le lien du film rejoint sa section existante.
- Bascule FR/EN, index commun et préférence système de mouvement réduit vérifiés. Dans un contexte sans JavaScript, les trois parcours et leurs douze étapes restent visibles, les ancres fonctionnent et la barre interactive reste masquée.
- Les deux validateurs, la syntaxe JavaScript et `git diff --check` passent. Empreintes inchangées pour les quatre fichiers de la galerie validée et la page des Caves. Limite : écrans simulés dans Chromium, sans essai sur téléphone physique ni publication distante.

## 14 novembre 2026 — Remplacement de la peinture d’accueil par Abstrait 682

Source, lien complet, légende et libellés vérifiés pour Abstrait 682. Captures à 1440 × 1000 et 390 × 844 inspectées ; original 1200 pixels chargé dans les deux cas, aucun débordement horizontal. Les validateurs portfolio et journal et `git diff --check` passent. Empreintes des quatre fichiers de galerie et des pages Journal, Matières, Caves identiques avant/après cette correction.

## 14 novembre 2026 — Grandes peintures et retrait des fragments des Caves

- Caves : page vérifiée identique octet pour octet à HEAD ; aucun lien, script ou style de fragments restant dans cette page. Capture mobile inspectée. Toutes les règles ajoutées propres aux Caves ont été supprimées des feuilles partagées.
- Inspection visuelle des trois nouvelles compositions à 1440 × 1000 et 390 × 844. Quinze combinaisons mesurées : accueil, fin du journal, Matières, chacune à 320, 390, 768, 1440 et 1920 pixels. Images chargées, largeur entière, aucune erreur JavaScript ni débordement horizontal.
- Chargement responsive vérifié : variantes 800 pixels sur mobile pour 675 et 914 ; original 1200 pixels pour le panoramique 532. Les trois cadrages montrent la source conservée, sans modification ni génération d’image.
- Ouverture au clavier des trois œuvres vérifiée dans la collection : Abstrait 675, Abstrait 914, Abstrait 532. Contour de focus visible de 3 pixels. Titre de fin du journal traduit en anglais sans débordement, puis retour au français.
- Les validateurs portfolio et journal passent, avec 16 compositions rattachées à leurs sources publiées. `git diff --check` passe. Empreintes SHA-256 des quatre fichiers de la galerie validée identiques avant/après cette passe.
- Limites : vérifications dans Chromium avec dimensions mobiles simulées ; pas de téléphone physique ni de nouvelle publication.

## 14 novembre 2026 — Fragments des œuvres dans le parcours

- Inspection visuelle des sept pages modifiées dans Chromium, à 1440 × 1000 et 390 × 844. Les quatorze fragments ont aussi été chargés et mesurés à 320, 768 et 1440 pixels ; aucun débordement horizontal, aucune image manquante, aucune erreur JavaScript pendant ce parcours. Les liens derrière les photographies restent accessibles depuis leurs parties visibles, y compris le ruban des Traces à 320 pixels après défilement.
- Ajustements issus des captures : fond opaque sous les titres inversés ; suppression des champs concurrents dans les seules ouvertures concernées ; suppression du défilement horizontal interne du contact ; ouverture des Caves raccourcie sur mobile.
- Navigation réelle depuis Encre 954 au pointeur et Abstrait 978 au clavier : œuvres correspondantes ouvertes dans la visionneuse, collections Encres et Peintures correctes, compteurs 26 et 24. Focus visible testé sur le fragment du contact : contour de 3 pixels, découpe retirée, fragment au premier plan et aucun déplacement horizontal de la page.
- Mouvement : dérive observée en mode normal ; aucune translation dans les 42 instances parcourues avec préférence système réduite. Le bouton du site supprime aussi l’offset ; le dialogue de navigation gèle le mouvement. Libellé anglais vérifié, retour au français effectué.
- Vérifications source : `node --check js/art-fragments.js`, les deux validateurs du portfolio et du journal, et `git diff --check` passent. Les 14 liens sont rattachés à une œuvre publiée, à son original ou à une variante existante fidèle ; noms accessibles et absence d’ancres imbriquées vérifiés. Le nouveau contrôle de sources a également rejeté 11 cas volontairement invalides pendant sa revue.
- Galerie validée conservée : empreintes identiques avant/après pour `oeuvres/index.html`, `css/journey-catalogue.css`, `js/collection.js` et `works.json`. Aucun média source modifié.
- Limite : formats mobiles simulés dans Chromium ; pas d’essai sur téléphone physique, Safari ou Firefox. Aucune publication distante.

## 14 novembre 2026 — Sélection appliquée et galeries repensées

Le serveur local démarré par Camilo rend maintenant possible la vérification dans Chromium. Les limites d’aperçu mentionnées dans la première étape ci-dessous sont levées pour cette passe.

- Sélection confirmée lue dans `.curation/selection.json` : retraits de 200, 667, 706, 265, 243 ; aucune étoile. Les cinq entrées portent `published:false`, les 115 entrées et tous les originaux sont conservés. Affichage : 24 peintures et 26 encres.
- Vérification visuelle des captures desktop 1440×1000 et mobile 390×844, puis des commandes de la visionneuse mobile. Mesures des deux vues à 320, 390, 768, 1024 et 1440 pixels : aucun débordement horizontal. Accrochage mobile sur une colonne ; vue d’ensemble sur deux colonnes.
- Interactions vérifiées dans le navigateur : filtres, ouverture des 24 peintures, compteurs, absence des cinq retraits, ordre de la visionneuse, langue FR/EN et compteurs conservés, vue mémorisée au rechargement, zoom, flèches, Échap, retour navigateur, retour du focus et déverrouillage du défilement.
- Lien direct vers Abstrait 200 : message d’indisponibilité, aucune source image chargée. Erreur réseau simulée sur Abstrait 996 : message, bouton Réessayer, image récupérée après rétablissement.
- Geste tactile simulé par événements pointerdown/pointerup : une seule navigation, pas de zoom accidentel ; aucun changement d’œuvre en mode zoom. Préférence mouvement réduit : zéro animation active et zéro copie de transition.
- Menu secondaire : reste dans l’écran à 600 pixels ; premier Échap referme le menu, second Échap referme l’image. Menu des archives refermé après sélection. Visionneuse de l’accueil vérifiée sur Abstrait 996 avec transitions partagées et commandes compactes.
- Contrôles de source : validateurs portfolio et journal, `node --check js/collection.js`, `git diff --check`. Les références statiques des œuvres retirées sont interdites par le validateur. Aucun média original modifié, aucune publication distante.
- Limite : essais dans Chromium avec tailles et événements tactiles simulés ; aucun essai sur appareil iOS/Android physique.

## 14 novembre 2026 — Planche de sélection des œuvres

- Ajout isolé de `/selection/` : 29 peintures, 26 encres, choix exclusifs Retirer / En avant, filtres, recherche, deux tailles, dialogue d’inspection, annulation, récapitulatif et export JSON.
- Contrôles exécutés : syntaxe JavaScript (source et fichier autonome), compilation Python, identifiants HTML uniques et correspondance avec les sélecteurs JS, ressources locales existantes, 55 œuvres intégrées, 165 images intégrées sans transformation dans le fichier autonome, absence de ressources externes nécessaires dans ce fichier, validateurs portfolio et journal, `git diff --check`.
- Serveur : vérifications directes de la validation des choix, slugs permis, conflits et doublons, stockage atomique, contrôle Host/Origin et refus d’accès aux fichiers cachés. Le démarrage réseau a été refusé par le sandbox ; aucune vérification HTTP réelle effectuée.
- Revue indépendante du code : corrigé la confirmation/export sans serveur, les liens directs vers les index, le retour du focus quand un filtre devient vide, le retour au début après changement de catégorie et la conservation des choix locaux non synchronisés après une requête plus ancienne.
- Limite : l’ouverture de fichiers locaux est interdite par la politique du navigateur d’aperçu. Aucune capture ni validation visuelle desktop/mobile et aucun test d’interaction dans un navigateur n’ont pu être réalisés. Les adaptations responsive et les commandes doivent encore être examinées dans le navigateur de Camilo.
- Catalogue, accueil, transitions existantes et originaux inchangés. Aucune publication, suppression ou sélection faite à la place de Camilo.
- Pour poursuivre : récupérer `camilo-rivera-selection.json` exporté par Camilo, ou lire `.curation/selection.json` s’il a lancé le serveur local. Construire le nouvel accrochage à partir des choix confirmés.

# Vérification de la refonte

## 1er octobre 2026 — Raccord plus court après le O

Le passage immobilisé occupe désormais 160svh sur ordinateur et 155svh sur mobile, au lieu de 210svh et 195svh. L’ouverture du O suit la hauteur réelle de la scène ; la section peut donc commencer à sortir pendant la fin de son agrandissement. La coulure est déclenchée plus tôt et limitée à 40 % de la scène, pour ne pas couvrir tout l’écran avant l’arrivée des œuvres. L’espace avant le titre et la première peinture est resserré.

Contrôles exécutés dans le navigateur intégré :

- À 1219 × 998, après environ 0,68 écran de défilement, le sommet des œuvres est à 918 pixels et son titre à 982 pixels : la section entre déjà à la fin du passage. À 0,90 écran, le titre et le début de la peinture sont visibles, tandis que le film reste présent au-dessus de la coulure. Aller-retour dans la transition relu visuellement.
- À 390 × 844, après environ 0,72 écran, les œuvres commencent à 701 pixels et leur titre à 801 pixels. Aucun débordement horizontal. L’accès direct aux œuvres les place à 70 pixels sous le haut de la fenêtre ; le film est alors arrêté hors écran.
- Le réglage réduit conserve une entrée et une scène de 844 pixels, sans longueur supplémentaire. Le mouvement normal est rétabli et l’aperçu laissé à l’entrée.
- `node --check js/hero-immersion.js` et `git diff --check` passent. Les deux validateurs passent également : 115 entrées, 114 archives, 8 pages, 1101 références locales et aucune ancre manquante.

Limites : contrôles sur fenêtres simulées, sans appareil physique ni nouvelle vérification séparée Safari/Firefox. Aucun envoi distant, fusion ou déploiement.

## 1er octobre 2026 — Le nom devient le passage

Cette passe remplace le voile du héros par une composition noire et blanche du nom devant le film, puis par une traversée du « o » au défilement. Le reste du parcours et les fichiers médias sont inchangés.

- Entrée relue dans le navigateur intégré à 320 × 568, 390 × 844, 763 × 998, 844 × 390 et 1440 × 1000. Un contrôle supplémentaire à 1024 × 768 confirme que le nom et les commandes tiennent aussi dans la hauteur disponible. Les boîtes des trois parties du nom restent dans la largeur de l’écran et aucun débordement horizontal n’a été observé. Les commandes restent dans l’écran, y compris en paysage. Français relu sur téléphone et anglais sur petit écran et ordinateur.
- Passage natif observé à plusieurs positions : nom entier à l’entrée, autres lettres écartées, « o » agrandi à environ 41 % de progression, puis film traversé par la coulure blanche lors de la sortie. Le défilement au clavier a aussi été exécuté. Les rubans s’effacent tôt et ne coupent pas le « o » pendant son agrandissement.
- Le lien « Voir les œuvres » rejoint la sélection sous l’en-tête. Une correction réserve la hauteur du passage dès le début du document : après rechargement à `#oeuvres`, la mesure reste identique avant/après (`scrollY: 1576`, sommet de section à environ 70 pixels sur une fenêtre de 390 × 844).
- Lecture silencieuse observée avec le fichier ordinateur et sur téléphone ; pause volontaire par la commande et sur la surface du film, reprise, arrêt hors écran et arrêt à l’ouverture de l’index vérifiés. Le canvas utilise le film déjà présent, sans nouveau lecteur ni nouveau fichier vidéo.
- Mouvement réduit choisi dans le site puis rechargement : entrée de 844 pixels dans une fenêtre de 844 pixels de haut, scène en position relative, vidéo arrêtée sans source affectée, nom composé fixe. Lecture volontaire ensuite possible. Le réglage normal et le français sont rétablis après les essais.
- Aucun avertissement ni erreur dans les journaux consultés. `node --check js/hero-immersion.js`, `node --check js/journey-home.js` et `git diff --check` terminent avec le code de sortie 0.

Sorties des deux validateurs :

```text
OK — 115 entrées, 230 variantes, aucun lien local manquant sur 8 pages.
OK — 29 peintures, 26 encres, 60 photographies.
OK — navigation complète, ancres historiques, identifiants, polices, dimensions et références des œuvres.
OK — 403 sources responsive, couverture et catalogue accessibles sans script.
OK — 8 pages reliées sans script, 1101 références locales, aucune ancre manquante.
OK — 114 archives utilisées, 333 images et variantes, descriptions FR et EN, 73 fragments et filtres déclarés.
OK — crédits des caves, hommage, affiche de 2017, deux films des carnets et vidéos configurées à la demande.
OK — ressources du voyage, références photo/souvenir/œuvre et absence des anciennes feuilles de présentation.
```

Limites : fenêtres simulées, aucun téléphone physique ni mesure de fluidité sur appareil peu puissant. Pas d’essai séparé Safari/Firefox, de panne canvas forcée, de navigation sans script ni de nouvel audit d’accessibilité automatique dans cette passe. La préférence système et l’économie de données n’ont pas été simulées ; le réglage de mouvement du site a été utilisé. Aucune compilation ni commande de lint n’est déclarée dans ce site statique sans `package.json`. Aucun envoi distant, fusion ou déploiement.

## 1er octobre 2026 — Nouveau rythme de la page d’accueil

L’accueil suit désormais six sections : film d’entrée, œuvres, geste, mémoire et chemins du journal, présentation, contact. Les essais ci-dessous concernent cette nouvelle organisation ; les comptes rendus suivants restent l’historique des versions antérieures.

- Rendu examiné dans le navigateur intégré à 320 × 568, 390 × 844, 763 × 998 et 1440 × 1000. Les largeurs du document et des titres ont aussi été contrôlées à 844 × 390. Aucun débordement horizontal détecté. Français et anglais contrôlés à 320, 844 et 1440 pixels.
- Le lien « Voir les œuvres » rejoint la première sélection sous l’en-tête fixe. « Abstrait 996 » ouvre sa visionneuse et retrouve le focus après fermeture. La photographie « La main » s’agrandit toujours ; son lien adjacent ouvre réellement le chapitre des traces.
- Les six fragments de mémoire ont chacun leur lien de chapitre. Les cinq identifiants de souvenirs et les six identifiants d’œuvres déjà présents dans l’accueil sont conservés ; le fragment « Le rouge revient » est ajouté à la composition.
- Lecture réelle du film d’entrée observée avec la version mobile à 390 pixels et la version ordinateur à 1440 pixels, sans son. Pause explicite, retour à l’entrée sans reprise intempestive, reprise volontaire et arrêt hors écran vérifiés. Le film du geste est ensuite observé en lecture tandis que celui du héros reste arrêté.
- Réduction des mouvements par le bouton du site, puis rechargement : héros arrêté et aucune source vidéo affectée. Lecture volontaire ensuite possible. Retour au mouvement normal et au français effectué à la fin des essais.
- Voile de contraste ajouté derrière le nom après inspection : les détails du film rendaient initialement les caractères inversés difficiles à lire. Nom et commandes relus sur petit écran et ordinateur. Les commandes du film mesurent au moins 44 pixels de haut à 320 pixels.
- Aucun message d’erreur ou avertissement dans les journaux consultés. `node --check js/journey-home.js` et `git diff --check` terminent avec le code de sortie 0.

Les deux nouveaux fichiers du héros ont été inspectés : 313 images, 24 images par seconde, 13,041667 secondes, H.264 yuv420p et index de lecture en tête. La piste AAC est identique à celle du fichier fourni. La version ordinateur pèse 3 800 047 octets (740 × 1000), la version mobile 1 848 689 octets (540 × 730). Le fichier source reste inchangé. Comparaison visuelle réalisée sur un photogramme à six secondes.

Sorties des validateurs après les modifications :

```text
OK — 115 entrées, 230 variantes, aucun lien local manquant sur 8 pages.
OK — 29 peintures, 26 encres, 60 photographies.
OK — navigation complète, ancres historiques, identifiants, polices, dimensions et références des œuvres.
OK — 403 sources responsive, couverture et catalogue accessibles sans script.
OK — 8 pages reliées sans script, 1099 références locales, aucune ancre manquante.
OK — 114 archives utilisées, 333 images et variantes, descriptions FR et EN, 73 fragments et filtres déclarés.
OK — crédits des caves, hommage, affiche de 2017, deux films des carnets et vidéos configurées à la demande.
OK — ressources du voyage, références photo/souvenir/œuvre et absence des anciennes feuilles de présentation.
```

Limites : dimensions simulées, sans appareil physique ni essai séparé dans Safari ou Firefox. Le mouvement réduit a été testé avec le réglage du site ; les préférences système, l’économie de données et les refus réseau n’ont pas été simulés pour cette passe. Aucun nouvel audit automatique d’accessibilité ni mesure de performance en réseau réel. Site statique sans `package.json` : aucune compilation, suite TypeScript ou commande de lint à exécuter. Aucun envoi distant, fusion ou déploiement.

## 1er octobre 2026 — Vidéo de fond de la section 03

Le film remplit la section sur toute sa largeur et au moins une hauteur d’écran. Lecture automatique silencieuse à partir de 20 % de section visible ; arrêt hors écran, onglet masqué ou fenêtre ouverte. La surface du film et le bouton visible partagent la commande pause/reprise. Une pause volontaire reste mémorisée pendant la visite. Mouvement réduit et économie de données attendent une lecture volontaire.

Contrôles exécutés dans le navigateur intégré : démarrage sans clic, silence initial, pause sur la vidéo, reprise au clavier et via le bouton, maintien de la pause après sortie/retour, arrêt hors écran et reprise automatique lorsque le visiteur n’avait pas mis en pause. Rendu examiné à 390 × 844, 763 × 998 et 1440 × 1000 ; la vidéo remplit le cadre et aucun débordement horizontal observé. Aucune erreur dans les journaux consultés. Les conditions système de réduction des animations et d’économie de données n’ont pas été simulées pour cette passe ; aucun appareil physique testé.

## 1er octobre 2026 — Site complet, espace intérieur

Contrôles exécutés localement sur `version-astra`, dans le navigateur intégré, à `http://127.0.0.1:8000/`. Cette passe concerne les huit pages du site complet. Les comptes rendus plus bas décrivent les versions antérieures.

- Les huit pages ont été chargées en français et en anglais à 320 × 568 et 1440 × 1000, soit 32 combinaisons. Aucun débordement horizontal du document, aucune boîte de titre hors écran et aucune image déjà chargée en erreur dans ces contrôles. Les premières vues et plusieurs scènes intérieures ont également été examinées à 390 × 844 et dans la fenêtre normale de l’aperçu.
- Contrastes et superposition des textes/photos corrigés dans les chambres du journal et l’ouverture de la collection. Les photos de couverture, carnets, matières, traces, réserve et les œuvres agrandies ont été relues visuellement.
- Collection : filtres peintures et souvenirs, lot suivant de 18 à 36, visionneuse, image suivante, zoom, fermeture Échap, retour du focus à la carte et lien direct vers `#fragment/la-main` exécutés. L’ancien lien d’accueil `?collection=paintings#gallery` ouvre bien 18 peintures sur 29 ; les deux fermetures successives rendent la page puis le focus au logo.
- Réserve : filtre atelier (15 sur 15), retour à tout (16 sur 73), progression (32 sur 73), ouverture d’une archive, zoom, image suivante et fermeture exécutés.
- Index partagé : ouverture sur mobile, huit liens présents, fermeture et navigation réelle vers l’accueil. Langue et mouvement réduit conservés entre journal et accueil ; le réglage réduit désactive la rivière horizontale liée au scroll.
- Les quatre films ont été chargés et leur lecture observée : progression du temps, fichiers valides, silence initial. Les deux films des carnets ont été lus sur grand écran ; les deux films de l’accueil ont été contrôlés à 390 pixels. Le film des carnets se met en pause à l’ouverture de l’index.
- Les cartes du catalogue utilisent maintenant les variantes 480/800/1200 pixels ; les visionneuses gardent le fichier entier. Les sources responsive ont été constatées dans le document chargé.
- Aucune erreur ou alerte JavaScript dans les journaux consultés pendant ces parcours. Syntaxe des onze scripts actifs et des deux validateurs contrôlée avec `node --check`. `git diff --check` sans erreur.

Sorties des validateurs :

```text
OK — 115 entrées, 230 variantes, aucun lien local manquant sur 8 pages.
OK — 29 peintures, 26 encres, 60 photographies.
OK — navigation complète, ancres historiques, identifiants, polices, dimensions et références des œuvres.
OK — 400 sources responsive, couverture et catalogue accessibles sans script.
OK — 8 pages reliées sans script, 1095 références locales, aucune ancre manquante.
OK — 114 archives utilisées, 333 images et variantes, descriptions FR et EN, 73 fragments et filtres déclarés.
OK — crédits des caves, hommage, affiche de 2017, deux films des carnets et vidéos configurées à la demande.
OK — ressources du voyage, références photo/souvenir/œuvre et absence des anciennes feuilles de présentation.
```

Limites : tailles de fenêtre simulées, sans téléphone physique ni validation Safari/Firefox séparée. Pas de mesure de performance sur réseau mobile réel, pas de test de partage vers une application externe. Le glissement tactile de la nouvelle collection reste à essayer sur appareil physique. La navigation sans JavaScript est contrôlée statiquement par les liens HTML, pas par une session de navigateur dédiée. Ce site statique ne dispose pas de compilation, TypeScript ou scripts npm. Aucun paquet installé, aucune fusion, aucun envoi et aucun déploiement.

## Historique — 10 septembre 2026

Contrôles exécutés le 10 septembre 2026 sur la branche `version-astra`, dans un navigateur Chromium local. Les formats mobiles ont été émulés avec événements tactiles.

## Texte brut de Camilo

Après le retour aux formulations brutes de Camilo, les titres et paragraphes de l’accueil, des matières et du premier film des carnets ont été vérifiés en français et anglais sur 320 × 568, 390 × 844, 844 × 390 et 1440 × 1000, soit 24 combinaisons. Aucun débordement horizontal ni texte dépassant l’écran, aucune erreur JavaScript. Les captures mobiles des trois passages ont été relues. Les paragraphes plus longs restent entiers et le titre d’accueil retrouve sa formulation antérieure.

Les validations du catalogue et du journal passent : 115 entrées, 7 pages, 663 références locales, aucune ancre manquante. La syntaxe de `js/app.js` et `git diff --check` passent également. La modification concerne les textes, leurs traductions et la suppression du fond ajouté au titre précédent ; les descriptions des films et leurs commandes sont conservées. Cette passe est locale, sans nouvel envoi sur GitHub.

## Transitions et interactions mobiles

- **Mouvement partagé** : onze contrôles ciblés passés. Pression envoyée comme événement tactile réel, réduction immédiate du bouton puis retour au repos, annulation par glissement, sélection rapide de plusieurs catégories, arrivée des fragments à l’approche de l’écran et filtre de réserve après un défilement de 1 600 pixels.
- **Visionneuses** : 27 contrôles ciblés passés sur les archives et la collection, sans erreur JavaScript. Suivi du doigt mesuré pendant le glissement, direction, rebond, annulation, deuxième doigt, zoom, changement de préférence système et locale, retour du focus et de la position de lecture. Les cas de toucher pendant fermeture, retour navigateur pendant fermeture et erreur réseau puis reprise sont également exécutés.
- **Navigation** : transitions entre documents réellement exécutées et mesurées pendant le mouvement. La découpe de la page suivante est animée ; le retour navigateur inverse le sens et retrouve la position de lecture. Avec le mouvement réduit, la transition est désactivée et la préférence reste active dans le chapitre suivant.
- **Petits écrans** : recontrôle sur 320 × 568, 390 × 844 et 844 × 390, en français et anglais. Les quatre centres des filtres de collection reçoivent le toucher. La barre de réserve mesure 88 pixels en portrait et 56 en paysage. Après filtrage, la première image revient vers y = 225 pixels en portrait et y = 234 en paysage. Aucun débordement horizontal. Le dernier filtre de réserve se rejoint en faisant défiler sa rangée.
- **Parcours existants** : les 17 contrôles de la collection et les 28 contrôles du journal ont été réexécutés. Quinze audits automatisés au total, sans anomalie ; les sept pages passent dans dix formats et deux langues, soit 140 combinaisons. Les films des carnets ont été réellement lus sur ordinateur et mobile ; pause, silence et interruption par la visionneuse passent.
- **Repli et repos** : les 73 fragments de réserve restent disponibles sans JavaScript. Aucune ressource extérieure ni animation permanente observée à l’accueil après stabilisation. Le réglage de mouvement réduit garde le filtrage immédiat, sans animation.
- **Réserve complète** : dix contrôles de parcours et deux audits supplémentaires passés après modification des filtres. Progression jusqu’aux 73 images, catégories, compteurs, anglais, adresses directes, clavier, fermeture et repli sans script ; aucune erreur JavaScript ni référence introuvable.

Les nouvelles feuilles et les nouveaux scripts sont inclus dans les sept pages. La syntaxe JavaScript et les références locales sont contrôlées ; aucune dépendance n’a été ajoutée.

```text
OK — 115 entrées, 230 variantes, aucun lien local manquant.
OK — 29 peintures, 26 encres, 60 photographies.
OK — ancres, identifiants, polices, dimensions et références des œuvres.
OK — 7 pages, 663 références locales, aucune ancre manquante.
OK — 114 archives utilisées, 333 images et variantes, descriptions FR et EN.
OK — crédits des caves, affiche de 2017, vidéos silencieuses sans source initiale.
```

Limites : essais dans Chromium avec émulation mobile, sans iPhone physique, Safari ni Firefox. Le contrôle de la fenêtre native n’a pas pu être effectué car le Mac est verrouillé. L’aperçu local est disponible sur le port 55329. L’envoi GitHub demandé auparavant reste suspendu conformément à la dernière instruction de Camilo.

Les sections ci-dessous documentent les passes précédentes.

## Réserve de 73 images et accrochages intenses

La dernière passe concerne le kraft et le ciel, les nouveaux collages, la réserve et la présentation plus chaotique demandée ensuite par Camilo. L’aperçu testé est local, sur le port 55329.

- **Contenu** : 73 nouvelles archives et 216 fichiers WebP, ajoutés aux 41 archives déjà présentes. Toutes les sources ont une entrée unique ; les fichiers originaux sont accessibles depuis l’agrandissement dans leur version web complète. Les fichiers fournis n’ont pas été modifiés.
- **Réserve** : 10 contrôles de parcours, deux audits automatisés sans anomalie. Les 73 images sont accessibles par progression ; chaque filtre retourne le nombre attendu. Catégorie dans l’adresse, rechargement, anglais, flèches du clavier, focus, retour à la position de lecture et adresse directe vers une image hors du premier lot ont été exécutés. Sans JavaScript, les 73 liens restent visibles.
- **Journal** : 28 contrôles de parcours, 12 audits automatisés sans anomalie, aucune erreur JavaScript. Les sept pages ont été examinées sur dix formats et dans les deux langues, soit 140 combinaisons. Aucun débordement horizontal ni titre tronqué détecté. Les audits des pages entières incluent les sections révélées sous le premier écran.
- **Collection** : nouvelle exécution des 17 contrôles, avec trois audits sans anomalie. Les filtres, le chargement progressif, les liens profonds, le retour arrière, le glissement tactile, le zoom et le repli réseau continuent de fonctionner après le changement de composition.
- **Accrochages** : 12 compositions examinées sur ordinateur et mobile, dont les carnets, les visages, les peintures, la collection et la réserve. Les captures d’ensemble des peintures ont été faites après leur décodage. Un échantillonnage des points de chaque lien, jusqu’aux seize premiers liens par composition, confirme que les images restent atteignables malgré les superpositions. Les légendes de la réserve sont au-dessus des images voisines.
- **Films** : la suite dédiée à l’accueil a terminé ses 23 contrôles et deux audits sans anomalie ; les deux films des carnets ont été relus dans la suite du journal après modification des accrochages, sur ordinateur et mobile. Lecture silencieuse, pause volontaire, arrêt hors écran et derrière la visionneuse vérifiés.
- **Mouvement** : toile d’accueil et ouverture du cadre du film mesurées à plusieurs positions de défilement sur ordinateur et mobile. Le réglage de réduction supprime ces transformations. Aucun fichier vidéo ni ressource externe demandé au chargement de l’accueil ; déplacement cumulé de mise en page observé à zéro dans les deux essais. Les transferts initiaux observés sont de 2 092 323 octets sur ordinateur et de 1 607 887 octets en émulation mobile. Il ne s’agit pas de mesures en réseau réel.

Dernières sorties des validations statiques :

```text
OK — 115 entrées, 230 variantes, aucun lien local manquant.
OK — 29 peintures, 26 encres, 60 photographies.
OK — ancres, identifiants, polices, dimensions et références des œuvres.
OK — 7 pages, 635 références locales, aucune ancre manquante.
OK — 114 archives utilisées, 333 images et variantes, descriptions FR et EN.
OK — crédits des caves, affiche de 2017, vidéos silencieuses sans source initiale.
```

La syntaxe de `app.js`, `journal.js`, `films.js` et `reserve.js`, ainsi que `git diff --check`, a été vérifiée sans erreur. Les contrôles sont ceux d’un site statique : aucun paquet installé et aucune compilation nécessaire.

Les limites précédentes restent applicables : pas d’iPhone physique, de Safari ou Firefox, ni de mesure sur le site publié. Le dernier contrôle dans la fenêtre native de l’app n’a pas pu être refait, le Mac étant verrouillé ; les parcours Chromium locaux ont été exécutés. Aucun envoi, aucune fusion et aucune publication.

Les sections suivantes conservent l’historique des vérifications précédentes.

## Contrôles du contenu

Sorties du validateur `node tools/validate-portfolio.mjs` :

```text
OK — 115 entrées, 230 variantes, aucun lien local manquant.
OK — 29 peintures, 26 encres, 60 photographies.
OK — ancres, identifiants, polices, dimensions et références des œuvres.
```

Les dimensions physiques des 115 images ont également été lues et comparées au fichier généré : aucun écart.

## Parcours exécutés

La suite de navigateur a terminé avec `COMPLETE 17 checks` :

- Affichage initial de douze œuvres et chargement progressif jusqu’au bout de la sélection, avec transfert du focus vers la suite.
- Filtres peintures, encres, atelier et ensemble des œuvres : compteurs et contenu conformes au catalogue.
- Préférence de mouvement conservée après rechargement.
- Visionneuse, métadonnées, navigation, agrandissement, déplacement dans l’image et lien de contact lié à l’œuvre.
- Navigation clavier maintenue dans la visionneuse.
- Repli de partage par lien sélectionnable lorsque le presse-papiers est indisponible.
- Fermeture avec retour à la position de lecture et au lien d’origine.
- Boutons précédent et suivant du navigateur.
- Accès direct à une œuvre et fermeture avec Échap.
- Lien mal formé traité sans erreur de script.
- Glissement tactile vers l’œuvre suivante, envoyé par le moteur d’entrée du navigateur.
- Traduction anglaise et préférence de langue conservée.
- Absence de débordement horizontal à 320, 360, 390, 430, 768, 1024, 1440 et 1920 pixels, dans les deux langues.
- Commandes de visionneuse visibles sur téléphone en orientation paysage.
- Réglage système de réduction des animations respecté.
- Page et premières images utilisables sans script.
- Panne simulée du catalogue : contenu de repli maintenu et bouton de reprise fonctionnel.

## Accessibilité

Trois audits automatisés WCAG 2 A/AA et 2.1 AA : accueil mobile, visionneuse mobile, atelier sur ordinateur. Zéro anomalie détectée dans ces audits. Cela ne constitue pas une certification d’accessibilité.

## Défilement et œuvre d’accueil

- Mouvement de la toile d’accueil et ouverture du cadrage de la séquence de matière mesurés à plusieurs positions de défilement, sur ordinateur et mobile.
- La commande de réduction supprime ces transformations. Aucune animation ne reste active au repos après l’entrée en scène.
- Aucune requête externe ni vidéo téléchargée au chargement dans les deux essais locaux ; déplacement cumulé de mise en page observé à zéro. Ces observations locales ne préjugent pas des temps de chargement en production.
- Après le choix d’« Abstrait 996 », nouvelles captures sur ordinateur et mobile, validation des ressources et de la syntaxe. Le lien d’accueil a été ouvert dans l’aperçu : titre « Abstrait 996 », technique « Huile sur toile », position « 19 / 55 ». Fermeture et retour à l’accueil vérifiés.
- `node --check js/app.js` et `git diff --check` ont terminé avec le code de sortie 0, sans sortie d’erreur.

## Limites

- Pas d’essai sur un iPhone physique, Safari ou Firefox.
- Pas de message envoyé et pas d’ouverture effective d’une application de partage externe. Les liens générés et le repli de partage ont été vérifiés.
- Pas de mesure en réseau mobile réel ni de mesure sur le site publié.
- Aucun script TypeScript, lint ou compilation n’est déclaré : le dépôt est un site statique sans `package.json`. Les vérifications portent sur la syntaxe JavaScript, les ressources et le comportement dans le navigateur.
- Aucune fusion ni publication exécutée.

## Intégration du film à l’encre

La suite consacrée au film a terminé avec `TERMINÉ 23 contrôles`. La suite générale a ensuite été relancée et a terminé avec `COMPLETE 17 checks`.

- Lecture réellement décodée et observée au-delà de neuf secondes, sur les formats mobile et ordinateur. Sélection du fichier correspondant, propriétés de silence actives et aucune requête vidéo au premier affichage de l’accueil.
- Pause volontaire conservée après un aller-retour dans la page, pause hors écran, reprise au retour, arrêt derrière la visionneuse et reprise à sa fermeture.
- Réaction au changement de visibilité d’onglet vérifiée avec un événement simulé.
- Mouvement réduit : image fixe sans source vidéo chargée. Lecture explicite possible ; changement ultérieur de préférence système respecté. Traduire l’interface ne relance pas un film en pause et n’interrompt pas une lecture demandée.
- Économie de données et réseau 2G simulés : lecture seulement sur demande, avec fichier mobile. Refus de lecture automatique et erreur réseau simulés : image de repli conservée et nouvelle tentative fonctionnelle.
- Onze formats, de 320 × 568 à 1920 × 1080 pixels, dont un téléphone en paysage. Vérification dans les deux langues : pas de débordement horizontal, titre distinct du film et commandes d’au moins 44 pixels accessibles.
- Deux audits supplémentaires WCAG 2 A/AA et 2.1 AA sur la section vidéo : zéro anomalie détectée. Les trois audits de la suite générale restent également à zéro.
- Dévoilement du cadre au défilement mesuré sur ordinateur et téléphone ; réduction des mouvements vérifiée. Déplacement cumulé de mise en page observé à zéro et aucune vidéo téléchargée au premier affichage, dans les deux essais locaux.
- Dans l’aperçu intégré de l’app, lecture effective observée à 10,5 secondes, `muted: true`, `paused: false`, durée de 21,3 secondes et aucune erreur média.

Inspection des fichiers avec `ffprobe` :

| Fichier | Taille | Dimensions | Cadence | Pistes |
| --- | ---: | --- | --- | --- |
| `geste-encre-mobile.mp4` | 833 787 octets | 540 × 608 | 30 images/s | H.264 vidéo uniquement |
| `geste-encre-desktop.mp4` | 2 333 779 octets | 900 × 1014 | 30 images/s | H.264 vidéo uniquement |

Les deux fichiers durent 21,3 secondes. Le fichier fourni pesait 14 813 159 octets. La taille mobile est réduite d’environ 94 %. Aucun essai sur iPhone physique ni en réseau mobile réel ; ces limites restent applicables.

`node --check js/app.js`, `node tools/validate-portfolio.mjs` et `git diff --check` ont tous terminé avec le code de sortie 0 après cette intégration.

## Journal, archives et maillage interne

L’accueil et les cinq nouvelles pages ont été parcourus et capturés en 390 × 844 et 1440 × 1000 pixels. Le premier parcours termine avec 13 contrôles et 12 audits automatisés, sans erreur JavaScript ni anomalie d’accessibilité détectée. Aucun fichier vidéo n’est chargé au premier affichage de ces six pages.

La suite d’interactions du journal termine avec 26 contrôles et 10 audits supplémentaires, tous sans anomalie détectée :

- Agrandissement des archives, clavier, zoom, maintien du focus, glissement tactile réel et lien propre à chaque image.
- Copie par lien sélectionnable lorsque le presse-papiers est refusé, puis retour au même emplacement et au même lien après fermeture. Retour arrière et avant du navigateur, et accès direct à une photographie des caves avec son crédit.
- Page suivante, langue et préférence de mouvement conservées entre les chapitres.
- Renvois vers les encres, les peintures et les photographies d’atelier : filtres sélectionnés et compteurs 26, 29 et 60 vérifiés après chargement.
- Cent combinaisons examinées : cinq pages, dix formats, deux langues. Largeurs de 320 à 1920 pixels, dont 844 × 390 en paysage. Aucun titre coupé au bord de l’écran ni débordement horizontal détecté.
- Commandes de la visionneuse accessibles à 320 × 568, 844 × 390 et 1440 × 1000.
- Lecture réelle des deux nouveaux films, en versions mobile et ordinateur ; fichier adapté, silence, pause volontaire, arrêt derrière une image agrandie et reprise à sa fermeture.
- Sommaire, chapitres et images utilisables sans JavaScript.
- Mouvement réduit et économie de données simulée : aucun chargement automatique et lecture explicite fonctionnelle.

Les audits des pages entières ont été exécutés avec tous les contenus révélés. Les légendes sur fond ocre ont été renforcées et les couleurs du bouton vidéo ne se fondent plus l’une dans l’autre pendant son changement d’état. La position de lecture est enregistrée avant l’ouverture de la visionneuse pour que le retour du navigateur ne ramène pas en haut de page.

Les suites de la collection et du film d’accueil ont également été relancées : 17 et 23 contrôles validés, avec leurs cinq audits sans anomalie. Cela représente 79 contrôles de parcours dans les quatre suites, plus les mesures du mouvement au défilement et les validations statiques. Les audits automatisés restent des vérifications limitées, pas une certification.

Le lecteur des deux nouveaux films a aussi été utilisé dans le navigateur intégré de l’application. Le premier a été observé à 7,99 secondes sur 32,6 secondes ; le second à 7,16 secondes sur 16,83 secondes, avec `muted: true`, `volume: 0`, `readyState: 4` et aucune erreur média. Le premier se trouvait en pause après avoir quitté son cadre ; le second était en lecture.

Inspection des nouveaux fichiers :

| Film | Version | Taille | Dimensions | Durée |
| --- | --- | ---: | --- | --- |
| Deux figures | Mobile | 2 076 377 octets | 640 × 598 | 32,6 s |
| Deux figures | Ordinateur | 4 165 015 octets | 1000 × 934 | 32,6 s |
| Encre en mouvement | Mobile | 1 012 158 octets | 540 × 684 | 16,83 s |
| Encre en mouvement | Ordinateur | 2 527 865 octets | 900 × 1140 | 16,83 s |

Les six fichiers utilisés par les trois films ont été inspectés : une seule piste, vidéo H.264, 30 images par seconde. Le dernier photogramme exporté de « Deux figures » montre le dessin et exclut le carton final. Les sources fournies n’ont pas été modifiées.

Sorties du validateur du journal :

```text
OK — 6 pages, 384 références locales, aucune ancre manquante.
OK — 41 archives utilisées, 117 images et variantes, descriptions FR et EN.
OK — crédits des caves, affiche de 2017, vidéos silencieuses sans source initiale.
```

Les noms et le contexte des caves proviennent des informations fournies par Camilo. Le nom de l’exposition, les deux artistes et les dates de 2017 ont été lus sur l’affiche fournie. Les proportions, la syntaxe des scripts, les liens et les références accessibles des pages ont été vérifiés. Les mesures locales de l’accueil indiquent zéro déplacement cumulé de mise en page et aucune requête externe ; les temps locaux ne sont pas des mesures de production.

Les limites restent les mêmes : pas d’iPhone physique, pas de réseau mobile réel, pas d’essai dans les applications Safari et Firefox, et aucune fusion, aucun envoi distant ni publication. Les pages restent sur la branche locale `version-astra`.

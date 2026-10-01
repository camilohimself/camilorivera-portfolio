# Décisions du portfolio

## 1er octobre 2026 — Traverser le nom pour entrer dans l’image

- **Contexte** : Camilo trouve le voile dégradé du premier écran trop simple et demande une interaction plus immersive entre son nom et le film. Après présentation de trois directions, il valide le nom traversé par l’image, prolongé par un passage à travers le « o » de Camilo.
- **Décision** : retirer le voile blanc du film et composer le nom en noir et blanc sur un calque transparent. Des ouvertures fines dans les lettres laissent apparaître le film, pour qu’il semble traverser le nom. Le défilement natif écarte progressivement les autres lettres et agrandit le « o » jusqu’à en faire une ouverture. Une coulure blanche termine le passage et rejoint la première œuvre.
- **Repères** : conserver le monogramme « cr. » dans l’en-tête fixe, les commandes de pause et de son ainsi que l’accès direct aux œuvres. Les calques décoratifs ne capturent pas les actions du visiteur. Le parcours se lit dans les deux sens, sans interception de la molette ni du geste tactile.
- **Rendu** : ajouter progressivement une composition canvas au titre sémantique `h1`, qui reste disponible pour l’accessibilité et sert de repli. Le calque découpe le nom devant la vidéo déjà présente ; aucun second lecteur vidéo ni second décodage n’est nécessaire.
- **Préférences** : en mouvement réduit, limiter l’entrée à un écran, conserver le nom fixe et supprimer la traversée liée au défilement. Les règles de lecture volontaire, de pause, de visibilité et d’économie de données du film restent applicables.
- **Portée** : seule l’entrée de l’accueil change. L’ordre des six sections, les œuvres, le catalogue, les photographies de souvenirs, les pages du journal et les fichiers sources sont conservés.
- **Pourquoi** : faire du nom une partie de l’expérience visuelle et un passage vers l’univers de Camilo, tout en gardant les accès pratiques à la collection et aux commandes.
- **Écarté** : grand dégradé destiné à isoler le titre du film, déformation permanente de toutes les lettres, seconde vidéo superposée et défilement forcé.
- **Branche** : `version-astra`. Cette passe ne comprend ni envoi distant, ni fusion vers `main`, ni publication.

## 1er octobre 2026 — Une entrée animée, puis le temps de regarder

- **Contexte** : Camilo apprécie le film d’espace intérieur en fond de la section 03 et propose d’en faire l’entrée du site. Il demande une meilleure alternance entre les passages statiques et dynamiques, puis valide l’exécution du nouvel ordre de la page d’accueil.
- **Décision** : organiser l’accueil en six sections : entrée vidéo (`#entree`), cinq œuvres (`#oeuvres`), geste à l’encre (`#geste`), mémoire (`#memoire`), présentation (`#about`) et contact (`#contact`). « Abstrait 996 » ouvre le passage des œuvres, suivi de quatre peintures et encres. Le film du geste et la parole de Camilo suivent cette respiration.
- **Mémoire** : réunir les six fragments de mémoire et les liens vers les chapitres dans un même passage. Les liens sont placés auprès des images auxquelles ils se rapportent ; la seconde série de portes illustrées disparaît pour éviter de présenter plusieurs fois les mêmes souvenirs.
- **Repères** : conserver le « cr. », le nom aux contrastes inversés, un en-tête fixe, le bouton « Voir les œuvres », l’accès direct à la collection et l’index. Les anciennes adresses restent utiles : `#mouvement` conduit à l’entrée vidéo, `#gallery` aux œuvres et `#journal` à la mémoire.
- **Mouvement et média** : remplacer l’accrochage horizontal lié au défilement par une lecture verticale native et plus posée des œuvres. La vidéo d’entrée démarre sans son à l’arrivée, avec pause et reprise volontaires ; mouvement réduit et économie de données gardent la priorité. Une seule source adaptée à l’écran est affectée à la première lecture : 740 × 1000 pixels pour 3 800 047 octets sur ordinateur, 540 × 730 pixels pour 1 848 689 octets sur mobile. Les deux dérivés gardent 313 images à 24 images par seconde, la durée de 13,041667 secondes et l’audio source ; le lecteur reste silencieux.
- **Conservation** : les 115 entrées du catalogue, les 114 archives, les textes français et anglais, les photographies de souvenirs, les films historiques et les fichiers originaux sont conservés. Les nouvelles vidéos sont des dérivés de diffusion distincts.
- **Pourquoi** : entrer immédiatement dans l’univers de Camilo, laisser ensuite les œuvres être regardées, puis approfondir progressivement le geste, les souvenirs et la personne. Un accès permanent à la collection garde le parcours pratique pour les visiteurs qui viennent voir une œuvre précise.
- **Écarté** : deux films successifs, répétition des mêmes photographies dans des portes séparées, défilement horizontal imposé pour parcourir les œuvres, téléchargement du fichier vidéo source complet dans le premier écran et suppression de souvenirs pour raccourcir la page.
- **Branche** : `version-astra`. Cette passe ne comprend ni envoi distant, ni fusion vers `main`, ni publication.

## 1er octobre 2026 — Le portfolio devient un espace intérieur

- **Contexte** : après deux essais locaux, Camilo valide le monogramme « cr. », les caractères passant du noir au blanc, les couleurs liquides et les changements d’échelle. Il demande d’appliquer cette approche à tout le site sur la branche de travail, avant de remplacer lui-même sa version principale.
- **Décision** : porter l’accueil exploratoire à la racine, créer une véritable page de collection `/oeuvres/`, et transformer les six pages du journal avec une même navigation et des compositions distinctes. Les carnets, la matière, les caves, les traces et la réserve restent de vrais documents avec leurs propres adresses.
- **Expérience** : contours emboîtés, flux colorés calculés en WebGL, grandes ouvertures organiques, accrochage horizontal lié au défilement natif sur l’accueil, déplacements différenciés des fragments et transitions elliptiques entre pages. Les palettes et les motifs varient par chapitre ; les caves privilégient des fonds noirs traversés de bleus.
- **Conservation** : catalogue de 115 entrées, 114 archives dont 73 en réserve, identifiants et liens directs, textes français et anglais, biographie, crédits David Zuber, hommage à Alban Reynard, affiche de 2017 et trois films historiques. Le film supplémentaire fourni par Camilo reste une création distincte. Les originaux et inventaires ne sont pas retouchés.
- **Repères** : le « cr. » ramène à l’entrée. « Voyage », « Œuvres » et un index global relient toutes les pages ; les chapitres gardent leurs chemins voisins. La visionneuse montre les images intégrales, avec zoom, navigation et partage.
- **Mouvement** : aucun détournement de la molette ; les surfaces décoratives n’interceptent aucun clic. Résolution de rendu plafonnée, calcul suspendu hors écran et derrière les dialogues, aucune boucle d’animation permanente au repos. Réglage système de mouvement réduit prioritaire et fonds CSS de repli.
- **Pourquoi** : donner au site la logique d’un autoportrait traversé par associations, en gardant l’accès direct aux œuvres et l’importance des souvenirs personnels.
- **Écarté** : textures de kraft et ciel décoratif, déformation des fichiers d’œuvres, duplication des données, dépendance supplémentaire, remplacement de contenu personnel par des textes inventés.
- **Livraison** : travail sur `version-astra`. Aucune fusion, aucun envoi distant et aucune publication ne sont autorisés par cette demande ; Camilo prévoit de gérer le passage vers `main`.


## 10 septembre 2026 — Conserver le texte brut

- **Contexte** : Camilo précise qu’il veut conserver son texte brut, pourvu que le français et la prose soient corrects. Cette instruction remplace le choix de resserrement décrit dans l’entrée précédente.
- **Décision** : préserver ses formulations, le « on », les répétitions, le « peut-être » et le déroulement de sa pensée. Corriger uniquement la transcription, la grammaire et la ponctuation. Des fragments peuvent servir de titres, sans inventer de nouvelles formules.
- **Application** : retour au titre d’accueil « Peindre. Garder des traces. » et insertion de sa phrase « La peinture, c’est quelque chose qui ne ment jamais. ». Les matières reprennent le passage sur le café et le musée. Les carnets reprennent le besoin d’expression et le passage du poignet au corps entier, sous « Crier sur tous les toits ».
- **Transcription** : « poignée » devient « poignet » ; « pareil les tripes » est rétabli en « peint avec les tripes » d’après le contexte. La proposition sur les choses qui ne peuvent être exprimées est corrigée grammaticalement. Aucune conviction supplémentaire n’est ajoutée.
- **Langues** : la demande concerne la fidélité de la prose française ; la version anglaise est conservée et traduite au plus près des mêmes passages.
- **Pourquoi** : la parole de Camilo donne le ton du portfolio. Sa singularité prime sur une reformulation publicitaire ou un raccourci plus lisse.
- **Écarté** : les reformulations « Sans faire semblant » dans le titre d’accueil et « Du geste au cri » dans les carnets. Le fond ajouté pour la première est supprimé.
- **Branche** : `version-astra`.
- **Tranché par** : instruction explicite de Camilo : « Je pense que si ça reste français et que la prose est correcte, tu gardes mon texte brut. »

## 10 septembre 2026 — La parole de Camilo dans les pages

Cette première adaptation est remplacée par la consigne de fidélité au texte brut ci-dessus.

- **Source** : réflexions confiées directement par Camilo dans la conversation. Pour lui, la peinture laisse sentir ce qui vient des tripes et ce qui fait semblant, quel que soit le lieu d’exposition. Elle exprime ce que les mots et la gestuelle ne parviennent pas à dire. Le poignet, l’avant-bras et le corps entier correspondent, dans son image, à dire, parler à voix haute et crier sur les toits.
- **Décision** : répartir cette parole en trois endroits, avec une formulation légèrement resserrée. L’accueil devient « Peindre. Sans faire semblant. », avec la phrase « Il y a des choses que je ne peux dire qu’en peignant. ». Le chapitre des matières s’ouvre sur « La peinture ne ment jamais » et reprend le contraste entre café et musée. Le premier film des carnets reçoit « Du geste au cri » et le passage du poignet au corps.
- **Voix** : première personne dans les paragraphes. Conservation des mots « tripes », « horreur » et du « peut-être » qui fait de la comparaison du geste une intuition personnelle. Ces textes sont des adaptations autorisées de sa parole, pas une transcription verbatim. L’anglais suit le même sens.
- **Lecture** : une petite bande de kraft accompagne « Sans faire » pour garder les lettres lisibles lorsqu’elles passent devant le ciel. Les compositions et animations restent en place. Les descriptions accessibles des films continuent à décrire les images et leur absence de son.
- **Pourquoi** : remplacer quelques textes génériques par le regard et les images propres à Camilo, sans multiplier les déclarations ni ajouter des convictions absentes de sa réflexion.
- **Branche** : `version-astra`.
- **Tranché par** : invitation explicite de Camilo à reprendre des morceaux de ses réflexions dans les héros et les textes.

## 10 septembre 2026 — Le téléphone comme geste de lecture

- **Contexte** : Camilo suspend la demande d’envoi sur GitHub et réaffirme la priorité absolue au mobile. Il donne carte blanche pour renforcer transitions, animations et réactions au toucher.
- **Décision** : donner aux passages entre chapitres une découpe oblique de papier, faire céder puis revenir les boutons sous le doigt, et laisser les images agrandies suivre directement le geste. Une petite traction revient en place ; une traction suffisante ou un geste bref et rapide passe à l’image suivante. Le sens du mouvement correspond au sens de navigation.
- **Pages** : utilisation progressive des [transitions natives entre documents](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@view-transition). Les liens, l’historique, le chargement et la restauration de la lecture restent gérés par le navigateur. L’en-tête et le dock sont isolés des feuilles qui changent. Un navigateur sans cette fonction conserve une navigation ordinaire.
- **Visionneuses** : contrôleur partagé entre collection et archives. Ouverture depuis la vignette lorsqu’elle est visible, fermeture vers elle, interruption des animations précédentes lors d’un nouveau geste et suppression du clic de zoom qui pouvait suivre un glissement. Le zoom conserve le déplacement dans l’image. Les contrôles restent fixes.
- **Filtres et espace** : les quatre filtres de collection tiennent sur 320 pixels. La réserve passe en une rangée horizontale ; sa barre passe de 145 à 88 pixels en portrait, et de 100 à 56 pixels dans le paysage testé. Un changement de série ramène aux premières images, avec une courte arrivée décalée. Les liens du pied de page atteignent 44 pixels.
- **Pourquoi** : prolonger les accrochages intenses par une sensation physique, tout en donnant davantage d’écran aux œuvres et un retour immédiat aux actions du pouce.
- **Préférences** : réduction des mouvements conservée entre les pages ; annulation des effets en cours quand la préférence change. Aucun mouvement permanent ni son ajouté. Sans script, les textes, liens et images restent disponibles.
- **Écarté** : interception des liens pour retarder la navigation, défilement général piloté par le site, nouvelle dépendance et envoi sur GitHub pendant cette passe.
- **Branche** : `version-astra`.
- **Tranché par** : demande et liberté créative explicitement accordées par Camilo.

## 10 septembre 2026 — Kraft, ciel et réserve ouverte

- **Contexte** : Camilo trouve le site trop propre et fournit 72 fichiers supplémentaires, ainsi que le portrait `IMG_7505.PNG`. Il demande plus de contrastes, du kraft, du ciel, du surréalisme et une intensité plus proche de sa peinture.
- **Décision** : conserver les parcours et mouvements existants, enrichir l’accueil et les chapitres avec les nouveaux fragments, et ouvrir une page de réserve rassemblant les 73 images. Le sommaire conduit désormais à cinq chapitres.
- **Matières** : papier brun, ciel bleu, rouge dense et noir. Le fond de kraft et de ciel est un élément décoratif créé séparément ; aucune œuvre ni photographie fournie n’est transformée par cette création. Les images d’archives restent des images d’archives.
- **Archives** : conversion colorimétrique vers sRGB, prise en compte de l’orientation, fichiers WebP sans métadonnées personnelles et variantes adaptées à l’affichage. Les originaux restent en lecture seule. Les 73 nouveaux fichiers et leurs variantes représentent 216 images, soit 51 283 394 octets au total ; chargement progressif dans les pages.
- **Réserve** : 37 figures, 15 photographies d’atelier, 14 images d’exposition et 7 à-côtés. Seize images au premier affichage, puis seize par ouverture successive ; tout reste accessible sans JavaScript. Les légendes décrivent les images sans inventer de titre d’œuvre, de date ou de crédit.
- **Liens** : nouvelles entrées depuis l’accueil, le sommaire et les chapitres ; renvois ciblés vers les figures, les outils et les expositions. Adresse de catégorie conservée au rechargement ; mêmes préférences de langue et de mouvement que le journal.
- **Conservation** : Abstrait 996 à l’accueil, films silencieux, contexte confirmé des caves, crédit David Zuber et hommage à Alban Reynard.
- **Écarté** : substitution des œuvres, modification des originaux, nouvelle dépendance et publication automatique.
- **Branche** : `version-astra`.
- **Tranché par** : demande et liberté créative données par Camilo.

## 10 septembre 2026 — Accrochages sur le fil

- **Contexte** : après lecture de la nouvelle version, Camilo demande explicitement des galeries plus intenses, chaotiques, voire grotesques. La matière du site lui convient ; la présentation des images reste trop gentille.
- **Décision** : remplacer les rangées régulières de la collection et de la réserve par des séquences de huit positions, recalculées après filtrage. Dans les carnets et les peintures, chaque groupe devient une composition avec une grande image dominante, des fragments en travers et des chevauchements.
- **Composition** : alternance de fonds noirs, rouges et bleus ; écarts importants de taille ; angles plus tendus ; visage agrandi ; détails de dessins en fond de page. Certains aperçus de peintures sont recadrés dans leur cadre de présentation, tandis que les agrandissements gardent l’image complète. Les calques décoratifs ne capturent aucun clic.
- **Pourquoi** : laisser la matière picturale et les corps dessinés imposer le rythme de la page. La disposition doit produire elle-même l’intensité demandée.
- **Usage** : les légendes et les filtres gardent un fond lisible, le clavier met l’œuvre active au premier plan, et les liens restent accessibles malgré les superpositions. Le défilement natif, les pauses vidéo et le mouvement réduit sont conservés.
- **Écarté** : déplacement erratique des œuvres sous le pointeur, clignotement, défilement forcé, modification des fichiers sources et abandon des commandes de lecture.
- **Branche** : `version-astra`.
- **Tranché par** : demande explicite de Camilo de pousser l’accrochage plus loin.

## 10 septembre 2026 — Refonte éditoriale et navigation mobile

- **Contexte** : nouvelle version du site personnel et du portfolio, avec carte blanche créative et priorité au défilement, aux animations, aux contrastes et au confort mobile.
- **Décision** : fond ivoire pour la collection, noir pour l’atelier, accent terre rouge pour les repères. Conservation des polices locales Cormorant Garamond et DM Sans, des images originales et des identifiants partagés `#oeuvre/<slug>`.
- **Pourquoi** : donner de l’espace aux œuvres, rendre le parcours lisible au pouce et faire du défilement une expérience progressive autour de la matière picturale.
- **Mouvement** : dévoilement des œuvres, déplacement léger de la toile d’accueil, séquence de matière fixe pendant une portion du défilement. Respect du réglage système de réduction des animations et commande de réduction persistante. Le défilement reste celui du navigateur.
- **Collection** : `works.json` reste la source des titres, de l’ordre et des métadonnées. Le filtre initial réunit peintures et encres ; les photographies sont accessibles dans le filtre atelier. Affichage par lots de douze, avec accès à l’ensemble de chaque catégorie dans la visionneuse. Les métadonnées inconnues restent absentes.
- **Visionneuse** : dialogue natif, retour du focus et de la position de lecture, navigation au clavier et par glissement tactile, zoom avec déplacement de l’image, liens de partage et de prise de contact propres à chaque œuvre.
- **Langues** : français par défaut et traduction anglaise de l’interface. Les titres d’œuvres restent ceux du catalogue. La préférence de langue est locale au navigateur.
- **Écarté** : nouvelle dépendance, curseur artificiel, vidéo téléchargée au premier affichage, chargement initial des 115 images et déclenchement automatique d’une publication.
- **Branche** : `version-astra`, nom demandé explicitement.
- **Tranché par** : mandat créatif de Camilo pour cette refonte ; mise en œuvre sur la branche de travail.

## 10 septembre 2026 — Œuvre d’accueil

- **Contexte et décision** : à la demande explicite de Camilo, « Abstrait 996 » devient l’œuvre mise en valeur à l’accueil.
- **Mise en œuvre** : image `IMG_0586.webp` et variantes locales, proportions originales de 1200 × 1231 pixels, légende et lien direct correspondants. L’image d’aperçu du site reprend également cette œuvre.
- **Branche** : `version-astra`.
- **Tranché par** : Camilo.

## 10 septembre 2026 — Film du geste à l’encre

- **Contexte** : Camilo fournit « VIDEO 1 .mp4 » et demande une intégration immersive, optimisée pour le mobile et obligatoirement silencieuse, avec liberté de recadrage.
- **Décision** : le film remplace la photographie de matière entre la collection et la présentation de l’atelier. Le titre « Tout commence par un geste. » accompagne le passage des œuvres terminées à leur création. « Abstrait 996 » reste l’œuvre d’accueil.
- **Composition** : fond sombre, texte et film côte à côte sur ordinateur ; texte au-dessus et commande au-dessous du film sur téléphone. Le cadre s’ouvre progressivement au défilement, sans texte superposé au dessin. Sur écran peu haut, la section reprend une hauteur naturelle pour garder toutes les commandes accessibles.
- **Média** : suppression des bandes noires par un recadrage fixe de 1080 × 1216 pixels, centré verticalement. Conservation des 21,3 secondes. Deux fichiers H.264 à 30 images par seconde, en 540 × 608 et 900 × 1014 pixels, avec index de lecture au début du fichier. La piste audio est supprimée ; les propriétés de lecture imposent aussi le silence et la lecture dans la page.
- **Chargement** : aucun fichier vidéo au premier affichage. Sélection d’une seule taille au premier démarrage ; pas de nouveau téléchargement lors d’une rotation d’écran. Pause hors champ, en arrière-plan et derrière la visionneuse.
- **Choix de visite** : pause explicite conservée pendant la visite. En mouvement réduit, économie de données ou connexion annoncée en 2G, l’image de repli reste fixe jusqu’à une demande de lecture. Une erreur de chargement conserve cette image et permet de réessayer. Interface et description disponibles en français et anglais.
- **Pourquoi** : mettre en valeur le processus de création, préserver le dessin sur les petits écrans et limiter le coût réseau et les décodages inutiles.
- **Écarté** : lecteur tiers, nouvelle dépendance, piste audio simplement masquée, lecture imposée aux visiteurs ayant choisi de réduire les animations et recadrage plein écran coupant la figure sur ordinateur.
- **Branche** : `version-astra`.
- **Tranché par** : demande et liberté créative accordées par Camilo ; composition et préparation des médias sur la branche de travail.

## 10 septembre 2026 — Journal d’artiste et pages reliées

- **Contexte** : Camilo souhaite un journal intime, un assemblage de pages, d’affiches et de photographies, comme un journal déchiré de peintre. Il fournit ses archives et autorise explicitement la création de pages et de maillage interne.
- **Décision** : créer un sommaire et quatre chapitres autonomes : les carnets, la matière, les caves et les traces. L’accueil devient une porte d’entrée composée de papiers superposés, tout en gardant Abstrait 996 comme œuvre principale. La collection existante reste accessible.
- **Composition** : ivoire et papier quadrillé pour les traces d’exposition, ocre pour certaines pages de carnet, noir pour les films et les caves. Les feuilles, photographies et peintures ont des proportions et des positions variées. Les grands titres, les marges, les bandes de papier et les changements de fond rythment le parcours. Le défilement reste natif.
- **Liens** : navigation principale et mobile, sommaire, chapitre précédent et suivant, renvois des peintures aux caves et retour vers la collection filtrée. Chaque image agrandie du journal possède un lien `#fragment/<identifiant>` dans sa page.
- **Archives** : 41 sources conservées en lecture seule, réparties en 12 images de carnets, 20 peintures, 4 photographies des caves et 5 traces personnelles. Création de 117 fichiers WebP en comptant les variantes. Conversion des profils colorimétriques des photographies vers sRGB avant export. Les deux petites images de 150 et 320 pixels restent de petits fragments et ne sont pas agrandies artificiellement.
- **Informations confirmées** : exploration avec le photographe David Zuber dans les anciennes caves Provins à St-Léonard, bâtiment aujourd’hui détruit. L’hommage reprend le sens donné par Camilo : Alban Reynard a inspiré ce projet fou. Aucun décès ni aucune date de prise de vue n’est déduit. L’affiche atteste l’exposition de Camilo Rivera et Sabine Leyat Filliez à La Tour Lombarde, à St-Séverin / Conthey, du 2 juin au 2 juillet 2017. Les autres dates et titres inconnus ne sont pas inventés.
- **Films** : deux séquences supplémentaires dans les carnets, avec suppression des pistes audio. La première est arrêtée à 32,6 secondes, avant son carton final ; la seconde dure 16,83 secondes. Deux tailles par film, à 30 images par seconde, avec démarrage progressif. Le lecteur existant est partagé avec l’accueil, pour conserver une seule gestion de la pause, du mouvement réduit, du réseau et de la visibilité.
- **Lecture** : interface française et anglaise, préférences conservées entre les pages, agrandissement accessible au clavier et au doigt, retour à la même position après fermeture. Les titres, les liens et les images restent utilisables sans script. La position de lecture est enregistrée dans l’historique avant de verrouiller l’arrière-plan de la visionneuse.
- **Écarté** : dates reconstituées, nouveaux titres d’œuvres, téléchargement de toutes les archives à l’accueil, modification des fichiers sources, nouvelle dépendance et publication automatique.
- **Branche** : `version-astra`.
- **Tranché par** : liberté créative et création de pages autorisées par Camilo ; composition et navigation élaborées dans ce cadre.

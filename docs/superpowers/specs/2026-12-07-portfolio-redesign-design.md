# Refonte du portfolio : design

Date : 2026-12-07. Statut : validé.

## Objectif

Le site a six mois et paraît déjà daté. La refonte garde tout le contenu, ajoute une section projets et change le langage visuel. Le site doit convaincre d'abord les recruteurs, puis les CTO, les CEO et les curieux.

Le positionnement ne change pas. Florian est d'abord Senior Fullstack. Le profil de solo builder, qui sort des projets utilisés pour de vrai, vient en complément.

## Direction retenue

C'est la direction A, « produit premium », avec un seul moment fort repris de la direction B : le parcours.

La maquette de référence est `~/Documents/perso/portfolio-inspiration/mocks/fable/mock-a2.html` (captures `mock-a2-1440.png` et `mock-a2-390.png` dans le même dossier). Florian l'a validée le 2026-12-07. Quand cette spec et la maquette divergent, la maquette fait foi pour le rendu et la spec pour le contenu.

Florian a passé en revue environ 240 portfolios dans la visionneuse de `~/Documents/perso/portfolio-inspiration/`, et en a aimé 22. Ce qui revient dans ses choix :

- Des projets présentés comme des produits, avec une vraie capture, le besoin et un chiffre d'usage : [crllect.dev](https://crllect.dev), [mouayedbelkhir.vercel.app](https://mouayedbelkhir.vercel.app), [ferhatsn.fr](https://ferhatsn.fr), [yorben.me](https://yorben.me).
- Un parcours raconté, avec l'année qui change au scroll : [mouayedbelkhir.vercel.app](https://mouayedbelkhir.vercel.app), [heyshaun.fr](https://heyshaun.fr), [ayush-yadav.com](https://ayush-yadav.com).
- Une part humaine faite de photos, de passions et de voyages : [bsodium.fr](https://bsodium.fr), [olli.works](https://olli.works), [gabrielthecode.com](https://gabrielthecode.com).
- Un fond sombre et sobre : [crllect.dev](https://crllect.dev), [hellohaylee.com](https://hellohaylee.com).

Il a écarté le rétro, l'éditorial, la typographie suisse, le bento, le trop neutre ([kaicsm.dev](https://kaicsm.dev)), le trop brillant ([shivypatel.com](https://shivypatel.com)), le futuriste ([othmaro.dev](https://othmaro.dev)), l'effet papier ([sulayman-bowles.dev](https://sulayman-bowles.dev)) et le doublon de LinkedIn.

## Ce qu'on retire

- Le parallax : le hook `useScrollY`, le décalage de `GlobalBackground` et `HeroImageParallax`.
- Le diaporama de photos en fond de page.
- Les traits de couleur posés au-dessus ou à côté des blocs.
- Fraunces, la police serif de titrage, qui donne un ton éditorial.
- Les emojis dans les listes de passions.

## Système visuel

- **Fond.** Brun très sombre et uni, sans dégradé ni halo : le détecteur `impeccable` signale un halo radial sur fond sombre comme un signe de design généré. Seule la bande du parcours est un cran plus claire. Le site n'a qu'un thème, ses couleurs sont dans `:root` de `src/styles.css`. Un mode clair reste possible plus tard, mais il ne fait pas partie de cette refonte.
- **Couleurs.** Une palette bois et sable tirée de la photo du haut de page :

  | Rôle               | Valeur                                                              |
  | ------------------ | ------------------------------------------------------------------- |
  | fond               | `oklch(17.5% 0.012 62)`                                             |
  | bande du parcours  | `oklch(19.5% 0.014 62)`                                             |
  | surface            | `oklch(21% 0.014 62)`                                               |
  | surface au survol  | `oklch(25.5% 0.016 62)`                                             |
  | filets et bordures | `oklch(31% 0.016 62)`                                               |
  | texte              | `oklch(94.5% 0.014 82)`                                             |
  | texte secondaire   | `oklch(79% 0.02 78)`                                                |
  | texte tertiaire    | `oklch(67% 0.02 75)`                                                |
  | années estompées   | `oklch(40% 0.018 68)`, décoratives et masquées aux lecteurs d'écran |
  | accent sable       | `oklch(83% 0.1 78)`, survol `oklch(88% 0.09 80)`                    |
  | texte sur accent   | `oklch(22% 0.03 70)`                                                |

- **Typographie.** Host Grotesk pour les titres et le texte, DM Mono pour les données (ligne tech, lieux, mois). La mono ne sert jamais de libellé au-dessus d'un titre. Les polices restent auto-hébergées avec `@fontsource-variable`.
- **Surfaces.** Rayon de 6 px partout. Boutons rectangulaires. Les blocs se séparent par des filets d'un pixel et par l'espace, pas par des cartes empilées. Pas d'ombre colorée ni de lueur. Tout conteneur bordé ou coloré garde au moins 12 px de marge intérieure.

## Animations

Toutes passent par `motion`, déjà installé.

- Les blocs apparaissent au scroll avec un fondu et une translation de 12 px. `ScrollReveal` est remplacé ou réécrit sur `motion`.
- Dans le parcours, l'année reste fixée à l'écran et change de chapitre en chapitre (voir plus bas).
- Les captures de projets réagissent au survol par un léger zoom.
- Le globe tourne lentement.
- Quand le système demande moins d'animations (`prefers-reduced-motion`), rien ne bouge et tout s'affiche directement.

La barre de progression du scroll (`ScrollProgressBar`) disparaît, sauf si elle trouve sa place dans le nouveau menu.

## Structure de la home

### 1. Haut de page

- Le nom, puis le titre « Senior Fullstack Engineer » et une seconde ligne « Tech Lead & Team Manager ». L'entreprise n'apparaît pas ici.
- Une phrase sur le solo builder, qui fait le lien avec la section projets.
- Deux chiffres : 9 ans d'expérience et 3 projets perso en ligne. Le second passe à 4 quand padel-matchmaking rejoindra la section projets.
- La photo de Florian (`public/hero-5.jpeg`) en grand portrait 5:6 à droite, environ 500 px de large sur desktop, sans animation. Le nom s'affiche en très grand à gauche.
- Deux boutons : « Voir les projets » et « Me contacter ».

### 2. Projets

Titre « Trois outils que j'utilise vraiment ». Trois rangées, dans cet ordre : beercaps, table-des-recettes, prosed. Chaque rangée alterne la capture à gauche puis à droite, sans carte autour. Elle contient une capture réelle du site, le nom, le chiffre en accent, trois lignes (« Le besoin », « Qui l'utilise », « Ce que ça fait »), une ligne tech en mono et un lien vers le site.

|                                                                 | Le besoin                                                                       | Qui l'utilise                                              | Ce que ça fait                                                                                                    | Chiffre        |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------- | ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | -------------- |
| [beercaps](https://beercaps.flauercase.dev)                     | Montrer la collection de capsules de bière commencée en 2015                    | Florian pour la saisie, tout le monde pour le musée public | Florian photographie une capsule, l'app l'identifie (Gemini et recherche vectorielle) et l'ajoute à la collection | +1000 capsules |
| [table-des-recettes](https://table-des-recettes.flauercase.dev) | Réunir les recettes de famille récupérées au fil des années dans des catalogues | La famille                                                 | Un site de recettes avec recherche                                                                                | +250 recettes  |
| [prosed](https://prosed.flauercase.dev)                         | Corriger ses textes sans les envoyer à un serveur                               | Florian tous les jours, et c'est open source               | Souligne les fautes dans le navigateur et dans les apps macOS et Windows, avec un modèle local                    | open source    |

Les données structurelles (id, URL, chemin de la capture, technos) vont dans un nouveau `src/content/projects.ts`. Les textes et le chiffre, qui se traduit, vont dans `src/messages/{fr,en,de}.json` sous `projects`. Les captures sont prises avec agent-browser et stockées dans `public/projects/`.

### 3. Parcours

Sur desktop, une roue d'années reste fixée dans la colonne de gauche pendant que les chapitres défilent à droite. L'année active est nette, l'année précédente et la suivante sont estompées au-dessus et en dessous, et la roue tourne quand un chapitre passe au centre de l'écran. Chaque année porte son mois en DM Mono à sa droite, sur la ligne de base, pour distinguer les deux étapes de 2019. Le mois actif est en sable. Sur mobile, chaque chapitre commence par « mois année », sans roue. Aucun trait vertical coloré.

| Date       | Chapitre                                             | Changement de contenu                                                                                                                                                                                       |
| ---------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| avr. 2017  | Nancy, Pharmagest : stage, puis analyste développeur | aucun                                                                                                                                                                                                       |
| févr. 2019 | Birmingham, PM Connect                               | aucun                                                                                                                                                                                                       |
| oct. 2019  | Lille, Sencrop, développeur fullstack                | « Six ans » devient « Sept ans »                                                                                                                                                                            |
| sept. 2022 | Sencrop, Tech Lead & Team Manager                    | nouveau chapitre : « Tech Lead de l'équipe en 2022, puis manager à partir de 2023. J'accompagne les développeurs et je garde les mains dans le code. » Étiquettes : Management, Design system, Architecture |

`journeyChapterIds` gagne un quatrième id. Chaque chapitre reçoit son année et son mois dans `src/content/journey.ts`.

### 4. Stack

Une version courte de la section actuelle, avec un lien vers `/stack`.

### 5. Hors écran

Cette section fusionne les passions, un aperçu de la galerie et le globe.

- **Passions.** Sport, side projects et voyage, en texte court et sans emojis. Le texte voyage est recalculé à partir de la liste des pays.
- **Aperçu de la galerie.** Quatre à six photos et un lien vers `/galerie`. Ces photos-là reçoivent un traitement de type photographie professionnelle (étalonnage chaud accordé à la palette, noirs légèrement relevés, contraste doux), pour gommer l'effet « photo de téléphone ». Le traitement est fait une fois par un script qui écrit des fichiers dérivés dans `public/home/`. Il ne s'applique qu'à la home : `/galerie` garde les originaux. Le réglage exact se choisit au lot 4 sur une comparaison avant et après.
- **Globe.** Fait avec [cobe](https://github.com/shuding/cobe) (environ 5 Ko, WebGL), avec un marqueur par pays visité. Il tourne lentement et se fait glisser. Un clic sur un pays qui a des photos ouvre `/galerie` filtrée sur ce pays. Le globe ne se charge qu'à l'entrée de la section dans l'écran. Sans WebGL, ou quand le système demande moins d'animations, une image fixe le remplace. Le globe se rend seulement côté client, et le serveur rend l'image fixe à sa place pour que l'hydratation corresponde.

Pays visités, en plus de la France : Royaume-Uni, Allemagne, Autriche, Belgique, Pays-Bas, Espagne, Italie, Suède, Malte, Tchéquie, Hongrie, Croatie, Finlande, Albanie, États-Unis, Guatemala, Belize, Brésil, Colombie, Inde, Malaisie, Vietnam, Cambodge. La liste va dans `src/content/travel.ts` avec le code ISO et les coordonnées de chaque pays.

### 6. Contact

La section actuelle, restylée.

## Pages secondaires

- **`/galerie`.** Elle reprend le nouveau style et gagne un filtre par pays, lu depuis l'URL (`?pays=BR`) pour que le globe puisse y renvoyer. Le pays de chaque photo est tiré de sa légende et stocké dans `src/content/gallery.ts`.
- **`/a-propos`.** Elle reste la version longue de « En dehors du code », avec une mise en page photos et texte dans le nouveau style.
- **`/stack`.** Le graphe ne change pas, seul son style suit.

## i18n, accessibilité, performance

- Chaque nouvelle clé existe en FR, EN et DE. Les ids de projets et de pays dérivent des clés de messages, comme les ids existants, pour que le type check refuse un id sans traduction.
- Les liens d'évitement, les libellés ARIA traduits, les anneaux de focus visibles et les zones tactiles de 44 px restent en place. Le globe a un texte alternatif qui liste les pays.
- Lighthouse et axe sont lancés après chaque lot visuel. Le globe et les captures se chargent en différé et ne pèsent pas sur le premier affichage.

## Découpage en lots

Chaque lot donne une PR. Le site reste publiable entre deux lots.

1. **Base visuelle.** Couleurs, polices, fond, menu et pied de page, sur les quatre pages en même temps. On retire le parallax, le diaporama, les traits de couleur et Fraunces.
2. **Haut de page et Projets.** Le nouveau haut de page, la section projets, `projects.ts`, les captures et les traductions.
3. **Parcours.** L'année fixée, le quatrième chapitre et les textes mis à jour.
4. **Hors écran.** Les passions, l'aperçu de la galerie, le globe et `travel.ts`.
5. **Pages secondaires.** Le filtre par pays de `/galerie`, la mise en page de `/a-propos` et le style de `/stack`.

## Questions ouvertes

- Le réglage du traitement photo de la home, au lot 4.

## Hors périmètre

- Le mode clair.
- Un journal de build ou un blog.
- D'autres projets que les trois retenus. padel-matchmaking viendra plus tard.

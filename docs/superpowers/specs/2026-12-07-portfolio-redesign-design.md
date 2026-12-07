# Refonte du portfolio : design

Date : 2026-12-07. Statut : à valider.

## Objectif

Le site a six mois et paraît déjà daté. La refonte garde tout le contenu, ajoute une section projets et change le langage visuel. Le site doit convaincre d'abord les recruteurs, puis les CTO, les CEO et les curieux.

Le positionnement ne change pas. Florian est d'abord Senior Fullstack. Le profil de solo builder, qui sort des projets utilisés pour de vrai, vient en complément.

## Direction retenue

C'est la direction A, « produit premium », avec un seul moment fort repris de la direction B : le parcours.

Florian a passé en revue environ 240 portfolios dans la visionneuse de `~/Documents/perso/portfolio-inspiration/`, et en a aimé 22. Ce qui revient dans ses choix :

- Des projets présentés comme des produits, avec une vraie capture, le besoin et un chiffre d'usage : [crllect.dev](https://crllect.dev), [mouayedbelkhir.vercel.app](https://mouayedbelkhir.vercel.app), [ferhatsn.fr](https://ferhatsn.fr), [yorben.me](https://yorben.me).
- Un parcours raconté, avec l'année qui change au scroll : [mouayedbelkhir.vercel.app](https://mouayedbelkhir.vercel.app), [heyshaun.fr](https://heyshaun.fr), [ayush-yadav.com](https://ayush-yadav.com).
- Une part humaine faite de photos, de passions et de voyages : [bsodium.fr](https://bsodium.fr), [olli.works](https://olli.works), [gabrielthecode.com](https://gabrielthecode.com).
- Un fond sombre avec un seul dégradé doux : [crllect.dev](https://crllect.dev), [hellohaylee.com](https://hellohaylee.com).

Il a écarté le rétro, l'éditorial, la typographie suisse, le bento, le trop neutre ([kaicsm.dev](https://kaicsm.dev)), le trop brillant ([shivypatel.com](https://shivypatel.com)), le futuriste ([othmaro.dev](https://othmaro.dev)), l'effet papier ([sulayman-bowles.dev](https://sulayman-bowles.dev)) et le doublon de LinkedIn.

## Ce qu'on retire

- Le parallax : le hook `useScrollY`, le décalage de `GlobalBackground` et `HeroImageParallax`.
- Le diaporama de photos en fond de page.
- Les traits de couleur posés au-dessus ou à côté des blocs.
- Fraunces, la police serif de titrage, qui donne un ton éditorial.
- Les emojis dans les listes de passions.

## Système visuel

- **Fond.** Sombre par défaut, avec un seul dégradé fixe et lent derrière la page. Les tokens `.dark` de `src/styles.css` deviennent la base. Un mode clair reste possible plus tard, mais il ne fait pas partie de cette refonte.
- **Couleurs.** Un fond quasi noir légèrement bleuté, un texte presque blanc, un gris pour le texte secondaire et une seule couleur d'accent. L'accent est choisi au lot 1 sur une maquette du haut de page.
- **Typographie.** Une seule famille sans-serif pour les titres et le texte, choisie au lot 1 entre Geist et Instrument Sans. Une police mono sert aux petits libellés, comme les années, la ligne tech des projets et les dates. Les polices restent auto-hébergées avec `@fontsource-variable`.
- **Surfaces.** Les cartes sont légèrement plus claires que le fond, avec une bordure d'un pixel à faible contraste. Pas d'ombre colorée ni de lueur.

## Animations

Toutes passent par `motion`, déjà installé.

- Les blocs apparaissent au scroll avec un fondu et une translation de 12 px. `ScrollReveal` est remplacé ou réécrit sur `motion`.
- Dans le parcours, l'année reste fixée à l'écran et change de chapitre en chapitre (voir plus bas).
- Les captures de projets réagissent au survol par un léger zoom, et la carte s'éclaircit.
- Le globe tourne lentement.
- Quand le système demande moins d'animations (`prefers-reduced-motion`), rien ne bouge et tout s'affiche directement.

La barre de progression du scroll (`ScrollProgressBar`) disparaît, sauf si elle trouve sa place dans le nouveau menu.

## Structure de la home

### 1. Haut de page

- Le nom, puis le titre « Senior Fullstack Engineer » et une seconde ligne « Tech Lead & Team Manager ». L'entreprise n'apparaît pas ici.
- Une phrase sur le solo builder, qui fait le lien avec la section projets.
- Deux chiffres : 9 ans d'expérience et 3 projets perso en ligne. Le second passe à 4 quand padel-matchmaking rejoindra la section projets.
- Une petite photo fixe, sans animation.
- Deux boutons : « Voir les projets » et « Me contacter ».

### 2. Projets

Trois grandes cartes, dans cet ordre : beercaps, table-des-recettes, prosed. Chaque carte contient une capture réelle du site, le nom, trois lignes (« Le besoin », « Qui l'utilise », « Ce que ça fait »), un chiffre, une ligne tech en mono et un lien vers le site.

|                                                                 | Le besoin                                                                       | Qui l'utilise                                              | Ce que ça fait                                                                                                    | Chiffre        |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------- | ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | -------------- |
| [beercaps](https://beercaps.flauercase.dev)                     | Montrer la collection de capsules de bière commencée en 2015                    | Florian pour la saisie, tout le monde pour le musée public | Florian photographie une capsule, l'app l'identifie (Gemini et recherche vectorielle) et l'ajoute à la collection | +1000 capsules |
| [table-des-recettes](https://table-des-recettes.flauercase.dev) | Réunir les recettes de famille récupérées au fil des années dans des catalogues | La famille                                                 | Un site de recettes avec recherche                                                                                | +250 recettes  |
| [prosed](https://prosed.flauercase.dev)                         | Corriger ses textes sans les envoyer à un serveur                               | Florian tous les jours, et c'est open source               | Souligne les fautes dans le navigateur et dans les apps macOS et Windows, avec un modèle local                    | open source    |

Les données structurelles (id, URL, chemin de la capture, technos, chiffre) vont dans un nouveau `src/content/projects.ts`. Les textes vont dans `src/messages/{fr,en,de}.json` sous `projects`. Les captures sont prises avec agent-browser et stockées dans `public/projects/`.

### 3. Parcours

Sur desktop, l'année reste fixée dans la colonne de gauche pendant que les chapitres défilent à droite. Elle change avec une courte transition quand un chapitre passe au centre de l'écran. Sur mobile, l'année s'affiche en tête de chaque chapitre, sans effet fixe. Aucun trait vertical coloré.

| Année | Chapitre                                              | Changement de contenu            |
| ----- | ----------------------------------------------------- | -------------------------------- |
| 2017  | Nancy, Pharmagest : stage, puis analyste développeur  | aucun                            |
| 2019  | Birmingham, PM Connect                                | aucun                            |
| 2019  | Lille, Sencrop, développeur fullstack                 | « Six ans » devient « Sept ans » |
| 2022  | Sencrop, Tech Lead & Team Manager                     | nouveau chapitre                 |

`journeyChapterIds` gagne un quatrième id. Chaque chapitre reçoit son année dans `src/content/journey.ts`.

### 4. Stack

Une version courte de la section actuelle, avec un lien vers `/stack`.

### 5. Hors écran

Cette section fusionne les passions, un aperçu de la galerie et le globe.

- **Passions.** Sport, side projects et voyage, en texte court et sans emojis. Le texte voyage est recalculé à partir de la liste des pays.
- **Aperçu de la galerie.** Six photos et un lien vers `/galerie`.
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

- Le rôle de manager date au plus tard de début 2023 d'après Slack : Florian fait passer l'entretien de recrutement de Renaud en janvier 2023, et Thomas Le Blan lui écrit « en tant que manager » en janvier 2024. Le titre officiel User XP Software Team Manager date de septembre 2026. Le quatrième chapitre couvre donc les deux rôles, et son texte situe le management à partir de 2023. À confirmer par Florian.
- La police (Geist ou Instrument Sans) et la couleur d'accent, à trancher au lot 1 sur une maquette.

## Hors périmètre

- Le mode clair.
- Un journal de build ou un blog.
- D'autres projets que les trois retenus. padel-matchmaking viendra plus tard.

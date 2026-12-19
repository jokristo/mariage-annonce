# Nos Noces — Direction artistique & recommandations design

> Critique de l'existant + recommandations par thème, par un regard senior, appuyées sur une recherche d'inspiration réelle (Dribbble, Awwwards, Siteinspire, Behance, Design Details, Pinterest, blogs design — déc. 2026). Toutes les URLs citées sont réelles.
>
> À lire avec [PROJET.md](./PROJET.md). Dernière mise à jour : **2026-12-04**.

---

> ⚠️ **2026-12-19 — Périmètre réduit à 2 univers.** La plateforme ne propose plus que **🎬 Cinéma** et **✈️ Embarquement**. Les concepts **📰 Magazine** et **🎨 Wax** ont été **retirés** du produit (code + médias + CSS + contrainte DB, migration `0003`). Leurs sections ci-dessous (§2, §5, §7) sont **conservées comme archive de recherche** mais ne sont plus actives — ignore-les pour l'implémentation. Voir [PROJET.md](./PROJET.md) §5 + journal du 2026-12-19.

> 🚫 **Règles dures (feedback 2026-12-19) — ne jamais enfreindre dans le copy et l'UI livrés :**
> 1. **Aucun tiret cadratin `—`** dans les textes visibles : ça « sent l'IA ». Utiliser point, virgule, deux-points, ou reformuler. (Les middots `·` restent admis.)
> 2. **Aucun micro-label en capitales au-dessus des grands titres** (« eyebrow » / kicker type `DEUX UNIVERS`, `FONCTIONNALITÉS`, `SITES DE MARIAGE · FRANCE`) : tic d'IA. On mène **directement avec le grand titre**. Le senior s'en passe.
>
> S'applique rétroactivement (landing nettoyée le 2026-12-19). À vérifier avant toute livraison de copy/UI.

## 0. Diagnostic en une page

La base est **déjà au-dessus de la moyenne** : 4 concepts éditoriaux distincts, pas de dégradé violet, pas de glassmorphism, vraie typographie. Ce n'est **pas** un template générique.

Mais il reste des **« tells » qui font “site généré”**, et ils sont presque tous dans le **squelette commun** partagé par les 4 concepts :

1. Le concept vit **uniquement dans le hero**. Dès qu'on scrolle, les 4 thèmes retombent sur le **même** jeu de cartes arrondies (`border-radius: 18px`) dans la **même** grille `auto-fit minmax(260px, 1fr)`. → c'est LE signal « template » numéro un.
2. **Boutons pilule** (`border-radius: 999px`) partout, y compris là où un lien texte filet serait plus chic.
3. **Rythme vertical uniforme** : toutes les sections à `96px`, même séparateur `border-top: 1px`.
4. **Micro-labels tout en majuscules espacées** (`.eyebrow`, `.28em`) répétés à chaque section — éditorial au départ, « tell » quand c'est systématique.
5. **Photos brutes** : aucune direction artistique (ni grain, ni duotone, ni recadrage fort) alors que chaque concept l'exige.
6. **Peu de mouvement** : seulement un `translateY(-1px)` au survol — opportunité de révélations rythmées (sobres).

Le fil conducteur des recommandations : **faire descendre le concept sous la ligne de flottaison**, différencier la *structure* (grille, rythme, détails) et pas seulement la couleur/police, et remplacer le réflexe « carte arrondie » par de la hiérarchie typographique et de l'espace.

---

## 1. Les « tells » template dans le code actuel → le réflexe senior

Ce que les designers seniors font à la place (synthèse de [Slopstrap — 9 tells CSS](https://dev.to/alanwest/how-to-make-your-website-not-look-ai-generated-9-tells-from-slopstraps-css-3a73), [gabrielhidalgo.design](https://www.gabrielhidalgo.design/blog/make-website-look-less-ai-generated), [925studios](https://www.925studios.co/blog/ai-slop-web-design-guide)) :

| # | Dans le code (`globals.css`) | Pourquoi ça fait « IA/template » | Réflexe senior |
|---|---|---|---|
| T1 | `.card { border-radius: 18px; border: 1px }` + `.grid auto-fit minmax(260px,1fr)` sur tous les concepts | « Tout le monde a la même grille de cartes arrondies » | **Un seul rayon, petit (4–6px) ou 0px**, cohérent. Hiérarchie par la typo et la position, **pas par l'élévation** (Kinfolk = 0px, zéro ombre). Grilles **différentes par concept**. |
| T2 | `.btn { border-radius: 999px }` partout | Bouton pilule plein = réflexe framework | Garder la pilule pour l'action principale ; ailleurs, **liens texte filet** (surtout Magazine) et boutons à angle vif (Magazine/Cinéma). |
| T3 | `.section { padding: 96px 0 }` uniforme | Rythme « métronome » régulier | **Contraste de rythme** : sections respirantes vs sections denses. Casser la largeur à un moment choisi (une bande full-width). |
| T4 | `.eyebrow { letter-spacing:.28em; text-transform:uppercase }` au-dessus des titres | Micro-label capitale espacé = tic d'IA | **Interdit (règle dure 2026-12-19) : aucun eyebrow/kicker au-dessus d'un grand titre.** Mener directement avec le titre. |
| T5 | `<img>` bruts (cover, galerie) | Photo stock « telle quelle » | **Direction artistique** par concept : grain + désaturation (Cinéma/Magazine), recadrage fort, plein-cadre `100vw`, texte dans le négatif. |
| T6 | Hover `translateY(-1px)` seul | Statique | **Révélations rythmées au scroll** (fondu/clip), sobres — jamais de pulsation ambiante ni de blobs flottants. |
| T7 | Concept = hero uniquement | Le thème « meurt » au scroll | **Porter le motif dans tout le document** (voir §2). |

> Règle d'or repérée dans la recherche : on juge le goût d'un site en ~2 s, **à la typo, la couleur et le blanc**. Investir là d'abord.

---

## 2. Recommandations par thème

Chaque thème : état actuel → références réelles → recommandations concrètes → tokens.

### 🎬 CINÉMA — avant-première / affiche de film  ✅ IMPLÉMENTÉ (2026-12-04)
> Fait : **hero vidéo** (bokeh de nuit Pexels) + **grain argentique** & barres letterbox, **cartes filmiques** (panneau sombre, filet or, coins nets), **repères de pellicule** (● rouge devant les intertitres), **horaires de séance** en Bebas or, galerie contrastée. Le concept vit maintenant jusqu'en bas. Validé au navigateur. Reste possible : bloc de crédits dédié pour le cortège, programme en « générique de fin » animé.

**Actuel (avant refonte)** : hero fort (grand Bebas, ticket « ADMIT ONE », dégradé letterbox) — le meilleur hero des quatre. Palette rouge `#B3122E` + or `#D9B36C` sur noir `#0D0C0F`. **Problème** : sous le hero, on perdait tout le cinéma.

**Références à ouvrir :**
- [Iventions](https://iventions.com/) — éclairer le couple comme **un seul objet sous un projecteur**, noir partout ailleurs.
- [SitesPlaced — Cinematic / SaaS Noir](https://sitesplaced.com/blog/most-beautiful-website-designs-2026) — **vidéo en boucle sur quasi-noir** derrière une carte-titre fixe + bloc « ticket ».
- [Movie poster « billing block »](https://www.awwwards.com/inspiration/movie-poster-movie-of-the-week) + [StudioBinder — grammaire des crédits](https://www.studiobinder.com/blog/movie-poster-credits-template/) — le **bloc de crédits** (petite typo tracée) → liste « distribution » (cortège, familles).
- [Film-noir web / palette](https://fontadvice.com/font-collections/film-noir-fonts/) — noirs profonds, **grain**, faisceaux de lumière, **un seul accent ambre `#C8A96E`**.

**Recommandations :**
1. **Discipliner la palette** : noir + **un** accent chaud. Le rouge ET l'or se disputent la vedette ; faire du rouge un accent très ponctuel (le « tampon » ticket) et laisser l'or/ambre porter l'accent principal.
2. **Porter les motifs d'affiche au scroll** : barres letterbox (cinémascope) en haut/bas de sections clés ; **bloc de crédits** pour le cortège (ordre + taille décroissante) ; le **programme en “générique de fin”** (défilé lent).
3. **Hero vidéo** optionnel (champ `video_url`) derrière la carte-titre fixe ; à défaut, photo plein-cadre avec **grain** et dégradé bas.
4. **Type** : garder Bebas, ou monter en gamme vers **Anton** (très proche de Druk, gratuit, idéal blanc-sur-photo). Corps en serif (Lora/Playfair) pour le contraste « carte-titre ».
5. **Tokens** : base `#0D0C0F`, accent ambre `#C8A96E`, rouge `#B3122E` en touche ; grain + faisceau diagonal ; titres ultra-condensés, corps serif.

### 📰 MAGAZINE — couverture éditoriale (Vogue / Kinfolk)  🗄️ RETIRÉ (2026-12-19) — archive
> Refonte faite via surcharges `.c-magazine` (globals.css) + palette par défaut monochrome/sauge (`CONCEPTS` dans types.ts). Markup partagé inchangé → zéro impact sur les autres concepts. Rendu validé au navigateur sur `/demo`. Appliqué : angles vifs (radius 0), zéro carte/ombre, **liens texte filet** au lieu des pilules, **micro-labels mono**, échelle typo éditoriale (h2 jusqu'à 78px italique), grille respirée, **photos désaturées** (couleur au survol), masthead nav mono. Reste possible plus tard : vraie grille multi-colonnes pour « notre histoire », lettrines, folios/numéros de page.

**Actuel (avant refonte)** : masthead + Playfair italique, cartes « débordées » (bordure basse seule) — bonne intuition. **Problème** : ça restait proche du squelette commun.

**Références :** [Kinfolk](https://www.lapa.ninja/post/kinfolk/) · [W Magazine](https://www.siteinspire.com/website/3795-w-magazine) · [Vero Studio](https://verostudio.com) · [Odyssée (portrait plein-cadre = couverture)](https://odysseeclinic.com.au) · [The Letterist — “The Editor”](https://www.theletterist.com/the-editor) · [Design Details — collection éditoriale](https://designdetails.io/collections/editorial-websites).

**Recommandations (adopter la discipline Kinfolk presque telle quelle) :**
1. **Monochrome** : encre `#000` / ivoire `#FFF` / brume `#F4F4F4` + **un** accent papier discret (sauge `#DBDED5`). Zéro chroma au-delà.
2. **Serif = la voix, sans/mono = le mobilier.** Supprimer les boutons pleins → **liens texte filet** ; supprimer les ombres ; **rayon 0px**.
3. **Photo plein-cadre `100vw`**, désaturée « argentique », **nom du couple en négatif** dessus (grande casse, ampersand petit).
4. **Grille éditoriale réelle** : colonnes étroites pour « notre histoire », recadrages asymétriques, **filets 1px** + **micro-labels mono** comme légendes (au lieu du `.eyebrow` capitale).
5. **Échelle de type Kinfolk** (px) : `13 · 15 · 20 · 25 · 32 · 50 · 60`, display tracking négatif (`-1.5px` à 60px), corps 15px/1.5. Section gap 80px, **radius 0**. ([spec](https://stylr.dev/styles/kinfolk))

### ✈️ EMBARQUEMENT — carte d'embarquement / voyage  ✅ IMPLÉMENTÉ (2026-12-04)
> Fait : **hero vidéo** (hublot/nuages) + voile clair qui garde la carte d'embarquement lisible ; sections = **coupons détachables** (perforations en pointillés, panneaux « ticket » blancs), eyebrow mono avec ✈ corail, horaires corail mono, boutons mono carrés, programme en « itinéraire ». Validé navigateur.

**Actuel (avant refonte)** : boarding-pass en hero (Space Mono, route ✈, barcode CSS) — charmant. **Risque** : le gadget « compagnie aérienne » et le reste qui retombait sur les cartes génériques.

**Références :** [Boarding Pass UI (Dribbble)](https://dribbble.com/tags/boarding-pass-ui) · [Ticket UI (perforations CSS)](https://dribbble.com/tags/ticket-ui) · [Boarding Pass / Fail — manifeste info-design](http://passfail.squarespace.com/) · [snippet CSS boarding-pass + flight-path animé](https://fwdtools.com/ui-snippets/boarding-pass/) · [typo mono — pourquoi ça marche](https://medium.com/stacys-itp-blog/typography-redesign-an-airline-boarding-pass-f9b973e0efac).

**Recommandations :**
1. **Info-design avant déco** (passfail) : **un** champ dominant (code destination), tout le reste démoté. La carte d'embarquement est une *grille de données*, pas un décor.
2. **Mono uniquement pour les données** (codes, numéros, labels — la chasse fixe aligne les colonnes). Les **noms et la prose en sans humaniste** (Karla) ou serif — sinon mur de mono.
3. **Clair & papier**, pas « appli de compagnie » : fond ivoire, texte quasi-noir, **un** accent. L'avion = au plus une **ligne de trajectoire pointillée animée** origine→destination, jamais un jet clipart.
4. **Porter le motif** : perforations/notches CSS (radial-gradient) sur les séparateurs ; **programme = itinéraire** (gates/escales) ; hôtels = « escales » ; étiquettes-bagage pour la galerie.
5. **Tokens** : fond `#EEF2F5`→ivoire, un accent (corail `#E07A5F` ou bleu encre), mono **IBM Plex Mono / Space Mono** pour data + Karla/Cormorant pour noms.

### 🎨 WAX — élégance africaine  🗄️ RETIRÉ (2026-12-19) — archive
> Fait : **hero vidéo** (bougie, lumière chaude) dans la photo arche à filet or ; **panneaux crème à filet or** (radius 10), **labels serif italique** (fini la capitale tracée), horaires/titres terracotta, motif or gardé en **séparateur discret** (restraint). Palette jewel sur crème. Validé navigateur.

**Actuel (avant refonte)** : médaillon monogramme + bande wax + Cormorant. **Risque** : le wax en « papier peint » → kitsch.

**Références :** [Guide motifs wax/ankara (palettes + usage)](https://patternweaver.ai/blog/ankara-wax-print-pattern-design/) · [ZILAP Afro (display, pour monogramme only)](https://www.behance.net/gallery/75137529/ZILAP-AFRO-TYPEFACE) · [Wax seamless set](https://creativemarket.com/likorbut/5034309-African-Seamless-Patterns-Wax-Print) · [Auvelle — serif filiforme (contrepoint élégance)](https://www.behance.net/gallery/109845607/Auvelle).

**Recommandations :**
1. **L'élégance vient de la retenue de surface, pas de la désaturation.** Le wax est saturé et contrasté *par tradition* — garder les couleurs vives mais **limiter le motif à < 15 %** de la surface : bandes, séparateurs, un coin de hero, marqueurs de section.
2. **Fond crème/ivoire calme** + **une** palette jewel chaude (terracotta/rouge profond + moutarde + émeraude, accent **or**). « La bande est forte, la page est calme. »
3. **Motifs géométriques** (losanges, cercles, bordures) plutôt que floraux denses → se marient mieux avec un serif raffiné.
4. **Serif élégant** pour le display (Cormorant garde, ou plus filiforme type Auvelle) + un serif/sans discret pour le corps ; display thématique **réservé au monogramme/initiales**.
5. **Créditer discrètement** l'origine ouest-africaine du motif.

---

> ✅ **Finitions faites (2026-12-04)** : bloc de crédits « casting » pour le cortège en cinéma (`.party`, liste centrée façon générique, s'active s'il y a un cortège) ; **révélations au scroll sobres** (CSS natif `animation-timeline: view()`, sous `@supports` + `prefers-reduced-motion` → dégradation propre, aucun contenu bloqué sur les navigateurs non compatibles) ; **focus visible** homogène sur le site ; **contraste** du texte secondaire relevé (`--muted` 62 %→72 %).

## 3. Chantiers transverses (valables pour les 4)

- **Photographie** : pipeline de direction artistique par concept (grain + duotone Cinéma/Magazine ; clair & net Embarquement ; chaleureux Wax). Plein-cadre, texte dans le négatif.
- **Échelle typographique** : vrai **saut** caption→display (ex. 13 → 60px) au lieu de pas réguliers. Le contraste de taille = signature.
- **Mouvement** : révélations au scroll **sobres** (fondu/clip, smooth scroll pondéré) qui *rythment* la lecture (cf. Iventions, By-Kin) — jamais d'ambiance pulsante.
- **Boutons/chrome** : réduire la pilule pleine ; introduire liens filet + angles vifs selon concept.
- **OG/favicon par concept** pour le partage WhatsApp.
- **Accessibilité** : vérifier les contrastes du texte `--muted` (62 % du texte sur fond très sombre en Cinéma), focus visibles, labels.

---

## 4. Plan d'action priorisé

**Quick wins (fort impact / faible effort)**
1. T1 — remplacer `.card` arrondie + grille `auto-fit` générique par des **layouts par concept** (au moins : Magazine sans cartes/rayon 0 ; Cinéma avec letterbox).
2. T2 — liens filet en Magazine ; rationaliser les pilules.
3. Palette Cinéma : discipliner rouge vs or.
4. Direction photo minimale : filtre grain/désaturation CSS sur les images selon concept.

**Moyen**
5. Porter les motifs au scroll (billing block Cinéma, perforations/itinéraire Embarquement, bandes wax en séparateurs).
6. Échelle typo + rythme contrasté ; micro-labels mono en Magazine.
7. Révélations au scroll sobres.

**Plus gros**
8. Hero vidéo (Cinéma) ; pipeline photo (duotone) ; refonte grille éditoriale Magazine ; système de tokens par concept (variables CSS structurées primitif→sémantique).

> Recommandation : commencer par **un seul concept de bout en bout** (le Magazine, le plus « rentable » car la discipline Kinfolk est documentée au pixel), le porter au niveau « senior » complet, puis décliner la méthode aux 3 autres.

---

## 5. Pistes de polices (toutes sur Google Fonts sauf mention)

| Thème | Display | Corps / données | Source |
|---|---|---|---|
| Cinéma | **Anton** (≈ Druk) ou Bebas Neue | Lora / Playfair | fontadvice, madegooddesigns |
| Magazine | **Playfair Display** / Baskerville | sans propre + **micro-labels mono** | Kinfolk/stylr.dev, The Letterist |
| Embarquement | Cormorant / Playfair (noms) | **IBM Plex Mono / Space Mono** (data) + Karla | medium ITP, davidquartino |
| Wax | Cormorant Garamond (ou Auvelle filiforme) | Montserrat / serif discret | patternweaver, davidquartino |
| Classique (base) | Didot (« couture parisienne ») | Karla / Source Sans | davidquartino, wedwebs |

---

## 7. Médias par défaut (libres de droit)

Vidéos + images d'ambiance par concept, pour rendre le site vivant dès l'état « vide » (démo + mariages sans photo). **Toutes de [Pexels](https://www.pexels.com), licence Pexels** (usage commercial OK, **sans attribution requise**). URLs CDN vérifiées (200 + content-type média) et câblées dans `lib/media.ts`.

Priorité d'affichage du hero : `wedding.video_url` → `wedding.cover_url` (la photo du couple gagne) → média par défaut du concept. Capacité ajoutée : colonne `weddings.video_url` (migration `supabase/migrations/0002_add_video_url.sql`), champ vidéo dans l'admin (onglet Apparence), rendu via `<HeroBg>` (vidéo muette en boucle, repli image, repli dégradé).

| Concept | Vidéo (hero) | Images |
|---|---|---|
| Cinéma | bokeh de nuit ([854088](https://www.pexels.com/video/bokeh-lights-at-night-854088/)) | rideau velours rouge, projecteur, lumières de ville |
| Magazine | fleur en gros plan ([6109240](https://www.pexels.com/video/close-up-video-of-a-flower-6109240/)) | fleur blanche, lin, vaisselle minimaliste |
| Embarquement | hublot au-dessus des nuages ([15063279](https://www.pexels.com/video/window-view-of-a-plane-flying-above-the-clouds-15063279/)) | nuages, sac/carte/billets, littoral vu du ciel |
| Wax | bougie / lumière chaude ([4524039](https://www.pexels.com/video/lighted-candle-4524039/)) | tissu wax, guirlandes de soucis, terre cuite |

> Choix : **hotlink CDN Pexels** (pas de binaires dans le repo). Si un lien tombe, le hero retombe sur la photo de couverture puis sur un dégradé. Médias atmosphériques sans visage identifiable. Pour self-hoster plus tard (perf/robustesse), télécharger ces URLs dans `public/stock/` et pointer `lib/media.ts` dessus.

## 8. Annexe — liens de veille

- Dribbble : [wedding website](https://dribbble.com/tags/wedding_website) · [boarding-pass UI](https://dribbble.com/tags/boarding-pass-ui) · [ticket UI](https://dribbble.com/tags/ticket-ui)
- Awwwards : [Typography in Web Design](https://www.awwwards.com/awwwards/collections/typography-in-web-design/) · [The Bridal Planner](https://www.awwwards.com/sites/the-bridal-planner) · [Wedding Magazine](https://www.awwwards.com/sites/wedding-magazine)
- Design Details — [éditorial](https://designdetails.io/collections/editorial-websites) · Siteinspire — [éditorial](https://www.siteinspire.com/websites?categories=18)
- Anti-slop : [Slopstrap 9 tells](https://dev.to/alanwest/how-to-make-your-website-not-look-ai-generated-9-tells-from-slopstraps-css-3a73) · [gabrielhidalgo](https://www.gabrielhidalgo.design/blog/make-website-look-less-ai-generated) · [925studios](https://www.925studios.co/blog/ai-slop-web-design-guide)
- Spécifiques : [Kinfolk spec (stylr.dev)](https://stylr.dev/styles/kinfolk) · [Boarding Pass/Fail](http://passfail.squarespace.com/) · [Wax/ankara guide](https://patternweaver.ai/blog/ankara-wax-print-pattern-design/)

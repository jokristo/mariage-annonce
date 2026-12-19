# Nos Noces — Dossier projet

> **But de ce fichier** : source de vérité unique sur l'application. À lire au début de chaque session pour ne pas avoir à re-explorer le code. À tenir à jour quand l'archi, le modèle de données ou la roadmap changent.
>
> Dernière mise à jour : **2026-12-19** (vérifiée contre le code)
>
> 🎨 Direction artistique & recommandations design (par thème, sourcées) : voir [DESIGN.md](./DESIGN.md).

---

## 1. En une phrase

**Nos Noces** est une plateforme (SaaS multi-tenant) qui génère un **site de mariage personnalisé** par couple, avec **RSVP par code invité**, galerie photo, livre d'or et un **espace admin** complet. Marché visé : **France** (moyens de paiement : virement bancaire / IBAN, cagnotte en ligne, PayPal ; numéros `+33` ; invitations par WhatsApp et email), interface **en français**.

> Note : le projet ciblait initialement la RDC/Afrique centrale (mobile money, `+243`). Repositionné **France** le 2026-12-04 — mobile money retiré au profit de virement/cagnotte, fuseaux horaires et placeholders francisés.

- Site public d'un mariage : `/{slug}` (ex. `/demo`)
- Espace admin : `/admin`
- Démo : `/demo`, code invité de test `DEMO2027`
- Super-admin (compte propriétaire) : `josuekristo5@gmail.com`

---

## 2. Stack technique

| Couche | Choix | Détail |
|---|---|---|
| Framework | **Next.js 15.5** (App Router, RSC) | `app/` directory, Server Components par défaut |
| Langage | **TypeScript** strict | alias `@/*` → racine |
| Runtime UI | **React 19.1** | |
| Base de données | **Supabase** (Postgres 17 + RLS) | projet `ugldalcrovkogfpucavu` (⚠️ voir §9) |
| Auth | **Supabase Auth** (email + mot de passe) | garde via `middleware.ts` |
| Stockage fichiers | **Cloudflare R2** (S3-compatible) | upload via URL présignée, SDK AWS S3 |
| Styles | **CSS pur** (pas de Tailwind, pas de lib de composants) | tout dans `app/globals.css` |
| Polices | Google Fonts | Playfair Display, Bebas Neue, Cormorant Garamond, Inter, Space Mono |
| Hébergement | **Vercel** | |

Dépendances (voir `package.json`) : `next`, `react`, `@supabase/ssr`, `@supabase/supabase-js`, `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`. **Aucune** dépendance de test, de lint, ni de formatage pour l'instant.

---

## 3. Arborescence

```
app/
  page.tsx                 # Landing plateforme (/)
  layout.tsx               # Layout racine + polices Google
  globals.css              # TOUT le CSS (site public + admin + landing)
  [slug]/page.tsx          # Site public d'un mariage (dynamique, RSC)
  admin/
    page.tsx               # Dashboard : liste des mariages
    login/page.tsx         # Connexion / inscription / reset (3 modes)
    account/page.tsx       # Changement de mot de passe
    [id]/page.tsx          # Charge un mariage → <Editor>
  api/
    upload/route.ts        # POST : renvoie une URL présignée R2 (auth + droits vérifiés)
    rsvp-confirm/route.ts  # POST : envoie l'email de confirmation RSVP à l'invité (Resend)
components/
  admin/
    Editor.tsx             # Éditeur principal, 11 onglets (cœur de l'admin)
    Guests.tsx             # Invités, stats RSVP, import en masse, export CSV, lien WhatsApp
    Photos.tsx             # Galerie : upload (auto-shrink), légendes, réordonner
    ChildList.tsx          # CRUD générique réutilisable (events, hotels, faqs, payment_methods)
    NewWedding.tsx         # Création d'un mariage (slug auto)
    TopBar.tsx             # En-tête admin + déconnexion
  site/
    Hero.tsx               # 4 variantes de hero selon le concept
    RsvpForm.tsx           # Recherche par code + formulaire RSVP (ré-éditable)
    Guestbook.tsx          # Formulaire livre d'or (public)
    Countdown.tsx          # Compte à rebours live jusqu'à wedding_date
    Music.tsx              # Bouton musique de fond (fixe)
lib/
  types.ts                 # Modèle de données complet (source de vérité TS)
  format.ts                # Formatage de dates, titres selon concept
  dates.ts                 # Conversions input<->ISO avec fuseau, liste TIMEZONES
  upload.ts                # uploadFile() : shrink image <=2000px puis PUT vers R2
  env.ts                   # Clés Supabase publiques (défauts en dur)
  email.ts                 # Envoi Resend + template HTML/texte de confirmation RSVP
  supabase/client.ts       # Client navigateur (singleton)
  supabase/server.ts       # Client serveur (cookies SSR)
middleware.ts              # Redirige vers /admin/login si non connecté sur /admin/*
supabase/
  migrations/
    0001_add_notify_email.sql  # Ajoute weddings.notify_email (1re migration versionnée)
```

---

## 4. Modèle de données

**Source de vérité TypeScript : `lib/types.ts`.** Le schéma SQL réel n'est **pas versionné** dans le repo (voir §9) — ce qui suit est reconstitué depuis le code et doit être considéré comme le contrat.

### Tables (schéma `public`)

| Table | Rôle | Colonnes clés |
|---|---|---|
| `weddings` | Fiche mariage (1 ligne = 1 site) | `id`, `slug` (unique), `status` draft/published, `partner1/2`, `wedding_date`, `timezone`, `concept`, `theme` (jsonb), `sections` (jsonb), `story_items` (jsonb), `wedding_party` (jsonb), `menu_options` (array), `notify_email` (alerte RSVP, lu côté serveur), `video_url` (vidéo de hero), + tous les champs texte |
| `events` | Programme + dress code par étape | `wedding_id`, `position`, `name`, `starts_at`, `venue`, `address`, `maps_url`, `dresscode_text`, `dresscode_colors` (jsonb) |
| `hotels` | Hébergements | `wedding_id`, `position`, `name`, `address`, `distance_text`, `booking_url` |
| `faqs` | Questions fréquentes | `wedding_id`, `position`, `question`, `answer` |
| `payment_methods` | Moyens de contribution (cadeaux) | `wedding_id`, `position`, `label`, `value`, `holder_name` |
| `photos` | Galerie | `wedding_id`, `position`, `url`, `caption` |
| `guests` | Invitations (1 ligne = 1 foyer) | `wedding_id`, `name`, `code` (unique, **généré par défaut Postgres** `upper(substr(encode(gen_random_bytes(6),'hex'),1,8))` = 8 car. hexa maj.), `max_seats`, `phone`, `group_label`, `notes` |
| `rsvps` | Réponses des invités | `guest_id`, `attending`, `seats`, `event_ids` (array), `attendee_names`, `menu_choice`, `dietary`, `message`, `responded_at` |
| `guestbook` | Livre d'or | `wedding_id`, `author`, `message`, `approved`, `created_at` |
| `wedding_members` | Qui peut éditer un mariage | `wedding_id`, `user_id`, `role` (`couple` / `planner`) |
| `profiles` | Profil utilisateur (lié à `auth.users`) | à documenter (colonnes non encore relevées) |

### Fonctions RPC (Postgres) — le vrai contrat backend

Appelées via `supabase.rpc(...)`. **Elles portent la sécurité (RLS/SECURITY DEFINER).** À documenter et versionner en priorité.

| RPC | Appelée depuis | Signature observée |
|---|---|---|
| `is_super_admin()` | `app/admin/page.tsx` | → bool (email == super-admin) |
| `can_manage(wid)` | `app/api/upload/route.ts` | → bool (super-admin OU membre du mariage) |
| `list_members(p_wedding)` | `Editor.tsx` (Access) | → `[{ user_id, email, role }]` |
| `add_member_by_email(p_wedding, p_email, p_role)` | `Editor.tsx` (Access) | ajoute un membre par email |
| `get_invitation(p_slug, p_code)` | `RsvpForm.tsx` | → invitation + rsvp existant (public) |
| `submit_rsvp(p_slug, p_code, p_attending, p_seats, p_event_ids, p_attendee_names, p_menu_choice, p_dietary, p_message)` | `RsvpForm.tsx` | enregistre/maj une réponse (public) |
| `sign_guestbook(p_slug, p_author, p_message)` | `Guestbook.tsx` | dépose un message non approuvé (public) |

> ⚠️ Les écritures directes `sb.from('guests'/'guestbook'/'weddings'...).insert/update/delete` dans l'admin dépendent des **policies RLS** côté Supabase. Tout changement de table doit s'accompagner d'une revue des policies.

---

## 5. Les 2 concepts visuels

> **2026-12-19** — La plateforme ne propose plus que **2 univers** : `cinema` (défaut/phare) et `boarding`. Les concepts `magazine` et `wax` ont été **retirés** (code, médias, CSS, contrainte DB). Choix produit : 2 univers aboutis > 4 moyens. Fallback : tout mariage encore réglé sur un concept retiré retombe sur `cinema` (hero + titres), et la migration `0003_retire_concepts.sql` les reclasse en base.

Chaque mariage choisit un `concept` qui applique une palette par défaut (modifiable ensuite). Rendu piloté par la classe `.c-<concept>` + les variables CSS `--primary/--accent/--bg/--text`. Défini dans `lib/types.ts` (`CONCEPTS`) et stylé dans `globals.css`.

| Concept | Clé | Esthétique | Palette par défaut |
|---|---|---|---|
| Avant-première de cinéma | `cinema` | Affiche de film sombre, Bebas Neue, ticket sur le RSVP, hero vidéo + grain | `#B3122E / #D9B36C / #0D0C0F / #F4EFE6` |
| Carte d'embarquement | `boarding` | Boarding pass, Space Mono, fond clair voyage, coupons détachables | `#1F3A5F / #E07A5F / #EEF2F5 / #14213D` |

Sections activables/réordonnables par mariage (`sections[]`) : `story, events, dresscode, rsvp, hotels, gifts, gallery, faq, guestbook`. Une section activée mais vide ne s'affiche pas.

---

## 6. Flux clés

- **Auth admin** : `middleware.ts` (matcher `/admin/*` et `/api/*`) redirige vers `/admin/login` si pas de session. Super-admin voit tous les mariages ; un membre ne voit que les siens (`wedding_members`).
- **RSVP invité** (public, sans compte) : lien `/{slug}?code=XXXX#rsvp` → `get_invitation` pré-remplit le formulaire si réponse existante → `submit_rsvp`. Code unique par invitation.
- **Upload fichier** : client `uploadFile()` réduit l'image (≤2000px, JPEG q0.85) → `POST /api/upload` (vérifie session + `can_manage` + type MIME) → renvoie URL présignée R2 → `PUT` direct vers R2. Clé : `weddings/{id}/{timestamp}-{rand}.{ext}`.
- **Diffusion invitations** : `Guests.tsx` génère un lien WhatsApp pré-rempli (`wa.me/{phone}?text=...`) et permet copier-lien + export CSV (séparateur `;`, BOM UTF-8 pour Excel).
- **Modération livre d'or** : messages `approved=false` par défaut ; l'admin valide/masque/supprime dans l'onglet « Livre d'or ».

---

## 7. État d'avancement réel (vérifié dans le code)

**L'application est globalement complète au niveau MVP.** Les 11 onglets de l'éditeur sont réellement implémentés (y compris modération du livre d'or et gestion des accès/suppression du mariage) — contrairement à ce qu'une lecture rapide pourrait suggérer.

✅ **Fait et fonctionnel**
- Sites publics, les 2 concepts (cinéma, embarquement), sections activables + réordonnables
- RSVP par code (ré-éditable), stats, export CSV, lien WhatsApp par invité
- Auth admin (login / signup / reset), garde middleware
- Éditeur 11 onglets : Général, Apparence (concept + color pickers), Sections, Programme & dress code, Histoire & verset, Invités & RSVP, Hébergement & FAQ, Cadeaux, Photos, Livre d'or, Accès
- Upload R2 (auth + droits + MIME + auto-shrink)
- Import d'invités en masse (coller depuis Excel)
- Gestion des membres (ajout par email, rôles couple/planner), suppression de mariage
- Compte à rebours, musique de fond, SEO/OG (noindex si brouillon), responsive

🟡 **Partiel**
- **Notifications email** (via Resend) : ✅ confirmation RSVP à l'invité (si email renseigné) ; ✅ alerte aux mariés à chaque réponse ; ✅ alerte aux mariés à chaque message du livre d'or (toutes vers `notify_email`). ❌ encore à faire : rappels automatiques avant date limite.
- **Schéma SQL / RLS / RPC versionnés** dans le repo (voir §9)
- **Tests** (unitaires / e2e), **ESLint/Prettier** configurés
- **Multi-langue** : champ `language` présent mais UI 100% FR
- Pas d'analytics de contributions reçues (cadeaux)
- Pas de rappel/relance automatique des invités sans réponse

---

## 8. Risques & dette technique

| # | Sujet | Impact | Détail |
|---|---|---|---|
| R1 | **Backend non versionné** | ✅ Résolu (2026-12-04) | Schéma complet (tables, RLS, 20 policies, 10 fonctions, index, triggers, droits) extrait et figé dans `supabase/migrations/0000_init.sql` (+ `supabase/README.md`). |
| R2 | **Base Supabase en pause (INACTIVE)** | 🟠 | Le projet `ugldalcrovkogfpucavu` était INACTIVE au 2026-12-04. À réactiver avant toute démo/mise en prod. |
| R3 | **Clés Supabase en dur** dans `lib/env.ts` | 🟡 | Clés *publishable* (publiques) donc acceptable, mais à basculer en variables d'env pour la propreté/rotation. |
| R4 | **Travail non committé** | 🟠 | Presque tout le code est non suivi par git (1 seul commit initial). Risque de perte. |
| R5 | **Pas de lint/test/CI** | 🟡 | Qualité non garantie à l'échelle. |
| R6 | **Slugs réservés** non protégés côté UI | 🟡 | `admin`, `api`, `demo` pourraient entrer en collision avec un slug mariage (à valider côté RPC/contrainte). |
| R7 | `<img>` natifs partout | 🟢 | Pas de `next/image` → pas d'optimisation auto (acceptable, images déjà réduites à l'upload). |

---

## 9. Backend Supabase : à récupérer d'urgence

Le point le plus important pour « finir comme un pro ». Dès que la base est réactivée :

> ✅ **Fait (2026-12-04)** : schéma complet versionné dans `supabase/migrations/0000_init.sql` + `supabase/README.md`. Reste optionnel : un `supabase/seed.sql` pour recréer la démo (`/demo`, code `DEMO2027`). Le fichier `0000_init.sql` n'a volontairement **pas** été exécuté sur la prod (déjà provisionnée) — il sert aux environnements neufs et à la revue.

---

## 10. Roadmap priorisée « finir comme un pro »

> Ordre recommandé. Cocher au fur et à mesure.

### Palier 0 — Filet de sécurité (avant tout)
- [ ] Committer l'état actuel sur une branche (R4).
- [ ] Réactiver la base Supabase, extraire schéma+RLS+RPC → `supabase/migrations` (R1, R2, R9).
- [ ] Ajouter ESLint + Prettier + script `lint` dans `package.json` (R5).
- [ ] Passer les clés Supabase en variables d'env (R3).

### Palier 1 — Finir les manques fonctionnels
- [x] **Confirmation RSVP par email à l'invité** (Resend) — champ email optionnel sur le formulaire, récap reconstruit côté serveur. Fichiers : `lib/email.ts`, `app/api/rsvp-confirm/route.ts`, `components/site/RsvpForm.tsx`. Reste à configurer `RESEND_API_KEY` + `RESEND_FROM` (domaine vérifié) pour l'envoi réel.
- [x] **Alerte email aux mariés** à chaque réponse (Resend). Adresse(s) réglée(s) dans l'admin → champ `notify_email` du mariage (migration `supabase/migrations/0001_add_notify_email.sql`, **appliquée en base le 2026-12-04**). Envoi depuis `/api/rsvp-confirm` (confirmation invité + alerte mariés dans le même appel).
- [x] **Alerte email livre d'or** aux mariés à chaque nouveau message (Resend, vers `notify_email`). Fichiers : `lib/email.ts` (`guestbookAlertEmail`), `app/api/guestbook-notify/route.ts`, `components/site/Guestbook.tsx`. Validé navigateur. Contenu = texte libre du message (pas de reconstruction DB possible : la ligne non validée est masquée par RLS), revalidé/tronqué côté serveur.
- [ ] **Emails transactionnels (suite)** : rappels automatiques avant date limite (cron / Supabase Edge Function).
- [ ] **Relance invités sans réponse** : bouton « générer les messages WhatsApp des “en attente” » dans l'onglet Invités.
- [ ] **Validation des slugs réservés** (R6) à la création.
- [ ] **Page 404 soignée** + page d'erreur de code RSVP plus guidante.

### Palier 2 — Qualité produit / UI-UX (rôle design)
- [ ] Revue d'accessibilité (contrastes des 4 palettes, focus visibles, labels/aria, navigation clavier).
- [ ] États de chargement/vide/erreur homogènes (skeletons, toasts cohérents).
- [ ] Onboarding admin : écran de bienvenue + checklist « votre site en 5 étapes ».
- [ ] Prévisualisation live du concept dans l'onglet Apparence.
- [ ] Micro-interactions (transitions sobres), peaufinage mobile de chaque concept.

### Palier 3 — Croissance / robustesse
- [ ] Tests e2e du parcours RSVP (Playwright) + tests des RPC.
- [ ] Analytics de contributions (cadeaux reçus) et tableau de bord mariés.
- [ ] Multi-langue (FR/EN) en s'appuyant sur le champ `language`.
- [ ] Rôles plus fins + journal d'activité.

---

## 11. Conventions de code (observées — à respecter)

- **Composants** : Server Components par défaut ; `"use client"` seulement si état/événements.
- **Styles** : **pas de CSS-in-JS ni Tailwind** — classes dans `globals.css`. Réutiliser les classes existantes (`.panel`, `.field`, `.a-btn`, `.btn`, `.card`, `.pill`, `.stat`, `.tabs`…). Styles admin en thème clair (`.admin*`), site public via variables `--*`.
- **Data** : accès Supabase direct côté client pour l'admin (protégé par RLS) ; RPC pour tout ce qui est public ou sensible.
- **Langue** : UI, libellés et messages **en français**.
- **Nommage** : tables/colonnes `snake_case`, types TS dans `lib/types.ts` (garder synchro avec le SQL).
- **Nouvelles entités enfants** (liste CRUD simple liée à un mariage) : réutiliser `ChildList` plutôt que réécrire.
- **Uploads** : toujours passer par `uploadFile()` (jamais de PUT R2 en dur ailleurs).

---

## 12. Déploiement & configuration

**Vercel** : importer le repo, puis renseigner les variables (`.env.example`) :
- R2 : `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `R2_PUBLIC_URL`.
- Emails : `RESEND_API_KEY`, `RESEND_FROM` (ex. `Nos Noces <noces@votredomaine.com>`, domaine vérifié dans Resend). Sans ces variables, le RSVP fonctionne toujours : l'email est simplement ignoré.

**Supabase** → Authentication → URL Configuration :
- Site URL = URL Vercel
- Redirect URLs = `<url>/**`

**Cloudflare R2** : bucket + accès public (r2.dev ou domaine) + token *Object Read & Write* + CORS (PUT/GET, origines Vercel + `http://localhost:3000`). Détails dans `README.md`.

**Local** : `npm install` puis `npm run dev`.

**Premier lancement** : créer le compte super-admin (`josuekristo5@gmail.com`), confirmer l'email, `+ Nouveau mariage`, remplir, publier ; les mariés créent leur compte puis sont ajoutés via l'onglet Accès.

---

## 13. Repères rapides

| Info | Valeur |
|---|---|
| Projet Supabase | `mariages` — ref `ugldalcrovkogfpucavu` (région eu-west-3, Postgres 17) |
| Super-admin | `josuekristo5@gmail.com` |
| Démo | `/demo`, code invité `DEMO2027` |
| Branche git | `main` (1 commit initial — le reste non committé) |
| Scripts | `npm run dev` / `build` / `start` |

---

## 14. Journal des décisions

> À compléter à chaque session (date — décision — pourquoi).

- **2026-12-04** — Création de ce dossier projet après audit complet du code. Constat : app MVP quasi complète ; priorité n°1 = versionner le backend Supabase (schéma/RLS/RPC) et sécuriser le travail git.
- **2026-12-04** — Ajout de la **confirmation RSVP par email** (Resend). Choix : destinataire = l'invité uniquement (les invités n'ont pas d'email stocké → champ optionnel ajouté au formulaire, email non persisté en base donc zéro modif du backend Supabase). Le contenu de l'email est reconstruit côté serveur (`/api/rsvp-confirm`) à partir du RPC `get_invitation` pour éviter toute injection par le client. Envoi best-effort : un échec email ne bloque jamais l'enregistrement de la réponse.
- **2026-12-04** — Ajout de l'**alerte email aux mariés** à chaque réponse. Choix : colonne `notify_email` sur `weddings` (réglée dans l'admin), plutôt que les emails des comptes membres (inaccessibles côté serveur public sans service-role, et le super-admin recevrait tout). Première **migration versionnée** : `supabase/migrations/0001_add_notify_email.sql`. Les deux emails (confirmation invité + alerte mariés) partent du même appel `/api/rsvp-confirm`, désormais déclenché à chaque réponse. ⚠️ `notify_email` est lue côté serveur uniquement (jamais passée aux composants client), mais reste techniquement lisible via une requête anon directe sur `weddings` — durcissement possible plus tard (grant colonne / RPC dédié) si besoin. Migration appliquée en base le 2026-12-04 après réactivation par l'utilisateur (⚠️ ne jamais appliquer de migration pendant l'état `COMING_UP` : la base à moitié restaurée a d'abord renvoyé « relation public.weddings does not exist » — attendre `ACTIVE_HEALTHY`). Table `profiles` repérée au passage (à documenter). **Testé de bout en bout le 2026-12-04**
- **2026-12-04** — **Repositionnement France** : mobile money (M-Pesa/Airtel/Orange) retiré au profit de virement bancaire / cagnotte en ligne / PayPal (admin + données démo), placeholders `+243 → +33`, fuseaux horaires recentrés France/Europe/DOM-TOM. Aucun indice d'attribution IA trouvé dans le code.
- **2026-12-04** — Recherche design (Dribbble/Pinterest/Awwwards…) + création de [DESIGN.md](./DESIGN.md) : critique de l'existant (6 « tells » template, surtout le squelette commun qui fait mourir le concept au scroll) + recommandations sourcées par thème (cinéma, magazine, embarquement, wax) et plan d'action priorisé. Rien n'a encore été implémenté côté design — ce sont des recommandations.
- **2026-12-04** — **Alerte email livre d'or** : les mariés reçoivent un email (vers `notify_email`) à chaque nouveau message, avec lien de validation. Route `/api/guestbook-notify` + template `guestbookAlertEmail`. Testé de bout en bout sur `/demo` (POST 200, Resend OK). Le message étant masqué par RLS tant qu'il n'est pas validé, le contenu est transmis par le client puis revalidé/tronqué côté serveur (comme `sign_guestbook`).
- **2026-12-04** — **Seed de démo** : `supabase/seed.sql` (idempotent) recrée le mariage « Daniel & Grâce » `/demo` + le guest `DEMO2027` pour un env. neuf. Menu du mariage démo francisé au passage (« Poulet moambe » → options FR), en base et dans le seed.
- **2026-12-04** — **Backend Supabase versionné (R1 résolu)** : schéma réel extrait de la base (11 tables, RLS + 20 policies, 10 fonctions dont les RPC `SECURITY DEFINER`, index, triggers `weddings_touch` + `on_auth_user_created`, droits anon/authenticated) → `supabase/migrations/0000_init.sql` (re-exécutable, non lancé sur la prod) + `supabase/README.md`. Découverte consignée : super-admin `josuekristo5@gmail.com` **codé en dur** dans `handle_new_user`.
- **2026-12-04** — **Finitions design** : bloc crédits « casting » cortège (cinéma, classe `.party`), révélations au scroll sobres (CSS natif `animation-timeline`, sous `@supports` + `prefers-reduced-motion`, dégradation propre), focus visible homogène sur le site, contraste `--muted` relevé (62→72 %).
- **2026-12-04** — **Partage des codes amélioré** (`components/admin/Guests.tsx`) : bouton « Copier le code » par invité + « Copier les liens » dans la barre d'outils (copie tous les invités affichés — filtre/recherche un groupe puis copie, avec compteur). Rappel : les codes sont générés par défaut Postgres sur `guests.code`.
- **2026-12-04** — **Embarquement poussé plus loin** : encoches de perforation (demi-cercles CSS) sur les cartes-ticket + liseré corail « gate » sur les événements.
- **2026-12-04** — **Thèmes Embarquement & Wax refondus** (les 4 concepts sont désormais traités au niveau senior). Embarquement : coupons détachables (perforations CSS), panneaux ticket blancs, mono pour les données, hero vidéo + voile. Wax : panneaux crème à filet or, labels serif italique, motif or en séparateur discret (restraint), hero vidéo bougie. Validés navigateur. Codes d'invitation : **générés par défaut Postgres** sur `guests.code` (voir §4).
- **2026-12-04** — **Thème Cinéma refondu** + **capacité média (vidéo/images) sur tous les thèmes**. Ajout colonne `weddings.video_url` (migration `0002`, appliquée), `lib/media.ts` (médias par défaut par concept, hotlink CDN Pexels vérifié, licence Pexels sans attribution), composant `<HeroBg>` (vidéo muette en boucle → image → dégradé), champ vidéo dans l'admin (Apparence). Cinéma : hero vidéo + grain + cartes filmiques + repères pellicule. Validé navigateur (cinéma + embarquement). Détails & sources : [DESIGN.md](./DESIGN.md) §7. Reste : embarquement & wax (refonte complète ; leurs heros ont déjà la vidéo).
- **2026-12-19** — **Cinéma : hero « key art » + bande-annonce + rangée épisodes** (suite de la parodie streaming, médias libres de droit). (1) **Fond hero étalonné** : teinte chaude rouge/or (radial `--primary`/`--accent`), letterbox renforcé, zoom lent « Ken Burns » (sous `prefers-reduced-motion: no-preference`), sur le bokeh existant. (2) **Bande-annonce** : bouton clair « ▶ Bande-annonce » (`components/site/TrailerButton.tsx`, client) ouvrant une **vidéo plein écran** muette en boucle, rendue via **`createPortal` vers `document.body`** (indispensable : `.hero-cinema .inner` a `z-index:2` et piégeait la modal sous la nav). Source = `w.video_url` sinon `CINEMA_TRAILER` (clip salle de cinéma Pexels `3134589`, CDN vérifié) ajouté à `lib/media.ts`. (3) **Rangée « Épisodes de la saison »** : le programme (`events`) en tuiles-posters façon Netflix (image cinéma de `CONCEPT_MEDIA.cinema.gallery` en fond, « Épisode N » mono, titre Anton, horaire·ville), scroll horizontal, liens vers `#events`. Fonction `Actions` (devenue inutile) retirée, actions inline dans `Cinema`. `tsc` = 0, validé navigateur (hero étalonné, modal plein écran après fix portal, rangée épisodes). Portée tenue : cinéma uniquement, concept embarquement intact.
- **2026-12-19** — **Concept cinéma poussé en « parodie streaming »** (inspiré d'un site repéré par l'utilisateur, sans le copier, et sans aucun élément de marque tiers). Ajout d'une **intro en motion design** (`components/site/CinemaIntro.tsx`, client) : le monogramme du couple (initiales, « & » rouge) se dessine sur fond noir avec un faisceau lumineux qui balaie, mention « Un film original », puis révèle le hero. Ident 100 % maison (aucun logo, nom, police ni « N » de Netflix). Rejouée à chaque visite, **sans son**, bouton « Passer », désactivée sous `prefers-reduced-motion`. Typo cinéma passée de Bebas Neue à **Anton** (proche de Netflix Sans, Google Fonts) via `.c-cinema --display` : titre hero + compte à rebours bien plus « affiche streaming ». Hero : ancien `.label` remplacé par un badge `.cine-badge` (mark initiales + « Un film original »). Police **Cormorant retirée** du chargement (`app/layout.tsx`), inutilisée depuis le retrait du wax. L'intro et le badge héritent des couleurs du mariage (variables de thème). Portée volontairement limitée au **hero + intro** (reste du cinéma inchangé). `tsc` = 0, validé navigateur sur `/demo` (intro plein écran + hero).
- **2026-12-19** — **Admin refondu au niveau senior** (dashboard + éditeur). Choix produit : **dashboard pro neutre** (façon Linear/Vercel/Notion), monochrome gris + pills de statut sémantiques, pas d'ivoire/or (l'admin est un outil, distinct de la landing). Système CSS `.admin` réécrit avec variables (`--bg/--panel/--ink/--line/--hover`...), inputs avec focus ring, boutons/pills/tables/stats/concepts raffinés : la cascade met à jour tout l'admin (dashboard, éditeur, invités, photos, login, compte). **Éditeur** : les 11 onglets horizontaux (qui débordaient sur 2 lignes) remplacés par une **sidebar groupée** (Le site / Contenu / Invités / Accès), section active en pastille sombre (`components/admin/Editor.tsx` : `GROUPS` + `TAB_LABEL`, markup `.ed/.ed-nav/.ed-content`, responsive ≤860px en barre horizontale). **Dashboard** : cartes mariage `.wed-card` avec avatar aux initiales sur la couleur `theme.primary` du mariage (seule touche d'identité par-mariage), nom, slug/date, pill, chevron (`app/admin/page.tsx`). Règles respectées : zéro tiret cadratin, labels de groupe en casse normale (pas d'eyebrow). `tsc` = 0. Validé au navigateur (super-admin) : dashboard, éditeur Général + Apparence.
- **2026-12-19** — **Landing produit-led refondue** (`/`). Remplacement du hero centré générique par une vraie page de vente façon Linear/Framer réchauffée mariage : nav sticky, hero (titre éditorial + 2 mockups des univers construits en HTML/CSS avec les vrais visuels et styles), bandeau de preuve, showcase des 2 univers (palette + vrais titres de rubriques tirés de `CONCEPT_TITLES`), grille de 6 fonctionnalités (icônes SVG filaires), 3 étapes, bande lifestyle, manifeste, CTA final, footer. Namespace CSS isolé `.lp-*` dans `globals.css` (zéro collision site/admin). Fichiers : `app/page.tsx` (réécrit), `app/globals.css`. Médias : réutilise `CONCEPT_MEDIA` pour les mockups + 2 visuels landing (table `16120234`, bouquet `14684495`, CTA bougie `36781742`), tous Pexels vérifiés. **Passe mobile faite** (breakpoints 920/560 : nav condensée avec Connexion masquée sur téléphone, hero empilé, mockups stackés, grilles 1 colonne), validée au navigateur jusqu'à 500px.
- **2026-12-19** — **Règles dures anti-« tells IA »** (feedback utilisateur, voir [DESIGN.md](./DESIGN.md) §0) : (1) jamais de tiret cadratin `—` dans le copy visible (utiliser point/virgule/deux-points) ; (2) jamais de micro-label en capitales (« eyebrow ») au-dessus d'un grand titre. Appliqué à la landing (4 eyebrows retirés, copy reformulé, bandeau de preuve en casse normale).
- **2026-12-19** — **Réduction à 2 univers** : retrait des concepts `magazine` et `wax` ; la plateforme ne propose plus que `cinema` (défaut) et `boarding`. Touché : `lib/types.ts` (type `Concept` + `CONCEPTS`), `lib/media.ts` (`CONCEPT_MEDIA`), `lib/format.ts` (`CONCEPT_TITLES`), `components/site/Hero.tsx` (switch + fonctions `Magazine`/`Wax` supprimées), `app/[slug]/page.tsx` (fallback titres → `cinema`, retrait `wax-band`), `app/globals.css` (blocs `.c-magazine`/`.c-wax`/hero retirés), `0000_init.sql` (contrainte). Nouvelle migration **`0003_retire_concepts.sql`** (reclasse les mariages magazine/wax → cinéma puis resserre la contrainte ; à appliquer quand la base est `ACTIVE_HEALTHY`). `tsc --noEmit` = 0. Le code tolère déjà un concept inconnu (hero `default: Cinema`). Contexte : refonte de la **landing** « produit-led » en cours (montrer les univers) — passer de 4 à 2 simplifie le positionnement. [DESIGN.md](./DESIGN.md) §2 : sections magazine/wax marquées archivées.
- **2026-12-19** — **Vérification de la référence** : PROJET.md + DESIGN.md relus contre le code actuel. Un seul fichier modifié depuis le 4 déc (`app/layout.tsx`, conforme). Dérive corrigée : palette par défaut du concept `magazine` en §5 (ancienne `#111111/#B08D57/…` → réelle `#141414/#86897B/#FAFAF8/#141414`, monochrome/sauge, cf. `CONCEPTS` dans `types.ts`). Reste toujours non committé (R4, 1 seul commit initial).
- **2026-12-04** — **Thème Magazine refondu** (discipline éditoriale Kinfolk) : surcharges `.c-magazine` dans `globals.css` + palette par défaut monochrome encre/ivoire + accent sauge (`CONCEPTS`, `types.ts`). Markup partagé inchangé (autres concepts intacts). Validé au navigateur sur `/demo` (basculé temporairement en magazine puis remis en cinéma à l'identique). Reste : cinéma, embarquement, wax. Voir [DESIGN.md](./DESIGN.md) §2. sur `/demo` (code `DEMO2027`) : RSVP enregistré, `POST /api/rsvp-confirm 200`, confirmation invité `sent:true` (message « Un récapitulatif vient de vous être envoyé par email » affiché), alerte mariés envoyée (`notify_email` démo). `RESEND_FROM` encore sur `onboarding@resend.dev` → livraison réelle limitée à l'adresse du compte Resend tant qu'un domaine n'est pas vérifié.

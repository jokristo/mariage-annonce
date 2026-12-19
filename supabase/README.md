# Supabase — schéma & migrations

Projet : **mariages** (ref `ugldalcrovkogfpucavu`, région eu-west-3, Postgres 17).

## Fichiers

| Fichier | Rôle | Appliqué en prod ? |
|---|---|---|
| `migrations/0000_init.sql` | **Snapshot complet** du schéma (tables, RLS, 20 policies, 10 fonctions, index, triggers, droits). Extrait du dashboard le 2026-12-04 et figé. | ❌ Non — la prod était déjà provisionnée à la main. Sert aux environnements neufs + à la revue. |
| `migrations/0001_add_notify_email.sql` | Ajoute `weddings.notify_email` (alerte RSVP aux mariés). | ✅ Oui (2026-12-04) |
| `migrations/0002_add_video_url.sql` | Ajoute `weddings.video_url` (vidéo de hero). | ✅ Oui (2026-12-04) |
| `seed.sql` | Données de démo (mariage « Daniel & Grâce » `/demo`, code invité `DEMO2027`). Idempotent. | — (optionnel, pour env. neuf) |

> `0000_init.sql` inclut déjà `notify_email` et `video_url` (c'est un snapshot de l'état courant). `0001`/`0002` restent pour l'historique et sont idempotents (`add column if not exists`). Sur une base **neuve**, exécuter `0000` suffit.

## Sécurité (résumé)

- **RLS activé sur les 11 tables.** Les helpers `is_published(wid)`, `can_manage(wid)`, `is_super_admin()` (tous `SECURITY DEFINER`) portent la logique.
- Lecture publique du contenu si le mariage est `published` ; écriture réservée aux gestionnaires (`wedding_members` ou super-admin).
- Les actions invité (sans compte) passent par des **RPC `SECURITY DEFINER`** : `get_invitation`, `submit_rsvp`, `sign_guestbook` (exécutables par `anon`).
- Les RPC admin `list_members`, `add_member_by_email` ne sont **pas** exécutables par `anon` (connexion requise).
- **Super-admin** : `handle_new_user` (trigger sur `auth.users`) crée le profil à l'inscription et marque `is_super_admin = true` pour l'email **codé en dur** `josuekristo5@gmail.com`.

## Recréer un environnement neuf

Sur une base Supabase vierge : exécuter `migrations/0000_init.sql`, puis (optionnel) `seed.sql` pour la démo. SQL Editor ou `supabase db` en CLI. Le trigger sur `auth.users` nécessite les droits sur le schéma `auth` (rôle `postgres`/service).

`seed.sql` est idempotent (il efface puis recrée la démo) : sûr à rejouer sur un env. de dev. Ne pas le lancer en prod si vous ne voulez pas réinitialiser `/demo`.

## ⚠️ Ne pas lancer `0000_init.sql` sur la base de production actuelle
Elle contient déjà le schéma **et les données**. Le fichier est re-exécutable (`if not exists` / `or replace` / `drop policy if exists`) mais le lancer en prod remplacerait inutilement policies et fonctions en live. Pour un vrai test d'exécution, utiliser une base neuve ou une *branch* Supabase.

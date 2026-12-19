-- 0003_retire_concepts.sql
-- Retrait des univers « magazine » et « wax ». La plateforme ne propose plus que
-- deux concepts : « cinema » (défaut / phare) et « boarding » (carte d'embarquement).
--
-- ⚠️ À n'appliquer que lorsque la base est ACTIVE_HEALTHY (jamais pendant une
--    restauration/COMING_UP). Le code tolère déjà un concept inconnu : le hero et
--    les titres de section retombent sur « cinema » (voir components/site/Hero.tsx
--    et app/[slug]/page.tsx). Cette migration aligne la base sur le code.

-- 1) Reclasser les mariages existants réglés sur un concept retiré vers « cinema »,
--    avec sa palette par défaut (le couple pourra re-choisir « boarding » ensuite).
update public.weddings
set concept = 'cinema',
    theme = '{"primary":"#B3122E","accent":"#D9B36C","background":"#0D0C0F","text":"#F4EFE6"}'::jsonb
where concept in ('magazine', 'wax');

-- 2) Resserrer la contrainte de concept sur les deux univers restants.
alter table public.weddings drop constraint if exists weddings_concept_check;
alter table public.weddings
  add constraint weddings_concept_check check (concept = any (array['cinema', 'boarding']));

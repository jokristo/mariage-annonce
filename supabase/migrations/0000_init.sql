-- =============================================================================
-- Nos Noces — schéma de base (snapshot versionné)
-- =============================================================================
-- Ce fichier est un INSTANTANÉ fidèle du schéma créé à la main dans le dashboard
-- Supabase (projet « mariages »), extrait le 2026-12-04 et figé pour versionnage.
--
-- ⚠️  NE PAS exécuter sur la base de PRODUCTION existante : elle est déjà
--     provisionnée. Ce baseline sert (1) à recréer un environnement neuf
--     (local / staging) et (2) de référence lisible et révisable du schéma.
--     Les colonnes notify_email et video_url (ajoutées par 0001/0002) sont
--     déjà incluses ici ; 0001/0002 restent pour l'historique et sont
--     idempotents (add column if not exists).
--
-- Re-exécutable : if not exists / or replace / drop policy if exists.
-- Ordre : extensions → tables → index → fonctions → RLS/policies → triggers → droits.
-- =============================================================================

-- ---------- Extensions -------------------------------------------------------
create extension if not exists pgcrypto with schema extensions;   -- gen_random_bytes
-- gen_random_uuid() est natif (PG13+).

-- ---------- Tables -----------------------------------------------------------

create table if not exists public.weddings (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null unique,
  status           text not null default 'draft',
  partner1         text not null default '',
  partner2         text not null default '',
  wedding_date     timestamptz,
  timezone         text not null default 'Europe/Paris',
  language         text not null default 'fr',
  concept          text not null default 'cinema',
  theme            jsonb not null default '{"text": "#F5F1EA", "accent": "#C9A45C", "primary": "#8B1E2D", "background": "#0E0E10"}'::jsonb,
  tagline          text,
  cover_url        text,
  og_image_url     text,
  music_url        text,
  story            text,
  story_items      jsonb not null default '[]'::jsonb,
  wedding_party    jsonb not null default '[]'::jsonb,
  verse_text       text,
  verse_ref        text,
  contact_name     text,
  contact_phone    text,
  contact_whatsapp text,
  rsvp_deadline    date,
  rsvp_note        text,
  menu_options     jsonb not null default '[]'::jsonb,
  gift_intro       text,
  gift_list_url    text,
  practical_info   text,
  sections         jsonb not null default '[{"on": true, "key": "story"}, {"on": true, "key": "events"}, {"on": true, "key": "dresscode"}, {"on": true, "key": "rsvp"}, {"on": true, "key": "hotels"}, {"on": true, "key": "gifts"}, {"on": true, "key": "gallery"}, {"on": true, "key": "faq"}, {"on": true, "key": "guestbook"}]'::jsonb,
  created_by       uuid references auth.users(id),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  notify_email     text,
  video_url        text,
  constraint weddings_status_check  check (status = any (array['draft','published'])),
  constraint weddings_concept_check check (concept = any (array['cinema','magazine','boarding','wax'])),
  constraint weddings_slug_check    check (slug ~ '^[a-z0-9-]{3,80}$')
);

create table if not exists public.profiles (
  id             uuid primary key references auth.users(id) on delete cascade,
  email          text unique,
  full_name      text,
  is_super_admin boolean not null default false,
  created_at     timestamptz not null default now()
);

create table if not exists public.events (
  id               uuid primary key default gen_random_uuid(),
  wedding_id       uuid not null references public.weddings(id) on delete cascade,
  position         integer not null default 0,
  name             text not null,
  starts_at        timestamptz,
  venue            text,
  address          text,
  maps_url         text,
  description      text,
  dresscode_text   text,
  dresscode_colors jsonb not null default '[]'::jsonb
);

create table if not exists public.hotels (
  id            uuid primary key default gen_random_uuid(),
  wedding_id    uuid not null references public.weddings(id) on delete cascade,
  position      integer not null default 0,
  name          text not null,
  address       text,
  distance_text text,
  booking_url   text
);

create table if not exists public.faqs (
  id         uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  position   integer not null default 0,
  question   text not null,
  answer     text not null default ''
);

create table if not exists public.payment_methods (
  id          uuid primary key default gen_random_uuid(),
  wedding_id  uuid not null references public.weddings(id) on delete cascade,
  position    integer not null default 0,
  label       text not null,
  value       text not null,
  holder_name text
);

create table if not exists public.photos (
  id         uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  position   integer not null default 0,
  url        text not null,
  caption    text,
  created_at timestamptz not null default now()
);

create table if not exists public.guests (
  id          uuid primary key default gen_random_uuid(),
  wedding_id  uuid not null references public.weddings(id) on delete cascade,
  name        text not null,
  code        text not null unique default upper(substr(encode(gen_random_bytes(6), 'hex'::text), 1, 8)),
  max_seats   integer not null default 1,
  phone       text,
  group_label text,
  notes       text,
  created_at  timestamptz not null default now(),
  constraint guests_max_seats_check check (max_seats >= 1 and max_seats <= 20)
);

create table if not exists public.rsvps (
  id             uuid primary key default gen_random_uuid(),
  guest_id       uuid not null unique references public.guests(id) on delete cascade,
  attending      boolean not null,
  seats          integer not null default 0,
  event_ids      uuid[] not null default '{}'::uuid[],
  attendee_names text,
  menu_choice    text,
  dietary        text,
  message        text,
  responded_at   timestamptz not null default now()
);

create table if not exists public.guestbook (
  id         uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  author     text not null,
  message    text not null,
  approved   boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.wedding_members (
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  user_id    uuid not null references auth.users(id) on delete cascade,
  role       text not null default 'couple',
  primary key (wedding_id, user_id),
  constraint wedding_members_role_check check (role = any (array['couple','planner']))
);

-- ---------- Index ------------------------------------------------------------
create index if not exists events_wedding_id_idx          on public.events(wedding_id);
create index if not exists faqs_wedding_id_idx            on public.faqs(wedding_id);
create index if not exists guestbook_wedding_id_idx       on public.guestbook(wedding_id);
create index if not exists guests_wedding_id_idx          on public.guests(wedding_id);
create index if not exists hotels_wedding_id_idx          on public.hotels(wedding_id);
create index if not exists payment_methods_wedding_id_idx on public.payment_methods(wedding_id);
create index if not exists photos_wedding_id_idx          on public.photos(wedding_id);
create index if not exists wedding_members_user_id_idx    on public.wedding_members(user_id);

-- ---------- Fonctions --------------------------------------------------------
-- Helpers de sécurité (appelés par les policies RLS) + RPC publiques + triggers.
-- Toutes en SECURITY DEFINER avec search_path figé (sauf touch_updated_at).

create or replace function public.touch_updated_at()
 returns trigger language plpgsql
 set search_path to 'public'
as $function$
begin new.updated_at = now(); return new; end $function$;

create or replace function public.is_super_admin()
 returns boolean language sql stable security definer
 set search_path to 'public', 'auth'
as $function$
  select exists (
    select 1 from public.profiles p join auth.users u on u.id = p.id
    where p.id = auth.uid() and p.is_super_admin and u.email_confirmed_at is not null
  );
$function$;

create or replace function public.is_published(wid uuid)
 returns boolean language sql stable security definer
 set search_path to 'public'
as $function$
  select exists (select 1 from public.weddings w where w.id = wid and w.status = 'published');
$function$;

create or replace function public.can_manage(wid uuid)
 returns boolean language sql stable security definer
 set search_path to 'public'
as $function$
  select public.is_super_admin() or exists (
    select 1 from public.wedding_members m where m.wedding_id = wid and m.user_id = auth.uid()
  );
$function$;

create or replace function public.get_invitation(p_slug text, p_code text)
 returns json language plpgsql stable security definer
 set search_path to 'public'
as $function$
declare g record; r record;
begin
  select gu.* into g from public.guests gu join public.weddings w on w.id = gu.wedding_id
   where w.slug = p_slug and w.status = 'published' and gu.code = upper(trim(p_code));
  if not found then return null; end if;
  select * into r from public.rsvps where guest_id = g.id;
  return json_build_object('name', g.name, 'max_seats', g.max_seats, 'code', g.code,
    'rsvp', case when r.id is null then null else row_to_json(r) end);
end $function$;

create or replace function public.submit_rsvp(p_slug text, p_code text, p_attending boolean, p_seats integer, p_event_ids uuid[], p_attendee_names text, p_menu_choice text, p_dietary text, p_message text)
 returns json language plpgsql security definer
 set search_path to 'public'
as $function$
declare g record; w record; s int;
begin
  select gu.*, wd.rsvp_deadline as deadline into g
    from public.guests gu join public.weddings wd on wd.id = gu.wedding_id
   where wd.slug = p_slug and wd.status = 'published' and gu.code = upper(trim(p_code));
  if not found then raise exception 'Code invalide'; end if;
  if g.deadline is not null and current_date > g.deadline then
    raise exception 'La date limite de réponse est dépassée';
  end if;
  s := case when p_attending then greatest(1, least(coalesce(p_seats,1), g.max_seats)) else 0 end;
  insert into public.rsvps (guest_id, attending, seats, event_ids, attendee_names, menu_choice, dietary, message, responded_at)
  values (g.id, p_attending, s, coalesce(p_event_ids,'{}'), left(p_attendee_names,500), left(p_menu_choice,200), left(p_dietary,500), left(p_message,1000), now())
  on conflict (guest_id) do update set attending = excluded.attending, seats = excluded.seats,
    event_ids = excluded.event_ids, attendee_names = excluded.attendee_names, menu_choice = excluded.menu_choice,
    dietary = excluded.dietary, message = excluded.message, responded_at = now();
  return json_build_object('ok', true, 'seats', s);
end $function$;

create or replace function public.sign_guestbook(p_slug text, p_author text, p_message text)
 returns json language plpgsql security definer
 set search_path to 'public'
as $function$
declare wid uuid;
begin
  select id into wid from public.weddings where slug = p_slug and status = 'published';
  if wid is null then raise exception 'Mariage introuvable'; end if;
  if length(trim(coalesce(p_author,''))) = 0 or length(trim(coalesce(p_message,''))) = 0 then
    raise exception 'Nom et message requis';
  end if;
  insert into public.guestbook (wedding_id, author, message) values (wid, left(trim(p_author),80), left(trim(p_message),1000));
  return json_build_object('ok', true);
end $function$;

create or replace function public.list_members(p_wedding uuid)
 returns table(user_id uuid, email text, role text)
 language sql stable security definer
 set search_path to 'public'
as $function$
  select m.user_id, p.email, m.role from public.wedding_members m join public.profiles p on p.id = m.user_id
  where m.wedding_id = p_wedding and public.can_manage(p_wedding);
$function$;

create or replace function public.add_member_by_email(p_wedding uuid, p_email text, p_role text default 'couple')
 returns json language plpgsql security definer
 set search_path to 'public'
as $function$
declare uid uuid;
begin
  if not public.is_super_admin() then raise exception 'Accès refusé'; end if;
  select id into uid from public.profiles where email = lower(trim(p_email));
  if uid is null then raise exception 'Aucun compte avec cet email. La personne doit d''abord créer son compte.'; end if;
  insert into public.wedding_members (wedding_id, user_id, role) values (p_wedding, uid, p_role)
  on conflict (wedding_id, user_id) do update set role = excluded.role;
  return json_build_object('ok', true);
end $function$;

-- Crée le profil à l'inscription et marque le super-admin (email codé en dur).
create or replace function public.handle_new_user()
 returns trigger language plpgsql security definer
 set search_path to 'public'
as $function$
begin
  insert into public.profiles (id, email, full_name, is_super_admin)
  values (new.id, lower(new.email), coalesce(new.raw_user_meta_data->>'full_name',''),
          lower(new.email) = 'josuekristo5@gmail.com')
  on conflict (id) do nothing;
  return new;
end $function$;

-- ---------- RLS --------------------------------------------------------------
alter table public.weddings        enable row level security;
alter table public.profiles        enable row level security;
alter table public.events          enable row level security;
alter table public.hotels          enable row level security;
alter table public.faqs            enable row level security;
alter table public.payment_methods enable row level security;
alter table public.photos          enable row level security;
alter table public.guests          enable row level security;
alter table public.rsvps           enable row level security;
alter table public.guestbook       enable row level security;
alter table public.wedding_members enable row level security;

-- weddings
drop policy if exists weddings_select on public.weddings;
create policy weddings_select on public.weddings for select to public using (status = 'published' or can_manage(id));
drop policy if exists weddings_insert on public.weddings;
create policy weddings_insert on public.weddings for insert to public with check (is_super_admin());
drop policy if exists weddings_update on public.weddings;
create policy weddings_update on public.weddings for update to public using (can_manage(id)) with check (can_manage(id));
drop policy if exists weddings_delete on public.weddings;
create policy weddings_delete on public.weddings for delete to public using (is_super_admin());

-- profiles (lecture seule ; écriture via trigger handle_new_user)
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles for select to public using (id = auth.uid() or is_super_admin());

-- contenu enfant lisible si mariage publié OU gérable ; écriture réservée aux gestionnaires
drop policy if exists events_select on public.events;
create policy events_select on public.events for select to public using (is_published(wedding_id) or can_manage(wedding_id));
drop policy if exists events_write on public.events;
create policy events_write on public.events for all to public using (can_manage(wedding_id)) with check (can_manage(wedding_id));

drop policy if exists hotels_select on public.hotels;
create policy hotels_select on public.hotels for select to public using (is_published(wedding_id) or can_manage(wedding_id));
drop policy if exists hotels_write on public.hotels;
create policy hotels_write on public.hotels for all to public using (can_manage(wedding_id)) with check (can_manage(wedding_id));

drop policy if exists faqs_select on public.faqs;
create policy faqs_select on public.faqs for select to public using (is_published(wedding_id) or can_manage(wedding_id));
drop policy if exists faqs_write on public.faqs;
create policy faqs_write on public.faqs for all to public using (can_manage(wedding_id)) with check (can_manage(wedding_id));

drop policy if exists payment_methods_select on public.payment_methods;
create policy payment_methods_select on public.payment_methods for select to public using (is_published(wedding_id) or can_manage(wedding_id));
drop policy if exists payment_methods_write on public.payment_methods;
create policy payment_methods_write on public.payment_methods for all to public using (can_manage(wedding_id)) with check (can_manage(wedding_id));

drop policy if exists photos_select on public.photos;
create policy photos_select on public.photos for select to public using (is_published(wedding_id) or can_manage(wedding_id));
drop policy if exists photos_write on public.photos;
create policy photos_write on public.photos for all to public using (can_manage(wedding_id)) with check (can_manage(wedding_id));

-- guests : géré uniquement par les gestionnaires (invités passent par les RPC)
drop policy if exists guests_all on public.guests;
create policy guests_all on public.guests for all to public using (can_manage(wedding_id)) with check (can_manage(wedding_id));

-- rsvps : gestionnaires du mariage du guest (soumission publique via submit_rsvp)
drop policy if exists rsvps_all on public.rsvps;
create policy rsvps_all on public.rsvps for all to public
  using (exists (select 1 from public.guests g where g.id = rsvps.guest_id and can_manage(g.wedding_id)))
  with check (exists (select 1 from public.guests g where g.id = rsvps.guest_id and can_manage(g.wedding_id)));

-- guestbook : lecture des messages approuvés (publié) ou gestion ; dépôt via sign_guestbook (pas de policy insert)
drop policy if exists guestbook_select on public.guestbook;
create policy guestbook_select on public.guestbook for select to public using ((approved and is_published(wedding_id)) or can_manage(wedding_id));
drop policy if exists guestbook_manage on public.guestbook;
create policy guestbook_manage on public.guestbook for update to public using (can_manage(wedding_id)) with check (can_manage(wedding_id));
drop policy if exists guestbook_delete on public.guestbook;
create policy guestbook_delete on public.guestbook for delete to public using (can_manage(wedding_id));

-- wedding_members : voir ses propres accès ou ceux qu'on gère ; écriture super-admin uniquement
drop policy if exists members_select on public.wedding_members;
create policy members_select on public.wedding_members for select to public using (user_id = auth.uid() or can_manage(wedding_id));
drop policy if exists members_write on public.wedding_members;
create policy members_write on public.wedding_members for all to public using (is_super_admin()) with check (is_super_admin());

-- ---------- Triggers ---------------------------------------------------------
drop trigger if exists weddings_touch on public.weddings;
create trigger weddings_touch before update on public.weddings
  for each row execute function public.touch_updated_at();

-- Trigger sur auth.users (nécessite les droits sur le schéma auth — rôle postgres/service).
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Droits (rôles Supabase) ------------------------------------------
-- Tables : accès large, filtré par RLS.
grant all on table public.weddings, public.profiles, public.events, public.hotels,
  public.faqs, public.payment_methods, public.photos, public.guests, public.rsvps,
  public.guestbook, public.wedding_members
  to anon, authenticated, service_role;

-- Fonctions publiques (RPC accessibles au visiteur anonyme).
grant execute on function public.is_published(uuid)             to anon, authenticated, service_role;
grant execute on function public.can_manage(uuid)               to anon, authenticated, service_role;
grant execute on function public.is_super_admin()               to anon, authenticated, service_role;
grant execute on function public.get_invitation(text, text)     to anon, authenticated, service_role;
grant execute on function public.submit_rsvp(text, text, boolean, integer, uuid[], text, text, text, text) to anon, authenticated, service_role;
grant execute on function public.sign_guestbook(text, text, text) to anon, authenticated, service_role;
grant execute on function public.touch_updated_at()             to anon, authenticated, service_role;

-- Fonctions réservées aux comptes connectés (admin) : on retire l'accès public/anon.
revoke all on function public.list_members(uuid) from public;
grant execute on function public.list_members(uuid) to authenticated, service_role;
revoke all on function public.add_member_by_email(uuid, text, text) from public;
grant execute on function public.add_member_by_email(uuid, text, text) to authenticated, service_role;

-- Fonction de trigger : service_role uniquement.
revoke all on function public.handle_new_user() from public;
grant execute on function public.handle_new_user() to service_role;

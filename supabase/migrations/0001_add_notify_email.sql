-- Alerte email aux mariés : adresse(s) qui reçoit une notification à chaque réponse RSVP.
-- Plusieurs adresses possibles, séparées par des virgules. Lue uniquement côté serveur.
alter table public.weddings
  add column if not exists notify_email text;

comment on column public.weddings.notify_email is
  'Adresse(s) email notifiée(s) à chaque RSVP (séparées par des virgules). Lue côté serveur uniquement.';

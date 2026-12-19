-- =============================================================================
-- Nos Noces — données de démo (mariage « Daniel & Grâce », /demo)
-- =============================================================================
-- Recrée le mariage d'exemple pour un environnement neuf (local / staging).
-- Code invité de test : DEMO2027.
--
-- À exécuter APRÈS supabase/migrations/0000_init.sql.
-- Idempotent : efface la démo existante (cascade) puis la recrée.
-- N'inclut volontairement ni réponse RSVP, ni notify_email (démo propre, n'envoie
-- d'email à personne). Sans cover_url/video_url, le hero utilise le média par
-- défaut du concept (lib/media.ts).
-- =============================================================================

begin;

delete from public.weddings where slug = 'demo';   -- cascade : events, guests, etc.

insert into public.weddings
  (id, slug, status, partner1, partner2, wedding_date, timezone, language, concept, theme,
   tagline, story, verse_text, verse_ref,
   contact_name, contact_phone, contact_whatsapp,
   rsvp_deadline, rsvp_note, menu_options, gift_intro, gift_list_url)
values (
  'f2425dce-1532-4eb1-a54a-1d0791383a0a', 'demo', 'published', 'Daniel', 'Grâce',
  '2027-06-19 11:00:00+00', 'Europe/Paris', 'fr', 'cinema',
  '{"text":"#F4EFE6","accent":"#D9B36C","primary":"#B3122E","background":"#0D0C0F"}'::jsonb,
  'Une histoire écrite par Dieu, à vivre avec vous.',
  E'Tout a commencé par une amitié, dans une chorale du dimanche.\n\nPas à pas, le Seigneur a construit entre nous une relation fondée sur la confiance, la foi et la sincérité.\n\nAujourd''hui, nous sommes heureux de célébrer notre union à vos côtés.',
  'Mets-moi comme un sceau sur ton cœur, comme un sceau sur ton bras ; car l''amour est fort comme la mort.',
  'Cantique des cantiques 8:6',
  'Wedding planner', '+33 6 00 00 00 00', '+33600000000',
  '2027-05-15', 'Merci de répondre avec le code personnel reçu avec votre invitation.',
  '["Filet de bœuf, sauce aux morilles","Dos de cabillaud","Menu végétarien"]'::jsonb,
  'Votre présence est déjà le plus beau des cadeaux. Si vous souhaitez nous gâter, voici quelques options.',
  'https://example.com/liste'
);

insert into public.events (wedding_id, position, name, starts_at, venue, address, maps_url, description, dresscode_text, dresscode_colors) values
  ('f2425dce-1532-4eb1-a54a-1d0791383a0a', 1, 'Cérémonie religieuse', '2027-06-19 11:00:00+00', 'Église Évangélique', '15 rue de l''Exemple, 75000 Paris', 'https://maps.google.com/?q=Paris', 'Accueil des invités dès 12h30.', 'Couleurs pastel bienvenues.',
    '[{"hex":"#E8C4C4","name":"Rose poudré"},{"hex":"#B7C4A4","name":"Vert sauge"},{"hex":"#C8B6D8","name":"Lilas"},{"hex":"#F2C6A8","name":"Pêche"}]'::jsonb),
  ('f2425dce-1532-4eb1-a54a-1d0791383a0a', 2, 'Vin d''honneur', '2027-06-19 13:30:00+00', 'Jardin du domaine', '15 rue de l''Exemple, 75000 Paris', 'https://maps.google.com/?q=Paris', null, null, '[]'::jsonb),
  ('f2425dce-1532-4eb1-a54a-1d0791383a0a', 3, 'Soirée', '2027-06-19 17:00:00+00', 'Salle Les Lumières', '8 avenue du Bal, 75000 Paris', 'https://maps.google.com/?q=Paris', 'Dîner, discours et danse.', 'Tenue de soirée, tons chauds.',
    '[{"hex":"#6E1B2A","name":"Bordeaux"},{"hex":"#B87333","name":"Caramel"},{"hex":"#6B6B3A","name":"Vert olive"},{"hex":"#D9C7A7","name":"Beige"}]'::jsonb);

insert into public.hotels (wedding_id, position, name, address, distance_text, booking_url) values
  ('f2425dce-1532-4eb1-a54a-1d0791383a0a', 1, 'Hôtel du Parc', '3 allée des Fleurs, Paris', '10 min en voiture', 'https://example.com'),
  ('f2425dce-1532-4eb1-a54a-1d0791383a0a', 2, 'Hôtel Central', '10 avenue Centrale, Paris', '13 min en voiture', 'https://example.com');

insert into public.faqs (wedding_id, position, question, answer) values
  ('f2425dce-1532-4eb1-a54a-1d0791383a0a', 1, 'Puis-je venir accompagné(e) ?', 'Le nombre de places est indiqué sur votre invitation. Merci de ne pas ajouter d''invité sans l''accord des mariés.'),
  ('f2425dce-1532-4eb1-a54a-1d0791383a0a', 2, 'Les enfants sont-ils invités ?', 'Nous avons choisi une célébration entre adultes. Merci de votre compréhension.'),
  ('f2425dce-1532-4eb1-a54a-1d0791383a0a', 3, 'Y a-t-il un parking ?', 'Oui, un parking gratuit est disponible sur place.');

insert into public.payment_methods (wedding_id, position, label, value, holder_name) values
  ('f2425dce-1532-4eb1-a54a-1d0791383a0a', 1, 'Virement bancaire', 'FR76 3000 4000 0100 0012 3456 789', 'Daniel & Grâce'),
  ('f2425dce-1532-4eb1-a54a-1d0791383a0a', 2, 'Cagnotte en ligne', 'https://www.leetchi.com/c/mariage-daniel-et-grace', null);

-- Invité de démo avec code fixe (écrase le code aléatoire par défaut).
insert into public.guests (wedding_id, name, code, max_seats, group_label) values
  ('f2425dce-1532-4eb1-a54a-1d0791383a0a', 'Famille Exemple', 'DEMO2027', 2, 'Famille');

commit;

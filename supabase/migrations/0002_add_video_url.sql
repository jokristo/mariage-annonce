-- Vidéo de fond du hero (facultative), par mariage.
-- Si vide : on retombe sur cover_url, puis sur le média par défaut du concept.
alter table public.weddings
  add column if not exists video_url text;

comment on column public.weddings.video_url is
  'URL d''une vidéo de fond pour le hero (mp4/webm). Si vide, on utilise cover_url puis le média par défaut du concept.';

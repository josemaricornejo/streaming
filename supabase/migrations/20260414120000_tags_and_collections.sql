-- Tags tipados + relación N:M con works + colecciones (filas) con reglas JSON.
-- MVP: include/exclude por slug de tag + sort rating_desc | latest

create type public.tag_type as enum ('genre', 'format', 'theme', 'mood');

create table public.tags (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  name        text not null,
  type        public.tag_type not null default 'theme',
  created_at  timestamptz not null default now(),
  constraint tags_slug_format check (slug ~ '^[a-z0-9-]+$')
);

comment on table public.tags is 'Etiquetas reutilizables (género, formato, tema, mood).';

create table public.work_tags (
  work_id uuid not null references public.works (id) on delete cascade,
  tag_id  uuid not null references public.tags (id) on delete cascade,
  primary key (work_id, tag_id)
);

create index idx_work_tags_tag_id on public.work_tags (tag_id);
create index idx_work_tags_work_id on public.work_tags (work_id);

comment on table public.work_tags is 'Relación N:M obras ↔ tags.';

create table public.collections (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique,
  name          text not null,
  rules         jsonb not null default '{}',
  sort_order    int not null default 0,
  is_active     boolean not null default true,
  show_on_home  boolean not null default true,
  created_at    timestamptz not null default now(),
  constraint collections_slug_format check (slug ~ '^[a-z0-9-]+$')
);

comment on table public.collections is
  'Filas del home / landing: reglas JSON (include/exclude tag slugs, sort).';
comment on column public.collections.rules is
  'Ej: {"include":["terror"],"exclude":[],"sort":"rating_desc"}';

create index idx_collections_active_home on public.collections (is_active, show_on_home, sort_order);

-- RLS
alter table public.tags enable row level security;
alter table public.work_tags enable row level security;
alter table public.collections enable row level security;

create policy "tags: lectura pública"
  on public.tags for select using (true);

create policy "tags: admin todo"
  on public.tags for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "work_tags: lectura pública"
  on public.work_tags for select using (true);

create policy "work_tags: admin todo"
  on public.work_tags for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "collections: lectura pública activas"
  on public.collections for select
  using (is_active = true);

create policy "collections: admin todo"
  on public.collections for all
  using (public.is_admin())
  with check (public.is_admin());

-- Datos mínimos: tags de ejemplo + dos filas equivalentes al home clásico
insert into public.tags (slug, name, type) values
  ('terror', 'Terror', 'genre'),
  ('sci-fi', 'Ciencia ficción', 'genre'),
  ('drama', 'Drama', 'genre'),
  ('corto', 'Corto', 'format'),
  ('ia', 'IA', 'theme'),
  ('oscuro', 'Oscuro', 'mood')
on conflict (slug) do nothing;

insert into public.collections (slug, name, rules, sort_order, show_on_home) values
  (
    'top-rated',
    'Lo más valorado',
    '{"include":[],"exclude":[],"sort":"rating_desc"}'::jsonb,
    0,
    true
  ),
  (
    'latest',
    'Recién añadidos',
    '{"include":[],"exclude":[],"sort":"latest"}'::jsonb,
    1,
    true
  )
on conflict (slug) do nothing;

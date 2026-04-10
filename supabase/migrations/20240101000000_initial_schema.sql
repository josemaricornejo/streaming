-- ==========================================================================
-- Migration: 20240101000000_initial_schema
-- Descripción: Esquema inicial de la base de datos — AI Cinema App
--
-- Tablas: profiles, categories, works, reviews, watchlist
-- Índices: búsqueda full-text, foreign keys, filtros frecuentes
-- Triggers: updated_at automático
--
-- NOTA: Las políticas RLS se definen en la migration 0.6 (rls_policies.sql)
-- ==========================================================================

-- ==========================================================================
-- TABLA: profiles
-- Extiende auth.users de Supabase con datos del perfil de usuario
-- ==========================================================================
create table public.profiles (
  -- PK vinculada 1:1 con auth.users
  id             uuid        primary key references auth.users (id) on delete cascade,

  -- Identidad pública
  username       text        not null unique,
  display_name   text,
  avatar_url     text,
  bio            text,

  -- Rol en el sistema
  role           public.user_role not null default 'viewer',

  -- Datos del creador (solo relevantes si role = 'creator')
  website_url    text,
  instagram_url  text,
  twitter_url    text,
  youtube_url    text,

  -- Metadatos
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),

  -- Constraints
  constraint username_min_length check (char_length(username) >= 3),
  constraint username_format     check (username ~ '^[a-z0-9_-]+$'),
  constraint bio_max_length      check (char_length(bio) <= 500)
);

comment on table public.profiles is
  'Perfiles públicos de usuario. Extiende auth.users de Supabase.';

comment on column public.profiles.role is
  'Rol del usuario: viewer (espectador), creator (artista IA), admin (curador).';

-- ==========================================================================
-- TABLA: categories
-- Categorías del catálogo (Ciencia Ficción, Terror, Animación...)
-- ==========================================================================
create table public.categories (
  id          uuid        primary key default gen_random_uuid(),
  name        text        not null unique,
  slug        text        not null unique,
  description text,
  cover_url   text,
  sort_order  int         not null default 0,
  created_at  timestamptz not null default now(),

  constraint slug_format check (slug ~ '^[a-z0-9-]+$')
);

comment on table public.categories is
  'Categorías y géneros del catálogo (Sci-Fi, Terror, Documental, etc.).';

-- ==========================================================================
-- TABLA: works
-- Las obras del catálogo (cortometrajes, series, etc.)
-- ==========================================================================
create table public.works (
  id              uuid            primary key default gen_random_uuid(),

  -- Identidad
  title           text            not null,
  slug            text            not null unique,
  description     text,

  -- Vídeo (embed externo)
  embed_url       text            not null,
  embed_provider  text            not null default 'youtube', -- 'youtube' | 'vimeo'
  video_id        text,           -- ID del vídeo en YouTube/Vimeo (extraído vía API)
  thumbnail_url   text,
  duration_secs   int,            -- Duración en segundos (extraído vía YouTube Data API)

  -- Ciclo de vida
  status          public.work_status not null default 'pending',
  rejection_reason text,          -- Motivo de rechazo (si status = 'rejected')
  submitted_at    timestamptz     not null default now(),
  approved_at     timestamptz,
  rejected_at     timestamptz,

  -- Creador
  creator_id      uuid            not null references public.profiles (id) on delete cascade,

  -- Categoría principal
  category_id     uuid            references public.categories (id) on delete set null,

  -- Ficha técnica IA — campo JSONB flexible
  -- Estructura esperada:
  -- {
  --   "video_models": ["Sora", "Runway"],
  --   "image_models": ["Midjourney", "Flux"],
  --   "audio_models": ["ElevenLabs", "Udio"],
  --   "other_tools":  ["DaVinci Resolve", "Magnific"],
  --   "prompt_highlights": ["The astronaut floats through..."]
  -- }
  ai_stack        jsonb           not null default '{}',

  -- Ratings cacheados (actualizados por trigger/función en cada review)
  rating_count    int             not null default 0,
  rating_sum      int             not null default 0,
  rating_bayesian numeric(4, 2)  not null default 0,  -- Bayesian Average (ver función en 0.5)

  -- Metadatos
  is_staff_pick   boolean         not null default false,
  release_year    smallint,
  deleted_at      timestamptz,    -- Soft delete
  created_at      timestamptz     not null default now(),
  updated_at      timestamptz     not null default now(),

  -- Constraints
  constraint slug_format        check (slug ~ '^[a-z0-9-]+$'),
  constraint embed_provider_val check (embed_provider in ('youtube', 'vimeo')),
  constraint duration_positive  check (duration_secs is null or duration_secs > 0),
  constraint rating_count_pos   check (rating_count >= 0),
  constraint rating_sum_pos     check (rating_sum >= 0)
);

comment on table public.works is
  'Obras del catálogo (cortometrajes, series generadas con IA).';

comment on column public.works.ai_stack is
  'Ficha técnica IA en JSONB. Flexible para soportar nuevas herramientas sin migraciones.';

comment on column public.works.rating_bayesian is
  'Bayesian Average calculado con los parámetros globales del catálogo. Ver función compute_bayesian_rating().';

comment on column public.works.deleted_at is
  'Soft delete: las obras no se borran físicamente para preservar integridad de reseñas.';

-- ==========================================================================
-- TABLA: reviews
-- Reseñas y puntuaciones de los usuarios sobre las obras
-- ==========================================================================
create table public.reviews (
  id              uuid        primary key default gen_random_uuid(),

  -- Relaciones
  work_id         uuid        not null references public.works (id) on delete cascade,
  user_id         uuid        not null references public.profiles (id) on delete cascade,

  -- Contenido
  rating          smallint    not null,  -- 1 a 5 estrellas
  comment_text    text,
  spoiler_flag    boolean     not null default false,
  technical_score smallint,  -- Puntuación específica al uso de la IA (1-5)

  -- Metadatos
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),

  -- Restricciones de negocio
  constraint rating_range         check (rating between 1 and 5),
  constraint technical_score_range check (technical_score is null or technical_score between 1 and 5),
  constraint comment_max_length   check (char_length(comment_text) <= 2000),
  -- REGLA DE NEGOCIO: un usuario solo puede tener UNA reseña por obra
  unique (work_id, user_id)
);

comment on table public.reviews is
  'Reseñas y puntuaciones de los usuarios. Un usuario = un voto por obra (voto único autenticado).';

-- ==========================================================================
-- TABLA: watchlist
-- "Mi Lista" — obras guardadas por cada usuario para ver después
-- ==========================================================================
create table public.watchlist (
  user_id    uuid        not null references public.profiles (id) on delete cascade,
  work_id    uuid        not null references public.works (id) on delete cascade,
  added_at   timestamptz not null default now(),

  primary key (user_id, work_id)
);

comment on table public.watchlist is
  'Lista de obras guardadas por usuario ("Añadir a Mi Lista"). Sincronizable offline.';

-- ==========================================================================
-- ÍNDICES — Optimización de consultas frecuentes
-- ==========================================================================

-- Búsqueda full-text en título y descripción de obras (pg_trgm)
create index idx_works_title_trgm
  on public.works using gin (title gin_trgm_ops);

create index idx_works_description_trgm
  on public.works using gin (description gin_trgm_ops);

-- Búsqueda por username de creador
create index idx_profiles_username_trgm
  on public.profiles using gin (username gin_trgm_ops);

-- Filtros frecuentes en el catálogo
create index idx_works_status        on public.works (status);
create index idx_works_creator_id    on public.works (creator_id);
create index idx_works_category_id   on public.works (category_id);
create index idx_works_staff_pick    on public.works (is_staff_pick) where is_staff_pick = true;
create index idx_works_approved_at   on public.works (approved_at desc) where status = 'approved';
create index idx_works_bayesian      on public.works (rating_bayesian desc) where status = 'approved';
create index idx_works_deleted_at    on public.works (deleted_at) where deleted_at is null;

-- Índice para búsqueda en ai_stack (JSONB)
create index idx_works_ai_stack on public.works using gin (ai_stack);

-- Reviews por obra (para la sección de reseñas de cada ficha)
create index idx_reviews_work_id    on public.reviews (work_id, created_at desc);
create index idx_reviews_user_id    on public.reviews (user_id);

-- Watchlist
create index idx_watchlist_user_id  on public.watchlist (user_id, added_at desc);

-- ==========================================================================
-- TRIGGERS — updated_at automático
-- ==========================================================================

-- Trigger para profiles
create trigger profiles_updated_at
  before update on public.profiles
  for each row execute procedure moddatetime (updated_at);

-- Trigger para works
create trigger works_updated_at
  before update on public.works
  for each row execute procedure moddatetime (updated_at);

-- Trigger para reviews
create trigger reviews_updated_at
  before update on public.reviews
  for each row execute procedure moddatetime (updated_at);

-- ==========================================================================
-- FUNCIÓN: handle_new_user
-- Crea automáticamente un perfil en public.profiles cuando Supabase Auth
-- registra un nuevo usuario en auth.users
-- ==========================================================================
create or replace function public.handle_new_user()
  returns trigger
  language plpgsql
  security definer
  set search_path = public
as $$
declare
  v_username text;
begin
  -- Derivar username del email o del metadata de Google OAuth
  v_username := coalesce(
    new.raw_user_meta_data ->> 'preferred_username',
    new.raw_user_meta_data ->> 'user_name',
    -- Tomar la parte antes del @ del email y sanitizar
    regexp_replace(split_part(new.email, '@', 1), '[^a-z0-9_-]', '_', 'g')
  );

  -- Garantizar unicidad añadiendo sufijo aleatorio si el username ya existe
  while exists (select 1 from public.profiles where username = v_username) loop
    v_username := v_username || '_' || floor(random() * 9000 + 1000)::text;
  end loop;

  insert into public.profiles (id, username, display_name, avatar_url, role)
  values (
    new.id,
    v_username,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.raw_user_meta_data ->> 'avatar_url',
    'viewer'  -- Rol por defecto al registrarse
  );

  return new;
end;
$$;

-- Trigger que dispara handle_new_user al crear un usuario en Supabase Auth
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

comment on function public.handle_new_user is
  'Crea el perfil público automáticamente tras el registro. Compatible con Email y Google OAuth.';

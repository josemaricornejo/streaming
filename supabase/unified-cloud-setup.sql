-- REINICIO LIMPIO: Borramos todas las tablas públicas para evitar errores 'already exists'
DROP SCHEMA public CASCADE;
CREATE SCHEMA public;
GRANT ALL ON SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON SCHEMA public TO PUBLIC;
-- ==========================================================================
-- Migration: 00000000000000_init_extensions
-- Descripción: Habilitación de extensiones de PostgreSQL necesarias
--              para el proyecto AI Cinema App
--
-- Se ejecuta ANTES de cualquier tabla o política RLS.
-- Ejecutar como: superuser (postgres)
-- ==========================================================================

-- UUID generation (para PKs)
create extension if not exists "uuid-ossp" schema extensions;

-- pgcrypto (para hashing y funciones criptográficas)
create extension if not exists "pgcrypto" schema extensions;

-- pg_trgm (para búsqueda de texto ILIKE optimizada con trigrams)
-- Permite índices GIN sobre campos de texto para búsquedas rápidas de título,
-- descripción y nombre del creador
create extension if not exists "pg_trgm" schema extensions;

-- unaccent (para búsquedas sin acento: "pelicula" encuentra "película")
create extension if not exists "unaccent" schema extensions;

-- moddatetime (para actualizar updated_at automáticamente via trigger)
create extension if not exists "moddatetime" schema extensions;

-- ==========================================================================
-- Tipos ENUM globales del proyecto
-- ==========================================================================

-- Roles del sistema (vinculado a auth.users via app_metadata)
create type public.user_role as enum (
  'viewer',   -- Espectador: puede ver contenido, votar, reseñar
  'creator',  -- Creador: puede enviar obras al catálogo
  'admin'     -- Administrador: control total + moderación
);

-- Estado del ciclo de vida de una obra
create type public.work_status as enum (
  'pending',   -- Recién enviada, esperando revisión del admin
  'approved',  -- Aprobada y visible en el catálogo público
  'rejected'   -- Rechazada por el admin (con motivo)
);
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
-- ==========================================================================
-- Migration: 20240102000000_complete_schema
-- Paso 0.5: Esquema de base de datos completo
--
-- Añade a la migration 0.4:
-- 1. Campo JSONB `production_metadata` en works (contexto de producción)
-- 2. Función `compute_bayesian_rating()` — fórmula estilo IMDB
-- 3. Función + trigger `refresh_work_ratings()` — mantiene el caché de ratings
-- 4. Función `generate_slug()` + trigger — slugs automáticos desde el título
-- 5. Tabla `ai_tools` — catálogo de herramientas IA disponibles
-- 6. Vista `public.catalog_works` — catálogo público optimizado para queries
-- 7. Vista `public.work_detail` — ficha completa de una obra
-- ==========================================================================

-- ==========================================================================
-- 1. CAMPO production_metadata en works
--
-- Contiene información sobre el proceso de producción, más allá del
-- AI Stack técnico. Incluye datos narrativos y de contexto editorial.
--
-- Estructura esperada:
-- {
--   "director_statement": "Esta obra nació de...",
--   "production_notes":   "Rodada en 3 semanas usando...",
--   "festival_selections": ["AIFF 2024", "Cannes XR"],
--   "awards":             ["Best Sci-Fi Short - AIFF 2024"],
--   "content_warnings":   ["violence", "flashing_lights"],
--   "language":           "es",
--   "subtitles":          ["en", "fr"],
--   "aspect_ratio":       "2.39:1",
--   "color_grade":        "Rec.709",
--   "render_time_hours":  72
-- }
-- ==========================================================================
alter table public.works
  add column production_metadata jsonb not null default '{}';

comment on column public.works.production_metadata is
  'Metadatos del proceso de producción: declaración del director, notas, premios, advertencias de contenido, idioma, subtítulos, ratio de aspecto, etc.';

-- Índice para búsqueda en production_metadata (premios, selecciones, idioma)
create index idx_works_production_metadata
  on public.works using gin (production_metadata);

-- ==========================================================================
-- 2. TABLA ai_tools — Catálogo de herramientas IA
--
-- Lista maestra de las herramientas de IA reconocidas por la plataforma.
-- Los creadores seleccionan de este catálogo para su ai_stack,
-- garantizando consistencia en nombres y categorías.
-- ==========================================================================
create table public.ai_tools (
  id          uuid        primary key default gen_random_uuid(),
  name        text        not null unique,         -- "Sora", "Runway", "Midjourney"
  slug        text        not null unique,         -- "sora", "runway", "midjourney"
  category    text        not null,                -- 'video' | 'image' | 'audio' | 'editing' | 'upscale' | 'other'
  description text,
  logo_url    text,
  website_url text,
  is_active   boolean     not null default true,   -- false = deprecada
  sort_order  int         not null default 0,
  created_at  timestamptz not null default now(),

  constraint slug_format    check (slug ~ '^[a-z0-9-]+$'),
  constraint category_valid check (category in ('video', 'image', 'audio', 'editing', 'upscale', 'other'))
);

comment on table public.ai_tools is
  'Catálogo maestro de herramientas de IA disponibles para el AI Stack de las obras.';

create index idx_ai_tools_category on public.ai_tools (category, sort_order);
create index idx_ai_tools_active   on public.ai_tools (is_active) where is_active = true;

-- ==========================================================================
-- 3. FUNCIÓN: generate_slug(title text) → text
--
-- Convierte un título en un slug URL-safe.
-- Ejemplos:
--   "El último horizonte"  → "el-ultimo-horizonte"
--   "AI: The Final Act"    → "ai-the-final-act"
-- ==========================================================================
create or replace function public.generate_slug(title text)
  returns text
  language plpgsql
  immutable
  set search_path = public, extensions
as $$
declare
  v_slug text;
begin
  v_slug := lower(title);
  -- Quitar acentos usando unaccent
  v_slug := unaccent(v_slug);
  -- Reemplazar caracteres no alfanuméricos por guiones
  v_slug := regexp_replace(v_slug, '[^a-z0-9]+', '-', 'g');
  -- Eliminar guiones al inicio y al final
  v_slug := trim(both '-' from v_slug);
  -- Truncar a 100 caracteres para URLs razonables
  v_slug := substr(v_slug, 1, 100);
  return v_slug;
end;
$$;

comment on function public.generate_slug is
  'Genera un slug URL-safe a partir de un título. Elimina acentos y caracteres especiales.';

-- Función para garantizar slugs únicos en works
create or replace function public.make_unique_slug(base_slug text, exclude_id uuid default null)
  returns text
  language plpgsql
  set search_path = public
as $$
declare
  v_slug     text := base_slug;
  v_counter  int  := 1;
begin
  loop
    if exclude_id is null then
      exit when not exists (select 1 from public.works where slug = v_slug);
    else
      exit when not exists (select 1 from public.works where slug = v_slug and id != exclude_id);
    end if;
    v_slug    := base_slug || '-' || v_counter::text;
    v_counter := v_counter + 1;
  end loop;
  return v_slug;
end;
$$;

-- Trigger function: auto-genera slug si no se proporciona
create or replace function public.works_auto_slug()
  returns trigger
  language plpgsql
  set search_path = public
as $$
begin
  if new.slug is null or new.slug = '' then
    new.slug := public.make_unique_slug(
      public.generate_slug(new.title),
      case tg_op when 'UPDATE' then new.id else null end
    );
  end if;
  return new;
end;
$$;

create trigger works_auto_slug_trigger
  before insert or update of title on public.works
  for each row
  when (new.slug is null or new.slug = '')
  execute procedure public.works_auto_slug();

-- ==========================================================================
-- 4. FUNCIÓN: compute_bayesian_rating()
--
-- Calcula el Bayesian Average estilo IMDB/Letterboxd.
-- Fórmula: WR = (v / (v + m)) × R + (m / (v + m)) × C
--
-- Donde:
--   v = número de votos de la obra
--   m = votos mínimos para entrar en ranking (umbral global del catálogo)
--   R = media aritmética de la obra
--   C = media aritmética global del catálogo
--
-- Esto evita que un vídeo con UNA nota de 5 estrellas supere a uno con
-- 500 notas y un 4.8 de media.
-- ==========================================================================
create or replace function public.compute_bayesian_rating(
  p_rating_count int,
  p_rating_sum   int
)
  returns numeric(4, 2)
  language plpgsql
  stable
  set search_path = public
as $$
declare
  -- Umbral de votos mínimos para entrar en rankings (ajustable)
  m constant numeric := 10;
  -- Media aritmética de la obra (R)
  v_avg numeric;
  -- Media global del catálogo (C) — calculada en el momento
  v_global_avg numeric;
  -- Número de votos (v)
  v numeric := p_rating_count;
begin
  -- Si no hay votos, el bayesian es 0
  if p_rating_count = 0 then
    return 0.00;
  end if;

  -- Media de la obra
  v_avg := p_rating_sum::numeric / p_rating_count::numeric;

  -- Media global del catálogo (excluye obras sin votos)
  select coalesce(
    avg(rating_sum::numeric / nullif(rating_count, 0)),
    3.0  -- Valor por defecto si no hay datos (escala 1-5, mitad = 3)
  )
  into v_global_avg
  from public.works
  where status = 'approved'
    and rating_count > 0
    and deleted_at is null;

  -- Fórmula Bayesian Average
  return round(
    (v / (v + m)) * v_avg + (m / (v + m)) * v_global_avg,
    2
  )::numeric(4, 2);
end;
$$;

comment on function public.compute_bayesian_rating is
  'Calcula el Bayesian Average estilo IMDB. Penaliza obras con pocos votos elevando la nota hacia la media global.';

-- ==========================================================================
-- 5. FUNCIÓN + TRIGGER: refresh_work_ratings()
--
-- Mantiene el caché de ratings en works.rating_count, rating_sum y
-- rating_bayesian actualizado automáticamente cuando:
--   - Se inserta una nueva review
--   - Se actualiza el rating de una review existente
--   - Se elimina una review
-- ==========================================================================
create or replace function public.refresh_work_ratings()
  returns trigger
  language plpgsql
  security definer
  set search_path = public
as $$
declare
  v_work_id    uuid;
  v_count      int;
  v_sum        int;
  v_bayesian   numeric(4, 2);
begin
  -- Determinar qué obra actualizar según la operación
  v_work_id := case
    when tg_op = 'DELETE' then old.work_id
    else new.work_id
  end;

  -- Recalcular desde los datos reales (más fiable que incrementos)
  select
    count(*)::int,
    coalesce(sum(rating), 0)::int
  into v_count, v_sum
  from public.reviews
  where work_id = v_work_id;

  -- Calcular Bayesian Average con los nuevos datos
  v_bayesian := public.compute_bayesian_rating(v_count, v_sum);

  -- Actualizar el caché en works
  update public.works
  set
    rating_count    = v_count,
    rating_sum      = v_sum,
    rating_bayesian = v_bayesian
  where id = v_work_id;

  return null; -- Trigger AFTER, no se necesita retornar fila
end;
$$;

comment on function public.refresh_work_ratings is
  'Trigger que recalcula rating_count, rating_sum y rating_bayesian en works tras cualquier cambio en reviews.';

create trigger reviews_refresh_ratings
  after insert or update of rating or delete
  on public.reviews
  for each row execute procedure public.refresh_work_ratings();

-- ==========================================================================
-- 6. VISTA: catalog_works
--
-- Vista pública del catálogo para la home y listados.
-- Optimizada para las queries más frecuentes (filtros + ordenación).
-- Solo muestra obras aprobadas, no eliminadas.
-- ==========================================================================
create or replace view public.catalog_works
  with (security_invoker = true)
as
select
  w.id,
  w.title,
  w.slug,
  w.description,
  w.embed_url,
  w.embed_provider,
  w.video_id,
  w.thumbnail_url,
  w.duration_secs,
  w.ai_stack,
  w.rating_count,
  w.rating_sum,
  w.rating_bayesian,
  -- Media aritmética formateada
  case
    when w.rating_count > 0
    then round(w.rating_sum::numeric / w.rating_count::numeric, 1)
    else null
  end as rating_avg,
  w.is_staff_pick,
  w.release_year,
  w.approved_at,
  w.created_at,
  -- Datos del creador (join)
  p.id            as creator_id,
  p.username      as creator_username,
  p.display_name  as creator_display_name,
  p.avatar_url    as creator_avatar_url,
  -- Datos de la categoría (join)
  c.id            as category_id,
  c.name          as category_name,
  c.slug          as category_slug
from public.works w
  join public.profiles   p on p.id = w.creator_id
  left join public.categories c on c.id = w.category_id
where w.status = 'approved'
  and w.deleted_at is null;

comment on view public.catalog_works is
  'Vista del catálogo público: solo obras aprobadas con datos de creador y categoría. Usar con filtros y ordenación en el frontend.';

-- ==========================================================================
-- 7. VISTA: work_detail
--
-- Ficha completa de una obra para la página de detalle (/works/[slug]).
-- Incluye todos los campos, production_metadata y estadísticas.
-- ==========================================================================
create or replace view public.work_detail
  with (security_invoker = true)
as
select
  w.*,
  -- Media aritmética
  case
    when w.rating_count > 0
    then round(w.rating_sum::numeric / w.rating_count::numeric, 1)
    else null
  end as rating_avg,
  -- Datos del creador
  p.username      as creator_username,
  p.display_name  as creator_display_name,
  p.avatar_url    as creator_avatar_url,
  p.bio           as creator_bio,
  -- Categoría
  c.name          as category_name,
  c.slug          as category_slug
from public.works w
  join public.profiles   p on p.id = w.creator_id
  left join public.categories c on c.id = w.category_id
where w.deleted_at is null;  -- Sin filtro de status: el admin ve todas

comment on view public.work_detail is
  'Ficha completa de una obra. Sin filtro de status (el admin debe ver todas). Aplicar filtro de status en la query del frontend si el usuario no es admin.';
-- ==========================================================================
-- Migration: 20240103000000_rls_policies
-- Paso 0.6: Row Level Security — Políticas de acceso para los 4 roles
--
-- Roles del sistema:
--   · Invitado (anon)   → sin auth.uid(). Solo lectura del catálogo público.
--   · Viewer            → autenticado, role = 'viewer'. Puede votar y reseñar.
--   · Creator           → autenticado, role = 'creator'. Puede enviar obras.
--   · Admin             → autenticado, role = 'admin'. Control total.
--
-- Tablas:   profiles, categories, works, reviews, watchlist, ai_tools
-- Vistas:   catalog_works, work_detail → heredan RLS del llamante (security_invoker)
--
-- Principio: deny by default. Toda operación no cubierta por una política = BLOQUEADA.
-- ==========================================================================

-- ==========================================================================
-- FUNCIÓN HELPER: get_my_role()
-- Devuelve el rol del usuario autenticado actual desde public.profiles.
-- Se usa en todas las políticas de admin/creator para evitar subqueries repetidas.
-- `security definer` + `set search_path` evita privilege escalation.
-- ==========================================================================
create or replace function public.get_my_role()
  returns public.user_role
  language sql
  stable
  security definer
  set search_path = public
as $$
  select role
  from public.profiles
  where id = auth.uid()
  limit 1;
$$;

comment on function public.get_my_role is
  'Devuelve el rol del usuario autenticado. Usado en políticas RLS. Seguro: security definer.';

-- ==========================================================================
-- FUNCIÓN HELPER: is_admin()
-- Shorthand. Devuelve true si el usuario actual tiene rol admin.
-- ==========================================================================
create or replace function public.is_admin()
  returns boolean
  language sql
  stable
  security definer
  set search_path = public
as $$
  select coalesce(public.get_my_role() = 'admin', false);
$$;

comment on function public.is_admin is
  'Devuelve true si el usuario autenticado es admin. Usado en políticas RLS.';

-- ==========================================================================
-- FUNCIÓN HELPER: is_creator_or_admin()
-- Devuelve true si el usuario tiene rol creator o admin.
-- ==========================================================================
create or replace function public.is_creator_or_admin()
  returns boolean
  language sql
  stable
  security definer
  set search_path = public
as $$
  select coalesce(public.get_my_role() in ('creator', 'admin'), false);
$$;

-- ==========================================================================
-- HABILITAR RLS EN TODAS LAS TABLAS
-- Por defecto está DESACTIVADO. Con esto, ninguna fila es accesible
-- hasta que una política lo permita explícitamente.
-- ==========================================================================
alter table public.profiles  enable row level security;
alter table public.categories enable row level security;
alter table public.works      enable row level security;
alter table public.reviews    enable row level security;
alter table public.watchlist  enable row level security;
alter table public.ai_tools   enable row level security;

-- ==========================================================================
-- TABLA: profiles
-- ==========================================================================

-- 1. Lectura pública: cualquiera puede ver los perfiles (catálogo de creadores)
create policy "profiles: lectura pública"
  on public.profiles
  for select
  using (true);

-- 2. El usuario puede actualizar su propio perfil
create policy "profiles: edición propia"
  on public.profiles
  for update
  using  (id = auth.uid())
  with check (id = auth.uid());

-- 3. Admin puede actualizar cualquier perfil (cambiar roles, moderar)
create policy "profiles: admin actualiza cualquiera"
  on public.profiles
  for update
  using  (public.is_admin())
  with check (public.is_admin());

-- 4. INSERT bloqueado para usuarios: handle_new_user() usa security definer
--    Los usuarios NO pueden insertarse directamente un perfil

-- 5. El usuario puede eliminar su propia cuenta
create policy "profiles: eliminación propia"
  on public.profiles
  for delete
  using (id = auth.uid());

-- 6. Admin puede eliminar cualquier perfil
create policy "profiles: admin elimina"
  on public.profiles
  for delete
  using (public.is_admin());

-- ==========================================================================
-- TABLA: categories
-- ==========================================================================

-- 1. Lectura pública: las categorías son visibles para todos
create policy "categories: lectura pública"
  on public.categories
  for select
  using (true);

-- 2. Solo admin puede crear categorías
create policy "categories: admin crea"
  on public.categories
  for insert
  with check (public.is_admin());

-- 3. Solo admin puede editar categorías
create policy "categories: admin edita"
  on public.categories
  for update
  using  (public.is_admin())
  with check (public.is_admin());

-- 4. Solo admin puede eliminar categorías
create policy "categories: admin elimina"
  on public.categories
  for delete
  using (public.is_admin());

-- ==========================================================================
-- TABLA: works
-- Lógica:
--   · SELECT público → solo obras aprobadas y no eliminadas
--   · El creador puede ver TODAS sus obras (including pending/rejected)
--   · Admin ve y gestiona TODO
--   · Solo creators/admins pueden insertar obras
--   · Un creador puede editar sus obras (solo si están pending o rejected)
--   · Admin puede editar cualquier obra (incluida la aprobación)
-- ==========================================================================

-- 1. SELECT público: obras aprobadas y no eliminadas (catálogo visible)
create policy "works: lectura pública catálogo"
  on public.works
  for select
  using (
    status = 'approved'
    and deleted_at is null
  );

-- 2. El creador puede ver TODAS sus obras (pending, rejected, approved)
create policy "works: creador ve sus obras"
  on public.works
  for select
  using (creator_id = auth.uid());

-- 3. Admin ve absolutamente todo (incluidas eliminadas y pendientes)
create policy "works: admin ve todo"
  on public.works
  for select
  using (public.is_admin());

-- 4. Solo un usuario con rol creator o admin puede enviar una obra
create policy "works: creator/admin inserta"
  on public.works
  for insert
  with check (
    public.is_creator_or_admin()
    and (
      -- El creator solo puede enviar obras a su propio nombre
      creator_id = auth.uid()
      -- El admin puede crear obras a nombre de otro creador (migración de datos)
      or public.is_admin()
    )
  );

-- 5. El creador puede editar su propia obra SI está en estado pending o rejected
--    No puede editar obras ya aprobadas (para hacerlo, el admin debe intervenir)
create policy "works: creador edita propia pendiente"
  on public.works
  for update
  using (
    creator_id = auth.uid()
    and status in ('pending', 'rejected')
  )
  with check (
    creator_id = auth.uid()
    -- El creador no puede cambiar su propio status (solo admin puede aprobar)
    and status in ('pending', 'rejected')
  );

-- 6. Admin puede editar cualquier obra (aprobar, rechazar, corregir AI Stack, etc.)
create policy "works: admin edita todo"
  on public.works
  for update
  using  (public.is_admin())
  with check (public.is_admin());

-- 7. Soft delete: el creador puede marcar su obra como eliminada
--    (deleted_at = now()) pero no borrarla físicamente
--    NOTA: El frontend envía un UPDATE con deleted_at, no un DELETE real.
--    El DELETE físico está reservado para el admin.

-- 8. Admin puede eliminar físicamente una obra (caso extremo: contenido muy inapropiado)
create policy "works: admin elimina"
  on public.works
  for delete
  using (public.is_admin());

-- ==========================================================================
-- TABLA: reviews
-- Lógica:
--   · READ: cualquiera puede ver las reseñas
--   · INSERT: cualquier usuario autenticado puede reseñar (1 por obra — unique constraint)
--   · UPDATE: solo el autor de la reseña
--   · DELETE: el autor o el admin (para moderar reseñas ofensivas)
-- ==========================================================================

-- 1. Lectura pública: las reseñas son visibles para todos
create policy "reviews: lectura pública"
  on public.reviews
  for select
  using (true);

-- 2. Cualquier usuario autenticado puede crear una reseña
--    El UNIQUE (work_id, user_id) en la tabla garantiza el voto único
create policy "reviews: usuario autenticado inserta"
  on public.reviews
  for insert
  with check (
    auth.uid() is not null
    and user_id = auth.uid()
  );

-- 3. El autor puede editar su propia reseña
create policy "reviews: autor edita"
  on public.reviews
  for update
  using  (user_id = auth.uid())
  with check (user_id = auth.uid());

-- 4. El autor puede eliminar su propia reseña
create policy "reviews: autor elimina"
  on public.reviews
  for delete
  using (user_id = auth.uid());

-- 5. Admin puede eliminar cualquier reseña (moderación de contenido ofensivo)
create policy "reviews: admin elimina"
  on public.reviews
  for delete
  using (public.is_admin());

-- ==========================================================================
-- TABLA: watchlist
-- Lógica: completamente privada. Un usuario solo ve y gestiona su propia lista.
-- ==========================================================================

-- 1. El usuario solo ve sus propias entradas
create policy "watchlist: acceso propio"
  on public.watchlist
  for select
  using (user_id = auth.uid());

-- 2. El usuario puede añadir obras a su lista
create policy "watchlist: usuario añade"
  on public.watchlist
  for insert
  with check (
    auth.uid() is not null
    and user_id = auth.uid()
  );

-- 3. El usuario puede eliminar obras de su lista
create policy "watchlist: usuario elimina"
  on public.watchlist
  for delete
  using (user_id = auth.uid());

-- 4. Admin puede ver cualquier lista (para soporte y moderación)
create policy "watchlist: admin ve todo"
  on public.watchlist
  for select
  using (public.is_admin());

-- ==========================================================================
-- TABLA: ai_tools
-- El catálogo de herramientas es público para leer, pero solo admin puede gestionarlo.
-- ==========================================================================

-- 1. Lectura pública: los creadores necesitan ver las herramientas disponibles
create policy "ai_tools: lectura pública"
  on public.ai_tools
  for select
  using (true);

-- 2. Solo admin puede añadir herramientas al catálogo
create policy "ai_tools: admin crea"
  on public.ai_tools
  for insert
  with check (public.is_admin());

-- 3. Solo admin puede editar herramientas (deprecar una herramienta obsoleta, etc.)
create policy "ai_tools: admin edita"
  on public.ai_tools
  for update
  using  (public.is_admin())
  with check (public.is_admin());

-- 4. Solo admin puede eliminar herramientas
create policy "ai_tools: admin elimina"
  on public.ai_tools
  for delete
  using (public.is_admin());

-- ==========================================================================
-- FUNCIÓN: promote_to_admin(user_id uuid)
-- Permite al admin actual ascender a otro usuario al rol admin.
-- Requiere ser admin para ejecutarla (security definer con check interno).
-- USO: select promote_to_admin('uuid-del-usuario');
-- ==========================================================================
create or replace function public.promote_to_admin(target_user_id uuid)
  returns void
  language plpgsql
  security definer
  set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Solo un administrador puede promover usuarios al rol admin.'
      using errcode = 'insufficient_privilege';
  end if;

  update public.profiles
  set role = 'admin'
  where id = target_user_id;

  if not found then
    raise exception 'Usuario no encontrado: %', target_user_id
      using errcode = 'no_data_found';
  end if;
end;
$$;

comment on function public.promote_to_admin is
  'Promueve un usuario al rol admin. Solo puede ser ejecutada por un admin existente.';

-- ==========================================================================
-- FUNCIÓN: set_user_role(user_id uuid, new_role user_role)
-- Permite al admin asignar cualquier rol a un usuario.
-- ==========================================================================
create or replace function public.set_user_role(target_user_id uuid, new_role public.user_role)
  returns void
  language plpgsql
  security definer
  set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Solo un administrador puede cambiar roles de usuario.'
      using errcode = 'insufficient_privilege';
  end if;

  update public.profiles
  set role = new_role
  where id = target_user_id;

  if not found then
    raise exception 'Usuario no encontrado: %', target_user_id
      using errcode = 'no_data_found';
  end if;
end;
$$;

comment on function public.set_user_role is
  'Asigna un rol a un usuario. Solo puede ser ejecutada por un admin.';

-- ==========================================================================
-- VERIFICACIÓN: Resumen de estado RLS
-- Este SELECT puede ejecutarse en Supabase Studio para confirmar que
-- todas las tablas tienen RLS habilitado y sus políticas activas.
-- ==========================================================================
-- select
--   schemaname,
--   tablename,
--   rowsecurity as rls_enabled
-- from pg_tables
-- where schemaname = 'public'
-- order by tablename;
--
-- select
--   schemaname,
--   tablename,
--   policyname,
--   permissive,
--   roles,
--   cmd,
--   qual,
--   with_check
-- from pg_policies
-- where schemaname = 'public'
-- order by tablename, policyname;
-- ==========================================================================
-- seed.sql — Datos iniciales para el entorno de DESARROLLO
--
-- ⚠️  NO ejecutar en producción.
-- Se carga automáticamente al hacer: npx supabase db reset
-- ==========================================================================

-- ==========================================================================
-- Categorías del catálogo
-- ==========================================================================
insert into public.categories (id, name, slug, description, sort_order) values
  (gen_random_uuid(), 'Ciencia Ficción', 'ciencia-ficcion',    'Mundos futuros, tecnología e inteligencia artificial en el cine generativo.', 1),
  (gen_random_uuid(), 'Terror',          'terror',             'Atmósferas perturbadoras y narrativas oscuras generadas con IA.', 2),
  (gen_random_uuid(), 'Animación',       'animacion',          'Cortos de animación creados íntegramente con modelos generativos.', 3),
  (gen_random_uuid(), 'Documental',      'documental',         'Narrativas documentales reimaginadas con procesos de IA.', 4),
  (gen_random_uuid(), 'Drama',           'drama',              'Historias íntimas y emotivas generadas con IA.', 5),
  (gen_random_uuid(), 'Experimental',    'experimental',       'Arte audiovisual que explora los límites de la IA generativa.', 6),
  (gen_random_uuid(), 'Acción',          'accion',             'Secuencias cinematográficas de acción generadas con IA.', 7),
  (gen_random_uuid(), 'Surrealismo',     'surrealismo',        'Visiones oníricas e imposibles solo posibles con IA.', 8)
on conflict (slug) do nothing;

-- ==========================================================================
-- NOTA: Los usuarios de prueba se crean desde el dashboard de Supabase Auth
-- o usando la API de Supabase, no directamente en SQL, ya que auth.users
-- requiere el proceso de registro completo con hash de contraseña.
--
-- Para crear un usuario admin de prueba en local, usa:
--   npx supabase status → copia la URL + anon key
--   Luego registra via la API o el Studio en http://127.0.0.1:54323
-- ==========================================================================

-- ==========================================================================
-- Herramientas de IA (catálogo inicial)
-- ==========================================================================
insert into public.ai_tools (name, slug, category, logo_url, description, website_url, sort_order) values
  -- Vídeo
  ('Sora',              'sora',              'video',   'https://www.google.com/s2/favicons?domain=openai.com&sz=128',          'Modelo de generación de vídeo de OpenAI.',                              'https://openai.com/sora',                        1),
  ('Runway Gen-3',      'runway',            'video',   'https://www.google.com/s2/favicons?domain=runwayml.com&sz=128',        'Suite creativa de generación de vídeo con IA de Runway.',               'https://runwayml.com',                           2),
  ('Luma Dream Machine','luma',              'video',   'https://www.google.com/s2/favicons?domain=lumalabs.ai&sz=128',          'Generación de vídeo realista con cámara libre de Luma AI.',             'https://lumalabs.ai',                            3),
  ('Kling',             'kling',             'video',   'https://www.google.com/s2/favicons?domain=klingai.com&sz=128',          'Modelo de vídeo cinematográfico de Kuaishou.',                          'https://klingai.com',                            4),
  ('Hailuo',            'hailuo',            'video',   'https://www.google.com/s2/favicons?domain=hailuoai.com&sz=128',         'Modelo de vídeo generativo de alta calidad de MiniMax.',                'https://hailuoai.com',                           5),
  ('Pika',              'pika',              'video',   'https://www.google.com/s2/favicons?domain=pika.art&sz=128',             'Plataforma de creación de vídeo con IA.',                               'https://pika.art',                               6),
  ('Veo 2',             'veo2',              'video',   'https://www.google.com/s2/favicons?domain=deepmind.google&sz=128',      'Modelo de generación de vídeo de Google DeepMind.',                     'https://deepmind.google',                        7),
  ('Wan 2.1',           'wan',               'video',   'https://www.google.com/s2/favicons?domain=wan-video.github.io&sz=128',  'Modelo de vídeo open-source de Alibaba.',                               'https://wan-video.github.io',                    8),
  -- Imagen
  ('Midjourney',        'midjourney',        'image',   'https://www.google.com/s2/favicons?domain=midjourney.com&sz=128',       'El referente del arte visual generativo con IA.',                       'https://midjourney.com',                         10),
  ('Stable Diffusion',  'stable-diffusion',  'image',   'https://www.google.com/s2/favicons?domain=stability.ai&sz=128',        'Modelo de difusión open-source líder del sector.',                      'https://stability.ai',                           11),
  ('FLUX',              'flux',              'image',   'https://www.google.com/s2/favicons?domain=blackforestlabs.ai&sz=128',   'Modelo de imagen de alta fidelidad de Black Forest Labs.',              'https://blackforestlabs.ai',                     12),
  ('Ideogram',          'ideogram',          'image',   'https://www.google.com/s2/favicons?domain=ideogram.ai&sz=128',          'Generación de imágenes con excelente manejo de texto.',                 'https://ideogram.ai',                            13),
  ('Adobe Firefly',     'adobe-firefly',     'image',   'https://www.google.com/s2/favicons?domain=adobe.com&sz=128',           'Modelo de IA generativa de Adobe, integrado en Creative Cloud.',        'https://firefly.adobe.com',                      14),
  ('DALL-E 3',          'dalle3',            'image',   'https://www.google.com/s2/favicons?domain=openai.com&sz=128',          'Modelo de generación de imágenes de OpenAI.',                           'https://openai.com/dall-e-3',                    15),
  -- Audio
  ('ElevenLabs',        'elevenlabs',        'audio',   'https://www.google.com/s2/favicons?domain=elevenlabs.io&sz=128',        'Síntesis de voz con IA ultrarealista, líder del mercado.',              'https://elevenlabs.io',                          20),
  ('Suno',              'suno',              'audio',   'https://www.google.com/s2/favicons?domain=suno.com&sz=128',             'Generación de música completa con letra e instrumentos.',               'https://suno.com',                               21),
  ('Udio',              'udio',              'audio',   'https://www.google.com/s2/favicons?domain=udio.com&sz=128',             'Generación de música de alta calidad estilo estudio.',                  'https://udio.com',                               22),
  ('Meta AudioCraft',   'audiocraft',        'audio',   'https://www.google.com/s2/favicons?domain=metademolab.com&sz=128',      'Modelos open-source de generación de audio y música de Meta AI.',       'https://audiocraft.metademolab.com',             23),
  -- Upscaling / mejora
  ('Magnific AI',       'magnific',          'upscale', 'https://www.google.com/s2/favicons?domain=magnific.ai&sz=128',         'Upscaler de imágenes con IA de máxima calidad del mercado.',            'https://magnific.ai',                            30),
  ('Topaz Video AI',    'topaz-video',       'upscale', 'https://www.google.com/s2/favicons?domain=topazlabs.com&sz=128',        'Upscaling y restauración de vídeo profesional.',                        'https://topazlabs.com/topaz-video-ai',           31),
  -- Edición
  ('DaVinci Resolve',   'davinci-resolve',   'editing', 'https://www.google.com/s2/favicons?domain=blackmagicdesign.com&sz=128', 'Software de edición y color grading profesional de Blackmagic.',        'https://blackmagicdesign.com/products/davinciresolve', 40),
  ('Adobe Premiere',    'premiere',          'editing', 'https://www.google.com/s2/favicons?domain=adobe.com&sz=128',          'Suite de edición de vídeo de Adobe.',                                   'https://adobe.com/premiere',                     41),
  ('CapCut',            'capcut',            'editing', 'https://www.google.com/s2/favicons?domain=capcut.com&sz=128',          'Editor de vídeo con herramientas IA integradas.',                       'https://capcut.com',                             42)
on conflict (slug) do nothing;
-- Script para inyectar 6 obras de prueba en un entorno local vacío.
-- Solo usar en desarrollo.

DO $$
DECLARE
  v_user_id uuid;
  v_cat_sf uuid;
  v_cat_drama uuid;
  v_cat_thriller uuid;
  v_cat_experimental text;
  v_cat_doc uuid;
  v_cat_fantasy uuid;
BEGIN
  -- Si no hay ninguno, creamos EL USUARIO HARDCODED PERFECTO EN AUTH
  IF v_user_id IS NULL THEN
    v_user_id := '7e31c360-644b-4a46-81cf-8e10c7bf3bed'::uuid;
    
    IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = v_user_id) THEN
      INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, recovery_sent_at, last_sign_in_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
      VALUES (v_user_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'test@ai-cinema.app', '', now(), now(), now(), '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', '');
    END IF;

    -- Actualizamos el perfil que el trigger acaba de crear
    UPDATE public.profiles SET role = 'creator', display_name = 'Director Artificial' WHERE id = v_user_id;
  END IF;

  -- 2. Buscamos los IDs reales de las categorías (insertadas por el seed base)
  SELECT id INTO v_cat_sf FROM public.categories WHERE slug = 'ciencia-ficcion' LIMIT 1;
  SELECT id INTO v_cat_drama FROM public.categories WHERE slug = 'drama' LIMIT 1;
  SELECT id INTO v_cat_thriller FROM public.categories WHERE slug = 'terror' LIMIT 1;
  SELECT id INTO v_cat_experimental FROM public.categories WHERE slug = 'experimental' LIMIT 1;
  SELECT id INTO v_cat_doc FROM public.categories WHERE slug = 'documental' LIMIT 1;
  SELECT id INTO v_cat_fantasy FROM public.categories WHERE slug = 'animacion' LIMIT 1;

  -- 3. Insertamos directamente como "aprobados" para que la vista 'catalog_works' los renderice
  INSERT INTO public.works 
    (title, slug, description, embed_url, embed_provider, thumbnail_url, duration_secs, ai_stack, is_staff_pick, release_year, creator_id, category_id, status, rating_count, rating_sum, rating_bayesian)
  VALUES 
    (
      'Nexus Eternal', 'nexus-eternal', 
      'Un astronauta pierde la noción del tiempo en una estación orbital mientras una IA decide el destino de la Tierra. Un relato sobre conciencia, soledad y lo que significa ser humano.', 
      'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=0&rel=0&modestbranding=1', 'youtube', 
      'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=400&h=600&fit=crop', 
      1080, '["Sora", "Midjourney", "ElevenLabs"]'::jsonb, true, 2025, v_user_id, v_cat_sf, 'approved', 312, 1466, 4.6
    ),
    (
      'El Último Fotograma', 'el-ultimo-fotograma', 
      'Un director anciano descubre que sus recuerdos más vívidos nunca ocurrieron — solo fueron generados por la IA con la que ha convivido durante décadas.', 
      'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=0&rel=0&modestbranding=1', 'youtube', 
      'https://images.unsplash.com/photo-1518676590629-3dcbd9c5a5c9?w=400&h=600&fit=crop', 
      1320, '["Runway Gen-3", "DALL·E 3", "Udio"]'::jsonb, true, 2025, v_user_id, v_cat_drama, 'approved', 547, 2680, 4.8
    ),
    (
      'Sangre de Silicio', 'sangre-de-silicio', 
      'Una detective de cybers rastrea a un asesino que solo existe en la red neuronal de la ciudad. Urban noir de animación sintética.', 
      'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=0&rel=0&modestbranding=1', 'youtube', 
      'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=400&h=600&fit=crop', 
      1680, '["Luma Dream Machine", "Flux"]'::jsonb, false, 2025, v_user_id, v_cat_thriller, 'approved', 198, 871, 4.4
    ),
    (
      'Jardines de Neon', 'jardines-de-neon', 
      'Una flor robótica aprende a llorar observando los últimos jardines orgánicos de un planeta moribundo. Poesía visual.', 
      'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=0&rel=0&modestbranding=1', 'youtube', 
      'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=600&fit=crop', 
      540, '["Stable Video Diffusion", "Midjourney"]'::jsonb, false, 2024, v_user_id, v_cat_experimental::uuid, 'approved', 88, 404, 4.5
    ),
    (
      'Marea Gris', 'marea-gris', 
      'Documental de ficción: en 2047, una ballena IA documenta la extinción de las últimas especies marinas.', 
      'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=0&rel=0&modestbranding=1', 'youtube', 
      'https://images.unsplash.com/photo-1439405328-6335c27d41e2?w=400&h=600&fit=crop', 
      2100, '["Sora", "ElevenLabs", "Magnific"]'::jsonb, true, 2025, v_user_id, v_cat_doc, 'approved', 426, 2044, 4.7
    ),
    (
      'La Tormenta de Ferro', 'la-tormenta-de-ferro', 
      'Épica medieval en la que dragones de acero generados con IA retoman el control de un continente olvidado por los dioses.', 
      'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=0&rel=0&modestbranding=1', 'youtube', 
      'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=400&h=600&fit=crop', 
      2460, '["Runway Gen-3", "Kling", "Suno"]'::jsonb, false, 2024, v_user_id, v_cat_fantasy, 'approved', 102, 428, 4.1
    )
  ON CONFLICT (slug) DO NOTHING;
END $$;

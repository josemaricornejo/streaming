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

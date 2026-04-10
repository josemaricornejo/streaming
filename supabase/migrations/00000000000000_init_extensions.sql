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

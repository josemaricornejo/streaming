/**
 * @module catalog
 * Módulo del Catálogo (Núcleo del Producto)
 *
 * Responsabilidades:
 * - Listado de obras aprobadas con búsqueda, filtros, ordenación y paginación
 * - Ficha de detalle de cada obra (/works/[slug])
 * - Reproductor de vídeo personalizado (YouTube/Vimeo embed)
 * - Sección de AI Stack (iconos de herramientas usadas)
 * - Póster cards con hover cinematográfico
 * - ISR (Incremental Static Regeneration) de páginas del catálogo
 * - Integración con next/image para posters (WebP/AVIF, lazy loading)
 * - Botón "Añadir a Mi Lista" con Optimistic UI (TanStack Query)
 *
 * Estructura interna:
 *   actions/     → Server Actions (fetchWorks, fetchWorkBySlug)
 *   components/  → PosterCard, VideoPlayer, AiStackBadge, WorkFilters
 *   hooks/       → useWorks, useWorkDetail, useWatchlist
 *   lib/         → Queries Supabase, helpers de paginación
 *   types/       → Work, Category, AiStack, WorkStatus
 *   schemas/     → workFilterSchema, workQuerySchema
 */

export {}

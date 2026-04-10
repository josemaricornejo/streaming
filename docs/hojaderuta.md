

## Stack confirmado: Next.js 14 · Supabase · Tailwind + Shadcn · TanStack Query · Vercel

---

## FASE 0 — Fundamentos y Arquitectura (Sin UI aún)

_El esqueleto que nunca tendrás que rehacer._

- **0.1** Inicialización del proyecto: Next.js 14 App Router + TypeScript estricto + Tailwind + Shadcn/ui
- **0.2** Configuración de entornos: `.env.local`, Vercel env vars, validación con Zod
- **0.3** Estructura de carpetas por módulos (`/auth`, `/catalog`, `/community`, `/admin`)
- **0.4** Setup de Supabase: dos proyectos (dev y prod), esquema inicial de la BD
- **0.5** Esquema de base de datos completo: tablas `users`, `works`, `reviews`, `categories`, `watchlist` + campo JSONB `production_metadata`
- **0.6** Row Level Security (RLS): políticas de acceso para los 4 roles
- **0.7** Configuración Git: ramas `main` / `feature/*`, Conventional Commits, primer deploy en Vercel

---

## FASE 1 — Autenticación e Identidad

_Nadie entra sin saber quién es._

- **1.1** Registro e inicio de sesión (Email + Google OAuth via Supabase Auth)
- **1.2** Middleware de rutas protegidas (Espectador / Creador / Admin)
- **1.3** Perfil de usuario: vista pública del creador (bio, avatar, links sociales)
- **1.4** Perfil privado: ajustes de cuenta, cambio de contraseña
- **1.5** 2FA para el rol Admin
- **1.6** Páginas de error personalizadas (403 cinematográfico, 404 "escena eliminada")

---

## FASE 2 — El Catálogo (Núcleo del Producto)

_La "Gran Cartelera". Sin esto no hay app._

- **2.1** Componente `PosterCard` con datos estáticos (moodboard dark cinema: fondo negro, hover con sinopsis)
- **2.2** Home con Hero Section + filas horizontales por categoría (datos estáticos primero)
- **2.3** Conexión al catálogo real: query a Supabase con obras `status = approved`
- **2.4** Paginación / Infinite Scroll (LIMIT + OFFSET, bloques de 12)
- **2.5** Filtros: por categoría, por herramienta IA (Sora, Runway…)
- **2.6** Ordenación: Más recientes, Mejor valorados, Tendencias
- **2.7** Búsqueda de texto (título, descripción, nombre del creador — ILIKE)
- **2.8** `next/image` para todos los posters (WebP/AVIF, lazy loading)
- **2.9** ISR (Incremental Static Regeneration) en las páginas del catálogo

---

## FASE 3 — La Ficha de la Obra y el Reproductor

_El "Aha Moment". Aquí se rompe o se gana al usuario._

- **3.1** Página de detalle de obra (`/works/[slug]`)
- **3.2** Componente `<VideoPlayer />` (wrapper sobre ReactPlayer) que oculta controles de YouTube hasta hover
- **3.3** Sección AI Stack: iconos de herramientas usadas desde el campo JSONB
- **3.4** Manejo del "Vídeo Fantasma": detectar iframes con error y mostrar aviso elegante
- **3.5** Botón "Añadir a Mi Lista" con Optimistic UI (TanStack Query)

---

## FASE 4 — Sistema de Curación y Rating (El "Corazón Letterboxd")

_Lo que diferencia esto de un canal de YouTube._

- **4.1** Componente selector de estrellas (1-5) con Optimistic UI
- **4.2** Lógica de voto único por usuario (Silent Fail si intenta repetir)
- **4.3** Cálculo de Bayesian Average (función aislada en el backend)
- **4.4** Formulario de reseña: texto + `spoiler_flag` + `technical_score`
- **4.5** Listado de reseñas en la ficha de obra (paginadas)
- **4.6** Rankings dinámicos: Top 10 por categoría/herramienta (cacheados, actualización asíncrona)

---

## FASE 5 — Portal del Creador y Pipeline de Moderación

_El ciclo de vida completo de una obra._

- **5.1** Formulario de envío de obra: URL de YouTube/Vimeo + metadatos básicos
- **5.2** Validación de URL en tiempo real (consulta YouTube Data API, extrae thumbnail + duración)
- **5.3** Selector visual de AI Stack (iconos de herramientas: Sora, Runway, Midjourney…)
- **5.4** Estados de la obra: `pending / approved / rejected` + vista del estado en el perfil del creador
- **5.5** Detección de URL duplicada (anti-plagio)
- **5.6** Panel de Admin: cola de moderación con aprobar / rechazar + campo de motivo de rechazo
- **5.7** Notificaciones por email via Resend: "Obra aprobada", "Obra rechazada con motivo"
- **5.8** Edición de metadatos por el Admin (corrección del AI Stack incorrecto)

---

## FASE 6 — Calidad, Tests y Observabilidad

_La red de seguridad antes de abrir al público._

- **6.1** Tests unitarios: Bayesian Average, validación de URLs, RLS rules (cobertura 100%)
- **6.2** Test E2E con Playwright: flujo "Home → Ficha → Player → Voto"
- **6.3** Gate de CI/CD en GitHub Actions: bloquear deploy si cobertura < 75%
- **6.4** Integración de Sentry (alertas si mismo error > 5 veces en 10 min)
- **6.5** Integración de PostHog: eventos Click-to-Play, conversión de registro, Health Score del catálogo
- **6.6** Vercel Analytics para Core Web Vitals (objetivo LCP < 1.5s)
- **6.7** Cron job: verificación periódica de IDs de YouTube activos (limpieza de "Vídeos Fantasma")

---

## FASE 7 — PWA, SEO y Pulido Final

_De "funciona" a "impresiona"._

- **7.1** Configuración PWA: manifest, service worker, caché de catálogo offline
- **7.2** Sincronización offline de "Mi Lista" (IDs en local, sync al reconectar)
- **7.3** Metadatos SEO por obra (`og:image`, `og:title`, slugs únicos)
- **7.4** Sitemap dinámico generado desde Supabase
- **7.5** Página de error "no hay conexión" con degradación de texto > imágenes
- **7.6** Banner de consentimiento de cookies (GDPR) + política de privacidad

---

## FASE 8 — Despliegue y Lanzamiento

_El estreno._

- **8.1** Checklist de producción: variables de entorno, BD prod separada, RLS verificado
- **8.2** Dominio personalizado en Vercel + HTTPS
- **8.3** Seed inicial del catálogo (primeras obras curadas a mano para que la home no esté vacía)
- **8.4** Dashboard de monitoreo: Uptime + Web Vitals + eventos de uso

---

## ¿Por dónde empezamos y cómo pedírmelo?

**Empezamos por la Fase 0**, concretamente el paso **0.1 → 0.3** (estructura del proyecto). Es la base que hace que todo lo demás tenga sentido. Si lo hacemos mal aquí, pagaremos el precio en cada fase posterior.

**Cómo pedirme cada paso** para que pueda trabajar cómodo y con calidad:

> **"Ejecuta el paso [X.Y]: [nombre del paso]"**

Por ejemplo: `"Ejecuta el paso 0.1: Inicialización del proyecto Next.js 14"` y yo te generaré exactamente ese bloque — los archivos, los comandos, las decisiones — sin saltar a lo siguiente. Cada paso debe ser una conversación nueva o al menos un mensaje claro, para que yo tenga el contexto limpio.

**Regla de oro que te propongo:** un paso por mensaje. Si terminas el 0.1, me dices "listo, ejecuta el 0.2". Así controlas el ritmo, puedes revisar antes de avanzar, y yo no mezclo contextos que luego generan bugs sutiles.

¿Arrancamos con el **paso 0.1**?
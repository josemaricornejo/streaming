/**
 * @module community
 * Módulo de la Comunidad y Curación (El "Corazón Letterboxd")
 *
 * Responsabilidades:
 * - Sistema de rating: selector de estrellas 1-5 con Optimistic UI
 * - Voto único por usuario (Silent Fail si intenta repetir)
 * - Cálculo de Bayesian Average (función aislada, backendonly)
 * - Formulario de reseña: texto + spoiler_flag + technical_score
 * - Listado de reseñas paginadas en la ficha de obra
 * - Rankings dinámicos: Top 10 por categoría/herramienta (cacheados)
 * - Portal del Creador: envío de obras + pipeline de moderación
 *
 * Estructura interna:
 *   actions/     → Server Actions (submitReview, submitRating, submitWork)
 *   components/  → StarRating, ReviewCard, ReviewForm, RankingList
 *   hooks/       → useReviews, useRating, useSubmitWork
 *   lib/         → bayesianAverage, duplicateUrlCheck, youtubeValidator
 *   types/       → Review, Rating, WorkSubmission
 *   schemas/     → reviewSchema, ratingSchema, workSubmissionSchema
 */

export {}

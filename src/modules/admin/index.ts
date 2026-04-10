/**
 * @module admin
 * Módulo de Administración y Moderación
 *
 * Responsabilidades:
 * - Cola de moderación: obras pendientes de aprobación/rechazo
 * - Aprobación/rechazo de obras con campo de motivo de rechazo
 * - Edición de metadatos por el Admin (corrección de AI Stack incorrecto)
 * - Gestión de categorías y herramientas de IA del catálogo
 * - Moderación de reseñas ofensivas
 * - "Staff Picks": destacar obras en portada
 * - 2FA requerido para acceso al panel
 * - Notificaciones via email (Resend) al aprobar/rechazar
 *
 * Estructura interna:
 *   actions/     → Server Actions (approveWork, rejectWork, editWorkMetadata)
 *   components/  → ModerationQueue, WorkApprovalCard, AdminStats
 *   hooks/       → useModerationQueue, useAdminStats
 *   lib/         → Helpers de Resend, formatters de notificación
 *   types/       → ModerationAction, AdminStats
 *   schemas/     → rejectWorkSchema, editWorkSchema
 */

export {}

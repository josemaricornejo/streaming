/**
 * @module auth
 * Módulo de Autenticación e Identidad
 *
 * Responsabilidades:
 * - Registro e inicio de sesión (Email + Google OAuth via Supabase Auth)
 * - Middleware de rutas protegidas por rol (Espectador / Creador / Admin)
 * - Perfil público del creador (bio, avatar, links sociales)
 * - Perfil privado (ajustes de cuenta, cambio de contraseña)
 * - 2FA para el rol Admin
 *
 * Estructura interna:
 *   actions/     → Server Actions de Next.js (login, logout, register)
 *   components/  → Formularios de login/registro, UI de perfil
 *   hooks/       → useSession, useUser, useRole
 *   lib/         → Adaptadores Supabase Auth, helpers de sesión
 *   types/       → User, Session, Role
 *   schemas/     → Schemas Zod de validación (registerSchema, loginSchema)
 */

export {}

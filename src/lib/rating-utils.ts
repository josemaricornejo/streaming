/**
 * Utilidades para el cálculo de reputación y rankings.
 * Replica la lógica implementada en PostgreSQL para uso en Testing y UI.
 */

const MIN_VOTES = 20; // m: umbral mínimo de votos
const GLOBAL_AVG = 7; // C: media global estimada en escala 1-10

/**
 * Calcula el Bayesian Average (IMDB style).
 * Fórmula: (v / (v + m)) * R + (m / (v + m)) * C
 * 
 * v = nro de votos
 * m = umbral mínimo
 * R = media de la obra
 * C = media global
 */
export function calculateBayesianRating(
  count: number,
  sum: number,
  m: number = MIN_VOTES,
  C: number = GLOBAL_AVG
): number {
  if (count === 0) return 0;

  const v = count;
  const R = sum / count;

  const score = (v / (v + m)) * R + (m / (v + m)) * C;
  
  // Redondear a 2 decimales
  return Math.round(score * 100) / 100;
}

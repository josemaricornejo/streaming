import { describe, it, expect } from 'vitest'
import { calculateBayesianRating } from '@/lib/rating-utils'

describe('Rating Utils: calculateBayesianRating', () => {
  it('debe devolver 0 si no hay votos', () => {
    expect(calculateBayesianRating(0, 0)).toBe(0)
  })

  it('debe penalizar obras con pocos votos tirándolas hacia la media global (7)', () => {
    const score = calculateBayesianRating(1, 10)
    expect(score).toBeGreaterThan(7)
    expect(score).toBeLessThan(8)
  })

  it('debe ser muy cercano a la media real si hay muchos votos', () => {
    const score = calculateBayesianRating(1000, 8000)
    expect(score).toBeCloseTo(8.0, 1)
  })

  it('debe elevar una nota baja si hay pocos votos y la global es superior', () => {
    const score = calculateBayesianRating(1, 1)
    expect(score).toBeGreaterThan(1.0)
    expect(score).toBe(6.71)
  })
})

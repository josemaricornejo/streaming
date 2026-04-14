import { describe, it, expect } from 'vitest'
import { extractYouTubeId } from '@/lib/youtube'

describe('YouTube Utils: extractYouTubeId', () => {
  it('debe extraer el ID de una URL estándar de watch', () => {
    const url = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
    expect(extractYouTubeId(url)).toBe('dQw4w9WgXcQ')
  })

  it('debe extraer el ID de una URL de youtu.be (shortner)', () => {
    const url = 'https://youtu.be/dQw4w9WgXcQ?si=xyz'
    expect(extractYouTubeId(url)).toBe('dQw4w9WgXcQ')
  })

  it('debe extraer el ID de una URL con timestamp', () => {
    const url = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=4s'
    expect(extractYouTubeId(url)).toBe('dQw4w9WgXcQ')
  })

  it('debe extraer el ID desde shorts', () => {
    const url = 'https://www.youtube.com/shorts/dQw4w9WgXcQ'
    expect(extractYouTubeId(url)).toBe('dQw4w9WgXcQ')
  })

  it('debe devolver null para URLs que no son de YouTube', () => {
    const url = 'https://vimeo.com/12345678'
    expect(extractYouTubeId(url)).toBeNull()
  })

  it('debe devolver null para strings vacíos o basura', () => {
    expect(extractYouTubeId('')).toBeNull()
    expect(extractYouTubeId('not-a-url')).toBeNull()
  })
})

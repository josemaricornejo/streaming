/* eslint-disable */
import '@testing-library/jest-dom'
import { vi } from 'vitest'

// Mock de variables de entorno para tests
process.env.NEXT_PUBLIC_SUPABASE_URL = 'http://localhost:54321'
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'fake-key'
process.env.YOUTUBE_API_KEY = 'fake-youtube-key'

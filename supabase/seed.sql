-- ==========================================================================
-- seed.sql — Datos iniciales para el entorno de DESARROLLO
--
-- ⚠️  NO ejecutar en producción.
-- Se carga automáticamente al hacer: npx supabase db reset
-- ==========================================================================

-- ==========================================================================
-- Categorías del catálogo
-- ==========================================================================
insert into public.categories (id, name, slug, description, sort_order) values
  (gen_random_uuid(), 'Ciencia Ficción', 'ciencia-ficcion',    'Mundos futuros, tecnología e inteligencia artificial en el cine generativo.', 1),
  (gen_random_uuid(), 'Terror',          'terror',             'Atmósferas perturbadoras y narrativas oscuras generadas con IA.', 2),
  (gen_random_uuid(), 'Animación',       'animacion',          'Cortos de animación creados íntegramente con modelos generativos.', 3),
  (gen_random_uuid(), 'Documental',      'documental',         'Narrativas documentales reimaginadas con procesos de IA.', 4),
  (gen_random_uuid(), 'Drama',           'drama',              'Historias íntimas y emotivas generadas con IA.', 5),
  (gen_random_uuid(), 'Experimental',    'experimental',       'Arte audiovisual que explora los límites de la IA generativa.', 6),
  (gen_random_uuid(), 'Acción',          'accion',             'Secuencias cinematográficas de acción generadas con IA.', 7),
  (gen_random_uuid(), 'Surrealismo',     'surrealismo',        'Visiones oníricas e imposibles solo posibles con IA.', 8)
on conflict (slug) do nothing;

-- ==========================================================================
-- NOTA: Los usuarios de prueba se crean desde el dashboard de Supabase Auth
-- o usando la API de Supabase, no directamente en SQL, ya que auth.users
-- requiere el proceso de registro completo con hash de contraseña.
--
-- Para crear un usuario admin de prueba en local, usa:
--   npx supabase status → copia la URL + anon key
--   Luego registra via la API o el Studio en http://127.0.0.1:54323
-- ==========================================================================

-- ==========================================================================
-- Herramientas de IA (catálogo inicial)
-- ==========================================================================
insert into public.ai_tools (name, slug, category, description, website_url, sort_order) values
  -- Vídeo
  ('Sora',              'sora',              'video',   'Modelo de generación de vídeo de OpenAI.',                              'https://openai.com/sora',                        1),
  ('Runway Gen-3',      'runway',            'video',   'Suite creativa de generación de vídeo con IA de Runway.',               'https://runwayml.com',                           2),
  ('Luma Dream Machine','luma',              'video',   'Generación de vídeo realista con cámara libre de Luma AI.',             'https://lumalabs.ai',                            3),
  ('Kling',             'kling',             'video',   'Modelo de vídeo cinematográfico de Kuaishou.',                          'https://klingai.com',                            4),
  ('Hailuo',            'hailuo',            'video',   'Modelo de vídeo generativo de alta calidad de MiniMax.',                'https://hailuoai.com',                           5),
  ('Pika',              'pika',              'video',   'Plataforma de creación de vídeo con IA.',                               'https://pika.art',                               6),
  ('Veo 2',             'veo2',              'video',   'Modelo de generación de vídeo de Google DeepMind.',                     'https://deepmind.google',                        7),
  ('Wan 2.1',           'wan',               'video',   'Modelo de vídeo open-source de Alibaba.',                               'https://wan-video.github.io',                    8),
  -- Imagen
  ('Midjourney',        'midjourney',        'image',   'El referente del arte visual generativo con IA.',                       'https://midjourney.com',                         10),
  ('Stable Diffusion',  'stable-diffusion',  'image',   'Modelo de difusión open-source líder del sector.',                      'https://stability.ai',                           11),
  ('FLUX',              'flux',              'image',   'Modelo de imagen de alta fidelidad de Black Forest Labs.',              'https://blackforestlabs.ai',                     12),
  ('Ideogram',          'ideogram',          'image',   'Generación de imágenes con excelente manejo de texto.',                 'https://ideogram.ai',                            13),
  ('Adobe Firefly',     'adobe-firefly',     'image',   'Modelo de IA generativa de Adobe, integrado en Creative Cloud.',        'https://firefly.adobe.com',                      14),
  ('DALL-E 3',          'dalle3',            'image',   'Modelo de generación de imágenes de OpenAI.',                           'https://openai.com/dall-e-3',                    15),
  -- Audio
  ('ElevenLabs',        'elevenlabs',        'audio',   'Síntesis de voz con IA ultrarealista, líder del mercado.',              'https://elevenlabs.io',                          20),
  ('Suno',              'suno',              'audio',   'Generación de música completa con letra e instrumentos.',               'https://suno.com',                               21),
  ('Udio',              'udio',              'audio',   'Generación de música de alta calidad estilo estudio.',                  'https://udio.com',                               22),
  ('Meta AudioCraft',   'audiocraft',        'audio',   'Modelos open-source de generación de audio y música de Meta AI.',       'https://audiocraft.metademolab.com',             23),
  -- Upscaling / mejora
  ('Magnific AI',       'magnific',          'upscale', 'Upscaler de imágenes con IA de máxima calidad del mercado.',            'https://magnific.ai',                            30),
  ('Topaz Video AI',    'topaz-video',       'upscale', 'Upscaling y restauración de vídeo profesional.',                        'https://topazlabs.com/topaz-video-ai',           31),
  -- Edición
  ('DaVinci Resolve',   'davinci-resolve',   'editing', 'Software de edición y color grading profesional de Blackmagic.',        'https://blackmagicdesign.com/products/davinciresolve', 40),
  ('Adobe Premiere',    'premiere',          'editing', 'Suite de edición de vídeo de Adobe.',                                   'https://adobe.com/premiere',                     41),
  ('CapCut',            'capcut',            'editing', 'Editor de vídeo con herramientas IA integradas.',                       'https://capcut.com',                             42)
on conflict (slug) do nothing;

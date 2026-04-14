-- Script para inyectar 6 obras de prueba en un entorno local vacío.
-- Solo usar en desarrollo.

DO $$
DECLARE
  v_user_id uuid;
  v_cat_sf uuid;
  v_cat_drama uuid;
  v_cat_thriller uuid;
  v_cat_experimental text;
  v_cat_doc uuid;
  v_cat_fantasy uuid;
BEGIN
  -- Si no hay ninguno, creamos EL USUARIO HARDCODED PERFECTO EN AUTH
  IF v_user_id IS NULL THEN
    v_user_id := '7e31c360-644b-4a46-81cf-8e10c7bf3bed'::uuid;
    
    IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = v_user_id) THEN
      INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, recovery_sent_at, last_sign_in_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
      VALUES (v_user_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'test@ai-cinema.app', '', now(), now(), now(), '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', '');
    END IF;

    -- Actualizamos el perfil que el trigger acaba de crear
    UPDATE public.profiles SET role = 'creator', display_name = 'Director Artificial' WHERE id = v_user_id;
  END IF;

  -- 2. Buscamos los IDs reales de las categorías (insertadas por el seed base)
  SELECT id INTO v_cat_sf FROM public.categories WHERE slug = 'ciencia-ficcion' LIMIT 1;
  SELECT id INTO v_cat_drama FROM public.categories WHERE slug = 'drama' LIMIT 1;
  SELECT id INTO v_cat_thriller FROM public.categories WHERE slug = 'terror' LIMIT 1;
  SELECT id INTO v_cat_experimental FROM public.categories WHERE slug = 'experimental' LIMIT 1;
  SELECT id INTO v_cat_doc FROM public.categories WHERE slug = 'documental' LIMIT 1;
  SELECT id INTO v_cat_fantasy FROM public.categories WHERE slug = 'animacion' LIMIT 1;

  -- 3. Insertamos directamente como "aprobados" para que la vista 'catalog_works' los renderice
  INSERT INTO public.works 
    (title, slug, description, embed_url, embed_provider, thumbnail_url, duration_secs, ai_stack, is_staff_pick, release_year, creator_id, category_id, status, rating_count, rating_sum, rating_bayesian)
  VALUES 
    (
      'Nexus Eternal', 'nexus-eternal', 
      'Un astronauta pierde la noción del tiempo en una estación orbital mientras una IA decide el destino de la Tierra. Un relato sobre conciencia, soledad y lo que significa ser humano.', 
      'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=0&rel=0&modestbranding=1', 'youtube', 
      'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=400&h=600&fit=crop', 
      1080, '["Sora", "Midjourney", "ElevenLabs"]'::jsonb, true, 2025, v_user_id, v_cat_sf, 'approved', 312, 1466, 4.6
    ),
    (
      'El Último Fotograma', 'el-ultimo-fotograma', 
      'Un director anciano descubre que sus recuerdos más vívidos nunca ocurrieron — solo fueron generados por la IA con la que ha convivido durante décadas.', 
      'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=0&rel=0&modestbranding=1', 'youtube', 
      'https://images.unsplash.com/photo-1518676590629-3dcbd9c5a5c9?w=400&h=600&fit=crop', 
      1320, '["Runway Gen-3", "DALL·E 3", "Udio"]'::jsonb, true, 2025, v_user_id, v_cat_drama, 'approved', 547, 2680, 4.8
    ),
    (
      'Sangre de Silicio', 'sangre-de-silicio', 
      'Una detective de cybers rastrea a un asesino que solo existe en la red neuronal de la ciudad. Urban noir de animación sintética.', 
      'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=0&rel=0&modestbranding=1', 'youtube', 
      'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=400&h=600&fit=crop', 
      1680, '["Luma Dream Machine", "Flux"]'::jsonb, false, 2025, v_user_id, v_cat_thriller, 'approved', 198, 871, 4.4
    ),
    (
      'Jardines de Neon', 'jardines-de-neon', 
      'Una flor robótica aprende a llorar observando los últimos jardines orgánicos de un planeta moribundo. Poesía visual.', 
      'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=0&rel=0&modestbranding=1', 'youtube', 
      'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=600&fit=crop', 
      540, '["Stable Video Diffusion", "Midjourney"]'::jsonb, false, 2024, v_user_id, v_cat_experimental::uuid, 'approved', 88, 404, 4.5
    ),
    (
      'Marea Gris', 'marea-gris', 
      'Documental de ficción: en 2047, una ballena IA documenta la extinción de las últimas especies marinas.', 
      'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=0&rel=0&modestbranding=1', 'youtube', 
      'https://images.unsplash.com/photo-1439405328-6335c27d41e2?w=400&h=600&fit=crop', 
      2100, '["Sora", "ElevenLabs", "Magnific"]'::jsonb, true, 2025, v_user_id, v_cat_doc, 'approved', 426, 2044, 4.7
    ),
    (
      'La Tormenta de Ferro', 'la-tormenta-de-ferro', 
      'Épica medieval en la que dragones de acero generados con IA retoman el control de un continente olvidado por los dioses.', 
      'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=0&rel=0&modestbranding=1', 'youtube', 
      'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=400&h=600&fit=crop', 
      2460, '["Runway Gen-3", "Kling", "Suno"]'::jsonb, false, 2024, v_user_id, v_cat_fantasy, 'approved', 102, 428, 4.1
    )
  ON CONFLICT (slug) DO NOTHING;
END $$;

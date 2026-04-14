const fs = require('fs');

const files = [
  'supabase/migrations/00000000000000_init_extensions.sql',
  'supabase/migrations/20240101000000_initial_schema.sql',
  'supabase/migrations/20240102000000_complete_schema.sql',
  'supabase/migrations/20240103000000_rls_policies.sql',
  'supabase/seed.sql',
  'supabase/seed_works.sql'
];

let output = `-- REINICIO LIMPIO: Borramos todas las tablas públicas para evitar errores 'already exists'
DROP SCHEMA public CASCADE;
CREATE SCHEMA public;
GRANT ALL ON SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON SCHEMA public TO PUBLIC;

`;

// Ahora, vamos a crear un bloque SQL adicional antes del seed para auto-crear un usuario en auth.users si no existe, 
// así el perfil se creará por el trigger y podemos evitar el error de foreign key.

let forceAuthInsertion = `
-- CREAR USUARIO EN auth.users PARA SOLVENTAR FOREIGN KEY CONSTRAINT
DO $$
DECLARE
  new_user_id uuid := '7e31c360-644b-4a46-81cf-8e10c7bf3bed'::uuid;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = new_user_id) THEN
    INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, recovery_sent_at, last_sign_in_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
    VALUES (new_user_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'test@ai-cinema.app', '', now(), now(), now(), '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', '');
  END IF;
END $$;

`;

files.forEach(f => {
  let content = fs.readFileSync(f, 'utf8');
  output += content + '\n\n';
});

// Reemplazamos la lógica del seed_works de tratar de meter en profiles y lo forzamos a nuestro new_user_id
output = output.replace(
  `  IF v_user_id IS NULL THEN\r
    v_user_id := gen_random_uuid();\r
    INSERT INTO public.profiles (id, username, display_name, bio, role)\r
    VALUES (v_user_id, 'ai_director', 'Director Artificial', 'Creador pionero generado algorítmicamente para pruebas.', 'creator');\r
  END IF;`,
  `  -- Usuario forzado creado en el auth.users que el trigger mapea a profiles
  v_user_id := '7e31c360-644b-4a46-81cf-8e10c7bf3bed'::uuid;
  UPDATE public.profiles SET role = 'creator', display_name = 'Director Artificial' WHERE id = v_user_id;`
);

output = forceAuthInsertion + output;

fs.writeFileSync('supabase/unified-cloud-setup.sql', output, 'utf8');
console.log('✅ File unified-cloud-setup.sql generated successfully with UTF-8 encoding');

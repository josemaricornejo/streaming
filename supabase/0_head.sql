-- REINICIO LIMPIO: Borramos todas las tablas públicas para evitar errores 'already exists'
DROP SCHEMA public CASCADE;
CREATE SCHEMA public;
GRANT ALL ON SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON SCHEMA public TO PUBLIC;

-- ==========================================================================
-- Migration: 20240103000000_rls_policies
-- Paso 0.6: Row Level Security — Políticas de acceso para los 4 roles
--
-- Roles del sistema:
--   · Invitado (anon)   → sin auth.uid(). Solo lectura del catálogo público.
--   · Viewer            → autenticado, role = 'viewer'. Puede votar y reseñar.
--   · Creator           → autenticado, role = 'creator'. Puede enviar obras.
--   · Admin             → autenticado, role = 'admin'. Control total.
--
-- Tablas:   profiles, categories, works, reviews, watchlist, ai_tools
-- Vistas:   catalog_works, work_detail → heredan RLS del llamante (security_invoker)
--
-- Principio: deny by default. Toda operación no cubierta por una política = BLOQUEADA.
-- ==========================================================================

-- ==========================================================================
-- FUNCIÓN HELPER: get_my_role()
-- Devuelve el rol del usuario autenticado actual desde public.profiles.
-- Se usa en todas las políticas de admin/creator para evitar subqueries repetidas.
-- `security definer` + `set search_path` evita privilege escalation.
-- ==========================================================================
create or replace function public.get_my_role()
  returns public.user_role
  language sql
  stable
  security definer
  set search_path = public
as $$
  select role
  from public.profiles
  where id = auth.uid()
  limit 1;
$$;

comment on function public.get_my_role is
  'Devuelve el rol del usuario autenticado. Usado en políticas RLS. Seguro: security definer.';

-- ==========================================================================
-- FUNCIÓN HELPER: is_admin()
-- Shorthand. Devuelve true si el usuario actual tiene rol admin.
-- ==========================================================================
create or replace function public.is_admin()
  returns boolean
  language sql
  stable
  security definer
  set search_path = public
as $$
  select coalesce(public.get_my_role() = 'admin', false);
$$;

comment on function public.is_admin is
  'Devuelve true si el usuario autenticado es admin. Usado en políticas RLS.';

-- ==========================================================================
-- FUNCIÓN HELPER: is_creator_or_admin()
-- Devuelve true si el usuario tiene rol creator o admin.
-- ==========================================================================
create or replace function public.is_creator_or_admin()
  returns boolean
  language sql
  stable
  security definer
  set search_path = public
as $$
  select coalesce(public.get_my_role() in ('creator', 'admin'), false);
$$;

-- ==========================================================================
-- HABILITAR RLS EN TODAS LAS TABLAS
-- Por defecto está DESACTIVADO. Con esto, ninguna fila es accesible
-- hasta que una política lo permita explícitamente.
-- ==========================================================================
alter table public.profiles  enable row level security;
alter table public.categories enable row level security;
alter table public.works      enable row level security;
alter table public.reviews    enable row level security;
alter table public.watchlist  enable row level security;
alter table public.ai_tools   enable row level security;

-- ==========================================================================
-- TABLA: profiles
-- ==========================================================================

-- 1. Lectura pública: cualquiera puede ver los perfiles (catálogo de creadores)
create policy "profiles: lectura pública"
  on public.profiles
  for select
  using (true);

-- 2. El usuario puede actualizar su propio perfil
create policy "profiles: edición propia"
  on public.profiles
  for update
  using  (id = auth.uid())
  with check (id = auth.uid());

-- 3. Admin puede actualizar cualquier perfil (cambiar roles, moderar)
create policy "profiles: admin actualiza cualquiera"
  on public.profiles
  for update
  using  (public.is_admin())
  with check (public.is_admin());

-- 4. INSERT bloqueado para usuarios: handle_new_user() usa security definer
--    Los usuarios NO pueden insertarse directamente un perfil

-- 5. El usuario puede eliminar su propia cuenta
create policy "profiles: eliminación propia"
  on public.profiles
  for delete
  using (id = auth.uid());

-- 6. Admin puede eliminar cualquier perfil
create policy "profiles: admin elimina"
  on public.profiles
  for delete
  using (public.is_admin());

-- ==========================================================================
-- TABLA: categories
-- ==========================================================================

-- 1. Lectura pública: las categorías son visibles para todos
create policy "categories: lectura pública"
  on public.categories
  for select
  using (true);

-- 2. Solo admin puede crear categorías
create policy "categories: admin crea"
  on public.categories
  for insert
  with check (public.is_admin());

-- 3. Solo admin puede editar categorías
create policy "categories: admin edita"
  on public.categories
  for update
  using  (public.is_admin())
  with check (public.is_admin());

-- 4. Solo admin puede eliminar categorías
create policy "categories: admin elimina"
  on public.categories
  for delete
  using (public.is_admin());

-- ==========================================================================
-- TABLA: works
-- Lógica:
--   · SELECT público → solo obras aprobadas y no eliminadas
--   · El creador puede ver TODAS sus obras (including pending/rejected)
--   · Admin ve y gestiona TODO
--   · Solo creators/admins pueden insertar obras
--   · Un creador puede editar sus obras (solo si están pending o rejected)
--   · Admin puede editar cualquier obra (incluida la aprobación)
-- ==========================================================================

-- 1. SELECT público: obras aprobadas y no eliminadas (catálogo visible)
create policy "works: lectura pública catálogo"
  on public.works
  for select
  using (
    status = 'approved'
    and deleted_at is null
  );

-- 2. El creador puede ver TODAS sus obras (pending, rejected, approved)
create policy "works: creador ve sus obras"
  on public.works
  for select
  using (creator_id = auth.uid());

-- 3. Admin ve absolutamente todo (incluidas eliminadas y pendientes)
create policy "works: admin ve todo"
  on public.works
  for select
  using (public.is_admin());

-- 4. Solo un usuario con rol creator o admin puede enviar una obra
create policy "works: creator/admin inserta"
  on public.works
  for insert
  with check (
    public.is_creator_or_admin()
    and (
      -- El creator solo puede enviar obras a su propio nombre
      creator_id = auth.uid()
      -- El admin puede crear obras a nombre de otro creador (migración de datos)
      or public.is_admin()
    )
  );

-- 5. El creador puede editar su propia obra SI está en estado pending o rejected
--    No puede editar obras ya aprobadas (para hacerlo, el admin debe intervenir)
create policy "works: creador edita propia pendiente"
  on public.works
  for update
  using (
    creator_id = auth.uid()
    and status in ('pending', 'rejected')
  )
  with check (
    creator_id = auth.uid()
    -- El creador no puede cambiar su propio status (solo admin puede aprobar)
    and status in ('pending', 'rejected')
  );

-- 6. Admin puede editar cualquier obra (aprobar, rechazar, corregir AI Stack, etc.)
create policy "works: admin edita todo"
  on public.works
  for update
  using  (public.is_admin())
  with check (public.is_admin());

-- 7. Soft delete: el creador puede marcar su obra como eliminada
--    (deleted_at = now()) pero no borrarla físicamente
--    NOTA: El frontend envía un UPDATE con deleted_at, no un DELETE real.
--    El DELETE físico está reservado para el admin.

-- 8. Admin puede eliminar físicamente una obra (caso extremo: contenido muy inapropiado)
create policy "works: admin elimina"
  on public.works
  for delete
  using (public.is_admin());

-- ==========================================================================
-- TABLA: reviews
-- Lógica:
--   · READ: cualquiera puede ver las reseñas
--   · INSERT: cualquier usuario autenticado puede reseñar (1 por obra — unique constraint)
--   · UPDATE: solo el autor de la reseña
--   · DELETE: el autor o el admin (para moderar reseñas ofensivas)
-- ==========================================================================

-- 1. Lectura pública: las reseñas son visibles para todos
create policy "reviews: lectura pública"
  on public.reviews
  for select
  using (true);

-- 2. Cualquier usuario autenticado puede crear una reseña
--    El UNIQUE (work_id, user_id) en la tabla garantiza el voto único
create policy "reviews: usuario autenticado inserta"
  on public.reviews
  for insert
  with check (
    auth.uid() is not null
    and user_id = auth.uid()
  );

-- 3. El autor puede editar su propia reseña
create policy "reviews: autor edita"
  on public.reviews
  for update
  using  (user_id = auth.uid())
  with check (user_id = auth.uid());

-- 4. El autor puede eliminar su propia reseña
create policy "reviews: autor elimina"
  on public.reviews
  for delete
  using (user_id = auth.uid());

-- 5. Admin puede eliminar cualquier reseña (moderación de contenido ofensivo)
create policy "reviews: admin elimina"
  on public.reviews
  for delete
  using (public.is_admin());

-- ==========================================================================
-- TABLA: watchlist
-- Lógica: completamente privada. Un usuario solo ve y gestiona su propia lista.
-- ==========================================================================

-- 1. El usuario solo ve sus propias entradas
create policy "watchlist: acceso propio"
  on public.watchlist
  for select
  using (user_id = auth.uid());

-- 2. El usuario puede añadir obras a su lista
create policy "watchlist: usuario añade"
  on public.watchlist
  for insert
  with check (
    auth.uid() is not null
    and user_id = auth.uid()
  );

-- 3. El usuario puede eliminar obras de su lista
create policy "watchlist: usuario elimina"
  on public.watchlist
  for delete
  using (user_id = auth.uid());

-- 4. Admin puede ver cualquier lista (para soporte y moderación)
create policy "watchlist: admin ve todo"
  on public.watchlist
  for select
  using (public.is_admin());

-- ==========================================================================
-- TABLA: ai_tools
-- El catálogo de herramientas es público para leer, pero solo admin puede gestionarlo.
-- ==========================================================================

-- 1. Lectura pública: los creadores necesitan ver las herramientas disponibles
create policy "ai_tools: lectura pública"
  on public.ai_tools
  for select
  using (true);

-- 2. Solo admin puede añadir herramientas al catálogo
create policy "ai_tools: admin crea"
  on public.ai_tools
  for insert
  with check (public.is_admin());

-- 3. Solo admin puede editar herramientas (deprecar una herramienta obsoleta, etc.)
create policy "ai_tools: admin edita"
  on public.ai_tools
  for update
  using  (public.is_admin())
  with check (public.is_admin());

-- 4. Solo admin puede eliminar herramientas
create policy "ai_tools: admin elimina"
  on public.ai_tools
  for delete
  using (public.is_admin());

-- ==========================================================================
-- FUNCIÓN: promote_to_admin(user_id uuid)
-- Permite al admin actual ascender a otro usuario al rol admin.
-- Requiere ser admin para ejecutarla (security definer con check interno).
-- USO: select promote_to_admin('uuid-del-usuario');
-- ==========================================================================
create or replace function public.promote_to_admin(target_user_id uuid)
  returns void
  language plpgsql
  security definer
  set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Solo un administrador puede promover usuarios al rol admin.'
      using errcode = 'insufficient_privilege';
  end if;

  update public.profiles
  set role = 'admin'
  where id = target_user_id;

  if not found then
    raise exception 'Usuario no encontrado: %', target_user_id
      using errcode = 'no_data_found';
  end if;
end;
$$;

comment on function public.promote_to_admin is
  'Promueve un usuario al rol admin. Solo puede ser ejecutada por un admin existente.';

-- ==========================================================================
-- FUNCIÓN: set_user_role(user_id uuid, new_role user_role)
-- Permite al admin asignar cualquier rol a un usuario.
-- ==========================================================================
create or replace function public.set_user_role(target_user_id uuid, new_role public.user_role)
  returns void
  language plpgsql
  security definer
  set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Solo un administrador puede cambiar roles de usuario.'
      using errcode = 'insufficient_privilege';
  end if;

  update public.profiles
  set role = new_role
  where id = target_user_id;

  if not found then
    raise exception 'Usuario no encontrado: %', target_user_id
      using errcode = 'no_data_found';
  end if;
end;
$$;

comment on function public.set_user_role is
  'Asigna un rol a un usuario. Solo puede ser ejecutada por un admin.';

-- ==========================================================================
-- VERIFICACIÓN: Resumen de estado RLS
-- Este SELECT puede ejecutarse en Supabase Studio para confirmar que
-- todas las tablas tienen RLS habilitado y sus políticas activas.
-- ==========================================================================
-- select
--   schemaname,
--   tablename,
--   rowsecurity as rls_enabled
-- from pg_tables
-- where schemaname = 'public'
-- order by tablename;
--
-- select
--   schemaname,
--   tablename,
--   policyname,
--   permissive,
--   roles,
--   cmd,
--   qual,
--   with_check
-- from pg_policies
-- where schemaname = 'public'
-- order by tablename, policyname;

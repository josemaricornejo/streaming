# Flujo de Trabajo: Git y Despliegue en Vercel

## 1. Estrategia de Ramas (Git Flow Simplificado)

El proyecto utiliza un modelo basado en desarrollo sobre la rama principal con subramas temporales para nuevas funcionalidades (Trunk Based Development suavizado):

- **`main`**: Es la rama de producción. Siempre debe estar estable y lista para ser desplegada.
- **Ramas de funcionalidad (`feature/*`)**: Para desarrollar nuevas características.
  - Ejemplos: `feature/auth-ui`, `feature/catalog-filters`.
  - Se fusionan a `main` a través de Pull Requests.
- **Ramas de corrección (`fix/*`)**: Para corregir bugs en producción.
  - Ejemplos: `fix/player-layout`.

### Conventional Commits
Todos los commits deben seguir el estándar de [Conventional Commits](https://www.conventionalcommits.org/):
- `feat:` Nueva funcionalidad o característica.
- `fix:` Corrección de un bug.
- `docs:` Cambios solo en la documentación.
- `style:` Cambios de formato (espacios, comas, etc) que no afectan el código.
- `refactor:` Refactorización de código sin añadir funcionalidades ni corregir bugs.
- `perf:` Mejoras de rendimiento.
- `test:` Inclusión o corrección de tests.
- `chore:` Tareas de mantenimiento, actualización de dependencias, scripts de build.

*Ejemplo:* `feat: añade formulario de submitir obras al portal del creador`

---

## 2. Despliegue en Vercel

El proyecto (Next.js App Router) está optimizado para ser desplegado en Vercel con "zero configuration".

### Pasos para el Primer Despliegue:

1.  **Crear Repositorio Remoto**:
    Sube este repositorio a GitHub, GitLab o Bitbucket.
    ```bash
    git remote add origin <tu-url-del-repo>
    git push -u origin main
    ```

2.  **Importar en Vercel**:
    - Entra a [Vercel.com](https://vercel.com/) y haz clic en "Add New..." -> "Project".
    - Selecciona el repositorio que acabas de subir.
    - El framework (Next.js) será detectado automáticamente.

3.  **Configurar Variables de Entorno (Crucial)**:
    Antes de hacer clic en Deploy, debes añadir las siguientes variables (obtenidas de tus proyectos en Supabase, etc.). Utiliza las claves del proyecto **`ai-cinema-prod`**:
    - `NEXT_PUBLIC_APP_URL` (Debe ser la URL final asignada por Vercel, o el dominio personalizado).
    - `NEXT_PUBLIC_SUPABASE_URL`
    - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
    - `SUPABASE_SERVICE_ROLE_KEY`
    - `SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID`
    - `SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET`
    - `YOUTUBE_API_KEY` (Opcional por ahora si no estamos haciendo fetch).
    - `RESEND_API_KEY` (Opcional por ahora).

4.  **Desplegar**:
    Haz clic en **Deploy**. Vercel se encargará de hacer el build de la aplicación de Next.js y de distribuirla a través de su CDN. Cada vez que hagas `git push` a `main`, Vercel realizará un despliegue automático.

---

## 3. Base de Datos en Producción (`ai-cinema-prod`)

Recuerda que no solo debes desplegar Next.js; la base de datos de producción también debe recibir la estructura.
Una vez hayas creado el proyecto de producción en el dashboard de Supabase y vinculado (opcionalmente) con CLI:

```bash
# Vincular el CLI al proyecto remoto de producción
npx supabase link --project-ref <ID-PROYECTO-PROD>

# Enviar el esquema de base de datos remoto de forma segura:
npm run db:push
```

### Configuración Final en Supabase (Producción):
1.  **Authentication**: Activar el proveedor Google y configurar las URLs seguras de Site URL en el dashboard de Supabase apuntando al nuevo dominio de Vercel (ej. `https://mi-ai-cinema.vercel.app`).
2.  **Redirect URLs**: Añadir el dominio de producción a la lista blanca (Allow List).

---

## 4. Importación masiva de videos (Admin)

### Flujo recomendado para lotes grandes (40+ URLs)

1. Ve a `/admin/videos` y abre `Importar videos`.
2. Pega el bloque de URLs (una por línea).
3. Pulsa `Procesar lote` y espera el estado `Procesado en ...`.
4. Revisa/ajusta categorías en la previsualización paginada.
5. Pulsa `Confirmar y Guardar`.

### Cómo interpretar el resumen

- `solicitados`: total recibido desde la previsualización.
- `válidos`: entradas con `video_id` correcto y categoría asignada.
- `creados`: filas insertadas en `works`.
- `omitidos`: videos detectados como ya existentes (deduplicación previa).
- `fallidos`: errores individuales durante inserción por chunks.
- `chunks`: número de bloques usados en guardado.

### Recomendaciones operativas

- Tamaño de lote recomendado: **20-60 URLs** por ejecución.
- Si hay `fallidos > 0`, repite solo esos enlaces para aislar errores de datos.
- Para baseline de rendimiento local, usa:

```bash
node scratch/benchmark_bulk_process.js
```

- Para reproducir fixture de 40 enlaces:

```bash
scratch/bulk_urls_40.txt
```

# 🏗️ Preguntas Maestras para Desarrollo de Apps con IA
> Plantilla universal · Spec-Driven Development
> Rellena este documento antes de escribir una sola línea de código.
> El Markdown es la mente de tu app; el código solo es su cuerpo ejecutable.

**Proyecto:** _______________
**Fecha:** _______________
**Stack previsto:** _______________

---

## 01 — Definición del Proyecto
> Genera tu `product_spec.md`. Sin responder esto bien, todo lo demás falla.

### P1 · ¿Cuál es el problema concreto que resuelve esta app en una sola frase?
> 💡 Si no puedes describirlo en una frase, el proyecto aún no está listo.

**Respuesta:** La fragmentación y la falta de una plataforma de distribución profesional, curada y monetizable para la nueva industria del cine y contenido serial generado íntegramente con inteligencia artificial.

---

### P2 · ¿Quién es el usuario principal? Describe su perfil, nivel técnico y contexto de uso.
> 💡 Sé específico: "autónomo de 35 años que gestiona facturas desde móvil" es mejor que "cualquier usuario".

**Respuesta:****Perfil:** "Entusiasta de la tecnología y el cine (Early Adopter) que está cansado del algoritmo genérico de YouTube y busca activamente la 'nueva frontera' del arte digital. Valora más la originalidad visual que la duración del contenido."


---

### P3 · ¿Cuáles son las 3 funcionalidades esenciales sin las que la app no tiene sentido (MVP)?
> 💡 Limítate a 3. Todo lo demás es versión 2.0.

**Respuesta:**
1. 

2. **Catálogo "Pro-Embed" de Alta Fidelidad:** Una interfaz tipo cartelera de cine que consuma vídeos alojados en YouTube/Vimeo (en oculto). La clave es un reproductor personalizado que oculte las distracciones de YouTube para mantener la estética "Netflix", permitiendo que el contenido luzca costoso y profesional sin que tú pagues un euro en servidores de vídeo.
    
3. **Sistema de Curación y Reputación (Rating & Reviews):** El "corazón Letterboxd". Un sistema donde los usuarios puedan puntuar con estrellas, dejar reseñas técnicas (sobre el uso de la IA) y generar **Rankings Dinámicos** (ej: _"Top 10 cortos de terror generado con Sora"_). Esto resuelve el problema de la calidad mediante la sabiduría de la comunidad.
    
4. **Perfil del Creador y "Submission Pipeline":** Un espacio donde el artista de IA muestra su portafolio y envía sus obras a revisión. Este sistema permite a los creadores ganar visibilidad y a ti, como administrador, filtrar manualmente qué entra al catálogo para asegurar que el estándar de calidad sea siempre "Cine", no "experimento de TikTok".
   
   **Un pequeño consejo "pro":** > Para el sistema de ratings, podrías usar una fórmula sencilla de **Bayesian Average** (como la que usa IMDB) para que un vídeo con una sola nota de 5 estrellas no se ponga por encima de uno con 500 notas y un 4.8.
2. 
3. 

---

### P4 · ¿Qué NO hará esta aplicación? Define los límites del alcance.
> 💡 Los límites son tan importantes como las funcionalidades. Evitan el scope creep.

**Respuesta:**
- **NO será una herramienta de generación:** La app no tendrá botones de "Generar vídeo" ni se conectará a APIs de Runway, Luma o Kling. Tu app es para **exhibir el resultado final**, no para crear. La creación ocurre en el ordenador del artista; el cine ocurre en tu plataforma.
    
- **NO será una red social de "scroll infinito" o contenido efímero:** No permitirás vídeos verticales tipo TikTok de 15 segundos ni contenido sin narrativa (ej: simples pruebas de movimiento de 5 segundos). El límite es el **formato narrativo** (cortos, series, películas). Si no cuenta una historia, no entra en el catálogo.
    
- **NO será un servidor de alojamiento masivo (Hosting propio):** En esta fase, la app no procesará ni almacenará archivos de vídeo pesados de forma nativa. Como hemos hablado, delegará el peso técnico a infraestructuras externas (YouTube/Vimeo en modo oculto). Esto te protege de costes técnicos inasumibles antes de tener beneficios.


---

### P5 · ¿Existe alguna solución similar? ¿Qué la diferencia de la tuya?
> 💡 Esto define tu propuesta de valor y te ayuda a priorizar funcionalidades únicas.

**Respuesta:**Existen tres tipos de competidores, pero ninguno ocupa el espacio de **"Distribuidora Premium"**:

1. **Plataformas de herramientas (Runway, Luma, Kling, Leonardo):** Tienen galerías donde los usuarios muestran sus creaciones.
    
    - **Diferencia:** Esas galerías son "escaparates de herramientas", llenas de clips de 4 segundos sin sentido narrativo. Tu app se enfoca en el **resultado final (la película)**, no en qué programa se usó. Es la diferencia entre ir a una tienda de pinceles o ir a un Museo.
        
2. **YouTube / Vimeo:** Son los gigantes del vídeo.
    
    - **Diferencia:** El algoritmo de YouTube mezcla cine de IA con tutoriales de cocina y vídeos de gatitos. La tuya es una **plataforma nicho curada**. Un usuario en tu app no tiene que "buscar" entre la basura; sabe que todo lo que hay es cine de IA de calidad.
        
3. **Festivales de Cine IA (AIFF de Runway o similares):** Eventos puntuales que premian cortos.
    
    - **Diferencia:** Son eventos de "una vez al año". Tú propones un **hogar permanente y serializado**. No eres un evento, eres el sistema de entretenimiento diario (el "Netflix") de esta nueva era.
        

---

### Tu factor diferencial (Tu "Salsa Secreta"):

Tu propuesta no es tecnológica, es **editorial**. Lo que te diferencia es:

- **El "Sello de Calidad":** La gente entrará porque sabe que si está en tu app, _es bueno_.
    
- **Enfoque Narrativo:** Solo permites historias (cortos/series), no simples demostraciones técnicas.
    
- **Comunidad Técnica (Estilo Letterboxd):** Permites que los usuarios debatan sobre la narrativa y la técnica específica de la IA, creando un sistema de estatus para los creadores.
    

> **En resumen:** Mientras los demás son **"ferreterías"** (venden/muestran la herramienta), tú eres la **"sala de cine"**.


---

### P6 · ¿Cuáles son las reglas de negocio críticas e irrompibles?
> 💡 Ejemplos: "un usuario solo puede tener un rol", "los pagos nunca se borran, solo se anulan".

**Respuesta:**- **Curación Humana Obligatoria:** Ningún vídeo subido por un creador será público automáticamente. Todo contenido debe pasar por un estado de "Pendiente de Revisión" y ser aprobado manualmente por un administrador para asegurar el estándar de calidad "Premium".
    
- **Integridad Narrativa:** Se rechazará cualquier clip que sea una simple "demo técnica" (ej. un clip de 4 segundos de un gato volando). Para ser publicado, el contenido debe tener una estructura narrativa mínima (inicio, nudo y desenlace).
    
- **Transparencia de Herramientas (Metadatos):** Es obligatorio que el creador especifique qué modelos de IA se utilizaron (ej. Sora + ElevenLabs + Midjourney). Sin esta ficha técnica, el vídeo no se publica, ya que es vital para las reseñas de la comunidad técnica.
    
- **Voto Único y Autenticado:** Solo los usuarios registrados pueden puntuar y reseñar. Un usuario solo puede emitir un voto por obra para evitar la manipulación de los rankings y mantener la meritocracia al estilo IMDB/Letterboxd.
    
- **Prohibición de Contenido Vertical/Social:** El reproductor y la plataforma solo aceptarán formatos horizontales (16:9 o cinematográficos). Si el vídeo tiene formato de "Reel" o "TikTok", queda excluido para proteger la estética de "Cine".


---

## 02 — Usuarios y Casos de Uso
> Estos casos de uso se convertirán en tus `useCases/` de la arquitectura.

### P7 · ¿Qué roles de usuario existen? (Admin, usuario normal, invitado, etc.)
> 💡 Cada rol es potencialmente un módulo de permisos. Defínelos antes de tocar la BD.

**Respuesta:** 

1. **Espectador (Usuario base):**
    
    - **Nivel:** Registrado.
        
    - **Permisos:** Puede ver el contenido completo, añadir vídeos a "Mi Lista", puntuar con estrellas y escribir reseñas.
        
    - **Contexto:** Es el consumidor de ocio que quiere llevar un registro de lo que ve (estilo Letterboxd).
        
2. **Creador (Artista IA):**
    
    - **Nivel:** Registrado con perfil extendido.
        
    - **Permisos:** Todo lo del Espectador + acceso al **"Portal del Creador"**. Desde aquí puede enviar enlaces de YouTube/Vimeo, rellenar la ficha técnica (prompts, modelos usados) y ver el estado de sus obras (Aprobada / Pendiente / Rechazada).
        
    - **Contexto:** Es el usuario que busca prestigio y visibilidad dentro de la industria.
        
3. **Administrador (Tú / Curador):**
    
    - **Nivel:** Control total.
        
    - **Permisos:** Acceso al **"Panel de Control"**. Puede aprobar o rechazar envíos de creadores, destacar vídeos en la portada ("Staff Picks"), gestionar categorías y moderar reseñas si son ofensivas.
        
    - **Contexto:** Eres el "director del festival" y quien asegura que la regla de negocio de "solo calidad" se cumpla.
        

---

### 💡 Nota sobre el "Invitado" (Sin registro):

Aunque no sea un "rol" con perfil, es vital definirlo:

- **Invitado:** Puede navegar por el catálogo y ver trailers o previsualizaciones, pero para ver el vídeo completo o interactuar (votar/reseñar), la app le pedirá que se registre. Esto es clave para captar sus correos.


---

### P8 · Escribe los 5 casos de uso más importantes.
> 💡 Formato: "Como [rol], quiero [acción] para [beneficio]".

**Respuesta:**
1. Como ___, quiero ___ para ___
2. Como ___, quiero ___ para ___
3. Como ___, quiero ___ para ___
4. Como ___, quiero ___ para ___
5. Como ___, quiero ___ para ___

- **Como Espectador**, quiero **navegar por un catálogo curado y visualmente atractivo** para **encontrar contenido de IA de alta calidad rápidamente sin tener que buscar entre clips mediocres de YouTube.**
    
- **Como Espectador**, quiero **puntuar y dejar una reseña técnica en un cortometraje** para **compartir mi opinión con la comunidad y ayudar a que el mejor contenido suba en el ranking (estilo Letterboxd).**
    
- **Como Creador**, quiero **enviar el enlace de mi obra (YouTube/Vimeo) junto con su ficha técnica (modelos de IA usados)** para **ganar visibilidad y prestigio en una plataforma dedicada exclusivamente al cine sintético.**
    
- **Como Creador**, quiero **tener un perfil que agrupe todas mis obras aprobadas** para **usarlo como portafolio profesional ante posibles colaboradores o inversores.**
    
- **Como Administrador**, quiero **revisar las solicitudes en la cola de moderación** para **aprobar solo aquellas que cumplan con los estándares narrativos y visuales, manteniendo el "sello de calidad" de la app.**

---

### P9 · ¿Qué ocurre cuando un usuario realiza una acción incorrecta o no autorizada?
> 💡 Los casos de error son tan importantes como los caminos felices.

**Respuesta:**- **Acceso no autorizado (Muros de Registro):**
    
    - Si un **Invitado** intenta votar, reseñar o ver un vídeo completo, no verá un error genérico. Aparecerá un **modal (ventana emergente) atractivo** que diga: _"¿Quieres unirte a la conversación? Regístrate para puntuar obras y guardar tus favoritas"_.
        
    - Si un **Usuario normal** intenta entrar por URL al panel de administración, recibirá un **Error 403** personalizado con un botón de _"Volver a la cartelera"_.
        
- **Validación de Formato en la Subida (Reglas de Calidad):**
    
    - Si un **Creador** intenta enviar un enlace de YouTube que no existe o es privado, el sistema validará la URL en tiempo real y mostrará un mensaje: _"No pudimos conectar con el vídeo. Asegúrate de que el enlace sea correcto y el vídeo esté en 'Oculto' o 'Público'"_.
        
    - Si intenta enviar el formulario sin la **Ficha Técnica (IA usada)**, el botón de envío permanecerá desactivado y se resaltarán en rojo los campos obligatorios.
        
- **Gestión de Rechazo en Moderación:**
    
    - Si el **Admin** rechaza un vídeo por no cumplir los estándares (ej. es vertical o no tiene narrativa), el **Creador** recibirá una notificación en su perfil y un email explicando el motivo: _"Tu obra no ha sido aprobada: El formato debe ser horizontal (16:9)"_. Esto evita el soporte técnico constante.
        
- **Interacciones Duplicadas o Spam:**
    
    - Si un usuario intenta votar dos veces la misma película mediante trampas técnicas, el sistema aplicará un _"Silent Fail"_ (parece que vota, pero la base de datos no suma) o simplemente deshabilitará el componente de estrellas una vez emitido el voto.
        
- **Páginas de Error "Cinemáticas":**
    
    - **Error 404 (Página no encontrada):** En lugar de un texto blanco aburrido, mostrará una imagen de un set de cine vacío con el texto: _"Esta escena ha sido eliminada del montaje final. Volver al inicio"_.


---

### P10 · ¿Hay flujos que deban funcionar offline o con mala conexión?
> 💡 Esto afecta radicalmente la arquitectura (sincronización, caché local, estados optimistas).

**Respuesta:**1. **El Vídeo es 100% Online:** Dado que usamos **YouTube/Vimeo Embeds**, no habrá modo offline para los vídeos en el MVP. Es técnicamente complejo y costoso. Si no hay conexión, el reproductor mostrará el error nativo de YouTube, lo cual nos quita responsabilidad técnica y costes de almacenamiento.
    
2. **Navegación por el Catálogo (Caché Local):** La lista de películas, posters y descripciones que el usuario ya ha cargado deben permanecer visibles si la conexión parpadea. Implementaremos una **PWA (Progressive Web App)** básica para que la "cartelera" sea accesible incluso en el ascensor, permitiendo al usuario leer reseñas o ver fichas técnicas sin conexión.
    
3. **Estados Optimistas para Interacciones (Ratings/Reviews):** Si un usuario puntúa una película con 5 estrellas y su conexión es inestable, la app debe mostrar la acción como "completada" inmediatamente en la interfaz (estado optimista) y sincronizarla con la base de datos en segundo plano cuando vuelva la señal. El usuario no debe ver una ruleta de carga infinita por un simple voto.
    
4. **Sincronización de "Mi Lista":** El usuario puede añadir películas a su lista de "Seguir viendo" sin conexión. La app guardará estos IDs localmente y los enviará al servidor en cuanto detecte conexión de nuevo.
    
5. **Aviso de Degradación de Servicio:** En lugar de un error de pantalla blanca, si la conexión es muy lenta, la app priorizará la carga de texto sobre las imágenes (posters) para que el usuario pueda al menos navegar por los títulos de la colección.


---

## 03 — Funcionalidades y Datos
> Esto genera tu `architecture.md` y el esquema de base de datos.

### P11 · ¿Cuáles son las entidades principales de datos y cómo se relacionan?
> 💡 Ejemplo: Users, Orders, Products. Dibuja mentalmente el ERD.

**Respuesta:**#### 1. Usuarios (Users)

- **Campos:** `id`, `email`, `password_hash`, `username`, `avatar_url`, `bio`, `role` (Admin, Creator, Viewer).
    
- **Relación:** Es la entidad central. Un usuario puede ser dueño de muchos vídeos (si es creador) y de muchas reseñas (si es espectador).
    

#### 2. Vídeos / Obras (Works)

- **Campos:** `id`, `title`, `description`, `embed_url` (YouTube/Vimeo), `thumbnail_url`, `duration`, `status` (Pending, Approved, Rejected), `ai_stack` (donde guardamos qué modelos de IA usó), `created_at`, `creator_id` (FK).
    
- **Relación:** * **Muchos a 1 con Usuarios:** Muchos vídeos pertenecen a un solo creador.
    
    - **1 a Muchos con Reseñas:** Un vídeo tiene muchas puntuaciones y comentarios.
        
    - **Muchos a Muchos con Categorías:** Un vídeo puede estar en "Terror" y "Sora" a la vez.
        

#### 3. Reseñas y Puntuaciones (Reviews)

- **Campos:** `id`, `user_id` (FK), `work_id` (FK), `rating` (1-5 estrellas), `comment_text`, `created_at`.
    
- **Relación:** Esta tabla une a los Usuarios con los Vídeos. Es la que permite el sistema estilo Letterboxd.
    

#### 4. Categorías / Etiquetas (Categories)

- **Campos:** `id`, `name` (ej: Ciencia Ficción, Animación, Hiperrealismo), `slug`.
    
- **Relación:** Permite organizar el catálogo. Un vídeo pertenece a una o varias categorías.
    

#### 5. Mi Lista / Favoritos (Watchlist)

- **Campos:** `user_id` (FK), `work_id` (FK), `added_at`.
    
- **Relación:** Una tabla intermedia (Muchos a Muchos) que conecta usuarios con los vídeos que quieren guardar para ver después.
    

---

### 🎨 Visualización rápida de las relaciones:

- **Creador** → _(Crea)_ → **Vídeos**
    
- **Espectador** → _(Escribe)_ → **Reseñas** → _(Sobre)_ → **Vídeos**
    
- **Espectador** → _(Guarda)_ → **Vídeos** (en su Lista)
    
- **Admin** → _(Valida)_ → **Vídeos**


---

### P12 · ¿Qué datos son críticos de guardar y cuáles son opcionales?
> 💡 Separa campos requeridos de opcionales para evitar migraciones dolorosas.

**Respuesta:**#### 👤 Entidad: Usuarios (Users)

|**Críticos (Requeridos)**|**Opcionales (Metadata)**|
|---|---|
|`ID` (UUID único)|`Avatar_URL` (puedes poner uno por defecto)|
|`Email` (para login y contacto)|`Bio` (biografía del creador)|
|`Username` (único, para URLs de perfil)|`Social_Links` (X, Instagram, Portfolio)|
|`Role` (`viewer`, `creator`, `admin`)|`Location` (país/ciudad)|

---

#### 🎬 Entidad: Obras (Works)

|**Críticos (Requeridos)**|**Opcionales (Metadata)**|
|---|---|
|`Title`|`Description` (larga)|
|`Embed_URL` (el link de YouTube/Vimeo)|`Duration` (minutos/segundos)|
|`Thumbnail_URL` (imagen de portada)|`Release_Date` (fecha de estreno)|
|`Status` (`pending`, `approved`, `rejected`)|`Genre_Tags` (Terror, Sci-Fi, etc.)|
|`Creator_ID` (quién la subió)|`Director_Notes` (comentarios del autor)|

---

#### 🤖 Entidad: Ficha Técnica IA (AI Stack)

> _Como es una app de IA, este campo es casi crítico para tu propuesta de valor._

|**Críticos (Requeridos)**|**Opcionales (Metadata)**|
|---|---|
|`Primary_Video_Model` (ej. Sora, Luma, Runway)|`Music_AI` (ej. Udio, Suno)|
|`Primary_Image_Model` (ej. Midjourney, Flux)|`Prompt_Highlights` (ejemplos de prompts)|
||`Upscaler_Tool` (ej. Magnific)|

---

#### ⭐ Entidad: Reseñas (Reviews)

|**Críticos (Requeridos)**|**Opcionales (Metadata)**|
|---|---|
|`User_ID`|`Comment_Text` (puede ser solo puntuación)|
|`Work_ID`|`Spoiler_Flag` (booleano: true/false)|
|`Rating` (1 al 5)|`Technical_Score` (puntuación solo de la IA)|

---

### 💡 Estrategia para evitar migraciones dolorosas:

1. **Usa `JSONB` para la Ficha Técnica (AI Stack):** En lugar de crear una columna para cada herramienta de IA (que cambian cada mes), guarda los datos técnicos en un campo tipo JSON. Así, si mañana sale una IA nueva llamada "VideoGen-X", no tienes que cambiar la estructura de tu base de datos.
    
2. **Soft Deletes:** No borres los vídeos físicamente de la base de datos si el creador decide "quitarlo". Usa un campo `deleted_at`. Esto te ahorra problemas con las reseñas que quedarían "huérfanas".
    
3. **Slugs únicos:** Guarda el `slug` (ej: `nombre-de-la-pelicula`) desde el principio. Es crítico para el SEO y para que las URLs sean compartibles y bonitas.


---

### P13 · ¿Los datos son privados por usuario o compartidos entre usuarios/equipos?
> 💡 Esto define si necesitas multi-tenancy y Row Level Security.

**Respuesta:**El acceso a los datos se divide en tres niveles de visibilidad y control:

#### 1. Datos Públicos (Consumo masivo)

- **Entidades:** Obras (aprobadas), Reseñas, Perfiles de Creador, Rankings.
    
- **Lógica:** Cualquier usuario (incluso invitados) puede leer estos datos. Es la base de tu "catálogo" y el valor principal de la app.
    

#### 2. Datos Privados de Usuario (Propiedad Individual)

- **Entidades:** "Mi Lista" (Watchlist), Ajustes de cuenta, Borradores de obras no enviadas.
    
- **Lógica (RLS):** Solo el propietario del `user_id` puede ver y modificar estos datos. Un usuario no puede ver qué películas tiene otro en su lista privada (a menos que en el futuro decidas hacer listas públicas).
    

#### 3. Control de Edición (Propiedad de Creación)

- **Entidades:** Obras y Fichas Técnicas.
    
- **Lógica:** Aunque la película es pública para ser vista, **solo el Creador original** (o un Admin) tiene permisos para editar la descripción, cambiar el enlace de YouTube o borrar la entrada.
    
- **Seguridad Crítica:** Es vital implementar RLS para que un Creador A no pueda, por error o malicia, editar los metadatos de una obra del Creador B.
    

---

### 💡 Sobre el trabajo en "Equipos" (Colaboraciones)

Para el **MVP**, mi recomendación es **no implementar multi-tenancy ni equipos**.

- **Por qué:** Gestionar "Equipos" (donde dos personas editan el mismo vídeo) añade una capa de complejidad técnica enorme (invitaciones, roles dentro del equipo, permisos compartidos).
    
- **Solución MVP:** Si dos personas han creado un corto juntas, una lo sube y en la descripción o créditos se menciona a la otra.
    

### 🛡️ Recomendación Técnica: Row Level Security (RLS)

Si vas a usar herramientas como **Supabase** o **PostgreSQL**, activa RLS desde el minuto uno. Las reglas básicas serían:

1. `SELECT`: Permitido para todos en la tabla `Works` si `status = 'approved'`.
    
2. `UPDATE/DELETE`: Permitido solo si `auth.uid() = creator_id`.
    
3. `INSERT`: Permitido para cualquier usuario con rol `creator`.


---

### P14 · ¿Necesitas búsqueda, filtros, ordenación, paginación?
> 💡 Cada "sí" aquí afecta las queries de tu BD y la arquitectura del backend.

- [ ] Búsqueda
- [ ] Filtros
- [ ] Ordenación
- [ ] Paginación

**Detalles:**- [x] **Búsqueda**
    
    - **Detalle:** Un buscador de texto simple en la cabecera. Debe buscar coincidencias en el `título`, la `descripción` y el `nombre del creador`.
        
    - **Impacto técnico:** Usaremos consultas tipo `ILIKE` en SQL para el MVP, aunque lo ideal a futuro es búsqueda por vectores o Full Text Search para que sea más "inteligente".
        
- [x] **Filtros**
    
    - **Detalle:** Cruciales para tu propuesta de valor.
        
        1. **Por Categoría:** (Terror, Sci-Fi, Documental).
            
        2. **Por Herramienta IA:** (Sora, Runway, Luma, Midjourney). Esto permite a los usuarios ver qué es capaz de hacer cada tecnología.
            
        3. **Por Estado (Solo Admin):** Para ver rápidamente lo que está "Pendiente".
            
    - **Impacto técnico:** Requiere queries con condiciones `WHERE` dinámicas en tu base de datos.
        
- [x] **Ordenación**
    
    - **Detalle:** Los usuarios deben poder decidir qué ver primero.
        
        1. **Más Recientes:** (Por fecha de creación).
            
        2. **Mejor Valorados:** (Usando tu sistema de estrellas/Bayesian average).
            
        3. **Tendencias:** (Los más vistos o votados en la última semana).
            
    - **Impacto técnico:** Uso intensivo de `ORDER BY` en las consultas.
        
- [x] **Paginación**
    
    - **Detalle:** No cargaremos los 1000 vídeos a la vez. Implementaremos un sistema de **"Cargar más" (Infinite Scroll)** o paginación por bloques (12 o 24 vídeos por vez).
        
    - **Impacto técnico:** Uso de las cláusulas `LIMIT` y `OFFSET` en las consultas de la base de datos para no saturar el navegador del usuario ni el servidor.
        

---

### 💡 Visualización de la lógica técnica

Para entender cómo estas piezas interactúan con tu base de datos, imagina este flujo de consulta:


---

### P15 · ¿Qué integraciones externas necesita la app?
> 💡 Pagos, email, mapas, IA, APIs de terceros. Cada una es un adaptador en tu capa infra/.

**Respuesta:**#### YouTube Data API / Vimeo API (El corazón técnico)

- **Propósito:** Cuando un creador pegue un enlace, la app consultará estas APIs para extraer automáticamente el **título, la miniatura (thumbnail) y la duración**.
    
- **Beneficio:** Ahorras tiempo al creador y aseguras que los datos sean reales. Además, permite verificar si el vídeo sigue online.
    

#### 2. Supabase (El "Todo en Uno": Auth + DB + Storage)

- **Propósito:**
    
    - **Auth:** Gestiona el registro de usuarios (Email, Google Login, contraseñas).
        
    - **Base de Datos:** PostgreSQL para guardar todo lo que definimos en la P11.
        
    - **Storage:** Para alojar las fotos de perfil de los usuarios y posters de las películas que no estén en YouTube.
        
- **Beneficio:** Te da el 80% del backend resuelto con una sola integración.
    

#### 3. Resend o Postmark (Notificaciones por Email)

- **Propósito:** Enviar emails críticos: _"¡Tu obra ha sido aprobada!"_, _"Tienes un nuevo comentario"_ o _"Restablecer contraseña"_.
    
- **Beneficio:** Tienen una capa gratuita generosa y aseguran que los correos no lleguen a la carpeta de spam.
    

#### 4. PostHog o Umami (Analítica de Producto)

- **Propósito:** Saber qué categorías se ven más, cuánto tiempo pasan los usuarios en la web y dónde abandonan el proceso de registro.
    
- **Beneficio:** Te da los datos necesarios para decidir si la versión 2.0 debe enfocarse más en el terror, en el sci-fi o en tutoriales.
    

#### 5. Vercel o Netlify (Hosting y Despliegue)

- **Propósito:** Donde vive "físicamente" tu aplicación web.
    
- **Beneficio:** Se integra con tu código y publica los cambios automáticamente cada vez que actualizas algo.


---

## 04 — Experiencia de Usuario (UX/UI)
> La IA necesita contexto visual para generar buenos componentes.

### P16 · ¿En qué plataforma se usará principalmente?
> 💡 Esto define el framework tecnológico.

- [x] **Web (React / Next.js)**
    
- [ ] iOS
    
- [ ] Android
    
- [ ] Desktop
    
- [ ] Todas
    

---

### 💡 Justificación técnica y de negocio

He marcado **Web (Next.js)** por tres razones críticas para el éxito de tu proyecto:

1. **Viralidad y Descubrimiento:** El contenido de IA se mueve por enlaces en X (Twitter), Reddit y Discord. Si un usuario ve un link a un corto increíble, quiere hacer clic y verlo al instante. Obligar a alguien a descargar una app de la App Store para ver un vídeo de 2 minutos mataría tu crecimiento en el día 1.
    
2. **Agilidad de Desarrollo (Iteración):** En el mundo de la IA, lo que hoy es tendencia mañana es viejo. Con Next.js puedes actualizar tu plataforma, añadir una categoría para un nuevo modelo de vídeo (ej. "Sora") y desplegarlo en segundos sin esperar aprobaciones de Apple o Google.
    
3. **Coste y Mantenimiento:** Tienes un solo código que funciona en el móvil, la tablet y el ordenador de sobremesa. Además, el manejo de los **Embeds de YouTube/Vimeo** es mucho más sencillo y personalizable en navegadores web que en entornos móviles nativos.
    

### 📱 El "Truco" de la PWA (Progressive Web App)

Aunque sea una web, la diseñaremos como una **PWA**. Esto significa que:

- El usuario podrá "instalarla" en su pantalla de inicio del móvil con un botón.
    
- Tendrá una experiencia de pantalla completa sin barras de navegación del navegador.
    
- Se sentirá como una app de iOS/Android pero con la ligereza de una web.

---

### P17 · ¿Tienes referencias visuales o apps cuyo diseño te inspire?
> 💡 Una imagen vale 1000 tokens de prompt. Úsala como contexto visual para la IA.

**Respuesta:**Nuestra estética se basa en el **"Dark Cinema Moderno"**. Estas son las tres grandes referencias:

1. **Netflix (La Estructura):**
    
    - **Inspiración:** El diseño de la "Home". Usaremos el formato de **filas horizontales** (Sliders) por categorías, con un **Hero Section** (póster gigante) que reproduzca un tráiler automático en silencio al entrar.
        
    - **Objetivo:** Que el usuario sienta que está en una plataforma de entretenimiento de pago, no en un blog de noticias.
        
2. **Letterboxd (La Interacción):**
    
    - **Inspiración:** Las fichas de película. El uso de la tipografía limpia, el sistema de **estrellas verdes/amarillas** y la importancia de la sección de reseñas de usuarios.
        
    - **Objetivo:** Crear ese "sentido de pertenencia" donde la opinión del usuario es el motor de la plataforma.
        
3. **ArtStation (El Perfil del Creador):**
    
    - **Inspiración:** La forma en que los artistas muestran su portafolio en cuadrículas limpias y, sobre todo, la sección lateral con la **ficha técnica** (Software usado).
        
    - **Objetivo:** Que los creadores sientan que su perfil en nuestra app es su currículum oficial en la industria de la IA.
        
4. **A24 (La Identidad Visual):**
    
    - **Inspiración:** La estética de la productora A24. Minimalismo, tipografías _serif_ elegantes mezcladas con _sans-serif_ modernas, y un uso de colores sobrios (negros puros, grises humo y un solo color de acento como el naranja eléctrico o neón).
        
    - **Objetivo:** Posicionarnos como una plataforma de "Cine de Autor" y no solo como un repositorio de vídeos aleatorios.
        

---

### 🎨 Guía de Estilo Rápida (Moodboard):

- **Paleta de colores:** `#000000` (Fondo puro), `#1A1A1A` (Tarjetas), `#E50914` o un `Naranja Eléctrico` (Acentos de acción), y Blanco puro para legibilidad.
    
- **Tipografía:** Una fuente _Sans Serif_ geométrica (como **Inter** o **Montserrat**) para la interfaz, y una _Serif_ con personalidad para los títulos de las películas.
    
- **Componentes Clave:** Posters con bordes ligeramente redondeados, efectos de _glassmorphism_ (cristal esmerilado) en los menús flotantes.


---

### P18 · ¿Cuáles son las 3 pantallas más importantes de la aplicación?
> 💡 Empieza la UI por estas 3. La IA las construirá con datos estáticos primero.

**Respuesta:**1. **La "Gran Cartelera" (Home Discovery):** * **Propósito:** Es el escaparate. Debe tener un "Hero Section" con un tráiler a pantalla completa que se reproduzca solo, seguido de filas horizontales categorizadas (ej: _"Tendencias en Sora"_, _"Cortos de Terror Premiados"_, _"Ciencia Ficción Hiperrealista"_).
    
    - **Elemento clave:** Posters grandes con estética de cine que, al pasar el ratón (hover), muestren una pequeña sinopsis y la puntuación de estrellas.
        
2. **La "Ficha del Estreno" (Video & Community Hub):** * **Propósito:** Donde ocurre la magia. Aquí el usuario ve el vídeo con el reproductor personalizado (sin distracciones de YouTube). Debajo del vídeo, aparece la **Ficha Técnica IA** (los logos de las herramientas usadas) y, a la derecha o abajo, la sección de **Reseñas estilo Letterboxd**.
    
    - **Elemento clave:** El botón de "Añadir a Mi Lista" y el selector de estrellas para votar. Es el lugar donde el usuario interactúa y el creador recibe feedback.
        
3. **El "Studio" del Creador (Submission & Portfolio):** * **Propósito:** Donde los artistas alimentan la plataforma. Un formulario limpio donde pegan el enlace de YouTube y rellenan los metadatos técnicos. También muestra una lista de sus vídeos enviados y el estado de cada uno (_"En revisión"_, _"Publicado"_, _"Necesita cambios"_).
    
    - **Elemento clave:** La sección de "AI Stack", donde el creador selecciona mediante iconos qué herramientas usó, facilitando que el envío sea rápido y estandarizado.
        

---

### 💡 Un detalle visual para la IA:

Cuando pidas a una IA que diseñe estas pantallas, asegúrate de decirle que use **"Posters verticales 2:3"** para la home (estilo cine) y que el reproductor de vídeo en la pantalla 2 debe tener una **"máscara de opacidad"** en los controles para que no se vea el logo de YouTube hasta que el usuario pase el ratón por encima.
1. 
2. 
3. 

---

### P19 · ¿Qué acciones deben ser inmediatas (< 1 segundo) y cuáles pueden ser asíncronas?
> 💡 Esto define dónde poner loaders, optimistic UI y qué procesos van a colas.

**Respuesta:**Para lograr una experiencia fluida, dividiremos las acciones según cómo afectan a la paciencia del usuario:

#### ⚡ Acciones Inmediatas (Optimistic UI / < 1s)

Estas acciones deben reflejarse en la interfaz al instante, incluso antes de que la base de datos confirme el éxito.

- **Dar "Like" o puntuar con estrellas:** El usuario hace clic y la estrella se ilumina de inmediato. Si la conexión falla, se revierte el estado después.
    
- **Añadir a "Mi Lista":** El icono debe cambiar a "Guardado" al instante.
    
- **Navegación entre pestañas:** Pasar de "Reseñas" a "Ficha Técnica" dentro de una película no debe tener carga (usando estados locales).
    
- **Filtros de búsqueda:** Al marcar "Terror", la lista de películas debe filtrarse visualmente de inmediato (si los datos ya están cargados en el cliente).
    

#### ⏳ Acciones Asíncronas (Background / Procesos de cola)

Son procesos que el usuario entiende que llevan tiempo, por lo que usamos _loaders_ o notificaciones posteriores.

- **Validación de URL de Vídeo:** Cuando el creador pega el link de YouTube, el sistema tarda 2-3 segundos en consultar la API y traer la miniatura. Mostramos un _spinner_ en el campo de texto.
    
- **Envío de Formulario de Obra:** Tras dar a "Enviar a revisión", mostramos una pantalla de éxito, pero el procesamiento real de los datos y el guardado de metadatos ocurre en segundo plano.
    
- **Emails de Notificación:** El envío del correo de "Bienvenida" o "Vídeo aprobado" no debe bloquear la app; se envía mediante un servicio externo (como Resend) en segundo plano.
    
- **Cálculo de Rankings:** El "Top 10" no se calcula cada vez que alguien entra; se actualiza de forma asíncrona cada X minutos para no saturar la base de datos.
    

---

### 💡 El concepto técnico: Optimistic UI

Para las estrellas y los favoritos, te recomiendo usar **Optimistic UI**. Básicamente, "engañamos" al usuario dándole lo que quiere ver (la estrella pintada) mientras la aplicación pelea con el servidor en segundo plano. Si el servidor dice "error", entonces despintamos la estrella y avisamos. Esto hace que la app se sienta rápida como el rayo.


---

## 05 — Arquitectura y Stack Técnico
> Las decisiones aquí son difíciles de cambiar después. Sé deliberado.

### P20 · ¿Cuál es el stack tecnológico completo?
> 💡 Define versiones exactas. "Next.js 14 + Supabase + Tailwind" es mejor que "algo moderno".

|**Capa**|**Tecnología Seleccionada**|**Justificación**|
|---|---|---|
|**Framework**|**Next.js 14+ (App Router)**|El estándar para React. Esencial para el SEO del catálogo y la carga rápida de imágenes (posters).|
|**Estilos**|**Tailwind CSS + Shadcn/ui**|Permite crear la estética "Dark Cinema" rápidamente con componentes profesionales y accesibles.|
|**Backend / DB**|**Supabase (PostgreSQL)**|Te da Base de Datos, Autenticación y Almacenamiento de archivos en un solo servicio.|
|**Gestión de Estado**|**TanStack Query (React Query)**|Fundamental para implementar la **Optimistic UI** (votos instantáneos) que definimos en la P19.|
|**Video Player**|**ReactPlayer / Custom YouTube API**|Para embeber los vídeos de YouTube/Vimeo y personalizar los controles para que parezcan nativos.|
|**Despliegue**|**Vercel**|Integración nativa con Next.js, hosting gratuito para el inicio y excelente rendimiento global.|
|**Analítica**|**PostHog**|Para entender el comportamiento del usuario sin invadir su privacidad.|

---

### 🏗️ Arquitectura de la Aplicación

El flujo de datos se diseñará para que el frontend sea ligero y la base de datos proteja la integridad de los rankings y la curación.

### 💡 Por qué este stack y no otro:

1. **Cero Mantenimiento de Servidores:** Con Vercel y Supabase, no tienes que configurar Linux, Nginx ni Docker. Te centras 100% en el código de tu "Netflix".
    
2. **Escalabilidad de Costes:** Puedes empezar con **0€/mes**. Solo empezarás a pagar cuando tengas miles de usuarios activos, momento en el que ya deberías estar pensando en el modelo de suscripción.
    
3. **Seguridad Integrada:** Supabase incluye **Row Level Security (RLS)**, lo que nos permite implementar las reglas de la P13 (quién puede editar qué) directamente en la base de datos, sin escribir código de backend complejo.
---

### P21 · ¿La aplicación necesita tiempo real?
> 💡 Tiempo real implica WebSockets o SSE, lo que cambia tanto frontend como backend.

- [ ] Sí → ¿Para qué?: _______________
- [ ] No

### Justificación: Por qué "No" es la mejor decisión ahora

1. **Naturaleza del contenido:** El cine y las reseñas son contenido estático. No necesitas ver que una reseña se publica en el milisegundo exacto en que alguien le da a "Enviar". Una pequeña latencia o un refresco de página es perfectamente aceptable y estándar en sitios como Netflix o Letterboxd.
    
2. **Complejidad Técnica:** Implementar WebSockets o suscripciones en tiempo real aumenta el consumo de recursos (y por tanto el coste) y hace que el manejo de errores sea más difícil.
    
3. **Rendimiento:** Es preferible invertir ese esfuerzo en que la página cargue los posters y el vídeo de forma instantánea mediante caché, en lugar de mantener conexiones abiertas innecesarias.
    

### 🚀 El "As bajo la manga" (Supabase)

Aunque marquemos que **no** es un requisito crítico, como hemos elegido **Supabase** en el stack, ya tenemos la tecnología ahí. Si en la Versión 2.0 quieres añadir un **"Live Chat"** durante el estreno de un corto o un contador de visualizaciones que suba en vivo, activarlo será cuestión de minutos, no de semanas.

---

### P22 · ¿Cuáles son los requisitos de rendimiento? ¿Cuántos usuarios concurrentes se esperan?
> 💡 Esto define si necesitas caché (Redis), CDN, edge functions o BD optimizada para lecturas.

**Respuesta:**
#### 🚀 Requisitos de Rendimiento (Core Web Vitals)

1. **Lighthouse Score:** El objetivo es mantener una puntuación **> 90/100** en Rendimiento y SEO.
    
2. **LCP (Largest Contentful Paint):** El póster principal o el tráiler del "Hero Section" debe ser visible en **menos de 1.5 segundos**.
    
3. **Interactividad:** El cambio entre categorías y la apertura de fichas técnicas debe ser instantáneo (< 300ms) mediante el uso de _prefetching_ de Next.js.
    
4. **Optimización de Imágenes:** Todos los pósters se servirán en formato **WebP/AVIF** y se redimensionarán dinámicamente según el dispositivo para no malgastar ancho de banda.
    

#### 👥 Usuarios Concurrentes

- **Capacidad MVP:** La arquitectura debe estar preparada para soportar picos de hasta **1,000 usuarios concurrentes** (por ejemplo, si un creador famoso comparte su corto en X/Twitter).
    
- **Escalabilidad:** Al usar un stack _serverless_ (Vercel + Supabase), la plataforma puede escalar automáticamente de 10 a 10,000 usuarios sin intervención manual, siempre que la base de datos esté optimizada.
    

#### 🛠️ Estrategia Técnica de Velocidad

- **CDN (Vercel Edge Network):** Las páginas del catálogo se generarán de forma estática (ISR - Incremental Static Regeneration) y se distribuirán en servidores globales. Esto significa que un usuario en Japón verá la web tan rápido como uno en España.
    
- **Caché de Base de Datos:** Las consultas a los "Top Rankings" se cachearán para no golpear la base de datos con cada visita.
    
- **Lazy Loading:** Las imágenes de la cartelera solo se cargarán cuando el usuario haga scroll hacia ellas, ahorrando datos y tiempo de carga inicial.
    

---

### 💡 Un toque de realidad técnica

Al delegar el vídeo a YouTube/Vimeo, nos quitamos el 99% del problema del rendimiento (el streaming). Nuestro único "cuello de botella" real podría ser la **transferencia de datos de las imágenes** (egress) si los pósters son muy pesados. Por eso, usar el componente `next/image` es innegociable.


---

### P23 · ¿Cuáles son los requisitos de seguridad?
> 💡 La seguridad no se añade después. Define los requisitos ahora.

- [ ] GDPR / protección de datos
- [ ] Datos sensibles (médicos, financieros)
- [ ] Autenticación 2FA
- [ ] Cifrado en reposo
- [ ] Otro: _______________

- [x] **GDPR / protección de datos**
    
    - **Por qué:** Al capturar correos electrónicos y nombres de usuario, y al usar herramientas de analítica (PostHog), estás obligado legalmente (especialmente en la UE) a tener una política de privacidad clara y un sistema de consentimiento de cookies.
        
- [ ] **Datos sensibles (médicos, financieros)**
    
    - **Nota:** No son necesarios para el MVP ya que no gestionamos pagos ni datos de salud.
        
- [x] **Autenticación 2FA (Solo para Admins)**
    
    - **Por qué:** Para los usuarios normales sería una barrera de entrada (fricción), pero para tu cuenta de **Administrador** es crítica. Si alguien hackea tu cuenta, podría borrar todo el catálogo o aprobar contenido inapropiado.
        
- [x] **Cifrado en reposo**
    
    - **Por qué:** Es un estándar de la industria. Supabase (nuestro stack) lo incluye por defecto, cifrando los datos en los servidores para que, en caso de un ataque físico al centro de datos, la información sea ilegible.
        
- [x] **Otro: Row Level Security (RLS) & JWT**
    
    - **Por qué:** Como definimos en la P13, necesitamos que la base de datos sepa por sí misma que el "Creador A" no puede editar el vídeo del "Creador B". Los tokens JWT (JSON Web Tokens) asegurarán que cada petición al servidor sea legítima.
        

---

### 🛡️ Medidas adicionales de seguridad "Netflix de IA":

1. **Sanitización de Inputs:**
    
    - Evitaremos ataques de inyección (XSS) filtrando cualquier texto que los usuarios escriban en las reseñas o títulos. No queremos que alguien "inyecte" código malicioso en tu cartelera.
        
2. **Protección de la API (Rate Limiting):**
    
    - Pondremos un límite de peticiones para evitar que "bots" intenten scrapear (robar) tu base de datos de vídeos curados o intenten tumbar la web haciendo miles de registros falsos.
        
3. **Capa de Moderación Técnica:**
    
    - Los enlaces de YouTube se validarán en el servidor para asegurar que son enlaces reales y no scripts maliciosos disfrazados de URL.
        

---

### 💡 Conclusión del Bloque de Seguridad

Con esto, tu plataforma no solo será bonita, sino que será **segura por diseño**. Los creadores se sentirán tranquilos sabiendo que sus metadatos están protegidos y los usuarios sabrán que sus correos no se filtrarán.

---

### P24 · ¿Cómo se estructurarán los módulos grandes de la app?
> 💡 Ejemplo: módulo de usuarios, pagos, notificaciones. Cada uno tendrá domain/useCases/infra.

**Respuesta:**

Dividiremos la aplicación en **4 Dominios Principales**. Cada uno de estos módulos tendrá internamente sus propias entidades (Domain), lógica de acciones (Use Cases) y adaptadores externos (Infra).

#### 1. Módulo de Identidad (`Auth & User`)

- **Dominio:** Entidades `User` y `Profile`.
    
- **Casos de Uso:** Registro de creadores, gestión de "Mi Lista", actualización de biografía y enlaces sociales.
    
- **Infraestructura:** Conector con **Supabase Auth** y gestión de sesiones (JWT).
    

#### 2. Módulo de Contenido (`Catalog & Media`)

- **Dominio:** Entidades `Work` (obra) y `Category`.
    
- **Casos de Uso:** Listado de cartelera, búsqueda por filtros (Sora, Luma, etc.), obtención de detalles de una película.
    
- **Infraestructura:** Adaptador de **YouTube/Vimeo Data API** (para extraer thumbnails) y consultas a la base de datos de Supabase.
    

#### 3. Módulo de Interacción Social (`Community & Ratings`)

- **Dominio:** Entidad `Review` y `Rating`.
    
- **Casos de Uso:** Publicar reseña, calcular promedio de estrellas (Bayesian score), reportar comentario inapropiado.
    
- **Infraestructura:** Lógica de base de datos para la gestión de votos únicos por usuario.
    

#### 4. Módulo de Curación y Operaciones (`Admin & Pipeline`)

- **Dominio:** Entidad `Submission`.
    
- **Casos de Uso:** Flujo de aprobación/rechazo de vídeos, envío de notificaciones automáticas a los creadores ("¡Tu corto está online!").
    
- **Infraestructura:** Integración con **Resend** para emails y panel de control restringido por roles.
    

---

### 🏗️ Organización de archivos (Ejemplo de carpeta)

Seguiremos este patrón para cada módulo dentro de la carpeta `src/modules/`:

Plaintext

```
/catalog
  ├── /components    (UI: PosterCard, VideoPlayer...)
  ├── /hooks         (Lógica de React: useVideos, useSearch...)
  ├── /services      (Infra: youtube.api.ts, supabase.db.ts)
  └── /types         (Domain: work.entity.ts)
```

### 💡 Por qué esta estructura:

- **Escalabilidad:** Si mañana decides cambiar YouTube por otro servidor de vídeo, solo tocas el archivo `services` del módulo de `catalog`, el resto de la app ni se entera.
    
- **Trabajo en equipo:** Un desarrollador puede estar tocando el sistema de reseñas mientras otro mejora el buscador sin pisarse los cables.


---

## 06 — Calidad y Testing
> A velocidad de IA generas bugs 10x más rápido. Esta sección define tu red de seguridad.

### P25 · ¿Cuáles son los 5 casos extremos (edge cases) más peligrosos de tu lógica de negocio?
> 💡 Estos serán los primeros tests unitarios. Escríbelos TÚ, no la IA.

**Respuesta:**
1. 
2. 
3. 
4. 

5. **El "Vídeo Fantasma" (Post-Aprobación):**
    
    - **El caso:** Una obra es aprobada y publicada, pero el creador borra el vídeo de YouTube o lo pone en "Privado".
        
    - **Riesgo:** Tu catálogo se llena de cuadros negros con errores de "Vídeo no disponible", lo que destruye la sensación de "Premium".
        
    - **Lógica necesaria:** Un sistema que verifique periódicamente (cron job) si el ID de YouTube sigue devolviendo un estado 200.
        
6. **El "Review Bombing" o Voto Coordinado:**
    
    - **El caso:** Un creador usa bots o cuentas falsas para inflar su nota a 5 estrellas, o un grupo ataca una obra para hundirla.
        
    - **Riesgo:** Los rankings pierden credibilidad y los creadores reales se frustran.
        
    - **Lógica necesaria:** Implementar el _Bayesian Average_ (que mencionamos antes) y limitar la votación a cuentas con una antigüedad mínima o correo verificado.
        
7. **Plagio de Arte Sintético (Double Submission):**
    
    - **El caso:** El usuario A sube un corto increíble generado por otro artista. El usuario B (el autor real) intenta subirlo días después.
        
    - **Riesgo:** Crisis de autoría y disputas legales entre usuarios dentro de tu plataforma.
        
    - **Lógica necesaria:** La base de datos debe impedir URLs duplicadas y el panel de admin debe tener una herramienta de búsqueda rápida para verificar si esa obra ya "vive" en la app.
        
8. **El Perfil "Huérfano" (Borrado de Cuenta):**
    
    - **El caso:** Un creador decide borrar su cuenta, pero sus vídeos tienen cientos de reseñas y están en los rankings.
        
    - **Riesgo:** ¿Borras los vídeos y dejas las reseñas huérfanas? ¿Borras todo y alteras el histórico de la comunidad?
        
    - **Lógica necesaria:** Definir si usas "Soft Delete" (el usuario desaparece pero el vídeo se queda como "Anónimo") o si el borrado de cuenta es total y destructivo.
        
9. **El "Inception" de Metadatos IA:**
    
    - **El caso:** Un creador marca que usó "Sora" para ganar visibilidad, pero en realidad usó una herramienta de menor calidad.
        
    - **Riesgo:** Los filtros de búsqueda pierden su valor técnico y los usuarios se sienten engañados.
        
    - **Lógica necesaria:** El administrador debe poder editar los metadatos de una obra sin borrar la obra, y los usuarios deberían poder "Reportar datos técnicos incorrectos".
        

---

### 💡 Un toque de sabiduría:

El caso **#1** es el que más te va a doler en el día a día. Si el catálogo de Netflix no funcionara, nadie pagaría. Asegúrate de que tu lógica de "limpieza" de enlaces muertos sea de las primeras cosas que pruebes.

---

### P26 · ¿Qué flujo completo, si falla, destruiría la experiencia del usuario?
> 💡 Este flujo se convierte en tu test e2e principal (Playwright / Cypress).

**Respuesta:**

El flujo crítico es: **"Descubrimiento → Consumo → Validación"**.

Este es el camino que recorre un usuario desde que entra atraído por un póster hasta que deja su huella en la comunidad. Si este hilo se rompe, la app deja de ser un "Netflix" para ser una web de enlaces rotos.

#### Los pasos de este flujo (Tu test E2E principal):

1. **Carga de Home:** El usuario llega y la cartelera muestra los pósters (vía Supabase).
    
2. **Navegación a Detalle:** El usuario hace clic en una obra y la página de "Ficha de Estreno" carga los metadatos específicos y la ficha técnica IA.
    
3. **Inicialización del Player:** El reproductor personalizado captura el ID de YouTube/Vimeo y comienza la reproducción sin errores de "vídeo no disponible" o bloqueos de interfaz.
    
4. **Autenticación y Acción:** El usuario (logueado) hace clic en una estrella para votar.
    
5. **Persistencia:** La interfaz muestra el voto guardado (Optimistic UI) y la base de datos registra la interacción.
    

---

### 💡 Por qué este flujo es el "E2E principal":

- **Si falla el paso 1 o 2:** El usuario percibe que la app está "caída" o es poco profesional.
    
- **Si falla el paso 3:** Es el fallo más grave. Has prometido cine y has entregado una pantalla negra. Se rompe el "Aha! Moment".
    
- **Si falla el paso 4 o 5:** Se rompe el componente social/Letterboxd. El usuario siente que su opinión no cuenta y no volverá a interactuar.
    

### 🛠️ Foco del Test (Playwright / Cypress):

Tu test automatizado debe simular a un usuario haciendo exactamente esto cada vez que subas código nuevo. Debe verificar que el `<iframe>` del vídeo existe y que el botón de "Votar" devuelve un código `200` desde la API de Supabase.


---

### P27 · ¿Qué nivel mínimo de cobertura de tests necesitas antes de hacer deploy?
> 💡 Define un número concreto (ej: 80%) y configúralo como gate en tu CI/CD.

**Respuesta:** _______%

### 💡 Por qué el 75% es el "Punto Dulce" (Sweet Spot)

No todos los archivos de tu app tienen la misma importancia. Establecer un **75% global** en tu CI/CD (GitHub Actions / Vercel) te permite ser flexible con la UI pero implacable con la lógica.

#### El reparto de ese 75%:

1. **Lógica de Negocio (100% de cobertura):**
    
    - El cálculo del **Bayesian Average** (para que los rankings no se manipulen).
        
    - Las reglas de **Row Level Security (RLS)**: asegurar que el Creador A no puede borrar lo del Creador B.
        
    - La validación de URLs de YouTube.
        
2. **Flujos Críticos / E2E (100% de cobertura):**
    
    - El proceso de registro e inicio de sesión.
        
    - El envío de una nueva obra por parte de un creador (Submission pipeline).
        
    - La carga del reproductor de vídeo.
        
3. **UI y Componentes Visuales (40-50% de cobertura):**
    
    - Aquí es donde bajamos la media. No hace falta testear cada botón o cada color de Tailwind. Si el botón de "Play" está 2 píxeles a la izquierda, no rompe la app. Esto te permite **iterar rápido el diseño**.
        

---

### 🛡️ El "Gate" en tu CI/CD

Configuraremos un proceso automático que diga:

> _"Si los tests pasan, pero la cobertura baja del 75%, el despliegue a producción se cancela automáticamente."_

Esto te obliga a escribir al menos un test básico cada vez que añades una funcionalidad nueva importante, evitando que la "deuda técnica" crezca y te explote en la cara cuando tengas miles de usuarios.

---

## 07 — Despliegue y DevOps
> La infraestructura es donde un error de la IA puede tumbar producción. Revisa todo manualmente.

### P28 · ¿Dónde se desplegará la aplicación?
> 💡 El hosting define cómo configuras el CI/CD y el Dockerfile.

- [ ] Vercel
- [ ] Railway
- [ ] AWS
- [ ] VPS propio
- [ ] Otro: _______________
### ¿Por qué esta es la "vía rápida" para tu proyecto?

1. **Optimización Nativa:** Vercel es el creador de Next.js. Esto significa que funciones como la **generación estática incremental (ISR)** —vital para que tu catálogo de películas cargue rápido— funcionan de forma nativa sin configurar nada.
    
2. **CI/CD "Zero Config":** Olvídate de configurar pipelines complejos. Simplemente conectas tu repositorio de GitHub y, cada vez que hagas un `push`, Vercel desplegará una versión de prueba (Preview) o la versión de producción automáticamente.
    
3. **Edge Network:** Los pósters y metadatos de tus cortos se servirán desde el servidor más cercano al usuario (Madrid, Tokyo, Nueva York...), garantizando esa sensación de "fluidez Netflix" que buscamos.
    
4. **Sin Dockerfiles (por ahora):** Al usar Vercel, no necesitas pelearte con contenedores Docker en esta etapa. El despliegue es puramente basado en código, lo que reduce drásticamente el margen de error.

---

### P29 · ¿Qué ramas de Git usarás y cuál es el proceso para llegar a producción?
> 💡 Define el flujo: feature branch → PR → review → main → deploy.

**Respuesta:**

Seguiremos una estrategia de **"Feature Branching"** conectada directamente a los entornos de Vercel.

#### 1. Estructura de Ramas

- **`main` (Producción):** Es la rama sagrada. Siempre debe contener código estable y funcional. Lo que llega aquí se despliega automáticamente en la URL pública.
    
- **`feature/[nombre-de-la-tarea]`:** Ramas temporales para cada nueva funcionalidad o bug (ej: `feature/player-ia` o `feature/fix-login`). Se borran tras el merge.
    

#### 2. El Proceso de Despliegue (Pipeline)

1. **Desarrollo Local:** Trabajas en tu rama de `feature`.
    
2. **Pull Request (PR):** Cuando terminas, abres un PR hacia `main`.
    
3. **Vercel Preview (El Filtro):** Al abrir el PR, Vercel genera automáticamente una **URL de previsualización** única para esa rama.
    
    - _Acción:_ Pruebas la funcionalidad en esa URL "clon de la real" para ver si el player de vídeo o los estilos se rompen.
        
4. **Review & Merge:** Si todo está OK (y los tests de la P27 pasan), haces el _merge_ a `main`.
    
5. **Production Deploy:** Vercel detecta el cambio en `main` y actualiza la web oficial en segundos.
    

---

### 💡 Por qué este flujo es el mejor para tu proyecto:

- **Velocidad:** No pierdes tiempo gestionando ramas de `staging` o `develop`. La URL de Preview de Vercel hace la función de entorno de pruebas.
    
- **Seguridad:** Nunca tocas `main` directamente. Si algo falla en la rama de feature, la web oficial sigue funcionando perfectamente.
    
- **Trazabilidad:** Si un bug llega a producción, puedes hacer un "Revert" del último merge y volver a la versión estable anterior con un solo clic.
    

> **Nota de "peer":** Aunque estés solo en el proyecto, acostúmbrate a trabajar con PRs. Te obliga a revisar tu propio código antes de darle al botón de "publicar" y te ahorra muchísimos sustos con los estilos de Tailwind.


---

### P30 · ¿Necesitas entornos separados?
> 💡 Cada entorno necesita sus propias variables de entorno y potencialmente su propia BD.

- [ ] Desarrollo
- [ ] Staging
- [ ] Producción
- [x] **Desarrollo (Local)**
    
- [x] **Staging (Preview en Vercel)**
    
- [x] **Producción**
    

---

### 💡 Estrategia de gestión por entorno:

En el ecosistema de **Next.js + Supabase + Vercel**, los entornos se comportan así para mantener tu app a salvo:

#### 1. Desarrollo (Localhost)

- **Qué es:** Tu ordenador personal.
    
- **Base de Datos:** Usarás **Supabase CLI** para tener una base de datos local o un proyecto de Supabase separado llamado `ai-cinema-dev`.
    
- **Objetivo:** Romper cosas, probar nuevas APIs de IA y diseñar la UI sin miedo.
    

#### 2. Staging / Preview (Vercel)

- **Qué es:** Cada vez que subes una rama (`feature/nueva-idea`), Vercel te genera una URL única (ej: `ai-cinema-git-feature-player.vercel.app`).
    
- **Base de Datos:** Lo ideal es que apunte a la base de datos de **Staging** (una copia de la de producción con datos ficticios).
    
- **Objetivo:** Compartir el avance con colaboradores o probar que todo funciona "en la nube" antes de lanzarlo oficialmente.
    

#### 3. Producción (Live)

- **Qué es:** La web oficial (`tu-app.com`).
    
- **Base de Datos:** La base de datos real con los usuarios, reseñas y obras aprobadas. Solo el código de la rama `main` tiene acceso aquí.
    
- **Objetivo:** Máxima estabilidad y rendimiento.
    

---

### ⚠️ El "Peligro" de la Base de Datos Única

Muchos desarrolladores cometen el error de usar la **misma base de datos de Supabase** para los tres entornos para ahorrar tiempo. **No lo hagas.** Si ejecutas un comando de "borrado de prueba" en tu local y estás conectado a la base de datos de producción por error, perderás todo el contenido de tus creadores.

> **Recomendación técnica:** Crea dos proyectos en Supabase: uno para **Prod** y otro para **Dev/Staging**. Es gratis en el tier inicial y te ahorrará infartos innecesarios.

---

### P31 · ¿Cómo gestionarás los secrets y variables de entorno?
> 💡 Nunca hardcodes secretos. Define esto ahora.

**Respuesta:**

Implementaremos un sistema de capas para asegurar que ninguna credencial llegue jamás al repositorio de GitHub:

1. **En Desarrollo Local (`.env.local`):**
    
    - Crearemos un archivo `.env.local` en la raíz del proyecto.
        
    - **Regla de Oro:** Este archivo está incluido en el `.gitignore` por defecto en Next.js. Si no lo estuviera, lo añadiremos manualmente. Jamás se sube a Git.
        
    - Aquí guardaremos la `SUPABASE_SERVICE_ROLE_KEY` (que tiene permisos totales) y las API keys de YouTube.
        
2. **En Producción y Staging (Vercel):**
    
    - Las variables se cargarán directamente en el panel de **Vercel Settings > Environment Variables**.
        
    - Vercel se encarga de inyectarlas en el servidor de forma segura durante el _build_. No hay archivos físicos de secretos en la nube.
        
3. **Diferenciación de Visibilidad (Next.js Convention):**
    
    - **Variables Públicas:** Aquellas que el navegador necesita conocer (ej: la URL de Supabase). Se prefijan con `NEXT_PUBLIC_`.
        
    - **Variables Privadas:** Aquellas que **solo** el servidor puede ver (ej: keys de APIs de IA, Secret Roles). No llevan prefijo. Esto evita que un usuario curioso pueda ver tus keys de pago desde la consola del navegador.
        
4. **Validación de Esquema con Zod:**
    
    - Para evitar que la app arranque y falle a mitad de camino porque falta una variable, usaremos un pequeño script de validación (usando la librería **Zod**). Si al iniciar la app falta la `DATABASE_URL`, el sistema lanzará un error inmediato en el despliegue indicando qué falta.
        

---

### 💡 Un consejo de "peer":

Si alguna vez, por error, haces un `commit` y subes un archivo `.env` a GitHub: **cambia todas las contraseñas inmediatamente**. No basta con borrar el archivo y volver a subirlo; el historial de Git guarda el secreto para siempre. Es mejor prevenir que lamentar (y pagar facturas de APIs que no has usado).


---

## 08 — Mantenimiento y Escalabilidad
> Las decisiones de hoy definen si el proyecto será manejable en 6 meses.

### P32 · ¿Quién más trabajará en este proyecto? ¿Cómo se coordinará con la IA?
> 💡 Si hay equipo, define convenciones de commits y PR reviews desde el inicio.

**Respuesta:**

Para este proyecto, el equipo se define como un modelo de **"Human-in-the-loop"**, donde la IA actúa como el copiloto de ejecución y el humano como el arquitecto y revisor de calidad.

#### 1. Convenciones de Código (El "Contrato")

Para que la IA no genere código inconsistente cada vez que abras un chat nuevo, seguiremos estas reglas:

- **Commits Semánticos:** Usaremos el estándar _Conventional Commits_ (`feat:`, `fix:`, `docs:`, `refactor:`). Esto ayuda a la IA a entender el historial de cambios si le pasas los logs de Git.
    
- **Tipado Estricto:** Prohibido el uso de `any` en TypeScript. La IA debe definir interfaces claras para cada entidad (Works, Users, Reviews).
    
- **Documentación JSDoc:** Cada función compleja generada por la IA debe incluir un comentario explicando qué hace, para que tú (u otro humano) no pierdas 10 minutos descifrando lógica "alucinada".
    

#### 2. Coordinación con la IA (Prompt Ops)

- **Contexto Maestro:** Este documento de 32 preguntas será el "System Prompt" inicial para cualquier IA de código. Antes de programar nada nuevo, la IA debe leer este archivo para no proponer soluciones que contradigan el stack (Next.js + Supabase).
    
- **Revisión de PRs por IA:** Antes de hacer _merge_ a la rama `main`, pasaremos el código por una IA (como Claude 3.7 o GPT-4o) con la instrucción: _"Actúa como un Senior Developer y busca posibles bugs o vulnerabilidades en este componente"_.
    

#### 3. Roles si el equipo crece (Humanos)

- **Arquitecto (Tú):** Decisión final sobre UX/UI y aprobación de PRs.
    
- **Curador de Contenido (Admin):** Encargado de validar que los vídeos enviados cumplan el estándar de calidad.
    
- **IA (Junior/Mid Developer):** Encargada de generar el _boilerplate_, los tests unitarios y la lógica de los componentes de Tailwind.
    

---

### 💡 Una reflexión sobre la "Deuda Técnica de IA"

Las IAs son excelentes escribiendo código que funciona "a la primera", pero a veces ese código es difícil de mantener. Tu labor principal como humano será **refactorizar**. No aceptes la primera solución de la IA si parece demasiado complicada; pídele siempre: _"¿Hay una forma más sencilla y escalable de hacer esto siguiendo los principios de Next.js?"_.


---

### P33 · ¿Cuál es el plan si una librería externa deja de mantenerse?
> 💡 Las dependencias externas van en la capa infra/ para que sean intercambiables.

**Respuesta:**

Nuestra estrategia se basa en el **Patrón Adaptador**, tratando a las librerías externas como piezas intercambiables, no como cimientos inamovibles.

1. **Capa de Abstracción (`/infra`):**
    
    - Nunca usaremos una librería externa directamente en los componentes de negocio. Por ejemplo, en lugar de importar `SupabaseClient` en cada página, crearemos un servicio `authService.ts` en la capa de infraestructura.
        
    - Si algún día decidimos cambiar Supabase por Firebase o una base de datos propia, **solo cambiaremos ese archivo**, y el resto de la aplicación ni se enterará.
        
2. **Wrappers para Componentes Críticos:**
    
    - Para el reproductor de vídeo (como `react-player`), crearemos un componente propio `<VideoPlayer />`. Este componente actuará como un "envoltorio". Si la librería deja de actualizarse o da fallos con una nueva versión de Chrome, sustituimos la librería interna del componente por otra (o por el tag `<video>` nativo) sin tocar las 50 páginas donde se usa.
        
3. **Auditoría de Dependencias "Ligeras":**
    
    - Antes de añadir un paquete (`npm install`), aplicaremos el filtro de las 3 pes: **Popularidad** (estrellas/descargas), **Periodicidad** (último commit hace menos de 3 meses) y **Peso** (¿realmente necesito 50MB para un slider?).
        
    - Priorizaremos librerías "Headless" (como **TanStack Query** o **Radix UI**) que gestionan la lógica pero nos dejan el control total del diseño.
        
4. **Estrategia de "Congelación" (Lockfile):**
    
    - Usaremos versiones exactas en el `package.json`. No permitiremos actualizaciones automáticas de versiones mayores que puedan romper la app. Las actualizaciones serán manuales y testeadas en la rama de `feature` antes de ir a producción.
        
5. **Plan de Contingencia (Forking):**
    
    - Si una librería crítica (ej: la que maneja los filtros de IA) queda abandonada y es vital para nosotros, el plan es hacer un **Fork** del repositorio, subirlo a nuestro propio GitHub y mantener los parches de seguridad nosotros mismos hasta encontrar una alternativa.


---

### P34 · ¿Cómo sabrás que la app está fallando en producción? ¿Qué métricas importan?
> 💡 Define alertas y logging (Sentry, LogRocket) antes de lanzar.

**Respuesta:**

Implementaremos una estrategia de **Monitoreo Proactivo** dividida en tres capas:

#### 1. Capa de Errores Críticos (Sentry / LogRocket)

- **Qué medimos:** Excepciones de JavaScript en el frontend, errores de red (500), y fallos en las funciones de servidor (Edge Functions).
    
- **La Alerta:** Configuraremos una alerta en **Slack o Email** que se dispare si el mismo error ocurre más de 5 veces en 10 minutos.
    
- **Métrica Clave:** _Error-free users percentage_ (Porcentaje de usuarios que no han experimentado ningún error). El objetivo es > 99.5%.
    

#### 2. Capa de Rendimiento y Vitals (Vercel Analytics)

- **Qué medimos:** El **LCP** (tiempo de carga del póster principal) y el **CLS** (si la página "salta" mientras cargan los elementos).
    
- **Métrica Clave:** _P95 Latency_. Queremos saber cuánto tarda la web para el 5% de usuarios con peor conexión. Si la carga del catálogo supera los 3 segundos, recibiremos un aviso de degradación de servicio.
    

#### 3. Capa de Negocio y "Vibe" (PostHog)

- **Qué medimos:** Acciones que indican que la app está "viva".
    
- **Métricas Clave:**
    
    - **Click-to-Play Rate:** ¿Cuánta gente que entra en una ficha realmente reproduce el vídeo? (Si baja drásticamente, el player de YouTube podría estar bloqueado).
        
    - **Conversion de Registro:** ¿Cuántos invitados pasan a ser usuarios?
        
    - **Health Score del Catálogo:** Porcentaje de vídeos que devuelven un error de "ID no encontrado" en la API de YouTube.
        

---

### 💡 El "Panel de Control" (Dashboard)

Centralizaremos esto en un dashboard sencillo que responda a tres preguntas:

1. **¿Está encendida?** (Uptime de Vercel/Supabase).
    
2. **¿Es rápida?** (Core Web Vitals).
    
3. **¿La gente la usa?** (Eventos de reproducción y votos).


---

### P35 · ¿Cuál es la funcionalidad que más podría crecer o cambiar en el futuro?
> 💡 Esa parte merece extra cuidado arquitectónico. Diseñala para ser extensible desde el inicio.

**Respuesta:**

La funcionalidad más volátil y con mayor potencial de crecimiento es la **Ficha Técnica de Producción IA (El "AI Stack")**.

Actualmente, solo queremos saber si se usó Sora o Runway, pero pronto necesitaremos registrar _prompts_, semillas (seeds), versiones de modelos, herramientas de _upscaling_ y flujos de trabajo de edición híbrida.

#### 🏗️ Diseño para la Extensibilidad:

1. **Arquitectura de Datos "Schema-less" para Metadatos:**
    
    - **Riesgo:** Si creamos una columna en la base de datos para cada modelo de IA (columna `sora`, columna `runway`), tendremos que modificar la estructura de la base de datos cada semana.
        
    - **Solución:** Usaremos un campo tipo **JSONB** en PostgreSQL (Supabase) llamado `production_metadata`. Esto nos permite guardar cualquier par de "Clave: Valor" sin cambiar el esquema. Hoy guardamos `{"video_model": "Sora"}`, mañana podemos guardar `{"orchestrator": "Agent-X", "frames_per_second": 60, "upscaler": "Magnific"}`.
        
2. **El Sistema de Ranking y Curación:**
    
    - **Riesgo:** Lo que hoy es un "Top 10" basado en estrellas, mañana puede ser un algoritmo complejo de _engagement_, calidad técnica y frescura (estilo Reddit o TikTok).
        
    - **Solución:** Aislaremos la lógica del ranking en una **Function** separada en el backend. De esta forma, podemos cambiar las "reglas del juego" del algoritmo sin tocar el código de la interfaz.
        
3. **Evolución hacia el Marketplace o Monetización:**
    
    - **Riesgo:** Empezamos como un catálogo gratuito, pero podrías querer evolucionar a un modelo donde los creadores vendan sus _prompts_ o reciban propinas.
        
    - **Solución:** Aunque no implementemos pagos ahora, el módulo de `Users` debe estar preparado para recibir un `stripe_customer_id`. Dejaremos los "ganchos" (hooks) listos para que añadir un botón de "Apoyar al creador" sea una tarea de una tarde, no de un mes.


---

## ✅ Checklist antes de pasar a la IA

- [ ] Todas las preguntas de los bloques 01-03 respondidas
- [ ] Stack tecnológico definido (bloque 05)
- [ ] Al menos 3 edge cases identificados (bloque 06)
- [ ] Hosting decidido (bloque 07)
- [ ] Módulos principales definidos (bloque 05, P24)

---

## 🤖 Prompt para pasar a la IA

Una vez completada esta nota, usa este prompt:

```
Lee este documento completo. Actúa como un equipo de ingeniería senior.
Basándote ÚNICAMENTE en mis respuestas (sin inventar ni asumir nada),
genera los siguientes archivos:

1. docs/product_spec.md — requisitos funcionales y no funcionales
2. docs/architecture.md — decisiones técnicas y estructura de módulos
3. La estructura de carpetas del proyecto siguiendo Clean Architecture

No escribas código de implementación todavía. Solo arquitectura y especificación.
Si algo es ambiguo, hazme preguntas antes de proceder.
```

---

*Plantilla basada en Spec-Driven Development · Actualiza este documento cada vez que cambie una funcionalidad*

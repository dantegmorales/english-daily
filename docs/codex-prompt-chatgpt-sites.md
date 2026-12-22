# Prompt para Codex: publicar English Daily en ChatGPT Sites con contraseña, sincronización y conector para Muse

Copia todo lo que está debajo de la línea en Codex, con el repositorio abierto.

---

Quiero publicar esta app (English Daily) en **ChatGPT Sites** para usarla desde la computadora y el celular, con el progreso sincronizado entre dispositivos. La página debe estar **protegida con contraseña**. Además quiero practicar desde **Muse** (Meta) y que ese progreso se guarde en la app (sección 6). Haz las secciones en orden y verifica cada una antes de pasar a la siguiente. Trabaja en una rama nueva `deploy-sites` y no cambies el contenido del curso.

## Antes de escribir código

1. Lee la documentación oficial y actual de ChatGPT Sites: runtime (Workers), base de datos (D1/SQLite), secretos/variables de entorno, rutas del servidor y cómo se despliega. No supongas APIs: confírmalas en la documentación.
2. Si Sites **no** permite código de servidor propio, una base de datos o secretos, detente y explícame las opciones (por ejemplo Cloudflare Workers + D1 directamente) antes de seguir.
3. Lee estos archivos para entender la app:
   - `build.mjs` e `index.html`: el build genera un solo archivo, `English Daily.html` (React 19 + esbuild, CSS y JS en línea).
   - `src/lib/storage.ts`: todo el estado vive en `localStorage` con la clave `english-daily:v1` (`getState`, `setState`, `useStore`, `exportBackup`, `importBackup`, `withDefaults`).
   - `src/lib/migrate.ts` (`SCHEMA`, `migrate`) y `src/lib/backup.ts` (`isBackup`): migración y validación estricta de los datos guardados. Úsalas en el servidor y en el cliente; no escribas otra validación.
   - `server/main.ts` y `server/coach.ts`: servidor NestJS local con `POST /api/coach/review` y `POST /api/coach/recall-variant` (usa `ANTHROPIC_API_KEY`). El cliente los llama en `src/components/ClaudeReview.tsx` y `src/screens/blocks/Recall.tsx`.

## 1. Contraseña (obligatorio)

- Un solo usuario. La contraseña **no** va en el repositorio ni en el bundle. Guarda solo un hash como secreto (`APP_PASSWORD_HASH`, PBKDF2-SHA256 con WebCrypto, sal aleatoria y ≥ 210 000 iteraciones) y una clave de firma `SESSION_SECRET`. Añade un script `pnpm run hash-password` que pida la contraseña por la terminal y muestre el hash para pegarlo como secreto.
- **Todo** queda detrás del login: el HTML de la app, cualquier archivo estático y todas las rutas `/api/*`. Sin sesión: el HTML responde con una página de login; la API responde `401`.
- Página de login mínima, responsive, en inglés básico (A2): título "English Daily", un campo "Password", botón "Sign in", error "Wrong password. Try again." Sin texto en español.
- Cookie de sesión firmada (HMAC con `SESSION_SECRET`): `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`, 30 días. Comparación en tiempo constante.
- Límite de intentos: máximo 5 fallos cada 15 minutos por IP (guárdalo en la base de datos). Después: `429` y "Too many tries. Wait 15 minutes."
- Botón "Sign out" en Settings que borra la cookie.
- Cabeceras: `X-Robots-Tag: noindex`, `Cache-Control: no-store` en el HTML y la API, y `Content-Security-Policy` que permita lo que la app ya usa (estilos y scripts en línea, `data:`, el modelo de voz neural que se descarga la primera vez y `chatgpt.com` para abrir enlaces).
- Si Sites ofrece "Sign in with ChatGPT" u otra protección propia, puedes añadirla, pero **la contraseña sigue siendo obligatoria**.

## 2. Sincronización del progreso

- Tabla `state` (`id TEXT PRIMARY KEY` = `'me'`, `data TEXT`, `revision INTEGER`, `updated_at TEXT`).
- `GET /api/state` → `{ data, revision, updatedAt }` (o `data: null` si está vacía).
- `PUT /api/state` con `{ data, baseRevision }`: valida con `isBackup` después de `migrate`, límite de 5 MB. Si `baseRevision` no coincide, responde `409` con la copia del servidor. Si coincide, guarda y devuelve la nueva `revision`.
- Cliente (nuevo módulo, por ejemplo `src/lib/sync.ts`; no metas la red dentro de `storage.ts`):
  - `localStorage` sigue siendo la copia local y la app funciona sin conexión.
  - Después de cada `setState`, sube los cambios con *debounce* de 2 s. Sube también al ocultar la página (`visibilitychange` / `pagehide`) con `fetch(..., { keepalive: true })`.
  - Al abrir la app: descarga la copia del servidor. Si este dispositivo no tiene cambios sin subir, usa la del servidor. Si los dos cambiaron (o hay `409`), muestra en inglés básico: "This device and the online copy are different." con dos botones: "Use the online copy" y "Keep this device". Antes de reemplazar datos locales, guarda una copia en `english-daily:before-restore` (ya existe esa clave).
  - Estado visible y discreto en la barra lateral / Settings: "Saved online", "Saving…", "Offline. Saved on this device."
  - Un borrador de sesión abierto (`active` / `pausedSession`) se sincroniza igual que el resto.
- **Primera vez**: mi progreso actual está en Chrome, en el archivo local (`file://`), que es otro origen. Si la copia online está vacía, muestra en Today: "Your progress is not online yet. On your Mac, open the old app, go to Settings → Download backup, then restore it here." y un botón a Settings → Restore from backup. Al restaurar un backup, súbelo de inmediato.

## 3. Endpoints de Claude

- Pasa `/api/coach/review` y `/api/coach/recall-variant` al runtime de Sites, con la misma entrada, salida y límites que `server/coach.ts`. `ANTHROPIC_API_KEY` (y los modelos opcionales) como secretos. Protegidos por la sesión.
- Mantén el servidor NestJS local funcionando para desarrollo (`pnpm run dev`) o explica por qué lo reemplazas.

## 4. Build y celular

- La versión online sirve la app como archivo HTML (puede ser el mismo `English Daily.html` o un build equivalente). El archivo local de doble clic debe seguir funcionando sin servidor: en `file://` no hay login ni sincronización.
- La app ya es responsive (probada a 375 px y 768 px). Añade un `manifest.webmanifest` e iconos para "Add to Home Screen" (los metadatos de Apple ya están en `index.html`). No hace falta service worker.

## 5. Calidad

- No cambies `src/content/week*.ts`, el orden de los bloques ni la lógica del curso.
- Toda la interfaz nueva en inglés básico (A2), sin español.
- Pruebas nuevas: contraseña correcta / incorrecta, límite de intentos, cookie inválida o caducada, API sin sesión = 401, `PUT` con revisión vieja = 409, datos inválidos rechazados.
- Al final deben pasar: `pnpm run typecheck`, `pnpm test`, `pnpm run validate`, `pnpm run build`.
- Revisa el bundle generado: no debe contener la contraseña, el hash, `SESSION_SECRET` ni `ANTHROPIC_API_KEY` (`grep` sobre los archivos generados).
- Actualiza `README.md` con: cómo crear el hash, qué secretos configurar, cómo desplegar, cómo migrar mi progreso y cómo cambiar la contraseña.
- Entrégame un resumen con la URL, los secretos que debo configurar yo y cualquier límite de Sites que hayas encontrado.

## 6. Conector para Muse (Meta): descansos cortos guardados en la app

Quiero practicar desde **Muse** (el agente de Meta, también en WhatsApp) con descansos cortos de texto, como el botón "Tengo 3 min" de la app, y que **todo quede guardado en mi progreso**: tarjetas repasadas, descanso registrado y racha. Muse funciona en la nube: necesita una URL pública HTTPS, no puede usar `localhost` ni el archivo local.

### Servidor MCP

- Endpoint `/mcp` en el mismo sitio, transporte **Streamable HTTP**.
- Inicio de sesión **OAuth 2.1 con PKCE y registro dinámico de clientes** (Muse registra su propio cliente; si no lo permites, pide un client ID). La pantalla de autorización es **la misma página de contraseña**, con el texto "Muse wants to use English Daily" y los botones "Allow" / "Cancel".
- Tokens: acceso de 1 hora y renovación de 30 días, guardados solo como hash en la base de datos. En Settings, la sección "Connected apps" muestra los conectores con permiso y tiene el botón "Remove".
- Verifica en la documentación de Muse (platform.muse.ai y la ayuda de conectores) qué exige a un conector personalizado y ajústate a eso.

### Herramientas (en inglés, respuestas cortas y sin las respuestas correctas por adelantado)

| Herramienta | Qué hace |
|---|---|
| `get_today` | Qué parte toca, número de sesión, tarjetas por repasar, racha y si hay una llamada pendiente. |
| `start_break({ minutes: 3 \| 5 \| 10 })` | Crea un descanso con la misma lógica que `buildBreak` (`src/lib/breaks.ts`): tarjetas por repasar, preguntas mixtas y una oración para ordenar. Devuelve `breakId` y los ejercicios uno a uno, **sin** las respuestas. |
| `check_answer({ breakId, itemId, answer })` | Corrige con las funciones de la app (`matchGap` en `src/lib/lexicon.ts` para los huecos, porque usa la pista y las palabras del curso y así una forma equivocada no pasa como error de dedo; `matchAnswer` en `src/lib/text.ts` para lo demás; `orderAccuracy` para ordenar palabras) y devuelve `correct` / `close` / `wrong`, la respuesta correcta y una explicación breve. Para tarjetas, aplica `schedule` (`src/lib/srs.ts`) con `good` si acierta y `again` si falla. |
| `finish_break({ breakId })` | Guarda un `BreakLog` (`minutes`, `seconds`, `correct`, `total`, `completed`) para que cuente en la racha y aparezca en Breaks. |
| `save_correction({ wrong, right })` | Crea una tarjeta de corrección con `fixToCard`, como el feedback de ChatGPT. |

Reglas: reutiliza el código de `src/lib` (no lo copies ni lo reescribas); un descanso sin terminar caduca a las 2 horas; los descansos de Muse se marcan con `source: 'muse'` (campo opcional nuevo en `BreakLog`, validado en `backup.ts`); nada de micrófono ni audio: es práctica silenciosa por texto.

### Que nada se pierda ni choque con la app

Muse escribe mientras la app puede tener cambios sin subir. No uses el aviso de conflicto para esto. Diseño recomendado:

- Tabla `events` de solo añadir (`id`, `created_at`, `source`, `type`, `payload`). Cada acción de Muse es un evento (`card_graded`, `break_finished`, `card_added`).
- Lo que lee el servidor = la copia guardada + los eventos aún no incluidos, aplicados en memoria con las mismas funciones.
- La app, al sincronizar, descarga los eventos nuevos, los aplica a su estado local (idempotente: guarda el último `eventId` aplicado en el estado, con migración en `migrate.ts` si hace falta) y sube el estado; el servidor marca esos eventos como incluidos.
- Pruebas: Muse repasa tarjetas mientras la app tiene cambios sin subir → al sincronizar están las dos cosas; aplicar el mismo evento dos veces no cambia nada; un descanso de Muse cuenta en la racha.

### Al terminar, dame

1. La URL del conector (`https://…/mcp`).
2. El mensaje exacto para pegar en Muse para añadir el conector.
3. Unas instrucciones cortas para Muse, por ejemplo: "When I say 'Tengo 3 min', use English Daily to start a 3-minute break. Ask one item at a time in simple English. Check each answer with English Daily, then finish the break. Never show the answer before I try."
4. Confirmación de si los conectores personalizados funcionan también en Muse dentro de WhatsApp o solo en la app de Muse.

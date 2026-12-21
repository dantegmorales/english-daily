# Prompt para Codex: publicar English Daily en ChatGPT Sites con contraseña y sincronización

Copia todo lo que está debajo de la línea en Codex, con el repositorio abierto.

---

Quiero publicar esta app (English Daily) en **ChatGPT Sites** para usarla desde la computadora y el celular, con el progreso sincronizado entre dispositivos. La página debe estar **protegida con contraseña**. Trabaja en una rama nueva `deploy-sites` y no cambies el contenido del curso.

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

## 6. Opcional, solo si lo anterior funciona

Un plugin MCP hospedado en Sites para que ChatGPT, al terminar la llamada de voz, envíe el feedback (`SCORE: n/5` y líneas `❌ … → ✅ …`) directamente a la sesión pendiente, con el mismo formato que hoy importa `src/lib/feedback.ts` (`importCoachFeedback`). Debe exigir la misma autenticación. Si no es posible, dime por qué y deja el pegado manual como está.

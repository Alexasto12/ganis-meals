# Gains&Meals 🔥📓

PWA mobile-first para registrar **comida y ejercicio en lenguaje natural**, con
gamificación fuerte (XP, niveles, rachas, logros, retos diarios) y una estética
ilustrada tipo cuaderno — entre Duolingo y un bullet journal.

Escribes «2 huevos revueltos con tostada y aguacate» o «45 min de pesas», un LLM
lo convierte en macros/entreno estructurado, y la app te recompensa al momento:
toast de XP, anillos de macros que se llenan, llama de racha y confeti al subir
de nivel.

## Características

- ✍️ **Registro conversacional**: un solo campo de texto, sin formularios.
- 📊 **Anillos de macros diarios** (proteína / carbos / grasa) animados.
- ⚡ **XP y niveles** con barra animada e insignia ilustrada.
- 🔥 **Racha de días** con llama que cambia de color en los umbrales 3/7/14/30.
- 🏅 **12 logros desbloqueables** con reveal animado.
- ✅ **Retos diarios** (3 por día, deterministas por usuario y fecha).
- 👥 **Liga semanal de amigos**: comparte tu código, agrega amigos y compite
  por XP en un podio que se reinicia cada lunes.
- 💧 **Tracker de agua** (8 vasos al día, +5 XP al completarlo).
- 🌙 **Temporizador de ayuno** calculado desde tu última comida (meta 16:8).
- ⚖️ **Registro de peso** con gráfica de tendencia dibujada a mano.
- 🎉 **Level up** a pantalla completa con confeti.
- 📱 **PWA**: instalable en la pantalla de inicio, navegación en bottom nav con
  safe-areas, pensada para uso a una mano.

## Stack

| Capa | Tecnología |
| --- | --- |
| Framework | [Next.js](https://nextjs.org) (App Router) + TypeScript |
| Estilos | Tailwind CSS 4 + fuentes Fredoka / Inter / Kalam |
| Animación | [motion](https://motion.dev) (sucesor de framer-motion), canvas-confetti, react-countup, react-rough-notation |
| UI móvil | vaul (bottom sheets), sonner (toasts), lucide-react (iconos) |
| Auth | Auth.js (NextAuth v5) + Google OAuth + adapter de MongoDB |
| Datos | MongoDB Atlas (tier M0 gratuito) |
| LLM | Proxy propio MiniLiteLLM (`https://models.alexasto.com`, compatible OpenAI). Modelo por defecto: `deepseek-v4-flash` (configurable con `MINILITELLM_MODEL`) |
| Deploy | Vercel |

## Estructura

```
app/
  (app)/            # pantallas autenticadas: Inicio, Historial, Logros, Perfil
  login/            # pantalla de bienvenida + Google OAuth
  api/              # log (LLM+XP), state, logs, settings, timeline, auth
  manifest.ts       # manifest PWA
components/
  gamification/     # XpBar, StreakFlame, DailyQuests, LevelUpModal, badges...
  rings/            # anillos de macros (SVG + motion)
  nav/ · log/       # bottom nav y bottom sheet de registro (vaul)
  illustrations/    # SVGs doodle dibujados a mano
lib/
  llm.ts            # cliente MiniLiteLLM (server-only, JSON con reintento)
  xp.ts             # reglas de XP y curva de nivel
  achievements.ts   # catálogo de logros (en código, no en Mongo)
  quests.ts         # pool y selección de retos diarios
  store.ts          # colecciones de Mongo + helpers (siempre filtrado por userId)
  dates.ts          # días locales por zona horaria (rachas, macros diarias)
public/sw.js        # service worker (shell offline; /api nunca se cachea)
```

## Correr en local

### 1. Requisitos

- Node.js 20 o superior
- Una cuenta de MongoDB Atlas y credenciales de Google OAuth (guías abajo)

### 2. Crear el cluster de MongoDB Atlas (M0, gratuito)

1. Crea cuenta en [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas).
2. **Create cluster** → tier **M0 (Free)** → región cercana (p. ej. `eu-west`).
3. En **Database Access** crea un usuario con contraseña (rol *Read and write
   to any database*).
4. En **Network Access** añade `0.0.0.0/0` (necesario para Vercel; puedes
   restringirlo más adelante).
5. **Connect → Drivers** y copia la cadena `mongodb+srv://...`. Añádele el
   nombre de base de datos, p. ej. `...mongodb.net/gainsmeals?retryWrites=true&w=majority`.
   Esa cadena es tu `MONGODB_URI`.

### 3. Crear credenciales de Google OAuth

1. Ve a [console.cloud.google.com](https://console.cloud.google.com) y crea un
   proyecto (p. ej. «Gains&Meals»).
2. **APIs & Services → OAuth consent screen**: tipo *External*, rellena nombre
   y correo, añade tu cuenta (y las de tus amigos) como *Test users*.
3. **APIs & Services → Credentials → Create credentials → OAuth client ID**:
   - Tipo: *Web application*.
   - **Authorized JavaScript origins**: `http://localhost:3000` y tu dominio de
     producción (`https://tu-app.vercel.app`).
   - **Authorized redirect URIs**:
     - `http://localhost:3000/api/auth/callback/google`
     - `https://tu-app.vercel.app/api/auth/callback/google`
4. Copia el **Client ID** y el **Client secret**.

### 4. Variables de entorno

```bash
cp .env.example .env.local
```

Rellena `.env.local` (nunca se comitea):

- `MONGODB_URI` — cadena de Atlas del paso 2
- `NEXTAUTH_URL` — `http://localhost:3000`
- `NEXTAUTH_SECRET` — genera uno con `openssl rand -base64 32`
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` — del paso 3
- `MINILITELLM_BASE_URL` — `https://models.alexasto.com`
- `MINILITELLM_API_KEY` — tu clave del proxy
- `MINILITELLM_MODEL` — opcional (default `deepseek-v4-flash`)

### 5. Arrancar

```bash
npm install
npm run dev
```

Abre `http://localhost:3000` (ideal: con el modo responsive del navegador en
tamaño móvil).

## Desplegar en Vercel

1. Importa el repo en [vercel.com/new](https://vercel.com/new) (framework
   autodetectado: Next.js).
2. En **Settings → Environment Variables** añade las mismas variables de
   `.env.example` con sus valores reales (`NEXTAUTH_URL` = URL pública, p. ej.
   `https://tu-app.vercel.app`). Las variables viven en el dashboard de Vercel,
   nunca en archivos del repo.
3. Añade el dominio de producción a los *origins* y *redirect URIs* de Google
   (paso 3 de arriba).
4. Deploy. Para instalarla como app: abre la URL en el móvil → menú del
   navegador → **Añadir a pantalla de inicio**.

## Sistema de XP y niveles

| Acción | XP |
| --- | --- |
| Registro (comida o ejercicio) | +10 |
| Día completo dentro de ±10% de los macros objetivo | +15 (una vez/día) |
| Sesión de ejercicio > 20 min | +20 extra |
| Primer registro del día (bonus de racha) | +1 por día de racha (máx. +10) |
| Reto diario completado | +5 |
| Objetivo de agua del día (8 vasos) | +5 (una vez/día) |
| Logro desbloqueado | +25 |

Curva de nivel (recalibrable en `lib/xp.ts`):
`nivel = floor(sqrt(xpTotal / 50)) + 1` → nivel 2 a 50 XP, nivel 3 a 200,
nivel 4 a 450...

La racha usa el **día local del usuario** (`user_settings.timezone`, por
defecto `Europe/Madrid`): registrar algo cada día la mantiene; un día en blanco
la reinicia.

## Modelo de datos (MongoDB)

| Colección | Contenido |
| --- | --- |
| `users`, `accounts`, `sessions` | gestionadas por el adapter de Auth.js |
| `meal_logs` | `userId, createdAt, rawText, protein_g, carbs_g, fat_g, kcal, tags` |
| `exercise_logs` | `userId, createdAt, rawText, type, durationMin, sets, notes, tags` |
| `user_settings` | `userId, dailyTargets{kcal, protein_g, carbs_g, fat_g}, timezone` |
| `xp_events` | `userId, createdAt, day, type, xpAmount, reason` |
| `user_state` | `userId, xpTotal, currentLevel, currentStreakDays, lastLogDate, unlockedAchievements[], friendCode` |
| `daily_quests` | `userId, date, quests[{id, description, completed}]` |
| `friends` | `userId, friendId, createdAt` (dos documentos por amistad, uno por sentido) |
| `water_days` | `userId, day, cups` (vasos de agua por día local) |
| `weight_logs` | `userId, day, weightKg, createdAt` (una entrada por día) |

El catálogo de logros vive en código (`lib/achievements.ts`), no en Mongo.
Toda query filtra por el `userId` de la sesión server-side.

## Contribuir

Lee [CONTRIBUTING.md](CONTRIBUTING.md): Conventional Commits, `npm run build`
y `npm run lint` limpios antes de cada PR, y CHANGELOG actualizado en cambios
visibles.

## Licencia

[MIT](LICENSE)

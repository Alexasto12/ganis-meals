# CLAUDE.md

## Qué es este proyecto

Gains&Meals es una PWA mobile-first de registro de comida/ejercicio en
lenguaje natural, con gamificación fuerte (XP, niveles, logros, rachas,
daily quests) y estética ilustrada/dibujada a mano. Next.js + Auth.js +
MongoDB + LLM propio vía MiniLiteLLM (https://models.alexasto.com).

## Principios de diseño (no romper esto)

- Mobile-first siempre, navegación en bottom nav fijo, nunca navbar superior
  como patrón principal.
- La estética es ilustrada y cálida, no un dashboard SaaS genérico. Antes de
  añadir un componente nuevo, pregúntate si encaja con ese tono — evita
  rectángulos grises planos, iconos 3D de stock, o gradientes genéricos de
  "AI startup".
- La gamificación es el corazón de la experiencia, no un añadido — cualquier
  acción del usuario que tenga sentido premiar (registrar, mantener racha,
  cumplir macros) debe dar feedback visual inmediato (toast, animación, XP).
- El parseo de lenguaje natural SIEMPRE pasa por MINILITELLM_BASE_URL, nunca
  se llama a Helmcode ni a otro proveedor directamente.
- Cada query a Mongo que toque datos de usuario DEBE filtrar por userId de
  la sesión — nunca confiar en un userId del cliente.
- Usa las librerías ya elegidas (framer-motion, vaul, sonner, canvas-confetti,
  react-countup, react-rough-notation, lucide-react) en vez de reinventar
  animaciones o componentes desde cero con CSS puro, salvo que sea más
  simple y no sacrifique calidad visual.

## Convenciones

- Conventional Commits, SemVer desde v0.1.0, CHANGELOG.md actualizado en
  cada cambio visible.
- Nunca loggear contenido de logs de usuario ni env vars.
- Variables de entorno se configuran en Vercel dashboard, nunca en archivos
  del repo.

## Antes de un PR

1. npm run build y npm run lint deben pasar limpios.
2. Si cambia el modelo de datos o el sistema de XP/niveles, documentar en
   README.
3. Cambios visibles → entrada en CHANGELOG.md bajo [Unreleased].

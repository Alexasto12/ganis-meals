# Changelog

Todos los cambios relevantes de este proyecto se documentan en este archivo.

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/)
y el proyecto se adhiere a [Semantic Versioning](https://semver.org/lang/es/).

## [Unreleased]

## [0.1.0] - 2026-07-10

### Added

- Registro conversacional de comidas y ejercicio: el texto libre se parsea a
  JSON estructurado vía MiniLiteLLM (con reintento) y se guarda en MongoDB.
- Autenticación con Google OAuth (Auth.js v5 + adapter de MongoDB), con todos
  los datos filtrados por el `userId` de la sesión server-side.
- Sistema de gamificación completo: XP con desglose por evento, niveles con
  curva `floor(sqrt(xp/50)) + 1`, racha diaria por zona horaria del usuario,
  12 logros desbloqueables (+25 XP) y 3 retos diarios deterministas (+5 XP).
- Pantalla de inicio con barra de XP animada e insignia de nivel, llama de
  racha con umbrales de color (3/7/14/30 días), anillos de macros diarios
  animados y checklist de retos.
- Modal de subida de nivel a pantalla completa con confeti, historial agrupado
  por días, grid de logros con reveal animado y perfil con timeline de hitos
  y objetivos diarios editables.
- Bottom sheet de registro (vaul) con botón central destacado en la navegación
  inferior tipo app nativa (safe-areas incluidas).
- Estética ilustrada "cuaderno enérgico": papel crema con cuadrícula de puntos,
  bordes dibujados a mano, tipografías Fredoka/Inter/Kalam, doodles SVG propios
  y subrayados rough-notation.
- PWA instalable: manifest, iconos generados por script y service worker con
  shell offline.
- Infraestructura de repo: CI (build + lint), Dependabot, plantillas de issues
  y PR, README con guías de Atlas/Google OAuth/Vercel, CONTRIBUTING y CLAUDE.md.

[Unreleased]: https://github.com/alexasto12/ganis-meals/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/alexasto12/ganis-meals/releases/tag/v0.1.0

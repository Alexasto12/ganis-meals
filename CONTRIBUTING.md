# Contribuir a Gains&Meals

¡Gracias por echar una mano! Esto es un proyecto personal/de amigos, pero se
mantiene con estándares de repo serios.

## Levantar el proyecto en local

Sigue la guía completa del [README](README.md#correr-en-local). Resumen:

```bash
git clone https://github.com/alexasto12/ganis-meals.git
cd ganis-meals
npm install
cp .env.example .env.local   # y rellena las variables
npm run dev
```

Necesitas: Node 20+, un cluster de MongoDB Atlas (M0 vale), credenciales de
Google OAuth y una API key de MiniLiteLLM.

## Convenciones

- **Conventional Commits**: `feat:`, `fix:`, `docs:`, `chore:`, `refactor:`,
  `ci:`... con descripción en minúsculas.
  - Ej.: `feat: añadir logro de 50 entrenos`
- **SemVer** desde `v0.1.0`, con tag de git y GitHub Release por versión.
- **CHANGELOG.md** (formato Keep a Changelog): cualquier cambio visible añade
  una entrada bajo `[Unreleased]`.
- Los principios de diseño del producto (estética ilustrada, mobile-first,
  gamificación como núcleo, seguridad de datos) están en [CLAUDE.md](CLAUDE.md)
  y no se rompen.

## Antes de abrir un PR

1. `npm run build` y `npm run lint` pasan limpios.
2. Si cambia el modelo de datos o el sistema de XP/niveles → actualiza el
   README.
3. Cambio visible → entrada en `CHANGELOG.md` bajo `[Unreleased]`.
4. Nunca añadas archivos `.env` reales ni loggees contenido de registros de
   usuario o variables de entorno.

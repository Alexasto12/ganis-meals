# Changelog

Todos los cambios relevantes de este proyecto se documentan en este archivo.

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/)
y el proyecto se adhiere a [Semantic Versioning](https://semver.org/lang/es/).

## [Unreleased]

### Added

- Calculadora de macros en Perfil: a partir de sexo, edad, altura, peso,
  actividad y objetivo (perder grasa, mantenimiento, volumen o fuerza),
  calcula kcal/proteína/carbos/grasa (Mifflin-St Jeor + TDEE) y los aplica
  como nuevos objetivos diarios con un botón.
- Eliminar registros: cada entrada del historial tiene un botón de papelera
  con confirmación inline; borra el documento en Mongo (filtrado por
  `userId`) y actualiza el historial y las macros de hoy sin recargar.
- Pestañas Todo/Comidas/Entrenos en el Historial para filtrar por tipo de
  registro.
- Componente social: cada usuario tiene un código de amigo corto que puede
  copiar o compartir por WhatsApp (`wa.me`); desde Perfil se puede introducir
  el código de otro usuario para agregarlo y ver su nivel, racha y XP.
- Estados de carga (skeletons) en la línea de tiempo del perfil, la
  calculadora de macros y la tarjeta de amigos mientras llega la info.
- Rediseño de la pantalla de inicio: cabecera con avatar y saludo, y una
  tira de estadísticas rápidas (racha, XP total, logros) antes de los
  anillos de macros.

## [0.1.0] - 2026-07-10

### Added

- Registro conversacional de comidas y ejercicio: el texto libre se parsea a
  JSON estructurado vía MiniLiteLLM (con reintento) y se guarda en MongoDB.
- Autenticación con Google OAuth (Auth.js v5 + adapter de MongoDB), con todos
  los datos filtrados por el `userId` de la sesión server-side.
- Sistema de gamificación completo: XP con desglose por evento, niveles con
  curva `floor(sqrt(xp/50)) + 1`, racha diaria por zona horaria del usuario,
  12 logros desbloqueables (+25 XP) y 3 retos diarios determini
# Changelog

Todos los cambios relevantes de este proyecto se documentan en este archivo.

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/)
y el proyecto se adhiere a [Semantic Versioning](https://semver.org/lang/es/).

## [Unreleased]

### Added

- Pestaña **Amigos** en el bottom nav con página social dedicada: liga
  semanal de XP (lunes a domingo) con podio ilustrado y ranking que te
  incluye a ti, además del código de amigo para invitar (copiar/WhatsApp).
- **Tracker de agua** en Inicio (estilo Yazio): 8 vasos dibujados que se
  llenan al tocarlos, con +5 XP al completar el objetivo del día
  (colección `water_days`, evento `water_goal` una vez al día).
- **Temporizador de ayuno** en Inicio: horas desde la última comida
  registrada con barra de progreso hacia las 16 h (protocolo 16:8). Sin
  configuración: se calcula solo.
- **Registro de peso** en Perfil (estilo Yazio): una entrada por día con
  gráfica de línea a mano alzada de los últimos 14 registros y flecha de
  tendencia (colección `weight_logs`, endpoint `/api/weight`).
- **Gráfica semanal** en Historial: barras de kcal de los últimos 7 días
  con línea de objetivo y marca de los días con entreno (`/api/week`).
- Feedback multi-fase mientras la IA procesa un registro: mensajes
  animados («Leyendo tu registro…», «Calculando macros y XP…») y barra de
  progreso en el bottom sheet, en lugar de un botón congelado.

### Changed

- Skeletons con brillo deslizante (shimmer) en todas las pantallas, en vez
  del pulse plano.
- **Logros** sale del bottom nav (su sitio lo ocupa Amigos): ahora se abre
  desde la tarjeta de estadísticas de Inicio o desde Perfil.
- La tarjeta de amigos de Perfil se sustituye por la página social.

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
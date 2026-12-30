# MEMORY.md — Diario de Estudio
Memoria del proyecto entre sesiones. Máximo ~50 líneas: resume o elimina lo que ya no aporte.

## Estado actual
- Repo Git `study-streak-diary`; rama de trabajo `tap-creation` (base `main`). Git lo gestiona el usuario: no hacer commit/push sin pedirlo.
- Funciona: sesiones (fecha, asignatura, minutos), racha y mejor racha, minutos de la semana, días del mes, asignaturas configurables (dificultad y grupo), modo oscuro, mapa de calor (spec 001), radar de habilidades (spec 002) y pestañas (spec 003).
- Datos en localStorage: `diarioEstudioSesiones` (`{ id, fecha, tema, minutos, dificultad? }`), `diarioEstudioConfiguracion` (`{ asignaturas, detalles? }`; hay datos antiguos sin `detalles`), `diarioEstudioTema` (`"claro"`/`"oscuro"`).
- 104 tests en verde (`heatmap`, `skills`, `tabs`, `streak`).

## Specs (SDD: `docs/constitution.md`, skill `sdd` en `.agents/skills/sdd/`)
- 001 mapa de calor **implementada**: `heatmap-logic.js` (global `HeatmapLogic`), 84 días tipo GitHub, detalle en `aria-live`.
- 002 radar **implementada**: `skills-logic.js` (global `SkillsLogic`); XP = min × dificultad × bonus de racha; grupos libres, 5 familias por defecto.
- 003 pestañas (`specs/003-tabs/`) **implementada y cerrada** (T1–T11; @reviewer APROBADO y visto bueno del usuario).
  - Hoy / Progreso / Asignaturas / Historial; siempre empieza en «Hoy»; nada se guarda de la pestaña.
  - `tabs-logic.js` (`TabsLogic.getNextTabIndex`, flechas con vuelta, Inicio/Fin); `activateTab` en `app.js` (sección «Pestañas»).
  - Paneles ocultos con `hidden` (+ `[hidden]{display:none !important}`): no se ven, no se leen, fuera de Tab, sin aria-live.
  - Radar: no dibuja con ancho 0; se redibuja al abrir «Progreso»; reajuste único si la barra de scroll estrecha el contenedor (decisión 8).
  - Scroll del mapa en memoria (`heatmapScroll`, se restaura si `innerWidth` no cambió); `.panel, .panel > .tarjeta { min-width: 0 }`: solo se desplaza `.mapa-scroll`.
  - Botón de tema: texto en > 600 px; en ≤ 600 px icono 🌙/☀️ + nombre fijo «Modo oscuro» (`.sr-only`) con `aria-pressed`.
- 004 lógica de rachas (`specs/004-streak-logic/`): **implementada y cerrada** (T1–T8; @reviewer APROBADO y visto bueno del usuario).
  - `streak-logic.js` (global `StreakLogic`, usa fechas de `HeatmapLogic`): `isValidStudySession`, `getStreakByDay` (lógica común), racha, mejor racha, semana, mes y `getHistorySessions`.
  - Sesión válida = fecha real no futura + minutos enteros ≥ 1 (o texto solo dígitos): rachas, semana, mes, XP e historial. El mapa sigue aceptando 0 (se ve «Sin estudio»).
  - El historial oculta las sesiones no válidas (se conservan guardadas) y «N sesiones» cuenta solo las mostradas (RF-8).
  - `skills-logic.js` delega en `StreakLogic`; scripts heatmap → streak → skills → tabs → app. Pruebas: 1.ª línea de `tests/streak.test.js` `process.env.TZ = "Europe/Madrid"` + test de desfase.

## Decisiones (y por qué)
- Sin backend ni dependencias: abrir con doble clic (`file://`); sin módulos ES, `fetch` ni build. Scripts clásicos con global + `module.exports` condicional.
- Código nuevo en inglés (constitución); el `app.js` antiguo sigue en español (no se reescribe lo que funciona).
- Fechas futuras: no se registran ni cuentan. Semana = lunes a hoy; mes = día 1 a hoy (fecha local).
- Las 20 primeras asignaturas son botones; desde la 21.ª van a «Otros».
- Modo claro en azules pastel (/feature): fondo `#eaf3fc`, tarjetas `#f6faff`, primario `#2f6fb5`, mapa `#dde8f3`→`#1d5590`. Solo variables CSS; oscuro sin cambios; racha/llama y foco siguen en naranja.
- Mapa con celdas que llenan el ancho (/feature): `.mapa-scroll` es contenedor (`container-type`) y `.mapa-calor` calcula `--celda` con `cqw` y `--semanas` (lo pone `mostrarMapaCalor`), entre 14 y 36 px; la leyenda sigue a 14 px. Sin soporte de `cqw` queda 14 px fijo. Centrado con `width: max-content; margin-inline: auto` (no `justify-content: center`, que cortaría la izquierda al desbordar); detalle y leyenda siguen en los bordes de la tarjeta.
- Meses del mapa (/feature): celdas de meses pares con clase `mes-alterno` (mes sacado de `dia.date.slice(5, 7)`, sin `new Date`) y borde `#5b8fc7` (claro) / `#8fa3c0` (oscuro); etiquetas en mayúsculas solo por CSS (`MONTH_NAMES` sigue en minúsculas por los tests).
- Cambios de spec durante la implementación: siempre primero spec → plan → tareas, con aprobación del usuario.

## Errores a evitar
- Fechas: nunca `toISOString()` ni `new Date("AAAA-MM-DD")`.
- No cambiar claves/formato de datos sin compatibilidad (ojo: config puede no tener `detalles`).
- Un hijo de grid/flex sin `min-width: 0` (o con `width` fijo) ensancha la página en el móvil.
- Canvas que mide su contenedor: encogerlo antes de medir; con el panel oculto mide 0. Al ocultar un panel con `display:none` se pierde su `scrollLeft`. Pintar datos guardados sin validar (sesión `null`) rompe la página.

## Pruebas con Chrome DevTools (MCP)
- Antes de probar: copiar sesiones, configuración y tema a claves temporales y restaurarlas al acabar.
- `emulate` recarga la página; para un cambio de ancho sin recargar usar `resize_page` (mínimo ~500 px: estrechar el contenedor con CSS inyectado).
- Forzar desbordamiento del mapa: `.mapa-calor{--celda:24px !important}`; para «Otros», asignaturas temporales hasta 21. O usar `isolatedContext`.
- Aviso conocido en consola (no es error): «A form field element should have an id or name attribute».

## Pendientes / a vigilar
- Opcional: una sesión válida sin `tema` sale con el nombre vacío en el historial.
- Comandos en `.opencode/commands/` solo cargan si la sesión está en esa carpeta; `description` de skills en una línea. Confirmar nombre de "Empresa e iniciativa emprendedora"; decidir si se versionan `.agents/skills/web-design-guidelines/` y `skills-lock.json`.

# MEMORY.md — Diario de Estudio
Memoria del proyecto entre sesiones. Máximo ~50 líneas: resume o elimina lo que ya no aporte.

## Estado actual
- Repo Git `study-streak-diary`; rama de trabajo `tap-creation` (base `main`). Git lo gestiona el usuario: no hacer commit/push sin pedirlo.
- Funciona: sesiones (fecha, asignatura, minutos), racha y mejor racha, minutos de la semana, días del mes, asignaturas configurables (dificultad y grupo), modo oscuro, mapa de calor (spec 001), radar de habilidades (spec 002) y pestañas (spec 003).
- Datos en localStorage: `diarioEstudioSesiones` (`{ id, fecha, tema, minutos, dificultad? }`), `diarioEstudioConfiguracion` (`{ asignaturas, detalles? }`; hay datos antiguos sin `detalles`), `diarioEstudioTema` (`"claro"`/`"oscuro"`).
- 65 tests en verde (`heatmap`, `skills`, `tabs`).

## Specs (SDD: `docs/constitution.md`, skill `sdd` en `.agents/skills/sdd/`)
- 001 mapa de calor **implementada**: `heatmap-logic.js` (global `HeatmapLogic`), 84 días tipo GitHub, detalle en `aria-live`.
- 002 radar **implementada**: `skills-logic.js` (global `SkillsLogic`); XP = min × dificultad × bonus de racha; grupos libres, 5 familias por defecto.
- 003 pestañas (`specs/003-tabs/`): **T1–T11 hechas**; pendiente validación de @reviewer y visto bueno del usuario para marcarla «implementada».
  - Hoy / Progreso / Asignaturas / Historial; siempre empieza en «Hoy»; nada se guarda de la pestaña.
  - `tabs-logic.js` (`TabsLogic.getNextTabIndex`, flechas con vuelta, Inicio/Fin); `activateTab` en `app.js` (sección «Pestañas»).
  - Paneles ocultos con `hidden` (+ `[hidden]{display:none !important}`): no se ven, no se leen, fuera de Tab, sin aria-live.
  - Radar: no dibuja con ancho 0; se redibuja al abrir «Progreso»; reajuste único si la barra de scroll estrecha el contenedor (decisión 8).
  - Scroll del mapa en memoria (`heatmapScroll`): se restaura si `innerWidth` no cambió.
  - `.panel, .panel > .tarjeta { min-width: 0 }` (RF-6.3, decisión 9): solo se desplaza `.mapa-scroll`.
  - Botón de tema: texto en > 600 px; en ≤ 600 px icono 🌙/☀️ + nombre fijo «Modo oscuro» (`.sr-only`) con `aria-pressed`.

## Decisiones (y por qué)
- Sin backend ni dependencias: abrir con doble clic (`file://`); sin módulos ES, `fetch` ni build. Scripts clásicos con global + `module.exports` condicional.
- Código nuevo en inglés (constitución); el `app.js` antiguo sigue en español (no se reescribe lo que funciona).
- Fechas futuras: no se registran ni cuentan. Semana = lunes a hoy; mes = día 1 a hoy (fecha local).
- Las 20 primeras asignaturas son botones; desde la 21.ª van a «Otros».
- Cambios de spec durante la implementación: siempre primero spec → plan → tareas, con aprobación del usuario.

## Errores a evitar
- Fechas: nunca `toISOString()` ni `new Date("AAAA-MM-DD")`.
- No cambiar claves/formato de datos sin compatibilidad (ojo: config puede no tener `detalles`).
- Un hijo de grid/flex sin `min-width: 0` (o con `width` fijo) ensancha la página en el móvil.
- Canvas que mide su contenedor: encogerlo antes de medir; con el panel oculto mide 0.
- Al ocultar un panel con `display:none` se pierde su `scrollLeft`.

## Pruebas con Chrome DevTools (MCP)
- Antes de probar: copiar sesiones, configuración y tema a claves temporales y restaurarlas al acabar.
- `emulate` cambiando entre móvil y escritorio recarga la página (vuelve a «Hoy»); para `resize` real usar viewports sin `mobile`.
- Forzar desbordamiento del mapa solo en la prueba: inyectar `:root{--celda:24px !important}`. Para «Otros», añadir asignaturas temporales hasta 21.
- Aviso conocido en consola (no es error): «A form field element should have an id or name attribute».

## Pendientes / a vigilar
- 003: validación de @reviewer y visto bueno del usuario → marcar spec «implementada».
- Comandos en `.opencode/commands/` solo cargan si la sesión está en esa carpeta; `description` de skills en una línea.
- Confirmar nombre exacto de "Empresa e iniciativa emprendedora" si hace falta.
- Decidir si se versionan `.agents/skills/web-design-guidelines/` y `skills-lock.json`.

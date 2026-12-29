# MEMORY.md — Diario de Estudio
Memoria del proyecto entre sesiones. Máximo ~50 líneas: resume o elimina lo que ya no aporte.

## Estado actual
- Repo Git público `study-streak-diary` (remote `origin`). Rama de trabajo actual: `database` (tracking `origin/database`). `main` existe y está alineada con el primer commit remoto.
- Últimos commits en `database`: `5222abb` add .json (`opencode.json`), `4d5bd22` Redesign of interface, `731b0bf` Add local dates skill and update project files, `4599cf0` Inicializar Diario de Estudio. Árbol de trabajo limpio.
- v1 + mejor racha + asignaturas configurables + modo oscuro + total de minutos de esta semana + días estudiados este mes funcionando.
- Rediseño visual aplicado: paleta original (índigo + naranja), encabezado a la izquierda, racha y formulario en dos columnas, 3 estadísticas en fila, sin sombras. Llama pixel art animada en `<canvas>` (16x16, 4 tonos, 4 fotogramas), quieta con `prefers-reduced-motion`.
- Sesiones: fecha, asignatura (seleccionada), minutos; lista, rachas, minutos semanales y días del mes visibles.
- Datos en localStorage: sesiones (`diarioEstudioSesiones`, `{ id, fecha, tema, minutos }`), asignaturas (`diarioEstudioConfiguracion`), tema visual (`diarioEstudioTema`).

## Decisiones (y por qué)
- Sin backend ni dependencias: abrir con doble clic (`file://`), sin módulos ES/fetch/build.
- Fecha editable: permite registrar días pasados.
- Mejor racha calculada desde sesiones guardadas; fechas futuras no cuentan.
- "Esta semana" = lunes a hoy (fecha local); suma minutos de sesiones desde el lunes hasta hoy (futuras excluidas).
- "Este mes" = días únicos con sesión del día 1 del mes actual a hoy (fecha local); varias sesiones un mismo día cuentan 1 día, futuras excluidas.
- Asignaturas libres (sin ciclos), precargadas las iniciales; el usuario puede añadir/quitar. Las 20 primeras van como botones y el resto en "Otros".
- "Tema" se guarda como texto en la sesión para mantener compatibilidad con datos antiguos.
- Se conservó la paleta original (no papel/verde). Sin etiqueta `v1.01`.

## Aprendizajes y errores a evitar
- Mantener fechas en local (nunca `toISOString()` ni `new Date("AAAA-MM-DD")`).
- No cambiar claves/formato de `diarioEstudioSesiones` sin migración.
- Comandos en `.opencode/commands/` solo se cargan si la ubicación de la sesión es esta carpeta; `cd` en chat no mueve la sesión. Skills en `.agents/skills/` sí se cargan; `description` del frontmatter en **una sola línea**.
- Node en `C:\Program Files\nodejs`; en PowerShell usar `& "C:\Program Files\nodejs\npx.cmd"` o ajustar `ExecutionPolicy`.

## Spec-Driven Development (rama `Spec-Diven-Development`)
- `docs/constitution.md`: principios innegociables (lógica pura con "hoy" como parámetro, tests `node --test`, código en inglés).
- Spec 001 (mapa de calor) **implementada**: `spec.md`, `plan.md`, `tasks.md` (T01–T21 hechas). Sección "Actividad reciente" tras racha/formulario.
- Lógica pura en `heatmap-logic.js` (global `HeatmapLogic` + `module.exports` condicional); UI en `app.js` (`mostrarMapaCalor`, llamada desde `actualizarPantalla`). 19 tests en `tests/heatmap.test.js`, verdes.
- Mapa: 84 días exactos en grilla tipo GitHub (filas L–D, 12–13 columnas; "opción B" frente a 84 columnas sueltas), niveles 0/1–29/30–59/60–119/120+. Minutos como texto de solo dígitos ("30") se aceptan como válidos.
- Detalle: ratón (entrar/salir), foco/teclado y clic/toque; se muestra en un `aria-live` bajo el mapa, no como tooltip flotante.
- Para probar en DevTools sin perder datos: copiar `diarioEstudioSesiones` a una clave temporal y restaurarla al acabar.

## Pendientes / a vigilar
- **Bug detectado (revisar antes de tocar racha):** `calcularRacha()` no filtra fechas futuras al construir `fechasUnicas`; si existe una sesión futura, `fechasUnicas[0]` será futura y la racha actual devuelve 0. `calcularMejorRacha()` sí filtra futuras. Corregir alineando `calcularRacha()` con la regla "fechas futuras no cuentan".
- Confirmar/ajustar nombre exacto de "Empresa e iniciativa emprendedora" si hace falta.
- Decidir si se versionan `.agents/skills/web-design-guidelines/` y `skills-lock.json` (árbol limpio ahora; confirmar intención).
- Decidir si integrar `database` en `main` y/o hacer push (acción de git con impacto remoto: preguntar antes).

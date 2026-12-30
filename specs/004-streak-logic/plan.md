# Plan — Spec 004 Lógica de rachas con tests
Estado: aprobado

Spec de referencia: `specs/004-streak-logic/spec.md` (aprobada).

## Restricciones (constitución y AGENTS.md)
- HTML, CSS y JS puros; sin dependencias, sin build, sin módulos ES; funciona con `file://` (script clásico).
- Lógica pura con «hoy» como parámetro; sin DOM, localStorage ni reloj del sistema.
- Fechas siempre locales: nunca `toISOString()` ni `new Date("AAAA-MM-DD")`.
- No se toca nada de localStorage (RNF-2).
- Código en inglés; textos y documentación en español.

## Archivos nuevos (autorizados por el usuario)
- `streak-logic.js`
- `tests/streak.test.js`

## Archivos y responsabilidades
| Archivo | Cambio | RF |
|---|---|---|
| `streak-logic.js` (nuevo) | Global `StreakLogic` + `module.exports` condicional (patrón de `heatmap-logic.js`). Usa `HeatmapLogic` (global en el navegador, `require` en Node) para `normalizeDateString`, `addLocalDays` y `getWeekdayIndexMondayFirst`; no duplica nada. Función del historial `getHistorySessions` (RF-8). | RF-1, RF-2, RF-3, RF-4, RF-5.1, RF-5.2, RF-6.2, RF-8, RNF-6 |
| `tests/streak.test.js` (nuevo) | Fija `process.env.TZ = "Europe/Madrid"` en la primera línea, antes de cualquier `require` o `Date`; prueba de desfase; todos los casos de RF-7.1; pruebas del historial. | RF-7.1, RF-7.2, RF-8 |
| `skills-logic.js` | Carga `StreakLogic` (global o `require`). `isValidSession` y `buildStreakByDay` siguen públicas con la misma firma, pero delegan en `StreakLogic`. El resto no cambia. | RF-5.1, RF-5.3, RF-5.4 |
| `tests/skills.test.js` | Solo cambia el test «isValidSession: fecha real no futura y minutos enteros >= 0» (`tests/skills.test.js:18`): el título pasa a «… minutos enteros >= 1» y la línea 20 (`session("2026-12-01", 0)`) pasa a esperar `false`. Se añade un test nuevo: un día con solo sesiones de 0 min corta la racha de la XP. | RF-5.4, RNF-3 |
| `index.html` | Orden de scripts: `heatmap-logic.js` → **`streak-logic.js`** → `skills-logic.js` → `tabs-logic.js` → `app.js`. | RNF-6, RF-1.3 |
| `app.js` | `mostrarRacha`, `mostrarMinutosSemana` y `mostrarDiasEsteMes` llaman a `StreakLogic` con `obtenerFechaLocal()`. Se borran `calcularRacha`, `calcularMejorRacha`, `calcularMinutosSemana` y `contarDiasEstudiadosEsteMes` (`app.js:278-454`). `sumarDias` solo se borra si ya no lo usa nadie. `mostrarSesiones` usa `StreakLogic.getHistorySessions` y el contador usa su longitud; se borra `ordenarSesiones`. | RF-1.1, RF-6.1, RF-8 |
| `heatmap-logic.js`, `tests/heatmap.test.js` | **No se tocan** (el mapa conserva su regla, que acepta 0). | Fuera de alcance |

## Funciones puras (`StreakLogic`)
Todas reciben `todayString` («AAAA-MM-DD» local) cuando lo necesitan.

```
isValidStudySession(session, todayString)        // RF-5.1, RF-6.2
  si session no es un objeto (o es null) → false
  date = Heatmap.normalizeDateString(session.fecha)
  si date es null o date > todayString → false
  m = session.minutos
  si m es number → Number.isInteger(m) y m >= 1
  si m es string → /^\d+$/ (sin trim) y Number(m) >= 1
  si no → false                                  // true, null, {}…

getStudyDays(validSessions)                      // días únicos, de más antiguo a más reciente
getStreakByDay(validSessions)                    // LÓGICA COMÚN (RF-5.2)
  days = getStudyDays(validSessions)
  para cada día: racha = racha[addLocalDays(día, -1)] + 1, o 1

getCurrentStreak(sessions, todayString)          // RF-2
  valid = sessions filtradas con isValidStudySession (no array → [])
  map = getStreakByDay(valid)
  devolver map[today] || map[addLocalDays(today, -1)] || 0

getBestStreak(sessions, todayString)             // RF-3
  máximo de los valores de getStreakByDay(valid), o 0

getWeekMinutes(sessions, todayString)            // RF-4.1
  monday = addLocalDays(today, -getWeekdayIndexMondayFirst(today))
  sumar Number(minutos) de las válidas con monday <= fecha <= today

getMonthStudyDays(sessions, todayString)         // RF-4.2
  first = today.slice(0, 7) + "-01"
  número de días únicos de las válidas con first <= fecha <= today

getHistorySessions(sessions, todayString)        // RF-8.2, RF-8.4
  no array → []
  valid = sesiones filtradas con isValidStudySession
  ordenar: fecha desc; empate → (id || 0) desc
  devolver valid
// contador «N sesiones» = valid.length (app.js)
```
La racha actual sale de la lógica común. Tener racha en hoy o ayer es justo «días seguidos que terminan hoy (o ayer)».

## Delegación en `skills-logic.js` (RF-5.3)
```
isValidSession(session, today)  → StreakLogic.isValidStudySession(session, today)
buildStreakByDay(sessions, today):
  si no es array → {}
  devolver StreakLogic.getStreakByDay(sessions.filter(s => isValidSession(s, today)))
```
`buildSkillsModel` y `getSessionXp` no cambian. La XP de una sesión de 0 minutos sigue siendo 0, porque ahora ni siquiera entra.

## Decisiones (con la alternativa descartada)
1. **La racha actual y la mejor salen de la lógica común de racha por día.** *Descartado:* mantener dos bucles propios (los de `app.js`), porque se queda la duplicación que pide quitar HU-2.
2. **La regla nueva vive en `streak-logic.js` y no cambia `HeatmapLogic.isValidMinutes`.** El mapa debe seguir aceptando 0 (spec 001). *Descartado:* cambiar `isValidMinutes`, porque rompería `tests/heatmap.test.js:27` y `:89/:93` y saldría del alcance.
3. **Minutos de texto sin `trim`**: « 30 » no es válido (retoque de la spec). *Descartado:* reutilizar `parseMinutes` del mapa, que hace `trim` y acepta 0.
4. **`streak-logic.js` depende de `heatmap-logic.js`**, que ya tiene las funciones de fecha local. *Descartado:* mover esas funciones a `streak-logic.js` (tocaría la spec 001) o copiarlas (lo prohíbe RNF-6).
5. **TZ fijada en la primera línea del archivo de pruebas** con `process.env.TZ = "Europe/Madrid"`, más una prueba de desfase que falla si el sistema no la aplica. *Descartado:* fijarla en el comando (`TZ=… node --test`), porque no funciona igual en PowerShell y AGENTS.md dice que el comando es solo `node --test`.
6. **Los nombres de `app.js` (`mostrarRacha`…) se mantienen** y solo cambia su cálculo interno. *Descartado:* reescribir la capa de interfaz.
7. **La línea base de RF-6.1 se toma en el navegador** con unos datos fijos cargados en localStorage (con copia de seguridad), y se anota en `tasks.md`. *Descartado:* calcularla en Node, porque `app.js` usa el DOM y no se puede cargar.
8. **El historial oculta las sesiones no válidas con la misma `isValidStudySession`** (una sola regla, RF-5.1). *Descartado:* mostrarlas de forma segura con «Fecha no válida», por decisión del usuario.
9. **La preparación del historial va en `streak-logic.js`**, junto a la regla de sesión válida y probada con `node --test`. *Descartado:* arreglarlo solo en `app.js` con comprobaciones sueltas, porque no se puede probar en Node y va contra el principio 3 de la constitución. *Descartado también:* un archivo nuevo, que obligaría a preguntar.

## Estrategia de tests (`node --test`, sin paquetes)
- `tests/streak.test.js`, con TZ en la primera línea y `require("../streak-logic.js")`:
  - **Zona horaria:** `new Date(2026, 0, 15).getTimezoneOffset() === -60` y `new Date(2026, 6, 15)… === -120`.
  - **Sesión válida:** cada fila de la tabla de RF-6.2 (incluidas `true`, «1e1», «0x1E», « 30 », 0, -5, 1.5, «abc», «2026-02-30», «2026-12-3», `null`, 20261230, sesión `null` o texto) → `false`; «30» y 30 → `true`; fecha futura → `false`.
  - **Racha actual / mejor racha:** cambio de mes (31 ene → 1 feb, 28 feb → 1 mar), cambio de año (31 dic → 1 ene), cambio de hora en 2026 (rachas del 27 al 31 de marzo, que cruzan el 29, y del 23 al 27 de octubre, que cruzan el 25), dos sesiones el mismo día, hoy sin sesión pero ayer sí, ni hoy ni ayer → 0, futuras no cuentan, mejor racha con varios tramos y días repetidos, sin sesiones → 0, datos no array → 0.
  - **Semana:** hoy lunes (solo hoy), hoy domingo (lunes a domingo), semana que cruza mes (p. ej. hoy 2026-04-01 miércoles), futuras no suman, filas de RF-6.2 no suman.
  - **Mes:** hoy día 1, sesiones del mes anterior no cuentan, varias sesiones del mismo día = 1, futuras no cuentan.
  - **Lógica común:** `getStreakByDay` con días desordenados y repetidos.
  - **Historial:** datos no array → []; sesiones `null` y de tipo texto → fuera; fecha numérica, «2026-02-30» y «2026-12-3» → fuera; 0 min y fecha futura → fuera; orden por fecha desc y, en empate, id desc; sin errores con cualquier entrada de RF-6.2.
- `tests/skills.test.js`: solo el cambio de las líneas 18 y 20, y un test nuevo: con sesiones válidas el 28 y el 30 y solo una de 0 min el 29, la racha del 30 es 1, no 3.
- Las 65 pruebas anteriores siguen en verde; solo cambia lo que espera la de la línea 20.

## Cobertura de RF
RF-1.1–1.3 → T2, T3, T4, T6 · RF-2 → T3 · RF-3 → T3 · RF-4 → T4 · RF-5.1 → T2, T5 · RF-5.2 → T3, T5 · RF-5.3, 5.4 → T5 · RF-6.1 → T1, T8 · RF-6.2 → T2, T4, T8 · RF-8 → T7, T8 · RF-7.1 → T2–T5 · RF-7.2 → T2 · RNF-1, 2, 4 → todas · RNF-3 → T5, T8 · RNF-5 → T2 · RNF-6 → T2, T6.

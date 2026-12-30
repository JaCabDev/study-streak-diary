# Plan — Spec 002: Radar de habilidades
Fuentes: `specs/002-skills-radar/spec.md` (aprobada) y `docs/constitution.md`. Este plan no contiene código.

## 1. Archivos y responsabilidades

| Archivo | Acción | Responsabilidad | RF |
|---|---|---|---|
| `skills-logic.js` | **Crear** (aprobado) | Solo lógica pura: dificultad, racha de ese día, XP, niveles, agrupación, modelo del radar y geometría de sus puntas. Sin DOM, sin localStorage, sin reloj: «hoy» llega como parámetro. Global `SkillsLogic` + `module.exports` condicional (igual que `heatmap-logic.js`). | RF-1.3, RF-2.2, RF-2.3, RF-3.1–3.9, RF-4.*, RF-5.2–5.4, RF-6.1 (datos) |
| `tests/skills.test.js` | **Crear** (aprobado) | Tests de `skills-logic.js` con `node --test` y «hoy» fijo. | RNF-3, RNF-7 |
| `index.html` | Modificar | Selector de dificultad obligatorio en la fila «Añadir»; sección «Habilidades» después de «Actividad reciente» (canvas, aviso, lista); cargar `skills-logic.js` después de `heatmap-logic.js` y antes de `app.js`. | RF-1.1, RF-5.1, RF-5.4, RF-6.* |
| `styles.css` | Modificar | Indicadores de dificultad, controles por asignatura (dificultad + grupo) en una fila que se adapta a 375 px, sección y lista de habilidades, barras de progreso, colores del radar en tema claro/oscuro. | RF-1.2, RF-5.6, RF-6.2, RF-7.* |
| `app.js` | Modificar | Leer/guardar dificultad y grupo en la configuración sin perder lo existente; guardar `dificultad` en las sesiones nuevas; bloquear fechas futuras; pintar indicadores, controles, radar y lista; refrescar al guardar sesión y al cambiar dificultad/grupo. | RF-1.*, RF-2.1, RF-2.4, RF-2.5, RF-3.3, RF-3.10, RF-5.1, RF-5.5, RF-6.*, RF-7.* |

### Formato de datos (compatible hacia atrás, RNF-5)
- **Configuración** `diarioEstudioConfiguracion`:
  `{ asignaturas: ["Inglés", ...], detalles: { "Inglés": { dificultad: "media", grupo: "Idiomas" } } }`
  - `asignaturas` no cambia: el código antiguo y el actual la siguen leyendo igual.
  - `detalles` es opcional. Si falta, o falta una asignatura dentro, se aplica Media y «General» (RF-1.3, RF-2.2).
  - Valores de dificultad guardados: `"facil" | "media" | "dificil"`.
  - **Riesgo a corregir:** `cargarConfiguracion()` hoy devuelve solo `{ asignaturas }` y descartaría `detalles` al volver a guardar. Hay que conservarlo (filtrando entradas de asignaturas que ya no existen, caso límite «datos huérfanos»).
- **Sesiones** `diarioEstudioSesiones`: las nuevas añaden `dificultad` → `{ id, fecha, tema, minutos, dificultad }` (aprobado). Las antiguas no se tocan; sin `dificultad` = Media (RF-3.4).

## 2. Funciones puras (`skills-logic.js`, «hoy» como parámetro)

Reutiliza de `HeatmapLogic` las validaciones ya probadas: `normalizeDateString`, `isValidMinutes`, `addLocalDays` (en Node con `require("./heatmap-logic.js")`, en el navegador por el global).

| Función | Qué hace | RF |
|---|---|---|
| `normalizeDifficulty(value)` | `"facil" | "media" | "dificil"`; cualquier otra cosa → `"media"`. | RF-1.3, RF-3.4 |
| `getDifficultyMultiplier(difficulty)` | 1 / 1,5 / 2. | RF-3.2 |
| `getStreakMultiplier(streak)` | `min(2, 1 + 0,1 × streak)`. | RF-3.5 |
| `isValidSession(session, today)` | Fecha real, no posterior a `today`, minutos enteros ≥ 0. | RF-3.7, Definiciones |
| `buildStreakByDay(sessions, today)` | `{ "AAAA-MM-DD": racha de ese día }` con días únicos de sesiones válidas de cualquier asignatura. | RF-3.5, RF-3.7 |
| `getSessionXp(session, streakByDay)` | `minutos × dificultad de la sesión × multiplicador de racha` (exacta, con decimales). | RF-3.1, RF-3.3, RF-3.6 |
| `getXpForLevel(level)` | XP total para llegar a `level`: `30·(L−1) + 15·(L−1)·(L−2)/2` (nivel 1 = 0). | RF-4.2 |
| `getLevelInfo(xp)` | `{ level, shownXp: floor(xp), nextLevelXp, missingXp: nextLevelXp − shownXp, progress (0–1), levelWithProgress }`. Sin nivel máximo. | RF-3.9, RF-4.1, RF-4.2, RF-4.5, RF-4.6, RF-6.2 |
| `getGroupKey(name)` / `getGroupDisplayName` | Clave sin mayúsculas ni espacios extremos; vacío → «General». | RF-2.2, RF-2.3 |
| `buildSkillsModel(sessions, config, today)` | Modelo completo para pintar (ver §3). | RF-3.8, RF-4.3, RF-4.4, RF-5.2, RF-6.1 |
| `getRadarScale(groups)` | `max(5, mayor nivel entero + 1)`. | RF-5.3 |
| `getRadarPoints(values, scaleMax, centerX, centerY, radius)` | Coordenadas de cada punta (primera arriba, sentido horario). Geometría pura para poder probarla. | RF-5.2, RF-5.3 |

## 3. Algoritmo (pseudocódigo)

### 3.1 Racha de ese día
```text
buildStreakByDay(sesiones, hoy):
  dias = fechas únicas de sesiones válidas (isValidSession), orden ascendente
  racha = {}
  para cada dia en dias:
    anterior = addLocalDays(dia, -1)
    racha[dia] = (racha[anterior] existe) ? racha[anterior] + 1 : 1
  devolver racha
```

### 3.2 Modelo de habilidades
```text
buildSkillsModel(sesiones, config, hoy):
  nombres = config.asignaturas (array; si no, [])
  detalles = config.detalles (objeto; si no, {})
  rachas = buildStreakByDay(sesiones, hoy)

  // 1. Asignaturas en el orden de la lista
  asignaturas = para cada nombre:
     { name, difficulty: normalizeDifficulty(detalles[nombre]?.dificultad),
       groupKey, groupName (texto original o «General»), xp: 0 }
  xpHuerfana = 0

  // 2. XP de cada sesión válida
  para cada s en sesiones (si es array):
    si no isValidSession(s, hoy): continuar
    xp = getSessionXp(s, rachas)
    a = asignatura con name === s.tema (coincidencia exacta)
    si a: a.xp += xp  si no: xpHuerfana += xp        // RF-3.8

  // 3. Grupos en orden de primera aparición
  grupos = agrupar asignaturas por groupKey; nombre visible = el de la primera asignatura
  si xpHuerfana > 0: sumar a «General» (crearlo si no existe)
  para cada grupo: xp = suma de sus asignaturas (+ huérfana si es General)
  añadir getLevelInfo(xp) a cada asignatura y grupo

  // 4. Radar
  showRadar = número de grupos >= 3                  // RF-5.4
  scaleMax = getRadarScale(grupos)
  devolver { groups, showRadar, scaleMax }
```

## 4. Interfaz

1. **Añadir asignatura** (RF-1.1, RF-1.1b): junto al campo de nombre, un `<select>` «Dificultad» con primera opción vacía «Elige dificultad» y las tres dificultades. Si está vacío al pulsar «Añadir» → mensaje «Elige la dificultad de la asignatura.» y no se añade. Al añadir, se guarda en `detalles` y el selector vuelve a la opción vacía.
2. **Cada asignatura de «Mis asignaturas»** (RF-1.2, RF-1.4, RF-2.1, RF-7.2): indicador (🟢/🟡/🔴 + texto), `<select>` de dificultad con etiqueta accesible, `<input>` de grupo (`maxlength="30"`, placeholder «General») y «Quitar». En móvil los controles bajan a una segunda línea. Cambiar la dificultad o el grupo guarda en `detalles` y llama a `actualizarPantalla()` (RF-1.4b, RF-2.4). «Quitar» borra también la entrada de `detalles` (RF-2.5).
3. **Botones de asignatura del formulario** (RF-1.2): emoticono antes del nombre y `aria-label` «Inglés, dificultad media». El desplegable «Otros» no cambia.
4. **Guardar sesión** (RF-3.3, RF-3.10): `max` del campo fecha = hoy (al iniciar y tras guardar). Si la fecha > hoy → mensaje «No puedes registrar sesiones en fechas futuras.» y no se guarda. La sesión nueva incluye `dificultad` = dificultad vigente de su asignatura.
5. **Sección «Habilidades»** (RF-5.1) después de «Actividad reciente»: `<canvas>` del radar, párrafo de aviso (RF-5.4) y lista (RF-6.1).
6. **Radar en canvas** (RF-5.2, RF-5.3, RF-5.6, RF-7.1): el tamaño se calcula con el ancho del contenedor (máximo 320 px) y `devicePixelRatio`. Se dibujan anillos de escala, ejes, polígono relleno semitransparente y nombres de grupo (abreviados con «…» si no caben). Los colores se leen de variables CSS con `getComputedStyle`, así cambian con el tema; se redibuja al cambiar de tema y al redimensionar la ventana. El canvas tiene `role="img"` y un `aria-label` resumen; la lista es la versión accesible completa (RF-6.3).
7. **Lista** (RF-6.1, RF-6.2): un bloque por grupo con «Nivel N · X XP · faltan Y XP» y una barra `<progress>`; dentro, sus asignaturas con indicador de dificultad y los mismos datos. Sin asignaturas → «Añade asignaturas para empezar».
8. **Refresco** (RF-5.5): `actualizarPantalla()` llama a la nueva función de pintado, así se actualiza al cargar, al guardar sesión y al cambiar dificultad/grupo.

## 5. Decisiones justificadas

1. **Archivo de lógica propio (`skills-logic.js`) que reutiliza `HeatmapLogic`.** Mantiene la lógica pura y testeable (constitución 3 y 4) sin duplicar validaciones ya probadas.
   *Descartado:* añadirlo a `heatmap-logic.js` (mezcla dos funcionalidades) o copiar las validaciones (código repetido que puede divergir).
2. **Dificultad guardada en cada sesión nueva.** Es la forma más simple de que el cambio de dificultad no sea retroactivo (RF-1.5, RF-3.6), y las sesiones antiguas siguen siendo válidas.
   *Descartado:* historial de dificultades con fechas en la configuración (más complejo y ambiguo con cambios a mitad de día).
3. **`detalles` como objeto aparte en la configuración.** No cambia la forma de `asignaturas`, así que nada de lo existente se rompe (RNF-5).
   *Descartado:* convertir `asignaturas` en lista de objetos (rompería la lectura actual y obligaría a migrar).
4. **Radar en `<canvas>` sin librerías**, como la llama (RNF-1).
   *Descartado:* SVG generado (válido, pero introduce otra técnica en el proyecto) o una librería de gráficos (prohibida).
5. **`<select>` para la dificultad** en lugar de botones de opción: ocupa poco en móvil y es accesible por defecto.
   *Descartado:* tres botones por asignatura (demasiado ancho en 375 px con 10+ asignaturas).
6. **Bloquear fechas futuras con `max` + validación al guardar.** `max` evita el error en el selector y la validación cubre el texto escrito a mano (RF-3.10).
   *Descartado:* solo `max` (se puede saltar escribiendo la fecha).
7. **Nivel con progreso solo en el radar y enteros en la lista**: el radar se mueve con cada sesión, y la lista mantiene números claros (Definiciones, RF-6.1).

## 6. Estrategia de tests (`node --test`)
Archivo `tests/skills.test.js`, «hoy» fijo, sin DOM ni paquetes. Un test por grupo de reglas:

- **Dificultad** (RF-1.3, RF-3.2, RF-3.4): `normalizeDifficulty` (valores válidos, `undefined`, `"MEDIA"`, `"x"` → media) y multiplicadores 1 / 1,5 / 2.
- **Racha de ese día** (RF-3.5, RF-3.7): días seguidos 1, 2, 3; hueco que reinicia a 1; varias sesiones el mismo día; asignaturas distintas cuentan juntas; sesiones futuras e inválidas no cuentan; cruce de mes/año.
- **Multiplicador de racha** (RF-3.5): 1 → 1,1; 5 → 1,5; 10 → 2; 30 → 2.
- **XP de sesión** (RF-3.1, RF-3.3, RF-3.4, RF-3.6): ejemplo calculado a mano (60 min, difícil, racha 3 → 60 × 2 × 1,3 = 156); sin `dificultad` = media; 0 min = 0 XP.
- **Niveles** (RF-4.1, RF-4.2, RF-4.6): `getXpForLevel` 1 → 0, 2 → 30, 3 → 75, 4 → 135, 5 → 210, 10 → 810; `getLevelInfo` en los bordes (29,9 / 30 / 74 / 75), nivel alto sin tope.
- **Redondeo** (RF-3.9): 29,5 XP → muestra 29, faltan 1 (nunca 0 sin subir).
- **Grupos** (RF-2.2, RF-2.3): vacío/espacios → General; «Idiomas» / « idiomas » / «IDIOMAS» = un grupo con el nombre de la primera asignatura; «general» escrito = General.
- **Modelo** (RF-3.8, RF-4.3, RF-4.4, RF-5.2, RF-5.4): suma por asignatura y grupo; sesión de asignatura borrada o con distinta mayúscula → General; `showRadar` con 2 y 3 grupos; configuración antigua (solo `asignaturas`) → todo Media/General; datos corruptos (`null`, texto, objetos raros) no lanzan.
- **Radar** (RF-5.3): `getRadarScale` (mínimo 5; nivel 7 → 8); `getRadarPoints` con 4 valores conocidos → primera punta arriba, coordenadas esperadas.
- **Rendimiento** (RNF-7): 1000 sesiones → `buildSkillsModel` < 100 ms. Se mide 3 veces y se usa la más rápida, para que un pico puntual de la máquina no haga fallar el test (decisión aprobada; el cálculo real tarda 10–50 ms).

Lo que no se puede probar con `node --test` (controles, canvas, colores, móvil, guardado de `detalles` y de `dificultad` en las sesiones, bloqueo de fechas futuras) se verifica con Chrome DevTools en un contexto aislado, sin tocar los datos reales.

## 7. Trazabilidad RF → plan
- RF-1.1, RF-1.1b: Interfaz §4.1.
- RF-1.2: Interfaz §4.2, §4.3.
- RF-1.3: `normalizeDifficulty`.
- RF-1.4, RF-1.4b, RF-1.5: Interfaz §4.2 + dificultad guardada por sesión (Decisión 2).
- RF-2.1, RF-2.4, RF-2.5: Interfaz §4.2.
- RF-2.2, RF-2.3: `getGroupKey`, `buildSkillsModel`.
- RF-3.1–3.9: `isValidSession`, `buildStreakByDay`, `getStreakMultiplier`, `getSessionXp`, `getLevelInfo`, `buildSkillsModel`.
- RF-3.10: Interfaz §4.4.
- RF-4.*: `getXpForLevel`, `getLevelInfo`, `buildSkillsModel`.
- RF-5.1, RF-5.5: Interfaz §4.5, §4.8.
- RF-5.2–5.4: `buildSkillsModel`, `getRadarScale`, `getRadarPoints` + Interfaz §4.6.
- RF-5.6, RF-7.1: Interfaz §4.6 + CSS.
- RF-6.*: Interfaz §4.7.
- RF-7.2: Interfaz §4.2 + CSS.

## 8. Aviso para la fase de tareas
Calculo unas **15–17 tareas** de 20–30 min. La skill pide proponer dividir la spec si salen más de 10. Propuesta de división para la fase de tareas:
- **Parte A — Dificultad, XP y niveles:** datos de configuración y sesión, controles de dificultad, indicadores, bloqueo de fechas futuras, lógica de XP/niveles y una lista de niveles por asignatura.
- **Parte B — Grupos y radar:** campo de grupo, agrupación, radar en canvas y lista por grupos.

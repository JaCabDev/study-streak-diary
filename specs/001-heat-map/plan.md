# Plan — Spec 001: Mapa de calor de actividad

> Fuente: `specs/001-heat-map/spec.md` + `docs/constitution.md`.
> Regla: no implementar nada fuera de esta spec. Este plan no incluye código.

## 1) Archivos a crear o modificar (y responsabilidad)

| Archivo | Acción | Responsabilidad | RF cubiertos |
|---|---|---|---|
| `index.html` | Modificar | Añadir la sección “Actividad reciente” entre el bloque de resumen (racha/estadísticas) y “Mis sesiones”. Contiene: título, contenedor del mapa (grilla), etiquetas de días, contenedor de etiquetas de mes, leyenda (menos→más) y zona de detalle accesible (texto en vivo). Sin lógica. | RF-1.5, RF-1.6, RF-1.7, RF-4.1, RF-4.4, RF-5.3 |
| `styles.css` | Modificar | Estilos de la sección: layout de grilla por columnas (semanas) y filas (L–D), celdas por nivel (0–4), leyenda, detalle, scroll horizontal en contenedor, foco visible, y variables/colores compatibles con tema claro/oscuro. Sin cambiar estilos existentes salvo lo necesario para la nueva sección. | RF-1.2, RF-3.1..3.6 (presentación), RF-4.4, RF-5.1, RF-5.2, RF-5.3, RF-5.4, RNF-3 |
| `app.js` | Modificar | (A) Mantener la lógica/UI existente. (B) Añadir la capa de interfaz del mapa: leer sesiones guardadas, obtener `hoy` local, llamar a la lógica pura, renderizar la grilla, manejar hover/foco/click/touch para mostrar/ocultar detalle, y refrescar el mapa al cargar y al guardar sesión. Sin duplicar reglas de fecha/lógica en el DOM. | RF-3.1..3.7, RF-4.2, RF-4.3, RF-5.4, RF-5.5, RNF-5, RNF-8 |
| `heatmap-logic.js` (nuevo, propuesto) | Crear | **Solo lógica pura** del mapa: cálculo de ventana de 84 días, validación/filtrado de registros, suma por día, nivel de intensidad, formato de fecha/detalle y estructura de datos para render. Sin DOM, sin localStorage, sin leer reloj del sistema. Exportable para tests Node y cargable por el navegador. | RF-1.1..1.4, RF-2.1..2.8, RF-3.5..3.7, RNF-5, RNF-7 |
| `tests/heatmap.test.js` (nuevo, propuesto) | Crear | Pruebas automatizadas con `node --test` de la lógica pura. No instala paquetes. | RNF-7, criterio de finalización de tests |
| `index.html` (carga de script) | Modificar | Incluir `heatmap-logic.js` antes de `app.js` (script clásico, compatible `file://`). | RNF-1, Constitución 1 |

**Nota de compatibilidad (Constitución 1, 5, 8):** no se añaden dependencias ni build. `heatmap-logic.js` se carga con `<script>` normal; para Node exporta por `module.exports` solo si `module` existe (patrón UMD mínimo, sin módulos ES). Esto preserva doble clic / `file://`.

## 2) Funciones puras de lógica (todas reciben `hoy` o datos derivados, sin DOM/localStorage)

> Todas en `heatmap-logic.js`. Ninguna lee la hora actual; `hoy` entra como parámetro (string `AAAA-MM-DD` o fecha local ya normalizada, decisión abajo). (Constitución 3, 5)

1. **`normalizeDateString(value)`** → `string | null` (RF-2.7, RF-1.3)
   - Valida formato `AAAA-MM-DD` y que represente una fecha real local. Devuelve la cadena normalizada o `null`.

2. **`isValidMinutes(value)`** → `boolean` (RF-2.6)
   - Válido solo si es número entero finito `>= 0` (incluye 0). Rechaza vacío, no numérico, negativo, decimal/no entero.

3. **`dateStringToLocalDate(dateStr)`** / **`localDateToDateString(date)`** (utilidad interna) (RF-1.1, RNF-5)
   - Conversión local explícita por partes (año/mes/día). Prohibido `new Date("AAAA-MM-DD")` e ISO UTC.

4. **`addLocalDays(dateStr, deltaDays)`** → `string` (RF-1.1)
   - Suma/resta días en calendario local; devuelve `AAAA-MM-DD`.

5. **`getHeatmapWindowDays(todayStr, totalDays = 84)`** → `string[]` (RF-1.1, RF-1.3, RF-1.4)
   - Devuelve la lista ordenada ascendente de exactamente `totalDays` días terminando en `todayStr` (incluido). Si `todayStr` inválido, devuelve `[]`.

6. **`buildMinutesByDay(sessions, todayStr, windowDaySet)`** → `Map<string, number>` (RF-2.1, RF-2.2, RF-2.4, RF-2.5, RF-2.6, RF-2.7, RF-2.8)
   - Suma minutos válidos por día dentro de la ventana y `<= todayStr` (local). Ignora fechas futuras, fechas inválidas y minutos inválidos. Días sin resultado no aparecen (el consumidor los trata como 0).

7. **`getIntensityLevel(minutes)`** → `0|1|2|3|4` (RF-2.3)
   - 0→0, 1–29→1, 30–59→2, 60–119→3, >=120→4. (Asume minutos válidos >=0; valores inesperados se normalizan a 0 por seguridad.)

8. **`formatHeatmapDate(dateStr)`** → `string` (RF-3.6)
   - `AAAA-MM-DD` → `dd/mm/aa`.

9. **`formatHeatmapMinutes(minutes)`** → `string` (RF-3.5, RF-3.6)
   - `0` → `Sin estudio`; `>0` → `N min`.

10. **`formatHeatmapDetail(dateStr, minutes)`** → `string` (RF-3.5, RF-3.6, RF-3.7)
    - `dd/mm/aa — Sin estudio` o `dd/mm/aa — N min`.

11. **`getWeekdayIndexMondayFirst(dateStr)`** → `0..6` (RF-1.2, RF-1.6)
    - 0=Lunes ... 6=Domingo (cálculo local).

12. **`buildHeatmapModel(sessions, todayStr, totalDays = 84)`** → modelo de render (RF-1.1..1.4, RF-1.7, RF-2.*, RF-3.6/3.7)
    - Salida pura, lista para pintar:
      ```js
      {
        days: [ { date: "AAAA-MM-DD", minutes: number, level: 0..4, label: "dd/mm/aa, N min|sin estudio", detail: "dd/mm/aa — ..." }, ... ], // 84
        weeks: [ [ {date,minutes,level,label,detail,weekdayIndex} | null, ... ], ... ], // columnas Lun-Dom; null = fuera de ventana/no render
        monthLabels: [ { weekIndex: number, label: "ene"|"feb"|... }, ... ] // cuando cambia el mes visible
      }
      ```
    - `weeks` agrupa por columnas lunes-domingo; solo incluye celdas cuyo `date` está en la ventana de 84 días; huecos fuera de ventana = `null` (no renderizar). (RF-1.2, RF-1.4)

## 3) Algoritmo del mapa (pseudocódigo)

### 3.1 Construcción del modelo (RF-1.*, RF-2.*)
```text
función buildHeatmapModel(sesiones, hoyStr, totalDays=84):
  si normalizar(hoyStr) es null: hoyStr = ""  // produce modelo vacío
  diasVentana = getHeatmapWindowDays(hoyStr, totalDays)   // [d1..d84], asc
  si diasVentana vacío: devolver {days:[], weeks:[], monthLabels:[]}

  setVentana = conjunto(diasVentana)
  minutosPorDia = buildMinutesByDay(sesiones, hoyStr, setVentana)

  days = []
  para cada fecha en diasVentana:
    minutos = minutosPorDia[fecha] si existe si no 0
    nivel = getIntensityLevel(minutos)
    añadir { fecha, minutos, nivel,
             label: formatAccessibleLabel(fecha, minutos),   // "dd/mm/aa, 75 min" / "dd/mm/aa, sin estudio"
             detail: formatHeatmapDetail(fecha, minutos) }

  // Agrupar en columnas Lun-Dom
  semanas = []
  semanaActual = [null,null,null,null,null,null,null] // índices 0=L ... 6=D
  para cada dia en days:
    idx = getWeekdayIndexMondayFirst(dia.fecha)
    si idx == 0 y semanaActual tiene algún no-null: // nueva columna al llegar a lunes (defensivo)
      empujar semanaActual; semanaActual = 7 nulls
    semanaActual[idx] = dia
    // (no romper por domingo: la ventana puede terminar antes)
  si semanaActual tiene algún no-null: empujar semanaActual

  // Alternativa más simple y robusta:
  // - encontrar el lunes de la semana del primer día de ventana
  // - iterar semanas desde ese lunes hasta la semana del último día
  // - para cada celda (semana, weekday): si fecha está en setVentana => celda dia, si no => null

  monthLabels = []
  mesVisto = null
  para cada (semana, i) en semanas:
    primerDiaReal = primer no-null de semana
    si primerDiaReal:
      mes = mesDe(primerDiaReal.fecha)
      si mes != mesVisto: monthLabels.push({weekIndex:i, label:nombreMesCorto(mes)}); mesVisto=mes

  devolver {days, weeks:semanas, monthLabels}
```

**Nota de agrupación (resuelve RF-1.2 + RF-1.4):** se generan columnas por semanas calendario Lun-Dom que cubren el rango; una celda se renderiza solo si su fecha pertenece a los 84 días. Así los huecos antes del primer día y después de hoy quedan `null` (no renderizados). Esto cumple “84 días exactos” y “columnas lunes-domingo”.

### 3.2 Suma por día (RF-2.*)
```text
función buildMinutesByDay(sesiones, hoyStr, setVentana):
  mapa = Map vacío
  si sesiones no es array: devolver mapa
  para cada s en sesiones:
    fecha = normalizar(s.fecha)
    si fecha es null: continuar                      // RF-2.7
    si fecha > hoyStr (comparación de strings AAAA-MM-DD): continuar // RF-2.5 (futura)
    si no setVentana.tiene(fecha): continuar          // fuera de 84 días
    si no isValidMinutes(s.minutos): continuar        // RF-2.6
    mapa[fecha] = (mapa[fecha] o 0) + s.minutos      // RF-2.2 (0 válido)
  devolver mapa
```

### 3.3 Nivel (RF-2.3)
```text
función getIntensityLevel(min):
  si min >= 120: 4
  si min >= 60: 3
  si min >= 30: 2
  si min >= 1: 1
  si no: 0
```

## 4) Cómo se pinta en la interfaz

1. **Estructura (HTML, RF-4.1, RF-1.5/1.6/1.7, RF-4.4):** nueva sección `section` con `h2` “Actividad reciente” entre el resumen y “Mis sesiones”. Dentro: fila de etiquetas de mes, zona principal con columna de etiquetas L/M/X/J/V/S/D + contenedor scrollable de la grilla, leyenda “Menos” [celdas 0-4] “Más”, y un `p`/`output` de detalle con `aria-live="polite"` (texto por defecto vacío o instrucción breve).
2. **Render (app.js, RF-4.2, RF-4.3):** función `renderHeatmap()`:
   - obtiene `sessions` desde estado ya cargado (no re-lee formato nuevo), `todayStr` = fecha local de hoy (misma utilidad local existente o equivalente).
   - llama `buildHeatmapModel(sessions, todayStr, 84)`.
   - construye la grilla: una columna por semana; dentro 7 filas (L-D). Por cada celda: si `null` -> hueco vacío no interactivo/no renderizado como día (espaciador); si día -> botón/celda con `class` de nivel `level-0..4`, `tabindex="0"`, `aria-label` con etiqueta accesible, `data-date`/`data-detail`.
   - renderiza etiquetas de mes sobre las columnas correspondientes.
   - se llama al inicializar y al final de guardar sesión (mismo punto donde se refrescan racha/lista). (RF-4.2, RF-4.3)
3. **Interacción detalle (RF-3.1..3.7, RF-5.4, RF-5.5):**
   - `pointerenter`/`mouseover` en celda día (puntero fino) -> muestra detalle (`textContent` = `detail`). `pointerleave`/`mouseout` -> oculta.
   - `focus` -> muestra detalle; `blur` -> oculta. (teclado)
   - `click`/`keydown` Enter/Espacio -> muestra detalle (y para táctil queda visible hasta que se active otra celda o se haga blur; comportamiento simple y determinista).
   - No se usa handler de arrastre propio; el scroll horizontal es nativo del contenedor (`overflow-x: auto`), por lo que el gesto de arrastre desplaza sin activar detalle (el detalle se activa por tap/click/focus, no por scroll). (RF-5.5)
4. **Accesibilidad (RF-5.3, RF-5.4):** cada celda es foco-teclable (`tabindex="0"`), rol/semántica de botón o elemento de grilla con nombre accesible (`aria-label="dd/mm/aa, 75 min"` / `"dd/mm/aa, sin estudio"`). El detalle visible también se refleja en región `aria-live="polite"`. El color no es la única señal (detalle + aria-label + leyenda).
5. **Responsive (RF-5.1, RF-5.2):** contenedor de grilla con `overflow-x: auto; max-width: 100%`; celdas de tamaño fijo pequeño pero legible; la página no desborda. A 375px se desplaza horizontalmente.

## 5) Decisiones técnicas justificadas (y alternativa descartada)

1. **Lógica en archivo separado (`heatmap-logic.js`) con exportación condicional para Node.** (Constitución 1,3,4)
   - *Por qué:* permite tests con `node --test` y mantiene lógica pura separada de DOM/localStorage, sin bundler ni ES modules.
   - *Alternativa descartada:* poner todo en `app.js` y testear con hacks de DOM. Se descarta porque `app.js` ejecuta código de DOM al cargar y no es importable limpio en Node; además mezcla responsabilidades.

2. **`hoy` como parámetro string `AAAA-MM-DD` en todas las funciones puras.** (Constitución 3,5)
   - *Por qué:* determinismo en tests y cumplimiento explícito de la constitución.
   - *Alternativa descartada:* usar `new Date()` dentro de la lógica. Se descarta por no determinismo y por riesgo de fecha local/UTC.

3. **Cálculo de fechas por partes locales (`getFullYear/getMonth/getDate` y constructor local), nunca ISO UTC.** (Constitución 5, RNF-5)
   - *Por qué:* evita el bug de desplazamiento de día.
   - *Alternativa descartada:* `toISOString()` / `new Date("AAAA-MM-DD")`. Descartada por desplazar el día en husos negativos.

4. **Modelo de datos precomputado (`buildHeatmapModel`) + render tonto.** (RNF-1, RF-4.2)
   - *Por qué:* la UI solo pinta; facilita tests y evita lógica duplicada.
   - *Alternativa descartada:* calcular nivel/formato directamente en el DOM durante el render. Descartada porque dispersa reglas y complica pruebas.

5. **Scroll horizontal nativo (`overflow-x:auto`) en vez de reflow complejo.** (RF-5.1, RF-5.5, RNF-1)
   - *Por qué:* simple, funciona en móvil, no rompe layout y no interfiere con gestos.
   - *Alternativa descartada:* comprimir celdas hasta caber en 375px o cambiar a layout vertical. Descartada: ilegible (84 días en 12–13 columnas) o cambia mucho la UX.

6. **Detalle por `hover/focus` + `click/tap` y texto `aria-live`, sin librería de tooltips.** (RF-3.*, RF-5.3, Constitución 1)
   - *Por qué:* cubre ratón, teclado y táctil con comportamiento simple y accesible.
   - *Alternativa descartada:* tooltip solo CSS `:hover` o dependencia externa. Descartada: no cubre teclado/táctil de forma fiable / viola simplicidad.

7. **No modificar formato de sesiones ni claves de localStorage.** (Constitución 5, RNF-8)
   - *Por qué:* los datos del usuario son sagrados.
   - *Alternativa descartada:* migrar/reescribir registros para normalizar minutos. Descartada: riesgo innecesario; se normaliza en lectura.

## 6) Estrategia de tests (`node --test`)

**Ubicación:** `tests/heatmap.test.js` (o `tests/*.test.js`). Ejecutar con `node --test`. Sin dependencias.

**Principio:** probar solo funciones puras de `heatmap-logic.js` pasando `hoy` fijo. No se testea DOM ni localStorage. (Constitución 3,4)

### Casos mínimos por RF (cobertura)

- **RF-1.1/1.3 ventana 84 días:** `getHeatmapWindowDays("2026-12-29", 84)` devuelve 84 fechas, la última es `2026-12-29`, la primera es 83 días antes; orden ascendente. (hoy fijo)
- **RF-1.2/1.4 agrupación semanas:** `buildHeatmapModel([], "2026-12-29", 84)` produce semanas con columnas Lun-Dom; solo hay celdas para los 84 días; huecos fuera de ventana son `null`; no hay días > hoy.
- **RF-1.4 borde de semana incompleta:** con `hoy` a mitad de semana, la última columna no contiene celdas después de hoy.
- **RF-2.1/2.2 suma:** varias sesiones mismo día => suma (20+15=35).
- **RF-2.3 niveles:** 0→0, 1→1, 29→1, 30→2, 59→2, 60→3, 119→3, 120→4, 600→4.
- **RF-2.4 día sin sesiones:** día en ventana sin registros => minutos 0, nivel 0.
- **RF-2.5 fecha futura:** sesión con fecha > hoy se ignora.
- **RF-2.6 minutos inválidos:** vacío, `null`, `undefined`, `"abc"`, `-1`, `1.5`, `NaN`, `Infinity` se ignoran; `0` es válido.
- **RF-2.7 fecha inválida:** `""`, `null`, `"2026-2-1"`, `"2026-02-30"`, `"no-fecha"`, formato no `AAAA-MM-DD` se ignoran.
- **RF-2.8 solo inválidos:** día con único registro de minutos inválidos => nivel 0.
- **RF-3.5/3.6/3.7 formato detalle:** `formatHeatmapDetail("2026-12-29", 75)` => `29/12/26 — 75 min`; minutos 0 => `29/12/26 — Sin estudio`; suma reflejada.
- **RF-1.6 apoyo (índice weekday):** `getWeekdayIndexMondayFirst` mapea Lun=0..Dom=6 (probado con fechas conocidas).
- **RF-1.7 etiquetas de mes:** `monthLabels` contiene entrada cuando cambia el mes en la ventana.
- **Caso sin sesiones:** modelo completo con 84 días, todos nivel 0.
- **Caso datos corruptos/entrada no array:** `buildHeatmapModel(null/"basura", hoy, 84)` no lanza; devuelve modelo seguro (o trata como vacío) según decisión de implementación (se fijará en código, pero el test lo fijará).

**Regla de ejecución (Constitución 4):** escribir/ajustar tests junto con la lógica; no dar por hecho el cambio con tests en rojo.

## 7) Trazabilidad RF → parte del plan

- **RF-1.1/1.3/1.4:** `getHeatmapWindowDays`, `buildHeatmapModel` + tests de ventana.
- **RF-1.2:** `buildHeatmapModel.weeks` (columnas Lun-Dom) + CSS grilla + tests.
- **RF-1.5:** sección/título en HTML.
- **RF-1.6:** etiquetas L-D en HTML + `getWeekdayIndexMondayFirst`.
- **RF-1.7:** `monthLabels` + render etiquetas mes.
- **RF-2.1/2.2:** `buildMinutesByDay`.
- **RF-2.3:** `getIntensityLevel`.
- **RF-2.4/2.8:** `buildMinutesByDay` + modelo por defecto 0.
- **RF-2.5/2.6/2.7:** filtros en `buildMinutesByDay`/validadores.
- **RF-3.1..3.4:** handlers DOM (hover/focus/click/teclado) en `app.js`.
- **RF-3.5..3.7:** `formatHeatmapDate/Minutes/Detail` + `buildHeatmapModel`.
- **RF-4.1:** posición de sección en HTML.
- **RF-4.2/4.3:** `renderHeatmap()` llamado en carga y tras guardar.
- **RF-4.4:** leyenda en HTML/CSS.
- **RF-5.1/5.2:** contenedor scrollable + estilos responsive.
- **RF-5.3/5.4:** `aria-label`, `tabindex`, `aria-live`, foco/teclado.
- **RF-5.5:** scroll nativo; sin captura de arrastre; activación explícita.

## 8) Riesgos / puntos a vigilar (para implementación)

- Reusar la convención de fecha local ya usada en el proyecto; no introducir `Date` UTC. (Constitución 5)
- `app.js` hoy no exporta funciones; extraer lógica nueva a `heatmap-logic.js` evita tocar lo que funciona. (Constitución/AGENTS: cambios pequeños)
- Confirmar antes de crear archivos nuevos (AGENTS). Este plan propone 2 archivos nuevos (`heatmap-logic.js`, `tests/heatmap.test.js`).
- No cambiar claves/formato de `localStorage`. (AGENTS/Constitución 5)
- Verificación manual tras implementar: abrir `index.html`, probar registro, consola, vista móvil 375px (AGENTS).

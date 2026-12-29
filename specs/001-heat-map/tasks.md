# Tareas — Spec 001: Mapa de calor de actividad

> Fuentes: `spec.md` y `plan.md`. Orden = orden de dependencia. Cada tarea ≤ 20–30 min.
> Regla de la constitución: no se pasa a la siguiente tarea con tests en rojo (`node --test`).

## Fase 0 — Preparación

- [x] **T01 · Confirmar archivos nuevos**
  Confirmar con el usuario la creación de `heatmap-logic.js` y `tests/heatmap.test.js` (AGENTS: preguntar antes de crear archivos).
  RF: — (requisito de proceso)
  Hecho cuando: el usuario ha aprobado los dos archivos nuevos por escrito.

- [x] **T02 · Esqueleto de lógica y test**
  Crear `heatmap-logic.js` vacío con exportación condicional para Node (sin módulos ES) y `tests/heatmap.test.js` con un test trivial que lo importe.
  RF: RNF-1, RNF-7
  Hecho cuando: `node --test` pasa en verde y `index.html` abierto con doble clic no muestra errores en consola.

## Fase 1 — Lógica pura (TDD: test primero, luego función)

- [x] **T03 · Validar fechas**
  Implementar `normalizeDateString` (formato `AAAA-MM-DD` y fecha real) con sus tests.
  RF: RF-2.7, RNF-5
  Hecho cuando: los tests aceptan `2026-12-29` y rechazan `""`, `null`, `2026-2-1`, `2026-02-30`, `no-fecha`, y pasan en verde.

- [x] **T04 · Validar minutos**
  Implementar `isValidMinutes` con sus tests.
  RF: RF-2.6
  Hecho cuando: los tests aceptan `0` y `45` y rechazan vacío, `null`, `undefined`, `"abc"`, `-1`, `1.5`, `NaN`, `Infinity`; todo en verde.

- [x] **T05 · Utilidades de fecha local**
  Implementar `addLocalDays` y `getWeekdayIndexMondayFirst` (cálculo por partes locales, sin `toISOString()` ni `new Date("AAAA-MM-DD")`).
  RF: RF-1.1, RF-1.2, RF-1.6, RNF-5
  Hecho cuando: hay tests verdes para cambio de mes/año (`2026-12-31` + 1 = `2027-01-01`), año bisiesto y lunes=0…domingo=6 con fechas conocidas; `grep` no encuentra `toISOString` en el archivo.

- [x] **T06 · Ventana de 84 días**
  Implementar `getHeatmapWindowDays(todayStr, 84)`.
  RF: RF-1.1, RF-1.3, RF-1.4
  Hecho cuando: los tests verdes comprueban 84 fechas ascendentes, la última es hoy, la primera es hoy − 83, y con hoy inválido devuelve `[]`.

- [x] **T07 · Nivel de intensidad**
  Implementar `getIntensityLevel` con sus tests.
  RF: RF-2.3
  Hecho cuando: los tests verdes cubren los bordes 0→0, 1→1, 29→1, 30→2, 59→2, 60→3, 119→3, 120→4, 600→4.

- [x] **T08 · Suma de minutos por día**
  Implementar `buildMinutesByDay(sessions, todayStr, windowSet)`.
  RF: RF-2.1, RF-2.2, RF-2.4, RF-2.5, RF-2.6, RF-2.7, RF-2.8
  Hecho cuando: los tests verdes comprueban que 20+15 da 35, que se ignoran las fechas futuras, las de fuera de ventana, las fechas inválidas y los minutos inválidos, que un día solo con inválidos no aparece (es 0) y que una entrada que no es array devuelve un mapa vacío sin lanzar.

- [x] **T09 · Formatos del detalle**
  Implementar `formatHeatmapDate`, `formatHeatmapMinutes`, `formatHeatmapDetail` y la etiqueta accesible.
  RF: RF-3.5, RF-3.6, RF-3.7, RF-5.3
  Hecho cuando: los tests verdes dan `29/12/26 — 75 min`, `29/12/26 — Sin estudio` y las etiquetas `29/12/26, 75 min` y `29/12/26, sin estudio`.

- [x] **T10 · Modelo del mapa: días y semanas**
  Implementar `buildHeatmapModel` → `days` (84) y `weeks` (columnas L–D, huecos `null`).
  RF: RF-1.1, RF-1.2, RF-1.3, RF-1.4, RF-2.4
  Hecho cuando: los tests verdes comprueban que sin sesiones salen 84 días de nivel 0; que con hoy a mitad de semana la última columna no tiene celdas después de hoy; que la primera columna tiene `null` antes del primer día; que hay 12 o 13 columnas; y que ninguna celda es posterior a hoy.

- [x] **T11 · Modelo del mapa: etiquetas de mes**
  Añadir `monthLabels` al modelo (abreviaturas en español).
  RF: RF-1.7
  Hecho cuando: un test verde con hoy `2026-12-29` devuelve etiquetas para cada mes que aparece en la ventana (oct, nov, dic) en el índice de columna correcto.

- [x] **T12 · Robustez ante datos corruptos**
  Asegurar que `buildHeatmapModel(null | "basura" | [objetos raros], hoy)` no lanza y devuelve 84 días de nivel 0.
  RF: RF-2.6, RF-2.7, RNF-8 (caso límite de datos corruptos)
  Hecho cuando: el test verde lo cubre y la suite completa de `node --test` está en verde.

## Fase 2 — Interfaz

- [x] **T13 · Estructura HTML de la sección**
  Añadir en `index.html` la sección “Actividad reciente” entre el resumen y “Mis sesiones”: título, fila de meses, etiquetas L–D, contenedor de grilla, leyenda (Menos → Más) y zona de detalle `aria-live="polite"`. Cargar `heatmap-logic.js` antes de `app.js`.
  RF: RF-1.5, RF-1.6, RF-4.1, RF-4.4, RF-5.3
  Hecho cuando: con DevTools la sección aparece en la posición correcta con título, L–D y leyenda, y la consola está limpia.

- [x] **T14 · Estilos base de la grilla**
  Añadir en `styles.css` la grilla (7 filas × columnas), el tamaño de celda, los colores de nivel 0–4 para tema claro y oscuro, y la leyenda.
  RF: RF-1.2, RF-2.3, RF-4.4, RNF-3
  Hecho cuando: con celdas de prueba los 5 niveles se distinguen en tema claro y en tema oscuro (capturas con DevTools).

- [x] **T15 · Render del mapa**
  En `app.js`, crear `renderHeatmap()`: lee las sesiones ya cargadas, obtiene hoy en fecha local, llama a `buildHeatmapModel` y pinta las celdas (los `null` no se renderizan como día), con clases de nivel, `aria-label` y las etiquetas de mes.
  RF: RF-1.1–RF-1.4, RF-1.7, RF-2.*, RF-5.3
  Hecho cuando: con DevTools, tras registrar sesiones de hoy, ayer y anteayer, esas 3 celdas tienen el nivel esperado, hay 84 celdas de día, ninguna es posterior a hoy y la consola está limpia.

- [x] **T16 · Refresco al cargar y al guardar**
  Llamar a `renderHeatmap()` al iniciar la app y tras guardar una sesión.
  RF: RF-4.2, RF-4.3
  Hecho cuando: con DevTools, al guardar una sesión de 30 min hoy la celda pasa a nivel 2 sin recargar, y tras recargar sigue igual.

- [x] **T17 · Detalle por puntero**
  Mostrar el detalle al pasar el puntero por una celda y ocultarlo al salir.
  RF: RF-3.1, RF-3.2, RF-3.5, RF-3.6, RF-3.7
  Hecho cuando: con DevTools (hover) se ve `dd/mm/aa — N min` o `— Sin estudio` y desaparece al salir.

- [x] **T18 · Detalle por teclado y toque**
  Celdas enfocables (`tabindex="0"`); `focus`, Enter, Espacio y click/tap muestran el detalle; `blur` lo oculta. Sin capturar el arrastre.
  RF: RF-3.3, RF-3.4, RF-5.4, RF-5.5
  Hecho cuando: con DevTools se puede recorrer con Tab y el detalle se actualiza; Enter y click lo muestran; el foco es visible.

- [x] **T19 · Responsive y scroll horizontal**
  Contenedor con `overflow-x: auto`; la página no desborda en 375 px.
  RF: RF-5.1, RF-5.2, RF-5.5
  Hecho cuando: con DevTools a 375 px el mapa se desplaza horizontalmente, `document.documentElement.scrollWidth` ≤ 375 y hay captura móvil guardada.
  Nota: el mapa mide 242–306 px y cabe entero incluso con el ancho mínimo de Chrome (295 px), así que el desplazamiento no llega a activarse; `overflow-x: auto` está puesto por si hiciera falta.

## Fase 3 — Cierre

- [x] **T20 · Verificación final contra la spec**
  Repasar los criterios de finalización de `spec.md` con DevTools (tema claro y oscuro, consola, móvil 375 px, datos antiguos intactos en `diarioEstudioSesiones`) y ejecutar `node --test`.
  RF: todos (RF-1 a RF-5, RNF-1 a RNF-8)
  Hecho cuando: todos los checkboxes de “Criterios de finalización” están marcados, `node --test` está en verde, la consola no tiene errores y el formato de los datos guardados no ha cambiado.

- [x] **T21 · Actualizar memoria**
  Actualizar `MEMORY.md` (estado, decisiones y errores a evitar).
  RF: — (requisito de proceso de AGENTS)
  Hecho cuando: `MEMORY.md` refleja que el mapa de calor está implementado y sigue por debajo de ~50 líneas.

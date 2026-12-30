# Plan — Spec 003 Pestañas
Estado: aprobado

Spec de referencia: `specs/003-tabs/spec.md` (aprobada).

## Restricciones (constitución y AGENTS.md)
- HTML, CSS y JS puros; sin dependencias, sin build, sin módulos ES; funciona con `file://` (los scripts nuevos se cargan con `<script>` clásico).
- No se toca nada de localStorage (RNF-2): ni claves nuevas ni la última pestaña (RF-1.4).
- La lógica pura va separada del DOM y se prueba con `node --test`.
- Código en inglés; textos de la interfaz en español.

## ⚠️ Archivos nuevos (hay que preguntar al usuario antes de crearlos)
- `tabs-logic.js`: lógica pura de navegación por teclado.
- `tests/tabs.test.js`: sus pruebas.
Alternativa si el usuario no quiere archivos nuevos: meter la función en `skills-logic.js` y sus pruebas en `tests/skills.test.js`. No la recomiendo porque mezcla dos specs.
Autorizado por el usuario: se crean tabs-logic.js y tests/tabs.test.js

## Archivos y responsabilidades
| Archivo | Cambio | RF |
|---|---|---|
| `tabs-logic.js` (nuevo) | `TabsLogic.getNextTabIndex`. Global en el navegador + `module.exports` condicional (mismo patrón que `heatmap-logic.js`). | RF-5.3, RF-5.4 |
| `tests/tabs.test.js` (nuevo) | Pruebas de `getNextTabIndex`. | RF-5.3, RF-5.4 |
| `index.html` | Encabezado compacto (sin `.etiqueta` ni `.subtitulo`); barra `role="tablist"` con 4 `<button role="tab">`; 4 `<div role="tabpanel">` que envuelven las secciones actuales sin cambiarlas; botón de tema con icono + texto; `<script src="tabs-logic.js">` antes de `app.js`. | RF-1.1, RF-1.3, RF-4.1–4.3, RF-5.1, RF-6.2 |
| `styles.css` | Barra sticky, pestaña activa con subrayado, foco visible, 44 × 44 px, una fila desde 320 px, `[hidden]` siempre oculto, encabezado en una línea, botón de tema solo icono en ≤ 600 px, `min-width: 0` en la tarjeta del mapa (y en su panel si también es hijo de una rejilla o un flex) para que solo se desplace `.mapa-scroll`. | RF-2.2, RF-4.1, RF-4.3, RF-4.4, RF-5.6, RF-6.1, RF-6.3 |
| `app.js` | `activateTab`, teclado de la barra, radar sin tamaño 0, scroll del mapa, icono del tema. | RF-1.2, RF-2.1, RF-2.4–2.8, RF-4.3, RF-5.2–5.5, RF-5.7 |

## Función pura
`TabsLogic.getNextTabIndex(currentIndex, key, tabCount)` → índice de la pestaña a activar, o `-1` si la tecla no es de navegación.
- No trabaja con fechas, así que no necesita el parámetro "hoy" (la constitución lo exige solo para cálculos con fechas).

```
si tabCount < 1 o currentIndex fuera de 0..tabCount-1 → -1
según key:
  "ArrowRight" → (currentIndex + 1) % tabCount
  "ArrowLeft"  → (currentIndex - 1 + tabCount) % tabCount
  "Home"       → 0
  "End"        → tabCount - 1
  otra         → -1
```
Enter y Espacio no pasan por aquí: la pestaña es un `<button>`, y el navegador ya lanza `click` con esas teclas (RF-5.5).

## Interfaz (app.js)
- **Estado en memoria:** `activeTabIndex` (empieza en 0 = «Hoy») y `heatmapScroll = { left, viewportWidth }`. Nada se guarda en localStorage.
- **`activateTab(index)`:**
  1. Si `index === activeTabIndex`, no hace nada (RF-2.1, caso límite).
  2. Si se sale de «Progreso», guarda `scrollLeft` de `.mapa-scroll` y `window.innerWidth` (RF-2.6).
  3. Para cada pestaña: `aria-selected`, `tabindex` (0 en la activa, -1 en el resto) y `hidden` en su panel (RF-1.2, RF-5.2, RF-5.7).
  4. Si entra en «Progreso», llama a `mostrarHabilidades()` ya con el panel visible (RF-2.4), y después restaura el scroll del mapa: el guardado si el ancho no cambió, 0 si cambió o es la primera vez (RF-2.6).
  5. Llama a `window.scrollTo(0, 0)` y a `focus()` en la pestaña activada (RF-2.7).
- **Clic** en una pestaña → `activateTab(i)`. El mismo `click` cubre Enter y Espacio (RF-5.5).
- **`keydown`** en la barra → `TabsLogic.getNextTabIndex`; si devuelve ≥ 0, `preventDefault()` y `activateTab` (RF-5.3, RF-5.4).
- **Radar:** en `dibujarRadar`, si el ancho medido es 0 (panel oculto), sale sin tocar el canvas. Así el `resize`, guardar una sesión o tocar asignaturas con «Progreso» oculto nunca lo dejan a 0, y el paso 4 lo dibuja bien al abrir (RF-2.5). `cambiarTema` ya llama a `mostrarHabilidades()`, así que con «Progreso» visible se redibuja al momento (RF-2.8); solo hay que comprobarlo.
- **Botón de tema:** `aplicarTema` pone el icono (🌙 claro / ☀️ oscuro) en un `<span aria-hidden="true">` y el texto actual en otro `<span>`. Mantiene `aria-pressed` (RF-4.3).
- **RF-2.3, RF-3.1–3.3:** cambiar de pestaña solo oculta y muestra paneles; no rehace ningún formulario. `quitarAsignatura` ya limpia la selección y no toca el resto. No hace falta código nuevo: se verifica.

## Decisiones (con la alternativa descartada)
1. **Ocultar con el atributo `hidden`** en el panel. Así no se ve, no se lee, sale del orden de Tab y sus `aria-live` no se anuncian, todo a la vez (RF-1.2, RF-5.7). Se añade `[hidden] { display: none !important; }` para que ningún `display` de clase lo anule. *Descartado:* la clase `.oculto` sola, porque no expresa el estado y es fácil que una regla posterior la pise.
2. **Las pestañas son `<button>`** con `tabindex` móvil (roving tabindex). *Descartado:* enlaces `<a href="#...">`, porque cambian la URL y saltan con el ancla.
3. **Activación automática** con las flechas, como pide la spec. *Descartado:* la activación manual (flecha + Enter).
4. **Radar: no dibujar si el ancho es 0 y redibujar al abrir «Progreso».** *Descartado:* medir con el panel mostrado de forma temporal (parpadeo y más código), y quitar el listener de `resize`.
5. **Scroll del mapa guardado en memoria** al salir de «Progreso», porque `display:none` lo pone a 0. *Descartado:* guardarlo en localStorage (RNF-2, RF-1.4).
6. **Botón de tema en móvil solo con CSS:** en ≤ 600 px el texto variable se oculta y se muestra un `<span class="sr-only">Modo oscuro</span>` fijo, así que el nombre accesible es siempre «Modo oscuro» con `aria-pressed`. En > 600 px es al revés. *Descartado:* cambiar `aria-label` con `matchMedia` en JS (más código y listeners).
7. **Las secciones se envuelven en paneles sin cambiarlas**, y `.rejilla-principal` queda dentro de «Hoy» (RF-6.2, RNF-3). *Descartado:* reescribir la maqueta.
8. **Ajuste aprobado por el usuario durante T7 — radar: reajustar si cambia el ancho.** Al crecer el canvas puede aparecer la barra de scroll clásica (ventana de escritorio estrecha) y estrechar el contenedor (251 → 242 px a 320 px). Tras dar tamaño al canvas, `dibujarRadar` vuelve a medir el contenedor y, si el ancho cambió, ajusta el canvas al nuevo una sola vez, sin volver a encogerlo, para evitar bucles. *Descartado:* `scrollbar-gutter: stable` (decisión del usuario) y `ResizeObserver` (más código y riesgo de bucles).
9. **Ajuste aprobado por el usuario tras T8 — mapa desplazable sin ensanchar la página (RF-6.3).** La tarjeta del mapa es hija de una rejilla y, sin `min-width: 0`, crece con su contenido y ensancha la página (fallo anterior a la spec 003, hasta 435 px). Se le pone `min-width: 0` (y también a su panel si hace falta) para que el desplazamiento lo haga `.mapa-scroll`, que ya tiene `overflow-x`. Solo CSS; no se toca el mapa. *Descartado:* `overflow-x: hidden` en `body`/`html`, porque esconde el fallo sin arreglarlo, corta contenido y puede romper la barra sticky (RF-4.4); y un ancho fijo en el mapa, porque no se adapta a cada pantalla.

## Estrategia de tests
- `node --test` sin paquetes. Nuevo `tests/tabs.test.js` con `require("../tabs-logic.js")`:
  - ArrowRight y ArrowLeft en medio; vuelta en los extremos (3 → 0 y 0 → 3 con 4 pestañas).
  - Home → 0 y End → 3 desde cualquier índice.
  - Teclas ajenas ("Enter", " ", "a", "Tab") → -1.
  - Entradas inválidas (tabCount 0, índice negativo o ≥ tabCount) → -1.
- Los 60 tests actuales (`heatmap`, `skills`) siguen en verde.
- La interfaz se verifica a mano con Chrome DevTools (MCP): consola, 320 / 375 / 600 / 780 px, teclado y árbol de accesibilidad. Antes se hace copia de `diarioEstudioSesiones` en una clave temporal y al acabar se restaura.

## Cobertura de RF
RF-1.1–1.4 → T3, T5 · RF-2.1, 2.7 → T5 · RF-2.2 → T4 · RF-2.3 → T11 · RF-2.4, 2.5, 2.8 → T7 · RF-2.6 → T8, T9 · RF-3.1–3.3 → T11 · RF-4.1, 4.2 → T3, T4 · RF-4.3 → T10 · RF-4.4 → T4 · RF-5.1 → T3 · RF-5.2, 5.7 → T5 · RF-5.3, 5.4 → T1, T2, T6 · RF-5.5 → T6 · RF-5.6 → T4 · RF-6.1 → T4 · RF-6.2 → T3, T4 · RF-6.3 → T9, T11 · RNF-1–4 → todas, T11.

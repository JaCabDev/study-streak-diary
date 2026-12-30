# Tareas — Spec 003 Pestañas
Spec: `specs/003-tabs/spec.md` · Plan: `specs/003-tabs/plan.md`

Leyenda: 🖥️ = verificar con Chrome DevTools (MCP): abrir `index.html`, probar, consola sin errores. 📱 = además vista móvil a **320 px** (y 375 px).
Antes de cualquier 🖥️: copiar `diarioEstudioSesiones` a una clave temporal y restaurarla al acabar.
Una tarea cada vez; `node --test` en verde antes de marcarla; actualizar `MEMORY.md` al terminar cada una.

- [x] **T1. Tests en rojo de la navegación por teclado.** RF-5.3, RF-5.4
  - ✅ Archivos nuevos autorizados por el usuario
  - Crear `tabs-logic.js` con `TabsLogic.getNextTabIndex` vacía (devuelve `-1`), global + `module.exports` condicional, y `tests/tabs.test.js` con los casos del plan (flechas, vuelta en extremos, Inicio/Fin, teclas ajenas, entradas inválidas).
  - Hecho cuando: `node --test` muestra los tests nuevos en **rojo** y los 60 existentes en verde.

- [x] **T2. Implementar `getNextTabIndex`.** RF-5.3, RF-5.4
  - Implementar el pseudocódigo del plan y añadir `<script src="tabs-logic.js"></script>` antes de `app.js` en `index.html`.
  - Hecho cuando: `node --test` todo en verde y, abriendo `index.html` con `file://`, `typeof TabsLogic === "object"` en la consola, sin errores.

- [x] **T3. Estructura HTML: encabezado compacto, barra y paneles.** RF-1.1, RF-1.3, RF-4.1, RF-4.2, RF-5.1, RF-6.2 🖥️
  - Quitar «Tu espacio de aprendizaje» y el subtítulo; título + botón de tema en el encabezado.
  - Debajo, `role="tablist"` con 4 `<button role="tab">` (Hoy, Progreso, Asignaturas, Historial) con `id`, `aria-controls`, `aria-selected` y `tabindex` (Hoy: `true`/`0`; resto: `false`/`-1`).
  - 4 `<div role="tabpanel" aria-labelledby>` que envuelven las secciones sin cambiarlas (Hoy contiene `.rejilla-principal`); todos salvo Hoy con `hidden`.
  - Hecho cuando: al cargar solo se ve «Hoy»; el árbol de accesibilidad de DevTools muestra tablist/tab/tabpanel con nombres correctos; los paneles de RF-1.1 contienen sus secciones.

- [x] **T4. Estilos de la barra y del encabezado.** RF-2.2, RF-4.1, RF-4.4, RF-5.6, RF-6.1, RF-6.2 🖥️📱
  - `[hidden] { display: none !important; }`; barra `position: sticky; top: 0` con fondo opaco; pestaña activa con subrayado o borde (no solo color); `:focus-visible` claro; cada pestaña ≥ 44 × 44 px; las 4 en una fila (`flex: 1`); encabezado en una línea. Comprobar en modo claro y oscuro.
  - Hecho cuando: a 320 px el encabezado ocupa una línea, las 4 pestañas caben en una fila sin scroll horizontal de la página (`document.documentElement.scrollWidth <= innerWidth`) y cada una mide ≥ 44 × 44 px; la barra se queda arriba al desplazar; a 780 px «Hoy» sigue en dos columnas.

- [x] **T5. Cambiar de pestaña con clic o toque.** RF-1.2, RF-1.4, RF-2.1, RF-2.7, RF-5.2, RF-5.7 🖥️📱
  - `activateTab(index)` en `app.js` (pasos 1, 3 y 5 del plan) y un listener `click` en cada pestaña.
  - Hecho cuando: cada clic muestra solo su panel; pulsar la activa no hace nada; la página vuelve arriba y el foco queda en la pestaña; Tab entra en la barra una sola vez y luego va al panel visible; recargar vuelve a «Hoy»; localStorage no tiene claves nuevas; un mensaje aria-live de un panel oculto no aparece en el árbol de accesibilidad.

- [x] **T6. Teclado en la barra.** RF-5.3, RF-5.4, RF-5.5 🖥️
  - `keydown` en el tablist → `TabsLogic.getNextTabIndex` → `activateTab` con `preventDefault()`.
  - Hecho cuando: ←/→ activan al momento la anterior/siguiente y dan la vuelta (Historial → Hoy y Hoy → Historial); Inicio/Fin van a Hoy/Historial; Enter y Espacio activan la pestaña con el foco; en todos los casos la página vuelve arriba.

- [x] **T7. Radar al abrir «Progreso» y al cambiar el tema.** RF-2.4, RF-2.5, RF-2.8 🖥️📱
  - `dibujarRadar` sale sin tocar el canvas si el ancho medido es 0; `activateTab` llama a `mostrarHabilidades()` al entrar en «Progreso».
  - Hecho cuando: el canvas mide `min(ancho del contenedor, 320)` px al abrir «Progreso», también tras cambiar el tamaño de la ventana (de 320 a 1024 px), guardar una sesión o tocar asignaturas con la pestaña oculta (nunca 0); cambiar el tema estando en «Progreso» recolorea el radar al momento.

- [x] **T8. Desplazamiento horizontal del mapa.** RF-2.6 🖥️📱
  - Guardar `scrollLeft` y `innerWidth` al salir de «Progreso»; al volver, restaurar o poner 0 según el plan.
  - Hecho cuando: a 320 px, la primera vez el mapa está a la izquierda; si se desplaza, se cambia de pestaña y se vuelve, conserva la posición; si cambia el ancho de la ventana estando fuera, vuelve a la izquierda; si solo cambia el alto, conserva la posición.

- [x] **T9. Mapa desplazable sin ensanchar la página.** RF-6.3, RF-2.6 🖥️📱
  - `min-width: 0` en la tarjeta del mapa (y en su panel «Progreso» si también es hijo de una rejilla o un flex), según la decisión 9 del plan. Solo CSS.
  - Hecho cuando: con datos que hagan el mapa más ancho que su espacio, en «Progreso» a 320, 375, 600 y 780 px se cumple `document.documentElement.scrollWidth <= innerWidth` (la página no se desplaza en horizontal) y, donde el mapa no cabe, `.mapa-scroll` tiene `scrollWidth > clientWidth` y se puede desplazar; la barra sigue fija arriba; se repite con datos reales la comprobación de T8 (RF-2.6) y conserva o reinicia el desplazamiento según el caso; consola sin errores.

- [x] **T10. Botón de tema en el móvil.** RF-4.3 🖥️📱
  - Icono 🌙/☀️ (`aria-hidden`) + texto actual + `<span class="sr-only">Modo oscuro</span>`; CSS en ≤ 600 px: solo icono y nombre fijo; en > 600 px, el texto actual. `aria-pressed` se mantiene.
  - Hecho cuando: a 320 px se ve solo 🌙 (claro) o ☀️ (oscuro), con nombre accesible «Modo oscuro» y estado pulsado = oscuro en el árbol de accesibilidad; a 601 px o más se ve el texto de siempre; el tema se sigue guardando y cargando igual.

- [x] **T11. Regresión completa y cierre.** RF-2.3, RF-3.1, RF-3.2, RF-3.3, RF-6.3, RNF-1–4 🖥️📱
  - Rellenar fecha, asignatura (botón y «Otros»), minutos, nueva asignatura y dificultad, provocar un mensaje de cada formulario y abrir el detalle del mapa; cambiar de pestaña y volver.
  - Hecho cuando: todo se conserva tal cual; guardar una sesión se ve en «Progreso» e «Historial» sin salir de «Hoy»; una fecha futura muestra el error en «Hoy»; añadir/quitar asignaturas y cambiar dificultad o grupo se refleja en todas las pestañas; quitar la asignatura seleccionada deja el formulario sin asignatura y el resto intacto; sin datos se ven los mensajes de vacío; a 320, 375, 600 y 780 px, en las cuatro pestañas, `document.documentElement.scrollWidth <= innerWidth` y, si el mapa no cabe, solo se desplaza él (RF-6.3); consola sin errores en esos anchos; `node --test` en verde; abre con doble clic; `MEMORY.md` actualizado y spec marcada como «implementada» con el visto bueno del usuario.

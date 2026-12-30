# Tareas — Spec 004 Lógica de rachas con tests
Spec: `specs/004-streak-logic/spec.md` · Plan: `specs/004-streak-logic/plan.md`

Leyenda: 🖥️ = verificar con Chrome DevTools (MCP): abrir `index.html`, comprobar los números, consola sin errores. 📱 = además vista móvil a **320 px**.
Antes de cualquier 🖥️: copiar `diarioEstudioSesiones` y `diarioEstudioConfiguracion` a claves temporales y restaurarlas al acabar.
Una tarea cada vez: tests en rojo → código → `node --test` en verde → marcar y actualizar `MEMORY.md`.

- [x] **T1. Línea base visible ANTES del cambio.** RF-6.1 🖥️📱
  - Con el código actual, cargar en localStorage unos datos fijos SOLO válidos: unas 15 sesiones de los últimos 40 días, todas con minutos ≥ 1, con una racha que termine hoy, otra racha más larga en el pasado, dos sesiones el mismo día, sesiones en esta semana y en el mes anterior, y al menos 3 grupos con distintas dificultades. Las fechas se calculan relativas a hoy con un fragmento de consola que se pega aquí.
  - Anotar aquí la fecha del día y los números de racha actual, mejor racha, esta semana, este mes y, por grupo y asignatura, la XP mostrada y el nivel.
  - Hecho cuando: el fragmento de datos y la tabla de números están escritos en esta tarea; consola sin errores, también a 320 px. **T7 se hace el mismo día**; si no es posible, se repite T1 con el commit anterior ese mismo día.
  - **Resultado (2026-12-30, código anterior a la spec 004).** Tomado en un contexto aislado de Chrome (`isolatedContext`), sin tocar los datos reales. Pegar en la consola y recargar:

    ```js
    (() => {
      const pad = n => String(n).padStart(2, "0");
      const dia = off => { const t = new Date(); const d = new Date(t.getFullYear(), t.getMonth(), t.getDate() - off); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
      const config = { asignaturas: ["Programación", "Bases de datos", "Sistemas informáticos", "Inglés", "Entornos de desarrollo"], detalles: {
        "Programación": { dificultad: "dificil", grupo: "Desarrollo" },
        "Entornos de desarrollo": { dificultad: "media", grupo: "Desarrollo" },
        "Bases de datos": { dificultad: "media", grupo: "Sistemas y datos" },
        "Sistemas informáticos": { dificultad: "facil", grupo: "Sistemas y datos" },
        "Inglés": { dificultad: "facil", grupo: "Idiomas" } } };
      const datos = [ // [días atrás, asignatura, minutos]
        [0, "Programación", 45], [1, "Bases de datos", 30], [1, "Inglés", 20], [2, "Programación", 60], [3, "Sistemas informáticos", 25],
        [8, "Entornos de desarrollo", 40], [12, "Inglés", 15],
        [20, "Programación", 50], [21, "Bases de datos", 35], [22, "Inglés", 30], [23, "Programación", 90], [24, "Entornos de desarrollo", 20], [25, "Sistemas informáticos", 45],
        [30, "Bases de datos", 25], [33, "Programación", 60], [38, "Inglés", 30] ];
      const sesiones = datos.map((x, i) => ({ id: 5000 + i, fecha: dia(x[0]), tema: x[1], minutos: x[2], dificultad: config.detalles[x[1]].dificultad }));
      localStorage.setItem("diarioEstudioSesiones", JSON.stringify(sesiones));
      localStorage.setItem("diarioEstudioConfiguracion", JSON.stringify(config));
    })();
    ```

    | Dato (hoy = 2026-12-30) | Valor |
    |---|---|
    | Racha actual | 4 |
    | Mejor racha | 6 |
    | Esta semana | 155 minutos |
    | Este mes | 12 días |
    | Grupo Desarrollo | Nivel 10 · 898 XP · faltan 77 XP |
    | 🔴 Programación | Nivel 9 · 796 XP · faltan 14 XP |
    | 🟡 Entornos de desarrollo | Nivel 3 · 102 XP · faltan 33 XP |
    | Grupo Sistemas y datos | Nivel 5 · 255 XP · faltan 45 XP |
    | 🟡 Bases de datos | Nivel 4 · 178 XP · faltan 32 XP |
    | 🟢 Sistemas informáticos | Nivel 3 · 77 XP · faltan 58 XP |
    | Grupo Idiomas | Nivel 3 · 117 XP · faltan 18 XP |
    | 🟢 Inglés | Nivel 3 · 117 XP · faltan 18 XP |

    Mismos números a 1024 px y a 320 px; a 320 px la página no tiene scroll horizontal; consola sin errores (solo el aviso conocido de campos sin `id`/`name`).

- [x] **T2. Esqueleto, zona horaria y regla de sesión válida.** RF-5.1, RF-6.2, RF-7.2, RF-1.2, RF-1.3, RNF-5, RNF-6
  - Crear `tests/streak.test.js` con `process.env.TZ = "Europe/Madrid"` en la primera línea, la prueba de desfase (-60 en enero, -120 en julio) y las pruebas de `isValidStudySession` con cada fila de RF-6.2. Crear `streak-logic.js` (global + `module.exports`, `HeatmapLogic` por global o `require`) con `isValidStudySession` devolviendo siempre `false`.
  - Ver los tests en **rojo**, implementar según el plan y verlos en verde.
  - Hecho cuando: `node --test` todo en verde (65 anteriores + nuevos); la prueba de desfase pasa en este equipo; no hay `toISOString` ni `new Date("…")` en `streak-logic.js`.

- [x] **T3. Lógica común, racha actual y mejor racha.** RF-2.1–2.4, RF-3.1, RF-3.2, RF-5.2, RF-7.1
  - Tests en rojo de `getStreakByDay`, `getCurrentStreak` y `getBestStreak`: cambio de mes y de año, cambio de hora (27–31 mar y 23–27 oct de 2026), dos sesiones el mismo día, hoy sin sesión pero ayer sí, ni hoy ni ayer, futuras, varios tramos, sin sesiones, no array y sesiones no válidas de RF-6.2 mezcladas.
  - Implementar según el plan (la racha actual y la mejor salen de `getStreakByDay`).
  - Hecho cuando: `node --test` todo en verde.

- [x] **T4. Semana y mes.** RF-4.1, RF-4.2, RF-6.2, RF-7.1
  - Tests en rojo de `getWeekMinutes` (hoy lunes, hoy domingo, semana que cruza mes, futuras, filas de RF-6.2 que no suman y «30» que suma 30) y de `getMonthStudyDays` (hoy día 1, mes anterior, mismo día = 1, futuras, filas de RF-6.2).
  - Implementar según el plan.
  - Hecho cuando: `node --test` todo en verde.

- [x] **T5. La XP usa la regla y la lógica común.** RF-5.1, RF-5.3, RF-5.4, RNF-3
  - En `tests/skills.test.js` cambiar SOLO el test de la línea 18: título «isValidSession: fecha real no futura y minutos enteros >= 1» y línea 20 (`session("2026-12-01", 0)`) esperando `false`. Añadir el test nuevo: válidas el 28 y el 30 y solo una de 0 min el 29 → racha del 30 = 1. Ver ambos en **rojo**.
  - En `skills-logic.js`: cargar `StreakLogic`; `isValidSession` delega en `isValidStudySession`; `buildStreakByDay` mantiene la firma, filtra con `isValidSession` y delega en `getStreakByDay`.
  - Hecho cuando: `node --test` todo en verde; con `git diff tests/` se ve que solo cambian las líneas 18 y 20 y el test nuevo; `tests/heatmap.test.js` está intacto.

- [x] **T6. La interfaz usa `StreakLogic`.** RF-1.1, RF-1.3, RNF-6 🖥️
  - `index.html`: `streak-logic.js` entre `heatmap-logic.js` y `skills-logic.js`. `app.js`: `mostrarRacha`, `mostrarMinutosSemana` y `mostrarDiasEsteMes` llaman a `StreakLogic.*(sesiones, obtenerFechaLocal())`; borrar las cuatro funciones antiguas (`app.js:278-454`) y `sumarDias` solo si ya no se usa.
  - Hecho cuando: abriendo `index.html` con doble clic no hay errores en consola, `typeof StreakLogic === "object"`, en `app.js` no queda ningún cálculo de racha, semana ni mes, y `node --test` está en verde.

- [x] **T7. Historial robusto.** RF-8.1–8.4 🖥️
  - Tests en **rojo** en `tests/streak.test.js` de `getHistorySessions` (null, texto, fecha numérica, fechas no válidas, 0 min, futura, orden y empates por id, no array).
  - Implementar en `streak-logic.js`; `mostrarSesiones` usa la función nueva y el contador cuenta solo las mostradas; borrar `ordenarSesiones`.
  - Hecho cuando: `node --test` todo en verde; en DevTools, con una sesión `null`, una de tipo texto y una con fecha numérica en la copia temporal, la consola no muestra errores, el historial oculta las no válidas, el contador coincide con la lista, la llama se anima y el radar se redibuja al cambiar el ancho.

- [x] **T8. Regresión, comparación con la línea base y cierre.** RF-6.1, RF-6.2, RF-8, RNF-1–4 🖥️📱
  - El mismo día que T1, cargar los mismos datos y comparar uno a uno con la tabla de T1: racha, mejor racha, semana, mes, XP y nivel de cada grupo y asignatura.
  - Añadir a mano (en la copia temporal) una sesión de cada fila no válida de RF-6.2 y comprobar que no cambian los números; un día con solo una sesión de 0 min no cuenta para la racha ni para el mes, y en el mapa se ve «Sin estudio».
  - Registrar una sesión desde la interfaz y comprobar que todo se actualiza. Pestañas, tema y mapa siguen funcionando.
  - Además: con cada entrada de RF-6.2 guardada, el historial se ve según RF-8 y la consola sigue sin errores a 320, 375 y 780 px.
  - Hecho cuando: todos los números coinciden con T1; consola sin errores a 320, 375 y 780 px; `node --test` en verde; localStorage restaurado; `MEMORY.md` actualizado (spec 004, `streak-logic.js`, la regla de minutos ≥ 1 solo para rachas y XP con el mapa en ≥ 0, y la TZ en las pruebas); spec marcada como «implementada» con el visto bueno del usuario; criterio de RF-8 cumplido.

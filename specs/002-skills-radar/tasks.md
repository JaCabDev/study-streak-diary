# Tareas — Spec 002: Radar de habilidades
Fuentes: `spec.md` (aprobada) y `plan.md` (aprobado). Orden = orden de dependencia. Máximo 20–30 min por tarea.
Implementación: una sola tarea cada vez → tests primero (en rojo) → código → `node --test` en verde → marcar la tarea → parar.
Las comprobaciones con Chrome DevTools se hacen en un contexto aislado, sin tocar los datos reales.

La spec se entrega en dos partes (aprobado) para no pasar de 10 tareas por bloque.

## Parte A — Dificultad, XP y niveles

- [x] **T1. Conservar `detalles` al cargar y guardar la configuración.** RNF-5, RF-2.5
  - Hecho cuando: en DevTools, con una configuración que tiene `detalles`, al añadir y quitar una asignatura `detalles` se conserva (sin las entradas de asignaturas quitadas) y una configuración antigua (solo `asignaturas`) sigue funcionando igual.

- [x] **T2. Esqueleto de `skills-logic.js` y `tests/skills.test.js`, cargado en la página.** RNF-1, RNF-3
  - Hecho cuando: `node --test` pasa (tests de 001 + test de carga de `SkillsLogic`) y en DevTools `typeof SkillsLogic === "object"` con la consola limpia.

- [x] **T3. Racha de ese día y su multiplicador** (`isValidSession`, `buildStreakByDay`, `getStreakMultiplier`). RF-3.5, RF-3.7
  - Hecho cuando: hay tests en verde para días seguidos 1/2/3, hueco que reinicia, varias sesiones el mismo día, asignaturas distintas que cuentan juntas, sesiones futuras e inválidas ignoradas, cruce de año, y multiplicadores 1 → 1,1 / 5 → 1,5 / 10 → 2 / 30 → 2.

- [x] **T4. Dificultad y XP de una sesión** (`normalizeDifficulty`, `getDifficultyMultiplier`, `getSessionXp`). RF-1.3, RF-3.1–3.4, RF-3.6
  - Hecho cuando: hay tests en verde para dificultades válidas e inválidas (→ media), multiplicadores 1/1,5/2, el ejemplo 60 min difícil racha 3 = 156 XP, sesión sin `dificultad` = media, y 0 min = 0 XP.

- [x] **T5. Niveles** (`getXpForLevel`, `getLevelInfo`). RF-3.9, RF-4.1, RF-4.2, RF-4.5, RF-4.6
  - Hecho cuando: hay tests en verde para niveles 1 → 0, 2 → 30, 3 → 75, 4 → 135, 5 → 210, 10 → 810; los bordes 29,9 / 30 / 74 / 75; 29,5 XP → muestra 29 y faltan 1; nivel alto sin tope.

- [x] **T6. Modelo por asignatura** (`buildSkillsModel`, todavía sin grupos). RF-3.8, RF-4.3
  - Hecho cuando: hay tests en verde para la suma de XP por asignatura en el orden de la lista; sesión de asignatura borrada o con otra mayúscula → XP huérfana; configuración antigua → todo Media; datos corruptos (`null`, texto, objetos raros) no lanzan.

- [x] **T7. Dificultad obligatoria al añadir una asignatura.** RF-1.1, RF-1.1b
  - Hecho cuando: en DevTools, «Añadir» sin dificultad muestra «Elige la dificultad de la asignatura.» y no añade nada; con dificultad se añade, se guarda en `detalles` y el selector vuelve a «Elige dificultad».

- [x] **T8. Indicadores y cambio de dificultad en «Mis asignaturas».** RF-1.2, RF-1.4, RF-1.4b, RF-2.5
  - Hecho cuando: en DevTools cada asignatura y cada botón activo muestran 🟢/🟡/🔴 con texto o `aria-label`; «Otros» no muestra indicador; cambiar la dificultad la guarda en `detalles`; «Quitar» borra su entrada de `detalles` y no borra sesiones.

- [x] **T9. Dificultad en las sesiones nuevas y bloqueo de fechas futuras.** RF-3.3, RF-3.10, RF-1.5
  - Hecho cuando: en DevTools una sesión nueva se guarda con `dificultad` = la vigente; tras cambiar la dificultad, las sesiones anteriores conservan la suya; el campo fecha tiene `max` = hoy; una fecha futura escrita a mano muestra «No puedes registrar sesiones en fechas futuras.» y no se guarda.

- [x] **T10. Sección «Habilidades» con la lista de niveles por asignatura.** RF-5.1, RF-5.5, RF-6.1 (asignaturas), RF-6.2
  - Hecho cuando: en DevTools la sección aparece después de «Actividad reciente»; cada asignatura muestra indicador, «Nivel N · X XP · faltan Y XP» y barra de progreso; sin asignaturas se ve «Añade asignaturas para empezar»; al guardar una sesión y al cambiar una dificultad se actualiza sin recargar; consola limpia.

## Parte B — Grupos y radar

- [x] **T11. Grupos en la lógica** (`getGroupKey`, grupos en `buildSkillsModel`, `showRadar`). RF-2.2, RF-2.3, RF-3.8, RF-4.4, RF-5.2, RF-5.4
  - Hecho cuando: hay tests en verde para vacío/espacios → General; «Idiomas» / « idiomas » / «IDIOMAS» = un grupo con el nombre de la primera asignatura; «general» escrito = General; XP huérfana suma en General; XP del grupo = suma de sus asignaturas; `showRadar` false con 2 grupos y true con 3.

- [x] **T12. Escala y geometría del radar** (`getRadarScale`, `getRadarPoints`). RF-5.3
  - Hecho cuando: hay tests en verde para escala mínima 5, nivel 7 → 8, y 4 valores conocidos con la primera punta arriba y las coordenadas esperadas.

- [x] **T13. Test de rendimiento.** RNF-7
  - Hecho cuando: un test con 1000 sesiones comprueba que `buildSkillsModel` tarda menos de 100 ms y está en verde.

- [x] **T14. Campo de grupo en «Mis asignaturas».** RF-2.1, RF-2.4, RF-2.5, RF-7.2
  - Hecho cuando: en DevTools cada asignatura tiene un campo de grupo (`maxlength` 30, placeholder «General») que se guarda en `detalles` y actualiza la sección sin recargar; a 375 px los controles no desbordan la página.

- [x] **T15. Lista de niveles agrupada.** RF-6.1, RF-6.2, RF-6.3
  - Hecho cuando: en DevTools la lista muestra cada grupo con nivel, XP, faltan y barra, y dentro sus asignaturas; todo lo que mostrará el radar (nombre y nivel de cada grupo) se puede leer en la lista.

- [x] **T16. Radar en canvas: estructura.** RF-5.2, RF-5.3, RF-7.1
  - Hecho cuando: en DevTools, con 3 o más grupos, se dibujan anillos, un eje y una punta por grupo y el polígono según el nivel con progreso; el tamaño se adapta al ancho (máximo 320 px) y no desborda a 375 px.

- [x] **T17. Radar: nombres, colores, aviso y accesibilidad.** RF-5.4, RF-5.6, RF-6.3
  - Hecho cuando: en DevTools se ven los nombres de grupo (abreviados si no caben); con menos de 3 grupos no hay radar y se ve el aviso exacto de RF-5.4; en tema claro y oscuro líneas, relleno y nombres se distinguen del fondo (capturas); el canvas tiene `role="img"` y `aria-label`; se redibuja al cambiar de tema y al redimensionar.

- [x] **T18. Verificación final contra la spec.** Todos los RF y RNF
  - Hecho cuando: `node --test` está en verde; todos los criterios de finalización de `spec.md` están comprobados con DevTools (claro/oscuro, 375 px, consola limpia) y las sesiones y configuración antiguas siguen intactas.

- [x] **T19. Cerrar la spec.** Proceso (skill sdd)
  - Hecho cuando: `spec.md` tiene «Estado: implementada» y `MEMORY.md` refleja el estado final en menos de ~50 líneas.

## Cambio posterior — Grupos y dificultad por defecto

- [x] **T20. Valores por defecto de las asignaturas precargadas.** RF-2.6
  - Hecho cuando: hay tests en verde de `applyDefaultDetails` (rellena grupo y dificultad que falten, no toca lo guardado, ni un grupo vacío, ni asignaturas sin valor por defecto, no modifica la entrada); `cargarConfiguracion()` la usa; en DevTools una configuración nueva y una antigua sin `detalles` muestran el radar con las 5 familias, y la consola está limpia.

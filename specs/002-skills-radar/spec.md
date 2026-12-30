# Spec 002 — Radar de habilidades (estilo juego de rol)
Estado: implementada

## Contexto y objetivo
El Diario de Estudio muestra la racha y la constancia (mapa de calor), pero no cuánto ha avanzado el estudiante en cada asignatura. Se quiere añadir una vista de habilidades al estilo de un juego de rol: cada asignatura gana experiencia al estudiarla, sube de nivel, y los niveles se muestran agrupados en un gráfico de radar.

La experiencia crece más en las asignaturas difíciles y se premia la constancia con un bonus por racha.

Objetivo: motivar mostrando el progreso por áreas de estudio con sensación de avance, sobre todo al principio.

## Usuarios
- **Estudiante** (usuario principal): registra sesiones y quiere ver cómo progresa en cada asignatura y área.

## Historias de usuario
- HU-1. Como estudiante, quiero marcar la dificultad de cada asignatura al crearla para que estudiar las difíciles me haga avanzar más rápido.
- HU-2. Como estudiante, quiero ver de un vistazo la dificultad de cada asignatura (color y emoticono) para reconocerla sin leer.
- HU-3. Como estudiante, quiero poder cambiar la dificultad de forma puntual sin que cambie la experiencia que ya gané, para que mi progreso pasado sea estable.
- HU-4. Como estudiante, quiero agrupar mis asignaturas en áreas (por ejemplo «Técnicas», «Idiomas») para ver mi progreso por áreas.
- HU-5. Como estudiante, quiero ver un radar con el nivel de cada área para saber en qué estoy más fuerte y en qué más flojo.
- HU-6. Como estudiante, quiero ver el nivel y la experiencia que me falta en cada asignatura para saber cuánto me queda para subir.
- HU-7. Como estudiante, quiero que mantener la racha me dé más experiencia para tener otro motivo para estudiar cada día.

## Definiciones
- **Dificultad:** Fácil, Media o Difícil. Cada una tiene un indicador de color y emoticono: 🟢 Fácil, 🟡 Media, 🔴 Difícil, siempre acompañado del texto.
- **Dificultad vigente:** la dificultad que tiene una asignatura en este momento.
- **Dificultad de una sesión:** la dificultad vigente de su asignatura en el momento en que se guardó la sesión. No cambia después.
- **Grupo:** nombre libre de un área que agrupa asignaturas. Sin grupo → «General».
- **Racha de ese día:** número de días consecutivos con al menos una sesión válida, **de cualquier asignatura**, que terminan en la fecha de una sesión (incluida), en fecha local. Varias sesiones del mismo día cuentan como un solo día. Es un dato interno para el bonus de XP; no sustituye ni se muestra como la «Racha actual» existente.
- **XP (experiencia):** puntos que da cada sesión según RF-3.
- **Sesión válida:** sesión con fecha real en formato AAAA-MM-DD no posterior a hoy (fecha local) y con minutos enteros ≥ 0.
- **Asignatura activa:** asignatura que aparece como botón en el formulario (las 20 primeras de la lista). Las que están en «Otros» no se consideran en uso.
- **Asignatura de una sesión:** la asignatura cuyo nombre coincide exactamente con el texto guardado en la sesión (es el nombre del botón elegido al registrarla).
- **Nivel con progreso:** nivel actual más la fracción recorrida hacia el siguiente (p. ej. nivel 3 con 40 % recorrido = 3,4). Solo se usa para dibujar el radar.

## Requisitos funcionales

### RF-1: Dificultad de las asignaturas
- **RF-1.1:** CUANDO el usuario añada una asignatura nueva, EL SISTEMA le pedirá elegir su dificultad (Fácil, Media o Difícil) junto al nombre, sin ninguna opción preseleccionada.
- **RF-1.1b:** SI el usuario intenta añadir una asignatura sin haber elegido dificultad, ENTONCES EL SISTEMA no la añadirá y mostrará el mensaje «Elige la dificultad de la asignatura.».
- **RF-1.2:** EL SISTEMA mostrará el indicador de la dificultad vigente (color + emoticono + texto o nombre accesible) junto a cada asignatura en «Mis asignaturas» y en los botones de asignaturas activas del formulario. El desplegable «Otros» no muestra indicador.
- **RF-1.3:** SI una asignatura no tiene dificultad guardada (guardadas antes de esta funcionalidad y sin valor por defecto de RF-2.6) o la guardada no es Fácil, Media ni Difícil, ENTONCES EL SISTEMA la tratará como **Media**.
- **RF-1.4:** EL SISTEMA ofrecerá en cada asignatura de «Mis asignaturas» un control para cambiar su dificultad entre las tres opciones.
- **RF-1.4b:** CUANDO el usuario cambie la dificultad de una asignatura existente, EL SISTEMA guardará la nueva dificultad vigente, que se aplicará solo a las sesiones que se guarden a partir de ese momento.
- **RF-1.5:** CUANDO el usuario cambie la dificultad de una asignatura, EL SISTEMA no modificará la XP de las sesiones ya guardadas.

### RF-2: Grupos
- **RF-2.1:** EL SISTEMA permitirá escribir, para cada asignatura en «Mis asignaturas», el nombre de su grupo (texto libre de hasta 30 caracteres).
- **RF-2.2:** SI una asignatura no tiene grupo o el grupo está vacío o solo tiene espacios, ENTONCES EL SISTEMA la incluirá en el grupo **«General»**.
- **RF-2.3:** EL SISTEMA considerará el mismo grupo los nombres que solo se diferencien en mayúsculas/minúsculas o espacios al principio y al final (incluido «general» escrito a mano, que es el mismo grupo «General»), y mostrará el nombre tal como aparece en la primera asignatura de la lista que lo usa.
- **RF-2.4:** CUANDO el usuario cambie el grupo de una asignatura, EL SISTEMA lo guardará y actualizará el radar y la lista de niveles sin recargar la página. El grupo no afecta a la XP.
- **RF-2.5:** CUANDO el usuario quite una asignatura, EL SISTEMA olvidará su dificultad vigente y su grupo, pero no borrará sus sesiones.
- **RF-2.6:** EL SISTEMA dará a las asignaturas precargadas un grupo y una dificultad por defecto:

  | Asignatura | Grupo | Dificultad |
  |---|---|---|
  | Programación | Desarrollo | Difícil |
  | Entornos de desarrollo | Desarrollo | Media |
  | Lenguajes de marcas | Desarrollo | Media |
  | Bases de datos | Sistemas y datos | Difícil |
  | Sistemas informáticos | Sistemas y datos | Media |
  | Digitalización | Transversales | Fácil |
  | Sostenibilidad | Transversales | Fácil |
  | Empresa e iniciativa emprendedora | Transversales | Fácil |
  | Inglés | Idiomas | Media |
  | Proyecto intermodular | Proyecto | Difícil |

  Se aplica también a configuraciones ya guardadas, pero solo al dato que falte: SI una de estas asignaturas no tiene grupo guardado (o no tiene dificultad guardada), ENTONCES EL SISTEMA usará el valor por defecto; un grupo o dificultad que el usuario ya haya guardado (incluido un grupo vaciado a propósito) no se cambia. Como la dificultad no es retroactiva (RF-3.3), las sesiones ya guardadas no cambian su XP.

### RF-3: Experiencia (XP)
- **RF-3.1:** EL SISTEMA calculará la XP de cada sesión válida como `minutos × multiplicador de dificultad de la sesión × multiplicador de racha`.
- **RF-3.2:** EL SISTEMA usará estos multiplicadores de dificultad: Fácil ×1, Media ×1,5, Difícil ×2.
- **RF-3.3:** CUANDO se guarde una sesión, EL SISTEMA guardará con ella la dificultad vigente de su asignatura en ese momento.
- **RF-3.4:** SI una sesión no tiene dificultad guardada (sesiones anteriores a esta funcionalidad) o la dificultad guardada no es válida, ENTONCES EL SISTEMA usará **Media** para esa sesión.
- **RF-3.5:** EL SISTEMA usará como multiplicador de racha `1 + 0,1 × racha de ese día`, con un **máximo de ×2**. Ejemplos: racha 1 → ×1,1; racha 5 → ×1,5; racha 10 o más → ×2.
- **RF-3.6:** EL SISTEMA no reducirá la XP de una sesión por hechos posteriores (perder la racha o cambiar la dificultad).
- **RF-3.7:** SI una sesión no es válida, ENTONCES EL SISTEMA la ignorará para la XP y para la racha de ese día. Una sesión de 0 minutos es válida y aporta 0 XP.
- **RF-3.8:** SI el nombre de la asignatura de una sesión no coincide exactamente con ninguna de «Mis asignaturas», ENTONCES EL SISTEMA contará su XP en el grupo «General», con la dificultad guardada en la sesión (o Media según RF-3.4).
- **RF-3.9:** EL SISTEMA trabajará con la XP exacta (con decimales) y **siempre** mostrará la XP redondeada hacia abajo a un número entero. La XP que falta se calcula como `XP del siguiente nivel − XP mostrada`, de modo que nunca se muestra «faltan 0 XP» sin haber subido.
- **RF-3.10:** SI el usuario intenta guardar una sesión con fecha posterior a hoy (fecha local), ENTONCES EL SISTEMA no la guardará y mostrará el mensaje «No puedes registrar sesiones en fechas futuras.». El selector de fecha no permitirá elegir días posteriores a hoy.

### RF-4: Niveles
- **RF-4.1:** EL SISTEMA hará empezar toda asignatura y todo grupo en **nivel 1** con 0 XP.
- **RF-4.2:** EL SISTEMA exigirá **30 XP** para pasar del nivel 1 al 2 y **15 XP más** en cada nivel siguiente (30, 45, 60, 75…). XP total necesaria: nivel 2 = 30, nivel 3 = 75, nivel 4 = 135, nivel 5 = 210, nivel 10 = 810.
- **RF-4.3:** EL SISTEMA calculará el nivel de una asignatura con la suma de XP de sus sesiones.
- **RF-4.4:** EL SISTEMA calculará el nivel de un grupo con la suma de XP de todas sus asignaturas (incluida la XP de RF-3.8 en «General»).
- **RF-4.5:** EL SISTEMA indicará, para cada asignatura y grupo, la XP que falta para el siguiente nivel.
- **RF-4.6:** EL SISTEMA no tendrá nivel máximo.

### RF-5: Radar de habilidades
- **RF-5.1:** EL SISTEMA mostrará una nueva sección **«Habilidades»** situada después de «Actividad reciente».
- **RF-5.2:** EL SISTEMA dibujará una punta del radar por cada grupo que tenga al menos una asignatura, más «General» si recibe XP por RF-3.8, con el nombre del grupo junto a su punta.
- **RF-5.3:** EL SISTEMA representará el **nivel con progreso** de cada grupo como la distancia de su punta al centro, en una escala de 0 al mayor nivel entero entre los grupos más 1, con un mínimo de 5.
- **RF-5.4:** MIENTRAS haya menos de 3 grupos, EL SISTEMA no dibujará el radar y mostrará el aviso «Crea al menos 3 grupos en “Mis asignaturas” para ver el radar», manteniendo visible la lista de niveles.
- **RF-5.5:** CUANDO el usuario guarde una sesión, EL SISTEMA actualizará el radar y la lista de niveles sin recargar la página.
- **RF-5.6:** EL SISTEMA mostrará el radar con contraste suficiente en tema claro y en tema oscuro (líneas, relleno y nombres distinguibles del fondo).

### RF-6: Lista de niveles
- **RF-6.1:** EL SISTEMA mostrará junto al radar una lista con cada grupo y, dentro, sus asignaturas, indicando para cada uno: nombre, «Nivel N», XP total y XP que falta para el siguiente nivel (por ejemplo «Nivel 3 · 80 XP · faltan 55 XP»). Cada asignatura mostrará también el indicador de su dificultad vigente.
- **RF-6.2:** EL SISTEMA mostrará para cada grupo y asignatura una barra de progreso hacia el siguiente nivel.
- **RF-6.3:** EL SISTEMA hará que todo lo que muestra el radar pueda leerse en la lista, sin depender del dibujo ni del color.

### RF-7: Móvil
- **RF-7.1:** EL SISTEMA mostrará la sección completa en una pantalla de 375 px de ancho sin desbordar la página, adaptando el tamaño del radar al ancho disponible.
- **RF-7.2:** EL SISTEMA permitirá usar los controles de dificultad y grupo de «Mis asignaturas» en 375 px sin desbordar la página.

## Requisitos no funcionales
- **RNF-1 (Simplicidad):** Cumple la constitución: sin dependencias, librerías de gráficos ni paso de build; funciona abriendo la página con doble clic.
- **RNF-2 (Lógica separada):** Los cálculos (racha de ese día, XP, niveles, agrupación, escala del radar) no dependen de la interfaz ni del almacenamiento y reciben «hoy» como dato.
- **RNF-3 (Tests):** Esa lógica tendrá pruebas automáticas en verde antes de dar la funcionalidad por terminada.
- **RNF-4 (Fechas locales):** Todo cálculo de días usa la fecha local del usuario.
- **RNF-5 (Compatibilidad de datos):** Las sesiones y la configuración ya guardadas se siguen leyendo sin migración ni pérdida. Solo se añade información nueva y opcional (dificultad en las sesiones nuevas; dificultad vigente y grupo en la configuración); la lista de nombres de asignaturas no cambia de forma.
- **RNF-6 (Idioma):** Interfaz y documentación en español; código en inglés.
- **RNF-7 (Rendimiento):** Con 1000 sesiones de prueba, el cálculo de XP, niveles y radar deberá terminar en menos de 100 ms en la máquina en la que se hace la verificación.

## Casos límite
- **Sin sesiones:** todo en nivel 1 con 0 XP; con 3+ grupos el radar es un polígono pequeño y regular (todas las puntas en nivel 1).
- **Sin asignaturas:** aviso de RF-5.4 y la lista muestra «Añade asignaturas para empezar».
- **Todas sin grupo:** un único grupo «General» → sin radar, con lista.
- **Grupos escritos distinto («Idiomas» / « idiomas »):** mismo grupo.
- **Cambio de dificultad:** las sesiones anteriores conservan su dificultad; solo las nuevas usan la nueva.
- **Sesión de un día pasado guardada después de cambiar la dificultad:** usa la dificultad vigente en el momento de guardarla, no la que había en la fecha de la sesión.
- **Fechas futuras:** no se pueden registrar (RF-3.10). Si ya hay sesiones futuras guardadas de antes, no cuentan mientras su fecha sea posterior a hoy.
- **Modificar sesiones anteriores:** no es posible; las sesiones guardadas no se editan.
- **Nombre de sesión que solo se diferencia en mayúsculas de una asignatura («inglés» / «Inglés»):** no coincide exactamente; su XP va a «General».
- **Datos guardados de asignaturas que ya no están en la lista:** se ignoran.
- **Nombre de grupo largo:** máximo 30 caracteres; en el radar puede abreviarse, en la lista aparece completo.
- **Sesiones antiguas sin dificultad:** cuentan como Media.
- **Asignaturas precargadas:** empiezan en Media hasta que el usuario la cambie.
- **Racha de 30 días:** el multiplicador no pasa de ×2.
- **Varias sesiones el mismo día:** todas usan la misma racha de ese día.
- **Hueco en la racha:** tras un día sin sesiones válidas, la racha vuelve a 1 (×1,1).
- **Sesión de una asignatura borrada:** su XP va a «General» con su dificultad guardada. Si «General» no tiene asignaturas propias, la lista muestra bajo él la nota «XP de asignaturas eliminadas.».
- **Asignatura quitada y vuelta a añadir con el mismo nombre:** se le pide dificultad de nuevo; sus sesiones antiguas vuelven a contar en ella.
- **Configuración guardada corrupta:** se aplica el comportamiento actual (asignaturas iniciales); el radar no rompe la página.
- **Muchos grupos (p. ej. 10):** el radar se dibuja igual; los nombres pueden abreviarse en el dibujo, pero aparecen completos en la lista.

## Fuera de alcance
- Logros, medallas, títulos o recompensas.
- Animaciones de subida de nivel o notificaciones.
- Historial o evolución del nivel en el tiempo.
- Cambiar multiplicadores, curva de niveles o tope de racha desde la interfaz.
- Cambiar la dificultad de sesiones ya guardadas.
- Editar o borrar sesiones ya guardadas.
- Mostrar la dificultad en el desplegable «Otros».
- Gestionar grupos por separado (crear/renombrar/borrar): el grupo es solo el texto de cada asignatura.
- Renombrar asignaturas.
- Cambios en la racha, mejor racha, estadísticas o mapa de calor existentes.

## Criterios de finalización
- [ ] Al añadir una asignatura es obligatorio elegir su dificultad y se ve su indicador 🟢/🟡/🔴 con texto en «Mis asignaturas» y en los botones activos.
- [ ] La dificultad de una asignatura existente se puede cambiar desde «Mis asignaturas».
- [ ] No se puede registrar una sesión con fecha futura.
- [ ] Cambiar la dificultad solo afecta a las sesiones guardadas después; la XP anterior no cambia.
- [ ] Las sesiones y configuraciones antiguas siguen funcionando (Media y «General» por defecto), sin perder datos.
- [ ] La XP de cada sesión sigue RF-3 (dificultad de la sesión, racha de ese día de cualquier asignatura con tope ×2) e ignora sesiones no válidas.
- [ ] Los niveles siguen RF-4 (30, 75, 135, 210… XP).
- [ ] La sección «Habilidades» aparece después de «Actividad reciente».
- [ ] Con 3 o más grupos se ve el radar con una punta por grupo y su nombre; con menos, el aviso.
- [ ] La lista muestra grupos y asignaturas con nivel, XP, XP que falta, barra de progreso e indicador de dificultad.
- [ ] Guardar una sesión o cambiar el grupo actualiza radar y lista sin recargar.
- [ ] Se ve bien en tema claro y oscuro, y en 375 px.
- [ ] La lógica está cubierta por pruebas automáticas en verde.
- [ ] Ninguna sesión guardada cambia ni se pierde.

## Dudas abiertas
- Ninguna por ahora.

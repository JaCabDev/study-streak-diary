# Spec 001 — Mapa de calor de actividad

## Contexto y objetivo
El Diario de Estudio ya muestra la racha y el historial de sesiones, pero no ofrece una vista rápida de la constancia a lo largo del tiempo. Se quiere añadir un mapa de calor tipo GitHub (en versión más corta) que permita ver, de un vistazo, qué días se ha estudiado en las últimas semanas y con qué intensidad (según los minutos estudiados).

Objetivo: reforzar la motivación mostrando el patrón reciente de estudio de forma visual, clara y comprensible en móvil y en escritorio.

## Usuarios
- **Estudiante** (usuario principal): registra sus sesiones y quiere ver su constancia reciente de un vistazo.

## Historias de usuario
1. Como estudiante, quiero ver un mapa de calor de las últimas semanas para saber de un vistazo qué días he estudiado y cuáles no.
2. Como estudiante, quiero que los días con más minutos se vean más intensos para distinguir rápidamente los días de poco estudio de los de mucho estudio.
3. Como estudiante, quiero poder ver el detalle de un día (fecha y minutos) al interactuar con él para conocer el dato exacto sin buscar en la lista de sesiones.
4. Como estudiante, quiero ver este mapa en el móvil sin que se rompa la página para consultarlo desde cualquier dispositivo.

## Requisitos funcionales

### RF-1: Período y estructura del mapa
- **RF-1.1 (Ubicuo):** El sistema deberá mostrar un mapa de calor de actividad correspondiente exactamente a los **últimos 84 días**, incluyendo hoy.
- **RF-1.2 (Ubicuo):** El sistema deberá organizar el mapa en columnas por semana, de **lunes a domingo**, al estilo de un mapa de calor tipo GitHub. Las columnas pueden quedar parciales cuando la ventana de 84 días no empieza en lunes o termina antes del domingo.
- **RF-1.3 (Ubicuo):** El sistema deberá tomar como día más reciente **hoy** (fecha local del usuario) y cerrar el mapa en hoy.
- **RF-1.4 (Ubicuo):** El sistema deberá representar únicamente los días comprendidos dentro de esos 84 días. Los días posteriores a hoy no se renderizan; los huecos de la grilla que queden fuera de la ventana de 84 días tampoco se renderizan.
- **RF-1.5 (Ubicuo):** El sistema deberá mostrar una etiqueta visible de sección (por ejemplo, “Actividad reciente”) que identifique el mapa.
- **RF-1.6 (Ubicuo):** El sistema deberá mostrar etiquetas de los días de la semana en español: **L, M, X, J, V, S, D**.
- **RF-1.7 (Ubicuo):** El sistema deberá mostrar etiquetas de contexto de mes para orientar la lectura de la ventana (al menos el nombre o abreviatura del mes cuando cambia en la ventana).

### RF-2: Cálculo de la intensidad por día
- **RF-2.1 (Ubicuo):** El sistema deberá calcular la actividad de cada día a partir de las sesiones guardadas cuya fecha coincida con ese día (fecha local).
- **RF-2.2 (Ubicuo):** El sistema deberá sumar los minutos de todas las sesiones válidas del mismo día para determinar la intensidad de ese día.
- **RF-2.3 (Ubicuo):** El sistema deberá aplicar la siguiente escala de intensidad (5 niveles):
  - Nivel 0: sin estudio (0 minutos).
  - Nivel 1: 1 a 29 minutos.
  - Nivel 2: 30 a 59 minutos.
  - Nivel 3: 60 a 119 minutos.
  - Nivel 4: 120 minutos o más.
- **RF-2.4 (Evento):** Cuando un día no tenga sesiones registradas, el sistema deberá mostrarlo con la intensidad de nivel 0.
- **RF-2.5 (No deseado):** Si existen sesiones con fecha futura, entonces el sistema deberá ignorarlas para el cálculo de intensidad y no deberán mostrarse como actividad realizada.
- **RF-2.6 (No deseado):** Si un registro tiene minutos inválidos o ausentes (vacío, no numérico, negativo o no entero), entonces el sistema deberá ignorarlo para el cálculo. Un valor de 0 minutos se considera válido y equivale a nivel 0.
- **RF-2.7 (No deseado):** Si un registro tiene fecha vacía, malformada o inexistente, entonces el sistema deberá ignorarlo para el cálculo del mapa.
- **RF-2.8 (Evento):** Cuando un día solo contenga registros ignorados (inválidos), el sistema deberá mostrarlo con intensidad de nivel 0.

### RF-3: Detalle al interactuar con un día
- **RF-3.1 (Evento):** Cuando el usuario pase el puntero sobre un día del mapa, el sistema deberá mostrar un detalle con la fecha de ese día y el total de minutos estudiados.
- **RF-3.2 (Evento):** Cuando el puntero salga del día, el sistema deberá ocultar el detalle.
- **RF-3.3 (Evento):** Cuando el usuario toque o active un día del mapa en un dispositivo táctil, el sistema deberá mostrar el mismo detalle (fecha y total de minutos).
- **RF-3.4 (Evento):** Cuando el usuario active un día mediante teclado (foco + Enter o Espacio), el sistema deberá mostrar el mismo detalle.
- **RF-3.5 (Evento):** Cuando el día seleccionado tenga 0 minutos, el sistema deberá indicar en el detalle “Sin estudio” junto con la fecha.
- **RF-3.6 (Ubicuo):** El sistema deberá mostrar el detalle con este formato: fecha `dd/mm/aa` y total en minutos como `N min` (o `Sin estudio` si corresponde). Ejemplo: `29/12/26 — 75 min`.
- **RF-3.7 (Ubicuo):** El sistema deberá mostrar el total de minutos del día en el detalle como la suma de minutos válidos de ese día (coherente con la escala de intensidad).

### RF-4: Ubicación e integración en la página
- **RF-4.1 (Ubicuo):** El sistema deberá mostrar el mapa en una nueva sección situada entre el bloque de resumen (racha/estadísticas) y la sección “Mis sesiones”.
- **RF-4.2 (Evento):** Cuando el usuario registre una nueva sesión, el sistema deberá actualizar el mapa para reflejar la actividad actualizada.
- **RF-4.3 (Evento):** Cuando cambien los datos de sesiones guardadas (por ejemplo, al cargar la página con datos existentes), el sistema deberá mostrar el mapa coherente con esos datos.
- **RF-4.4 (Ubicuo):** El sistema deberá incluir una leyenda visible que explique la escala de intensidad (de menos a más).

### RF-5: Visualización en móvil y accesibilidad básica
- **RF-5.1 (Estado):** Mientras el ancho disponible sea insuficiente para mostrar todas las columnas del mapa (12 o 13 semanas, según en qué día caiga el inicio de la ventana), el sistema deberá permitir el desplazamiento horizontal del mapa sin romper el diseño de la página.
- **RF-5.2 (Ubicuo):** El sistema deberá mantener el mapa legible y utilizable en una pantalla móvil de 375 px de ancho (sin desbordar la página).
- **RF-5.3 (Ubicuo):** El sistema deberá asegurar que la información de cada día (fecha y minutos/nivel) sea accesible para el usuario más allá del color, mediante el detalle al interactuar y una etiqueta accesible por celda que incluya fecha y valor (p. ej. “29/12/26, 75 min” o “29/12/26, sin estudio”).
- **RF-5.4 (Ubicuo):** El sistema deberá permitir recorrer las celdas de días con teclado (foco) para que la información sea accesible sin puntero.
- **RF-5.5 (Evento):** Cuando el usuario desplace horizontalmente el mapa mediante gesto táctil, el sistema no deberá impedir el desplazamiento; el detalle solo se muestra ante un toque/activación explícita sobre una celda, no durante el arrastre.

## Requisitos no funcionales
- **RNF-1 (Simplicidad):** La funcionalidad debe encajar en una solución estática, simple y mantenible, coherente con el proyecto.
- **RNF-2 (Rendimiento):** El mapa deberá renderizarse de forma inmediata para el volumen esperado de datos (sesiones personales de uso normal) sin retraso perceptible al cargar la página.
- **RNF-3 (Consistencia visual):** El mapa deberá integrarse con el estilo visual existente del Diario de Estudio y verse correctamente tanto en tema claro como en tema oscuro.
- **RNF-4 (Idioma):** Todos los textos visibles de esta funcionalidad estarán en español.
- **RNF-5 (Fechas locales):** El cálculo de días y del “hoy” deberá basarse siempre en la fecha local del usuario. La ventana de 84 días y la asignación de sesiones a días se calculan en fecha local.
- **RNF-6 (Privacidad):** La funcionalidad no enviará datos a servicios externos; usará únicamente los datos ya guardados del usuario.
- **RNF-7 (Testabilidad de la lógica):** La lógica de cálculo del mapa (ventana de 84 días, agrupación por día, suma de minutos e intensidad) deberá poder probarse de forma automatizada, conforme a la constitución del proyecto.
- **RNF-8 (Compatibilidad de datos):** La funcionalidad no deberá modificar ni romper el formato de los datos de sesiones ya guardados.

## Casos límite
- **Sin sesiones:** el mapa muestra los 84 días con todos en nivel 0.
- **Múltiples sesiones el mismo día:** se suman los minutos válidos (p. ej. 20 + 15 = 35 min → nivel 2).
- **Sesión con fecha futura:** se ignora para el cálculo; no cuenta como actividad en el mapa.
- **Día de hoy sin sesión:** se muestra en nivel 0.
- **Ventana exacta de 84 días:** se incluyen solo los 84 días que terminan en hoy; los días fuera de la ventana no se renderizan.
- **Huecos de grilla fuera de ventana o posteriores a hoy:** no se renderizan.
- **Minutos muy altos (p. ej. 600 min):** se muestran como nivel 4 (120+), sin desbordes visuales ni errores.
- **Minutos 0:** valor válido; el día queda en nivel 0.
- **Minutos inválidos o ausentes (vacío, no numérico, negativo, decimal/no entero):** el registro se ignora para el cálculo.
- **Día con solo registros inválidos:** se muestra como nivel 0.
- **Fecha vacía, malformada o inexistente:** el registro se ignora.
- **Datos guardados corruptos/no legibles:** el mapa se muestra como sin sesiones sin romper la página; no se modifican los datos guardados.
- **Pantalla estrecha (375 px o menor):** el mapa no rompe el layout; permite desplazamiento horizontal.
- **Desplazamiento táctil vs. toque:** el arrastre desplaza el mapa; el toque/activación explícita sobre una celda muestra el detalle.
- **Cambio de tema claro/oscuro:** los niveles de intensidad siguen siendo distinguibles.
- **Cambio de mes/año dentro de la ventana:** las etiquetas de mes permiten interpretar la fecha.
- **Página abierta al cambiar de día:** el mapa se calcula al cargar y al registrar sesión (no se exige actualización automática en medianoche).

## Fuera de alcance (esta versión)
- No se muestra un mapa de un año completo (solo los últimos 84 días).
- No se permite configurar el número de semanas ni los tramos de intensidad desde la interfaz.
- No se añade edición/borrado de sesiones desde el mapa.
- No se añaden animaciones decorativas del mapa.
- No se exportan ni comparten imágenes/datos del mapa.
- No se añade vista detallada por asignatura dentro del mapa.

## Criterios de finalización
- [ ] El mapa aparece en la ubicación definida (entre resumen y “Mis sesiones”) con el título visible.
- [ ] Muestra exactamente los últimos 84 días, en columnas lunes-domingo, terminando en hoy; los días fuera de ventana o posteriores a hoy no se renderizan.
- [ ] Se muestran etiquetas de día (L, M, X, J, V, S, D) y contexto de mes.
- [ ] La intensidad de cada día refleja la suma de minutos válidos de sesiones de ese día según la escala de 5 niveles definida.
- [ ] Los días sin sesión o con solo registros inválidos se ven como nivel 0; las fechas futuras y registros inválidos no cuentan.
- [ ] Al pasar el puntero sobre un día se ve el detalle (`dd/mm/aa — N min` o `dd/mm/aa — Sin estudio`) y al salir el puntero se oculta.
- [ ] Al tocar/activar un día (incluido por teclado) se muestra el mismo detalle; el arrastre horizontal no se confunde con activación.
- [ ] Hay leyenda visible de intensidad (menos a más).
- [ ] Al registrar una sesión, el mapa se actualiza.
- [ ] En 375 px de ancho el mapa es utilizable (desplazamiento horizontal si hace falta) y no rompe la página.
- [ ] Se ve correctamente en tema claro y en tema oscuro.
- [ ] Cada celda es accesible (etiqueta con fecha y valor; recorrible por teclado).
- [ ] La lógica de cálculo del mapa está cubierta por pruebas automatizadas que pasan.
- [ ] Los textos están en español y el comportamiento respeta la fecha local.
- [ ] No se pierde ni modifica la compatibilidad de los datos de sesiones ya guardados.

## Dudas abiertas
- Ninguna por ahora.

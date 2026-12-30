# Spec 003 — Pestañas
Estado: implementada

## Contexto y objetivo
La página del Diario de Estudio ha crecido (racha, registro, mapa de calor, habilidades, asignaturas e historial) y en el móvil obliga a desplazarse mucho para llegar a cada parte. Se quiere organizar el contenido en pestañas para que solo se vea la parte que el estudiante necesita en cada momento, y compactar el encabezado para que ocupe menos.

Objetivo: que cada pantalla sea más corta y que lo más usado (registrar el día) esté siempre a mano al abrir la página.

## Usuarios
- **Estudiante** (usuario principal): entra a diario a registrar sesiones y, de vez en cuando, consulta su progreso, sus asignaturas o su historial.

## Historias de usuario
- HU-1. Como estudiante, quiero que al abrir la página aparezca directamente lo necesario para registrar el día, para hacerlo rápido.
- HU-2. Como estudiante, quiero ver solo una parte de la página cada vez, para no tener que desplazarme tanto en el móvil.
- HU-3. Como estudiante, quiero cambiar de parte con un solo toque, para moverme cómodamente por la aplicación.
- HU-4. Como estudiante, quiero un encabezado más pequeño, para que el contenido empiece antes.

## Definiciones
- **Pestaña:** botón de la barra de pestañas que muestra un panel y oculta los demás.
- **Panel:** conjunto de secciones que se muestran juntas al elegir una pestaña.
- **Pestaña activa:** la pestaña cuyo panel se está mostrando. Al cargar la página es «Hoy» (RF-1.3).
- **Activar una pestaña:** elegirla con clic, toque o teclado (RF-5.3, RF-5.4, RF-5.5).
- **Móvil:** ancho de pantalla de 600 px o menos. **Pantalla ancha:** más de 600 px.
- **Escritorio:** ancho de pantalla de 780 px o más.

## Requisitos funcionales

### RF-1: Paneles y su contenido
- **RF-1.1:** EL SISTEMA organizará el contenido en cuatro pestañas, en este orden, con estos paneles:
  - **Hoy:** racha actual y estadísticas, y registrar sesión.
  - **Progreso:** actividad reciente (mapa de calor) y habilidades (radar y lista de niveles).
  - **Asignaturas:** mis asignaturas.
  - **Historial:** mis sesiones.
- **RF-1.2:** MIENTRAS una pestaña esté activa (también la de la carga inicial), EL SISTEMA mostrará solo su panel; los paneles ocultos no se verán, los lectores de pantalla no los leerán y quedarán fuera del orden de Tab.
- **RF-1.3:** CUANDO se abra o se recargue la página, EL SISTEMA mostrará siempre la pestaña **Hoy** como activa.
- **RF-1.4:** EL SISTEMA no guardará cuál fue la última pestaña abierta.

### RF-2: Cambiar de pestaña
- **RF-2.1:** CUANDO el usuario active una pestaña no activa, EL SISTEMA la marcará como activa y mostrará su panel sin recargar la página. Activar la pestaña que ya está activa no hace nada.
- **RF-2.2:** EL SISTEMA distinguirá visualmente la pestaña activa de las demás sin depender solo del color (por ejemplo, con un subrayado o un borde).
- **RF-2.3:** CUANDO el usuario cambie de pestaña y vuelva, EL SISTEMA conservará tal cual: fecha, asignatura seleccionada, «Otros», minutos, nueva asignatura, dificultad, mensaje del formulario, mensaje de asignaturas y detalle del mapa.
  - Excepción: la asignatura seleccionada y «Otros» se conservan SALVO en los casos de RF-3.2 y RF-3.3, que mandan sobre este requisito.
  - «Tal cual» se refiere solo a cambiar de pestaña y volver. Los redibujados por otras acciones (guardar una sesión, cambiar asignaturas) siguen haciendo lo que hacen hoy.
- **RF-2.4:** CUANDO el usuario abra la pestaña «Progreso», EL SISTEMA redibujará el radar con un ancho igual al menor entre el ancho de su contenedor y 320 px.
- **RF-2.5:** SI el radar se redibuja con «Progreso» oculto (por cambio de tamaño de la ventana, al guardar una sesión o al tocar asignaturas), ENTONCES EL SISTEMA, al abrir la pestaña, lo mostrará con el tamaño de RF-2.4, nunca con tamaño 0.
- **RF-2.6:** CUANDO el usuario abra «Progreso» por primera vez, EL SISTEMA mostrará el mapa de calor con su desplazamiento horizontal por defecto, que es el inicial: al principio, a la izquierda, con los días más antiguos. CUANDO vuelva a la pestaña, EL SISTEMA restaurará el desplazamiento horizontal que tenía el mapa. SI cambió el ancho de la ventana mientras «Progreso» estaba oculto, ENTONCES EL SISTEMA usará el desplazamiento por defecto. Un cambio solo de alto no cuenta.
- **RF-2.7:** CUANDO el usuario active otra pestaña, EL SISTEMA llevará la página arriba del todo y dejará el foco en la pestaña activada. Nota: también se vuelve arriba al cambiar de pestaña con las flechas (RF-5.3).
- **RF-2.8:** CUANDO el usuario cambie el tema estando en «Progreso», EL SISTEMA redibujará el radar al momento con el tema nuevo.

### RF-3: Datos al día entre pestañas
- **RF-3.1:** CUANDO el usuario guarde una sesión en «Hoy», EL SISTEMA seguirá mostrando «Hoy» y, al abrir «Progreso» o «Historial», estos mostrarán ya la sesión nueva.
- **RF-3.2:** CUANDO el usuario añada o quite una asignatura, o cambie su dificultad o su grupo, EL SISTEMA reflejará el cambio en todas las pestañas.
- **RF-3.3:** SI se quita la asignatura seleccionada en el formulario de «Hoy» sin haber guardado, ENTONCES EL SISTEMA dejará el formulario sin asignatura seleccionada y conservará el resto de campos.

### RF-4: Encabezado compacto
- **RF-4.1:** EL SISTEMA mostrará un encabezado compacto en una sola línea, con el título «Diario de Estudio» y el botón de cambio de tema, desde 320 px de ancho.
- **RF-4.2:** EL SISTEMA dejará de mostrar la etiqueta «Tu espacio de aprendizaje» y el subtítulo «Registra tus sesiones y mantén tu racha viva.».
- **RF-4.3:** MIENTRAS la pantalla sea de móvil, EL SISTEMA mostrará el botón de tema solo con un icono: 🌙 con el tema claro y ☀️ con el oscuro. Su nombre accesible será fijo, «Modo oscuro», y funcionará como interruptor con estado pulsado/no pulsado (pulsado = tema oscuro activo). En pantalla ancha mantendrá su texto actual.
- **RF-4.4:** EL SISTEMA mostrará la barra de pestañas justo debajo del encabezado y la mantendrá fija arriba al desplazar la página.

### RF-5: Accesibilidad
- **RF-5.1:** EL SISTEMA anunciará a los lectores de pantalla la barra como un grupo de pestañas (roles tablist, tab y tabpanel), cuál está activa (aria-selected) y qué panel controla cada una (aria-controls); cada panel estará etiquetado por su pestaña (aria-labelledby).
- **RF-5.2:** EL SISTEMA hará que solo la pestaña activa reciba el foco con Tab (un único punto de parada en la barra).
- **RF-5.3:** CUANDO el usuario pulse la flecha izquierda o derecha con el foco en una pestaña, EL SISTEMA activará al momento la pestaña anterior o siguiente, dando la vuelta en los extremos.
- **RF-5.4:** CUANDO el usuario pulse Inicio o Fin con el foco en una pestaña, EL SISTEMA activará la primera o la última pestaña.
- **RF-5.5:** CUANDO el usuario pulse Enter o Espacio con el foco en una pestaña, EL SISTEMA la activará.
- **RF-5.6:** EL SISTEMA mostrará un foco visible en la pestaña que tiene el foco del teclado.
- **RF-5.7:** MIENTRAS un panel esté oculto, EL SISTEMA no anunciará sus mensajes aria-live.

### RF-6: Móvil
- **RF-6.1:** EL SISTEMA mostrará las cuatro pestañas en una sola fila desde 320 px de ancho, sin desbordar la página, y dará a cada pestaña una zona de toque de al menos 44 × 44 px.
- **RF-6.2:** MIENTRAS la pantalla sea de escritorio, EL SISTEMA mantendrá en el panel «Hoy» las dos columnas actuales.
- **RF-6.3:** SI el mapa de calor no cabe en el ancho disponible, ENTONCES EL SISTEMA desplazará en horizontal solo el mapa, y la página nunca se ensanchará ni tendrá desplazamiento horizontal, en cualquier ancho desde 320 px.

## Requisitos no funcionales
- **RNF-1 (Simplicidad):** Cumple la constitución: sin dependencias ni paso de build; funciona abriendo la página con doble clic.
- **RNF-2 (Sin cambios de datos):** No se añade ni cambia ningún dato guardado.
- **RNF-3 (Sin regresiones):** Todo lo que funciona hoy (racha, estadísticas, registro, mapa de calor, habilidades, asignaturas, historial, modo oscuro) sigue funcionando igual dentro de su panel.
- **RNF-4 (Idioma):** Textos de la interfaz en español.

## Casos límite
- **Recargar estando en otra pestaña:** se vuelve a «Hoy» (RF-1.3).
- **Activar la pestaña que ya está activa:** no hace nada (RF-2.1).
- **Guardar una sesión con error (por ejemplo, fecha futura):** el mensaje de error se ve en «Hoy», sin cambiar de pestaña (RNF-3).
- **Cambiar de tema en cualquier pestaña:** todos los paneles usan el tema nuevo; si se está en «Progreso», el radar cambia al momento (RF-2.8).
- **Girar el móvil o cambiar el tamaño de la ventana con «Progreso» oculto:** al abrir «Progreso», el radar se ajusta (RF-2.5); del mapa solo cuenta el desplazamiento horizontal, que vuelve al inicial si cambió el ancho (RF-2.6).
- **Mapa de calor más ancho que su espacio:** se desplaza solo el mapa en horizontal; la página no se ensancha (RF-6.3).
- **Quitar la asignatura seleccionada en «Hoy» sin guardar:** el formulario queda sin asignatura y conserva el resto (RF-3.3).
- **Mensajes aria-live de paneles ocultos:** no se anuncian (RF-5.7).
- **Pasar la medianoche con la página abierta:** no hay comportamiento especial más allá del que ya tiene la app.
- **Sin sesiones ni asignaturas:** cada panel muestra sus mensajes de vacío actuales (RNF-3).

## Fuera de alcance
- Recordar la última pestaña abierta.
- Barra de pestañas fija abajo en el móvil.
- Cambiar de pestaña deslizando el dedo.
- Animaciones al cambiar de pestaña.
- Botón de acceso rápido para registrar desde otras pestañas.
- Cambiar el contenido o el comportamiento de las secciones existentes (solo se reparten en paneles), salvo lo que pide RF-6.3.

## Criterios de finalización
- [ ] Hay cuatro pestañas (Hoy, Progreso, Asignaturas, Historial) con el contenido de RF-1.1, y solo se ve el panel activo; los ocultos no se leen ni reciben Tab.
- [ ] Al abrir o recargar la página, la pestaña activa es «Hoy».
- [ ] La pestaña activa se distingue sin depender solo del color.
- [ ] Al cambiar de pestaña (también con las flechas) la página vuelve arriba y el foco queda en la pestaña activada.
- [ ] Al cambiar de pestaña y volver se conservan los campos y mensajes de RF-2.3, con las excepciones de RF-3.2 y RF-3.3.
- [ ] El radar nunca se ve con tamaño 0 al abrir «Progreso» (también tras cambiar tamaño, guardar o tocar asignaturas) y cambia al momento con el tema; el mapa restaura su desplazamiento horizontal según RF-2.6.
- [ ] Guardar una sesión o cambiar asignaturas se refleja en las demás pestañas.
- [ ] El encabezado ocupa una línea desde 320 px con el título y el botón de tema, sin etiqueta ni subtítulo; en el móvil el botón muestra 🌙/☀️, se llama «Modo oscuro» y anuncia si está pulsado.
- [ ] La barra de pestañas queda fija arriba (sticky) al desplazar la página.
- [ ] ARIA de pestañas correcto (tablist/tab/tabpanel, aria-selected, aria-controls, aria-labelledby); teclado con un único Tab, flechas con vuelta e Inicio/Fin.
- [ ] Enter y Espacio activan la pestaña con el foco (RF-5.5).
- [ ] La función pura que calcula la pestaña según la tecla (flechas con vuelta, Inicio, Fin) tiene pruebas con node --test en verde.
- [ ] Desde 320 px las cuatro pestañas caben en una fila, cada una con una zona de toque de al menos 44 × 44 px, y la página no desborda.
- [ ] A 780 px o más el panel «Hoy» mantiene las dos columnas (RF-6.2).
- [ ] En cualquier ancho desde 320 px, si el mapa de calor no cabe, se desplaza solo él en horizontal y la página no tiene desplazamiento horizontal (RF-6.3).
- [ ] Todo lo existente sigue funcionando; consola sin errores; pruebas automáticas en verde.

## Dudas abiertas
- Ninguna por ahora.

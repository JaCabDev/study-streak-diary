# Spec 003 — Pestañas
Estado: borrador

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
- **Pestaña activa:** la pestaña cuyo panel se está mostrando.

## Requisitos funcionales

### RF-1: Paneles y su contenido
- **RF-1.1:** EL SISTEMA organizará el contenido en cuatro pestañas, en este orden, con estos paneles:
  - **Hoy:** racha actual y estadísticas, y registrar sesión.
  - **Progreso:** actividad reciente (mapa de calor) y habilidades (radar y lista de niveles).
  - **Asignaturas:** mis asignaturas.
  - **Historial:** mis sesiones.
- **RF-1.2:** MIENTRAS una pestaña esté activa, EL SISTEMA mostrará solo su panel y ocultará los demás.
- **RF-1.3:** CUANDO se abra o se recargue la página, EL SISTEMA mostrará siempre la pestaña **Hoy** como activa.
- **RF-1.4:** EL SISTEMA no guardará cuál fue la última pestaña abierta.

### RF-2: Cambiar de pestaña
- **RF-2.1:** CUANDO el usuario pulse una pestaña, EL SISTEMA la marcará como activa y mostrará su panel sin recargar la página.
- **RF-2.2:** EL SISTEMA distinguirá visualmente la pestaña activa de las demás sin depender solo del color (por ejemplo, con un subrayado o un borde).
- **RF-2.3:** CUANDO el usuario cambie de pestaña, EL SISTEMA conservará lo que hubiera escrito en los formularios de otros paneles (por ejemplo, minutos sin guardar en «Hoy»).
- **RF-2.4:** CUANDO el usuario abra la pestaña «Progreso», EL SISTEMA mostrará el mapa de calor y el radar con el tamaño correcto para el ancho disponible.

### RF-3: Datos al día entre pestañas
- **RF-3.1:** CUANDO el usuario guarde una sesión en «Hoy», EL SISTEMA seguirá mostrando «Hoy» y, al abrir «Progreso» o «Historial», estos mostrarán ya la sesión nueva.
- **RF-3.2:** CUANDO el usuario añada, quite o cambie una asignatura en «Asignaturas», EL SISTEMA mostrará los cambios en los botones de «Hoy» y en las habilidades de «Progreso» al abrir esas pestañas.

### RF-4: Encabezado compacto
- **RF-4.1:** EL SISTEMA mostrará el encabezado en una sola línea con el título «Diario de Estudio» y el botón de cambio de tema.
- **RF-4.2:** EL SISTEMA dejará de mostrar la etiqueta «Tu espacio de aprendizaje» y el subtítulo «Registra tus sesiones y mantén tu racha viva.».
- **RF-4.3:** EL SISTEMA mostrará la barra de pestañas justo debajo del encabezado, en todos los tamaños de pantalla.

### RF-5: Accesibilidad
- **RF-5.1:** EL SISTEMA anunciará a los lectores de pantalla la barra como un grupo de pestañas, cuál está activa y qué panel controla cada una.
- **RF-5.2:** EL SISTEMA permitirá usar las pestañas con teclado: llegar con Tab, cambiar entre pestañas con las flechas izquierda y derecha, y llegar al contenido del panel con Tab.
- **RF-5.3:** EL SISTEMA mostrará un foco visible en la pestaña que tiene el foco del teclado.

### RF-6: Móvil
- **RF-6.1:** EL SISTEMA mostrará las cuatro pestañas en una sola fila en una pantalla de 375 px de ancho, sin desbordar la página.
- **RF-6.2:** EL SISTEMA dará a cada pestaña una zona de toque de al menos 44 px de alto.

## Requisitos no funcionales
- **RNF-1 (Simplicidad):** Cumple la constitución: sin dependencias ni paso de build; funciona abriendo la página con doble clic.
- **RNF-2 (Sin cambios de datos):** No se añade ni cambia ningún dato guardado.
- **RNF-3 (Sin regresiones):** Todo lo que funciona hoy (racha, estadísticas, registro, mapa de calor, habilidades, asignaturas, historial, modo oscuro) sigue funcionando igual dentro de su panel.
- **RNF-4 (Idioma):** Textos de la interfaz en español.

## Casos límite
- **Recargar estando en otra pestaña:** se vuelve a «Hoy» (RF-1.3).
- **Guardar una sesión con error (por ejemplo, fecha futura):** el mensaje de error se ve en «Hoy», sin cambiar de pestaña.
- **Cambiar de tema en cualquier pestaña:** todos los paneles usan el tema nuevo, incluido el radar, al abrirlos.
- **Girar el móvil o cambiar el tamaño de la ventana con «Progreso» oculto:** al abrir «Progreso», mapa y radar se ven con el tamaño correcto.
- **Sin sesiones ni asignaturas:** cada panel muestra sus mensajes de vacío actuales.

## Fuera de alcance
- Recordar la última pestaña abierta.
- Barra de pestañas fija abajo en el móvil.
- Cambiar de pestaña deslizando el dedo.
- Animaciones al cambiar de pestaña.
- Botón de acceso rápido para registrar desde otras pestañas.
- Cambiar el contenido o el comportamiento de las secciones existentes (solo se reparten en paneles).

## Criterios de finalización
- [ ] Hay cuatro pestañas (Hoy, Progreso, Asignaturas, Historial) con el contenido de RF-1.1, y solo se ve el panel activo.
- [ ] Al abrir o recargar la página, la pestaña activa es «Hoy».
- [ ] La pestaña activa se distingue sin depender solo del color.
- [ ] Lo escrito en un formulario se conserva al cambiar de pestaña.
- [ ] Mapa de calor y radar se ven bien al abrir «Progreso», también tras cambiar el tamaño de la ventana o el tema.
- [ ] Guardar una sesión o cambiar asignaturas se refleja en las demás pestañas.
- [ ] El encabezado ocupa una línea con el título y el botón de tema, sin etiqueta ni subtítulo.
- [ ] Las pestañas se usan con teclado (Tab y flechas) y los lectores de pantalla las anuncian como pestañas.
- [ ] A 375 px las cuatro pestañas caben en una fila, cada una con al menos 44 px de alto, y la página no desborda.
- [ ] Todo lo existente sigue funcionando; consola sin errores; pruebas automáticas en verde.

## Dudas abiertas
- Ninguna por ahora.

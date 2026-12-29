// Claves de localStorage
const CLAVE_SESIONES = "diarioEstudioSesiones";
const CLAVE_CONFIGURACION = "diarioEstudioConfiguracion";
const CLAVE_TEMA = "diarioEstudioTema";
const MAX_BOTONES_ASIGNATURAS = 20;

// Asignaturas precargadas (se pueden modificar y añadir más)
const ASIGNATURAS_INICIALES = [
  "Inglés",
  "Lenguajes de marcas",
  "Sostenibilidad",
  "Programación",
  "Digitalización",
  "Sistemas informáticos",
  "Bases de datos",
  "Entornos de desarrollo",
  "Empresa e iniciativa emprendedora",
  "Proyecto intermodular"
];

// Referencias a elementos de la página
const formulario = document.getElementById("formulario-sesion");
const campoFecha = document.getElementById("fecha");
const campoTema = document.getElementById("tema");
const campoMinutos = document.getElementById("minutos");
const mensajeFormulario = document.getElementById("mensaje-formulario");
const rachaNumero = document.getElementById("racha-numero");
const rachaTexto = document.getElementById("racha-texto");
const llamaRacha = document.getElementById("llama-racha");
const mejorRachaNumero = document.getElementById("mejor-racha-numero");
const mejorRachaTexto = document.getElementById("mejor-racha-texto");
const semanaMinutos = document.getElementById("semana-minutos");
const semanaMinutosTexto = document.getElementById("semana-minutos-texto");
const mesDias = document.getElementById("mes-dias");
const mesDiasTexto = document.getElementById("mes-dias-texto");
const listaSesiones = document.getElementById("lista-sesiones");
const estadoVacio = document.getElementById("estado-vacio");
const contadorSesiones = document.getElementById("contador-sesiones");
const botonTema = document.getElementById("boton-tema");
const botonesAsignaturas = document.getElementById("botones-asignaturas");
const contenedorOtros = document.getElementById("contenedor-otros");
const selectOtros = document.getElementById("select-otros");
const temaSeleccionado = document.getElementById("tema-seleccionado");
const nuevaAsignatura = document.getElementById("nueva-asignatura");
const botonAnadirAsignatura = document.getElementById("boton-anadir-asignatura");
const mensajeAsignaturas = document.getElementById("mensaje-asignaturas");
const listaAsignaturas = document.getElementById("lista-asignaturas");
const contadorAsignaturas = document.getElementById("contador-asignaturas");
const mapaRejilla = document.getElementById("mapa-rejilla");
const mapaMeses = document.getElementById("mapa-meses");
const mapaDetalle = document.getElementById("mapa-detalle");

// ---------------------
// Utilidades de fechas
// ---------------------

// Devuelve la fecha local en formato YYYY-MM-DD (sin usar UTC)
function obtenerFechaLocal(fecha) {
  const fechaBase = fecha || new Date();
  const anio = fechaBase.getFullYear();
  const mes = String(fechaBase.getMonth() + 1).padStart(2, "0");
  const dia = String(fechaBase.getDate()).padStart(2, "0");
  return anio + "-" + mes + "-" + dia;
}

// Suma (o resta) días a una fecha YYYY-MM-DD usando la hora local
function sumarDias(fechaTexto, dias) {
  const partes = fechaTexto.split("-");
  const anio = Number(partes[0]);
  const mes = Number(partes[1]);
  const dia = Number(partes[2]);
  const fecha = new Date(anio, mes - 1, dia + dias);
  return obtenerFechaLocal(fecha);
}

// Convierte YYYY-MM-DD a un formato fácil de leer en español
function formatearFecha(fechaTexto) {
  const partes = fechaTexto.split("-");
  if (partes.length !== 3) {
    return fechaTexto;
  }
  return partes[2] + "/" + partes[1] + "/" + partes[0];
}

// ---------------------
// Sesiones (localStorage)
// ---------------------

function cargarSesiones() {
  const datosGuardados = localStorage.getItem(CLAVE_SESIONES);

  if (!datosGuardados) {
    return [];
  }

  try {
    const sesiones = JSON.parse(datosGuardados);
    if (Array.isArray(sesiones)) {
      return sesiones;
    }
    return [];
  } catch (error) {
    return [];
  }
}

function guardarSesiones(sesiones) {
  localStorage.setItem(CLAVE_SESIONES, JSON.stringify(sesiones));
}

// ---------------------
// Configuración de asignaturas
// ---------------------

function normalizarTexto(texto) {
  return texto.trim().toLowerCase();
}

function cargarConfiguracion() {
  const datosGuardados = localStorage.getItem(CLAVE_CONFIGURACION);

  if (!datosGuardados) {
    // Primera vez: precargamos las asignaturas iniciales
    const configuracionInicial = { asignaturas: ASIGNATURAS_INICIALES.slice() };
    guardarConfiguracion(configuracionInicial);
    return configuracionInicial;
  }

  try {
    const configuracion = JSON.parse(datosGuardados);
    if (configuracion && Array.isArray(configuracion.asignaturas)) {
      const asignaturasLimpias = [];
      const vistas = {};

      for (let i = 0; i < configuracion.asignaturas.length; i++) {
        const nombre = String(configuracion.asignaturas[i] || "").trim();
        const clave = normalizarTexto(nombre);
        if (nombre && !vistas[clave]) {
          vistas[clave] = true;
          asignaturasLimpias.push(nombre);
        }
      }

      return { asignaturas: asignaturasLimpias };
    }
  } catch (error) {
    // Si hay un error, usamos la configuración inicial
  }

  const configuracionInicial = { asignaturas: ASIGNATURAS_INICIALES.slice() };
  guardarConfiguracion(configuracionInicial);
  return configuracionInicial;
}

function guardarConfiguracion(configuracion) {
  localStorage.setItem(CLAVE_CONFIGURACION, JSON.stringify(configuracion));
}

function obtenerAsignaturas() {
  return cargarConfiguracion().asignaturas;
}

// ---------------------
// Mensajes
// ---------------------

function mostrarMensaje(texto, tipo) {
  mensajeFormulario.textContent = texto;
  mensajeFormulario.className = "mensaje-formulario " + tipo;
}

function limpiarMensaje() {
  mensajeFormulario.textContent = "";
  mensajeFormulario.className = "mensaje-formulario";
}

function mostrarMensajeAsignaturas(texto, tipo) {
  mensajeAsignaturas.textContent = texto;
  mensajeAsignaturas.className = "mensaje-formulario " + tipo;
}

function limpiarMensajeAsignaturas() {
  mensajeAsignaturas.textContent = "";
  mensajeAsignaturas.className = "mensaje-formulario";
}

// ---------------------
// Modo oscuro
// ---------------------

function aplicarTema(tema) {
  const esOscuro = tema === "oscuro";
  document.body.classList.toggle("modo-oscuro", esOscuro);
  botonTema.textContent = esOscuro ? "Modo claro" : "Modo oscuro";
  botonTema.setAttribute("aria-pressed", String(esOscuro));
}

function cargarTema() {
  const temaGuardado = localStorage.getItem(CLAVE_TEMA);
  if (temaGuardado === "oscuro") {
    return "oscuro";
  }
  return "claro";
}

function cambiarTema() {
  const temaActual = document.body.classList.contains("modo-oscuro") ? "oscuro" : "claro";
  const nuevoTema = temaActual === "oscuro" ? "claro" : "oscuro";
  localStorage.setItem(CLAVE_TEMA, nuevoTema);
  aplicarTema(nuevoTema);
}

// ---------------------
// Rachas
// ---------------------

function calcularRacha(sesiones) {
  if (sesiones.length === 0) {
    return 0;
  }

  // Nos quedamos con los días únicos que tienen al menos una sesión
  const fechasUnicas = [];
  const fechasVistas = {};

  for (let i = 0; i < sesiones.length; i++) {
    const fecha = sesiones[i].fecha;
    if (fecha && !fechasVistas[fecha]) {
      fechasVistas[fecha] = true;
      fechasUnicas.push(fecha);
    }
  }

  // Ordenamos de más reciente a más antigua
  fechasUnicas.sort().reverse();

  const hoy = obtenerFechaLocal();
  const ayer = sumarDias(hoy, -1);
  let fechaInicio = "";

  // La racha termina hoy; si hoy no hay sesión pero ayer sí, sigue viva
  if (fechasUnicas[0] === hoy) {
    fechaInicio = hoy;
  } else if (fechasUnicas[0] === ayer) {
    fechaInicio = ayer;
  } else {
    return 0;
  }

  // Contamos días consecutivos hacia atrás desde la fecha de inicio
  let racha = 0;
  let fechaActual = fechaInicio;

  while (fechasVistas[fechaActual]) {
    racha++;
    fechaActual = sumarDias(fechaActual, -1);
  }

  return racha;
}

// Calcula la mejor racha conseguida nunca (días consecutivos con sesión)
function calcularMejorRacha(sesiones) {
  if (sesiones.length === 0) {
    return 0;
  }

  const hoy = obtenerFechaLocal();

  // Nos quedamos con los días únicos válidos (locales y no futuros)
  const fechasVistas = {};
  const fechasUnicas = [];

  for (let i = 0; i < sesiones.length; i++) {
    const fecha = sesiones[i].fecha;
    if (!fecha || fechasVistas[fecha]) {
      continue;
    }
    // Las fechas futuras no cuentan para la racha
    if (fecha > hoy) {
      continue;
    }
    fechasVistas[fecha] = true;
    fechasUnicas.push(fecha);
  }

  if (fechasUnicas.length === 0) {
    return 0;
  }

  // Ordenamos de más antigua a más reciente para recorrer los tramos
  fechasUnicas.sort();

  let mejorRacha = 1;
  let rachaActual = 1;

  for (let i = 1; i < fechasUnicas.length; i++) {
    const fechaAnterior = fechasUnicas[i - 1];
    const fechaEsperada = sumarDias(fechaAnterior, 1);

    if (fechasUnicas[i] === fechaEsperada) {
      rachaActual++;
      if (rachaActual > mejorRacha) {
        mejorRacha = rachaActual;
      }
    } else {
      rachaActual = 1;
    }
  }

  return mejorRacha;
}

function mostrarRacha(sesiones) {
  const racha = calcularRacha(sesiones);
  rachaNumero.textContent = String(racha);

  if (racha === 1) {
    rachaTexto.textContent = "Día seguido";
  } else {
    rachaTexto.textContent = "Días seguidos";
  }

  const mejorRacha = calcularMejorRacha(sesiones);
  mejorRachaNumero.textContent = String(mejorRacha);

  if (mejorRacha === 1) {
    mejorRachaTexto.textContent = "día";
  } else {
    mejorRachaTexto.textContent = "días";
  }
}

// Suma los minutos de las sesiones de esta semana (lunes a hoy, fecha local)
function calcularMinutosSemana(sesiones) {
  const hoy = obtenerFechaLocal();
  const partes = hoy.split("-");
  // getDay(): 0 = domingo, 1 = lunes... Lo adaptamos para que lunes sea 0
  const diaSemana = (new Date(Number(partes[0]), Number(partes[1]) - 1, Number(partes[2])).getDay() + 6) % 7;
  const inicioSemana = sumarDias(hoy, -diaSemana);

  let total = 0;

  for (let i = 0; i < sesiones.length; i++) {
    const sesion = sesiones[i];
    const fecha = sesion.fecha;

    // Solo cuentan las sesiones de esta semana; las fechas futuras no suman
    if (!fecha || fecha < inicioSemana || fecha > hoy) {
      continue;
    }

    const minutos = Number(sesion.minutos);
    if (Number.isInteger(minutos) && minutos > 0) {
      total += minutos;
    }
  }

  return total;
}

function mostrarMinutosSemana(sesiones) {
  const total = calcularMinutosSemana(sesiones);
  semanaMinutos.textContent = String(total);

  if (total === 1) {
    semanaMinutosTexto.textContent = "minuto";
  } else {
    semanaMinutosTexto.textContent = "minutos";
  }
}

// Cuenta los días únicos con sesiones desde el día 1 del mes hasta hoy (fecha local)
function contarDiasEstudiadosEsteMes(sesiones) {
  const hoy = obtenerFechaLocal();
  const inicioMes = hoy.slice(0, 7) + "-01";
  const diasVistos = {};

  for (let i = 0; i < sesiones.length; i++) {
    const fecha = sesiones[i].fecha;

    // Solo cuentan los días de este mes hasta hoy; las fechas futuras no suman
    if (!fecha || fecha < inicioMes || fecha > hoy) {
      continue;
    }

    diasVistos[fecha] = true;
  }

  return Object.keys(diasVistos).length;
}

function mostrarDiasEsteMes(sesiones) {
  const total = contarDiasEstudiadosEsteMes(sesiones);
  mesDias.textContent = String(total);

  if (total === 1) {
    mesDiasTexto.textContent = "día";
  } else {
    mesDiasTexto.textContent = "días";
  }
}

// ---------------------
// Asignaturas (UI)
// ---------------------

function obtenerAsignaturaSeleccionada() {
  return campoTema.value.trim();
}

function actualizarTextoAsignaturaSeleccionada() {
  const seleccionada = obtenerAsignaturaSeleccionada();
  if (seleccionada) {
    temaSeleccionado.textContent = seleccionada;
  } else {
    temaSeleccionado.textContent = "Ninguna";
  }
}

function seleccionarAsignatura(nombre) {
  campoTema.value = nombre;
  selectOtros.value = "";

  // Si la asignatura está en "Otros", marcamos el select
  const asignaturas = obtenerAsignaturas();
  const indice = asignaturas.indexOf(nombre);
  if (indice >= MAX_BOTONES_ASIGNATURAS) {
    selectOtros.value = nombre;
  }

  actualizarTextoAsignaturaSeleccionada();
  renderizarBotonesAsignaturas();
}

function renderizarBotonesAsignaturas() {
  const asignaturas = obtenerAsignaturas();
  const seleccionada = obtenerAsignaturaSeleccionada();

  botonesAsignaturas.innerHTML = "";
  const maxBotones = Math.min(asignaturas.length, MAX_BOTONES_ASIGNATURAS);

  for (let i = 0; i < maxBotones; i++) {
    const nombre = asignaturas[i];
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "boton-asignatura";
    boton.textContent = nombre;

    if (nombre === seleccionada) {
      boton.classList.add("activa");
    }

    boton.addEventListener("click", function () {
      seleccionarAsignatura(nombre);
      limpiarMensaje();
    });

    botonesAsignaturas.appendChild(boton);
  }

  // Desplegable para el resto (a partir de la 21)
  selectOtros.innerHTML = '<option value="">Elige otra asignatura</option>';
  if (asignaturas.length > MAX_BOTONES_ASIGNATURAS) {
    contenedorOtros.classList.remove("oculto");
    for (let i = MAX_BOTONES_ASIGNATURAS; i < asignaturas.length; i++) {
      const nombre = asignaturas[i];
      const opcion = document.createElement("option");
      opcion.value = nombre;
      opcion.textContent = nombre;
      selectOtros.appendChild(opcion);
    }
    if (seleccionada && asignaturas.indexOf(seleccionada) >= MAX_BOTONES_ASIGNATURAS) {
      selectOtros.value = seleccionada;
    }
  } else {
    contenedorOtros.classList.add("oculto");
  }

  actualizarTextoAsignaturaSeleccionada();
}

function renderizarListaAsignaturas() {
  const asignaturas = obtenerAsignaturas();
  listaAsignaturas.innerHTML = "";

  if (asignaturas.length === 1) {
    contadorAsignaturas.textContent = "1 asignatura";
  } else {
    contadorAsignaturas.textContent = asignaturas.length + " asignaturas";
  }

  for (let i = 0; i < asignaturas.length; i++) {
    const nombre = asignaturas[i];
    const item = document.createElement("li");
    item.className = "asignatura-item";

    const texto = document.createElement("span");
    texto.className = "asignatura-nombre";
    texto.textContent = nombre;

    const botonQuitar = document.createElement("button");
    botonQuitar.type = "button";
    botonQuitar.className = "boton-quitar";
    botonQuitar.textContent = "Quitar";
    botonQuitar.addEventListener("click", function () {
      quitarAsignatura(nombre);
    });

    item.appendChild(texto);
    item.appendChild(botonQuitar);
    listaAsignaturas.appendChild(item);
  }
}

function renderizarAsignaturas() {
  renderizarBotonesAsignaturas();
  renderizarListaAsignaturas();
}

function anadirAsignatura() {
  const nombre = nuevaAsignatura.value.trim();
  limpiarMensajeAsignaturas();

  if (nombre === "") {
    mostrarMensajeAsignaturas("Escribe el nombre de la asignatura.", "error");
    nuevaAsignatura.focus();
    return;
  }

  const configuracion = cargarConfiguracion();
  const yaExiste = configuracion.asignaturas.some(function (asignatura) {
    return normalizarTexto(asignatura) === normalizarTexto(nombre);
  });

  if (yaExiste) {
    mostrarMensajeAsignaturas("Esa asignatura ya está en la lista.", "error");
    nuevaAsignatura.focus();
    return;
  }

  configuracion.asignaturas.push(nombre);
  guardarConfiguracion(configuracion);
  nuevaAsignatura.value = "";
  mostrarMensajeAsignaturas("Asignatura añadida.", "exito");
  renderizarAsignaturas();
}

function quitarAsignatura(nombre) {
  limpiarMensajeAsignaturas();
  const configuracion = cargarConfiguracion();
  const nuevasAsignaturas = [];

  for (let i = 0; i < configuracion.asignaturas.length; i++) {
    if (configuracion.asignaturas[i] !== nombre) {
      nuevasAsignaturas.push(configuracion.asignaturas[i]);
    }
  }

  configuracion.asignaturas = nuevasAsignaturas;
  guardarConfiguracion(configuracion);

  // Si se quitó la asignatura seleccionada, limpiamos la selección
  if (obtenerAsignaturaSeleccionada() === nombre) {
    campoTema.value = "";
    selectOtros.value = "";
  }

  renderizarAsignaturas();
}

// ---------------------
// Sesiones (UI)
// ---------------------

function ordenarSesiones(sesiones) {
  const copia = sesiones.slice();

  copia.sort(function (a, b) {
    // Primero comparamos la fecha (más reciente primero)
    if (a.fecha > b.fecha) {
      return -1;
    }
    if (a.fecha < b.fecha) {
      return 1;
    }

    // Si la fecha es igual, mostramos antes la que se guardó más tarde
    return (b.id || 0) - (a.id || 0);
  });

  return copia;
}

function mostrarSesiones(sesiones) {
  const sesionesOrdenadas = ordenarSesiones(sesiones);
  listaSesiones.innerHTML = "";

  // Actualizamos el contador
  if (sesionesOrdenadas.length === 1) {
    contadorSesiones.textContent = "1 sesión";
  } else {
    contadorSesiones.textContent = sesionesOrdenadas.length + " sesiones";
  }

  // Mostramos un mensaje si no hay sesiones
  if (sesionesOrdenadas.length === 0) {
    estadoVacio.classList.remove("oculto");
    return;
  }

  estadoVacio.classList.add("oculto");

  // Creamos un elemento de lista por cada sesión
  for (let i = 0; i < sesionesOrdenadas.length; i++) {
    const sesion = sesionesOrdenadas[i];
    const item = document.createElement("li");
    item.className = "sesion-item";

    const info = document.createElement("div");
    info.className = "sesion-info";

    const tema = document.createElement("p");
    tema.className = "sesion-tema";
    tema.textContent = sesion.tema;

    const fecha = document.createElement("p");
    fecha.className = "sesion-fecha";
    fecha.textContent = formatearFecha(sesion.fecha);

    info.appendChild(tema);
    info.appendChild(fecha);

    const minutos = document.createElement("span");
    minutos.className = "sesion-minutos";
    minutos.textContent = sesion.minutos + " min";

    item.appendChild(info);
    item.appendChild(minutos);
    listaSesiones.appendChild(item);
  }
}

// ---------------------
// Mapa de calor (los cálculos están en heatmap-logic.js)
// ---------------------

function mostrarDetalleMapa(texto) {
  mapaDetalle.textContent = texto;
}

function crearCeldaMapa(dia) {
  const celda = document.createElement("button");
  celda.type = "button";
  celda.className = "mapa-celda nivel-" + dia.level;
  celda.setAttribute("aria-label", dia.label);

  // Ratón: se muestra al entrar y se oculta al salir
  celda.addEventListener("pointerenter", function (evento) {
    if (evento.pointerType === "mouse") {
      mostrarDetalleMapa(dia.detail);
    }
  });
  celda.addEventListener("pointerleave", function (evento) {
    if (evento.pointerType === "mouse") {
      mostrarDetalleMapa("");
    }
  });

  // Teclado (foco, Enter, Espacio) y toque: activación explícita
  celda.addEventListener("focus", function () {
    mostrarDetalleMapa(dia.detail);
  });
  celda.addEventListener("blur", function () {
    mostrarDetalleMapa("");
  });
  celda.addEventListener("click", function () {
    mostrarDetalleMapa(dia.detail);
  });

  return celda;
}

function mostrarMapaCalor(sesiones) {
  const modelo = HeatmapLogic.buildHeatmapModel(sesiones, obtenerFechaLocal(), HeatmapLogic.WINDOW_DAYS);
  mapaRejilla.innerHTML = "";
  mapaMeses.innerHTML = "";
  mostrarDetalleMapa("");

  for (let s = 0; s < modelo.weeks.length; s++) {
    const semana = modelo.weeks[s];
    for (let d = 0; d < 7; d++) {
      if (semana[d]) {
        mapaRejilla.appendChild(crearCeldaMapa(semana[d]));
      } else {
        // Hueco fuera de la ventana de 84 días: solo ocupa sitio
        const hueco = document.createElement("span");
        hueco.className = "mapa-hueco";
        hueco.setAttribute("aria-hidden", "true");
        mapaRejilla.appendChild(hueco);
      }
    }
  }

  for (let i = 0; i < modelo.monthLabels.length; i++) {
    const etiqueta = document.createElement("span");
    etiqueta.textContent = modelo.monthLabels[i].label;
    etiqueta.style.gridColumn = String(modelo.monthLabels[i].weekIndex + 1);
    mapaMeses.appendChild(etiqueta);
  }
}

function actualizarPantalla() {
  const sesiones = cargarSesiones();
  mostrarRacha(sesiones);
  mostrarMinutosSemana(sesiones);
  mostrarDiasEsteMes(sesiones);
  mostrarMapaCalor(sesiones);
  mostrarSesiones(sesiones);
}

// ---------------------
// Guardar sesión
// ---------------------

function guardarNuevaSesion(evento) {
  evento.preventDefault();
  limpiarMensaje();

  const fecha = campoFecha.value;
  const tema = campoTema.value.trim();
  const minutosTexto = campoMinutos.value;
  const minutos = Number(minutosTexto);

  // Comprobamos que los datos sean válidos
  if (!fecha) {
    mostrarMensaje("Por favor, elige una fecha.", "error");
    campoFecha.focus();
    return;
  }

  if (tema === "") {
    mostrarMensaje("Por favor, elige una asignatura.", "error");
    return;
  }

  if (!Number.isInteger(minutos) || minutos <= 0) {
    mostrarMensaje("Los minutos deben ser un número mayor que 0.", "error");
    campoMinutos.focus();
    return;
  }

  // Creamos la nueva sesión
  const nuevaSesion = {
    id: Date.now(),
    fecha: fecha,
    tema: tema,
    minutos: minutos
  };

  // La guardamos junto con las anteriores
  const sesiones = cargarSesiones();
  sesiones.push(nuevaSesion);
  guardarSesiones(sesiones);

  // Limpiamos el formulario y actualizamos la pantalla
  formulario.reset();
  campoFecha.value = obtenerFechaLocal();
  // Mantenemos la asignatura seleccionada para la próxima sesión
  campoTema.value = tema;
  renderizarBotonesAsignaturas();
  mostrarMensaje("Sesión guardada correctamente.", "exito");
  actualizarPantalla();
}

// ---------------------
// Llama en pixel art
// ---------------------

// Cada carácter representa un color; "." deja el píxel vacío
const COLORES_LLAMA = {
  "1": "#9a3412", // contorno
  "2": "#ea580c", // naranja principal
  "3": "#fb923c", // naranja claro
  "4": "#fed7aa", // centro luminoso
};

// Cuatro fotogramas de 16x16: cambia la punta, el centro y las chispas
const FOTOGRAMAS_LLAMA = [
  [
    "................",
    ".......3........",
    "......343.......",
    "......323.......",
    ".....3223.......",
    ".....32323......",
    "....2322323.....",
    "...2323322323...",
    "...2233443322...",
    "..232344443223..",
    "..223344443322..",
    ".23223344433223.",
    ".22322334433222.",
    ".12232233432221.",
    "..112222222211..",
    "....11111111....",
  ],
  [
    "..3.............",
    "........3.......",
    ".......343......",
    ".......323......",
    "......3223......",
    ".....32323......",
    "....2322323.....",
    "...2323322323...",
    "...2233443322...",
    "..232344443223..",
    "..223344443322..",
    ".23223344433223.",
    ".22322334433222.",
    ".12232233432221.",
    "..112222222211..",
    "....11111111....",
  ],
  [
    ".............3..",
    ".......3........",
    "......343.......",
    ".....3323.......",
    ".....3223.......",
    ".....32323......",
    "....2322323.....",
    "...2323322323...",
    "...2233443322...",
    "..232344443223..",
    "..223344443322..",
    ".23223344433223.",
    ".22322334433222.",
    ".12232233432221.",
    "..112222222211..",
    "....11111111....",
  ],
  [
    "..3..........3..",
    ".......4........",
    "......343.......",
    "......323.......",
    ".....3223.......",
    ".....32423......",
    "....2322323.....",
    "...2323442323...",
    "...2234443322...",
    "..232344443223..",
    "..223444443322..",
    ".23223344433223.",
    ".22322344433222.",
    ".12232233432221.",
    "..112222222211..",
    "....11111111....",
  ],
];

function dibujarLlama(fotograma) {
  const contexto = llamaRacha.getContext("2d");
  contexto.clearRect(0, 0, llamaRacha.width, llamaRacha.height);

  for (let fila = 0; fila < fotograma.length; fila++) {
    for (let columna = 0; columna < fotograma[fila].length; columna++) {
      const color = COLORES_LLAMA[fotograma[fila][columna]];
      if (color) {
        contexto.fillStyle = color;
        contexto.fillRect(columna, fila, 1, 1);
      }
    }
  }
}

function iniciarLlama() {
  dibujarLlama(FOTOGRAMAS_LLAMA[0]);

  // Si el sistema pide menos movimiento, la llama se queda quieta
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  let indice = 0;
  window.setInterval(function () {
    indice = (indice + 1) % FOTOGRAMAS_LLAMA.length;
    dibujarLlama(FOTOGRAMAS_LLAMA[indice]);
  }, 240);
}

// ---------------------
// Inicio
// ---------------------

function iniciar() {
  aplicarTema(cargarTema());
  botonTema.addEventListener("click", cambiarTema);

  campoFecha.value = obtenerFechaLocal();
  formulario.addEventListener("submit", guardarNuevaSesion);

  botonAnadirAsignatura.addEventListener("click", anadirAsignatura);
  nuevaAsignatura.addEventListener("keydown", function (evento) {
    if (evento.key === "Enter") {
      evento.preventDefault();
      anadirAsignatura();
    }
  });

  selectOtros.addEventListener("change", function () {
    const valor = selectOtros.value;
    if (valor) {
      seleccionarAsignatura(valor);
      limpiarMensaje();
    }
  });

  renderizarAsignaturas();
  actualizarPantalla();
  iniciarLlama();
}

iniciar();

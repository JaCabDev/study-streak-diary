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

// Grupo y dificultad por defecto de las asignaturas iniciales.
// Solo se usan si la asignatura aún no tiene ese dato guardado.
const DETALLES_INICIALES = {
  "Programación": { grupo: "Desarrollo", dificultad: "dificil" },
  "Entornos de desarrollo": { grupo: "Desarrollo", dificultad: "media" },
  "Lenguajes de marcas": { grupo: "Desarrollo", dificultad: "media" },
  "Bases de datos": { grupo: "Sistemas y datos", dificultad: "dificil" },
  "Sistemas informáticos": { grupo: "Sistemas y datos", dificultad: "media" },
  "Digitalización": { grupo: "Transversales", dificultad: "facil" },
  "Sostenibilidad": { grupo: "Transversales", dificultad: "facil" },
  "Empresa e iniciativa emprendedora": { grupo: "Transversales", dificultad: "facil" },
  "Inglés": { grupo: "Idiomas", dificultad: "media" },
  "Proyecto intermodular": { grupo: "Proyecto", dificultad: "dificil" }
};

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
const nuevaDificultad = document.getElementById("nueva-dificultad");
const botonAnadirAsignatura = document.getElementById("boton-anadir-asignatura");
const mensajeAsignaturas = document.getElementById("mensaje-asignaturas");
const listaAsignaturas = document.getElementById("lista-asignaturas");
const contadorAsignaturas = document.getElementById("contador-asignaturas");
const mapaRejilla = document.getElementById("mapa-rejilla");
const mapaMeses = document.getElementById("mapa-meses");
const mapaDetalle = document.getElementById("mapa-detalle");
const listaHabilidades = document.getElementById("lista-habilidades");
const habilidadesVacio = document.getElementById("habilidades-vacio");
const radarContenedor = document.getElementById("radar-contenedor");
const radarCanvas = document.getElementById("radar-habilidades");
const radarAviso = document.getElementById("radar-aviso");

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

// Cómo se muestra cada dificultad (los valores guardados son "facil", "media" y "dificil")
const DIFICULTADES = {
  facil: { emoji: "🟢", texto: "Fácil" },
  media: { emoji: "🟡", texto: "Media" },
  dificil: { emoji: "🔴", texto: "Difícil" }
};

// Dificultad vigente de una asignatura; si no tiene o no es válida, "media"
function obtenerDificultad(configuracion, nombre) {
  const detalle = configuracion.detalles[nombre];
  return SkillsLogic.normalizeDifficulty(detalle ? detalle.dificultad : undefined);
}

function cambiarDificultad(nombre, dificultad) {
  const configuracion = cargarConfiguracion();
  const detalleAnterior = configuracion.detalles[nombre] || {};
  // Copiamos lo que ya hubiera (por ejemplo, el grupo) y cambiamos solo la dificultad
  configuracion.detalles[nombre] = Object.assign({}, detalleAnterior, { dificultad: dificultad });
  guardarConfiguracion(configuracion);
  renderizarAsignaturas();
}

function normalizarTexto(texto) {
  return texto.trim().toLowerCase();
}

function cargarConfiguracion() {
  const datosGuardados = localStorage.getItem(CLAVE_CONFIGURACION);

  if (!datosGuardados) {
    // Primera vez: precargamos las asignaturas iniciales
    const configuracionInicial = SkillsLogic.applyDefaultDetails({ asignaturas: ASIGNATURAS_INICIALES.slice(), detalles: {} }, DETALLES_INICIALES);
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

      // "detalles" (dificultad y grupo) es opcional: las configuraciones antiguas no lo tienen.
      // Solo conservamos los de asignaturas que siguen en la lista.
      const detallesGuardados = configuracion.detalles;
      const detallesLimpios = {};
      if (detallesGuardados && typeof detallesGuardados === "object") {
        for (let i = 0; i < asignaturasLimpias.length; i++) {
          const nombre = asignaturasLimpias[i];
          if (detallesGuardados[nombre] && typeof detallesGuardados[nombre] === "object") {
            detallesLimpios[nombre] = detallesGuardados[nombre];
          }
        }
      }

      return SkillsLogic.applyDefaultDetails({ asignaturas: asignaturasLimpias, detalles: detallesLimpios }, DETALLES_INICIALES);
    }
  } catch (error) {
    // Si hay un error, usamos la configuración inicial
  }

  const configuracionInicial = SkillsLogic.applyDefaultDetails({ asignaturas: ASIGNATURAS_INICIALES.slice(), detalles: {} }, DETALLES_INICIALES);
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
  // Pantalla ancha: texto que alterna. Móvil: solo el icono (el CSS elige qué
  // se ve) y el nombre fijo «Modo oscuro» que ya está en el HTML (RF-4.3)
  botonTema.querySelector(".tema-texto").textContent = esOscuro ? "Modo claro" : "Modo oscuro";
  botonTema.querySelector(".tema-icono").textContent = esOscuro ? "☀️" : "🌙";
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
  // El radar se dibuja con los colores del tema: hay que redibujarlo
  mostrarHabilidades();
}

// ---------------------
// Rachas
// ---------------------

function calcularRacha(sesiones) {
  if (sesiones.length === 0) {
    return 0;
  }

  const hoy = obtenerFechaLocal();

  // Nos quedamos con los días únicos que tienen al menos una sesión.
  // Las fechas futuras no cuentan (las fechas "AAAA-MM-DD" se comparan bien como texto).
  const fechasUnicas = [];
  const fechasVistas = {};

  for (let i = 0; i < sesiones.length; i++) {
    const fecha = sesiones[i].fecha;
    if (fecha && fecha <= hoy && !fechasVistas[fecha]) {
      fechasVistas[fecha] = true;
      fechasUnicas.push(fecha);
    }
  }

  // Ordenamos de más reciente a más antigua
  fechasUnicas.sort().reverse();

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
  const configuracion = cargarConfiguracion();
  const asignaturas = configuracion.asignaturas;
  const seleccionada = obtenerAsignaturaSeleccionada();

  botonesAsignaturas.innerHTML = "";
  const maxBotones = Math.min(asignaturas.length, MAX_BOTONES_ASIGNATURAS);

  for (let i = 0; i < maxBotones; i++) {
    const nombre = asignaturas[i];
    const dificultad = DIFICULTADES[obtenerDificultad(configuracion, nombre)];
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "boton-asignatura";
    boton.textContent = dificultad.emoji + " " + nombre;
    boton.setAttribute("aria-label", nombre + ", dificultad " + dificultad.texto.toLowerCase());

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

// Desplegable para cambiar la dificultad; muestra el emoticono y el texto de la vigente
function crearSelectorDificultad(configuracion, nombre) {
  const selector = document.createElement("select");
  selector.className = "campo-select select-dificultad select-dificultad-item";
  selector.setAttribute("aria-label", "Dificultad de " + nombre);

  const claves = ["facil", "media", "dificil"];
  for (let i = 0; i < claves.length; i++) {
    const opcion = document.createElement("option");
    opcion.value = claves[i];
    opcion.textContent = DIFICULTADES[claves[i]].emoji + " " + DIFICULTADES[claves[i]].texto;
    selector.appendChild(opcion);
  }
  selector.value = obtenerDificultad(configuracion, nombre);

  selector.addEventListener("change", function () {
    cambiarDificultad(nombre, selector.value);
  });

  return selector;
}

function cambiarGrupo(nombre, grupo) {
  const configuracion = cargarConfiguracion();
  const detalleAnterior = configuracion.detalles[nombre] || {};
  // Copiamos lo que ya hubiera (por ejemplo, la dificultad) y cambiamos solo el grupo
  configuracion.detalles[nombre] = Object.assign({}, detalleAnterior, { grupo: grupo.trim() });
  guardarConfiguracion(configuracion);
  renderizarAsignaturas();
}

// Campo de texto para el grupo; si se deja vacío, la asignatura va a "General"
function crearCampoGrupo(configuracion, nombre) {
  const campo = document.createElement("input");
  campo.type = "text";
  campo.className = "input-grupo";
  campo.maxLength = 30;
  campo.placeholder = "General";
  campo.setAttribute("aria-label", "Grupo de " + nombre);
  const detalle = configuracion.detalles[nombre];
  campo.value = detalle && typeof detalle.grupo === "string" ? detalle.grupo : "";

  // "change" salta al salir del campo o al pulsar Enter
  campo.addEventListener("change", function () {
    cambiarGrupo(nombre, campo.value);
  });

  return campo;
}

function renderizarListaAsignaturas() {
  const configuracion = cargarConfiguracion();
  const asignaturas = configuracion.asignaturas;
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

    const controles = document.createElement("div");
    controles.className = "asignatura-controles";
    controles.appendChild(crearCampoGrupo(configuracion, nombre));
    controles.appendChild(crearSelectorDificultad(configuracion, nombre));
    controles.appendChild(botonQuitar);

    item.appendChild(texto);
    item.appendChild(controles);
    listaAsignaturas.appendChild(item);
  }
}

function renderizarAsignaturas() {
  renderizarBotonesAsignaturas();
  renderizarListaAsignaturas();
  // Añadir, quitar o cambiar la dificultad de una asignatura también cambia la lista de habilidades
  mostrarHabilidades();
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

  // La dificultad es obligatoria: no hay ninguna opción elegida por defecto
  const dificultad = nuevaDificultad.value;
  if (dificultad === "") {
    mostrarMensajeAsignaturas("Elige la dificultad de la asignatura.", "error");
    nuevaDificultad.focus();
    return;
  }

  configuracion.asignaturas.push(nombre);
  configuracion.detalles[nombre] = { dificultad: dificultad };
  guardarConfiguracion(configuracion);
  nuevaAsignatura.value = "";
  nuevaDificultad.value = "";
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
  // Al quitar una asignatura olvidamos su dificultad y su grupo (sus sesiones no se borran)
  delete configuracion.detalles[nombre];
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

// ---------------------
// Habilidades (los cálculos están en skills-logic.js)
// ---------------------

function crearFilaHabilidad(asignatura) {
  const dificultad = DIFICULTADES[asignatura.difficulty];
  const info = asignatura.info;

  const item = document.createElement("li");
  item.className = "habilidad-item";

  const cabecera = document.createElement("div");
  cabecera.className = "habilidad-cabecera";

  const nombre = document.createElement("span");
  nombre.className = "habilidad-nombre";
  nombre.textContent = dificultad.emoji + " " + asignatura.name;
  nombre.setAttribute("aria-label", asignatura.name + ", dificultad " + dificultad.texto.toLowerCase());

  const datos = document.createElement("span");
  datos.className = "habilidad-datos";
  datos.textContent = "Nivel " + info.level + " · " + info.shownXp + " XP · faltan " + info.missingXp + " XP";

  cabecera.appendChild(nombre);
  cabecera.appendChild(datos);

  // Barra de progreso hacia el siguiente nivel
  const barra = document.createElement("progress");
  barra.className = "habilidad-barra";
  barra.max = 1;
  barra.value = info.progress;
  barra.setAttribute("aria-label", "Progreso de " + asignatura.name + " hacia el nivel " + (info.level + 1));

  item.appendChild(cabecera);
  item.appendChild(barra);
  return item;
}

// Texto "Nivel N · X XP · faltan Y XP" de una asignatura o un grupo
function textoNivel(info) {
  return "Nivel " + info.level + " · " + info.shownXp + " XP · faltan " + info.missingXp + " XP";
}

// Bloque de un grupo: su nivel y barra, y dentro la lista de sus asignaturas
function crearBloqueGrupo(grupo) {
  const item = document.createElement("li");
  item.className = "grupo-item";

  const cabecera = document.createElement("div");
  cabecera.className = "habilidad-cabecera";

  const nombre = document.createElement("span");
  nombre.className = "grupo-nombre";
  nombre.textContent = grupo.name;

  const datos = document.createElement("span");
  datos.className = "habilidad-datos";
  datos.textContent = textoNivel(grupo.info);

  cabecera.appendChild(nombre);
  cabecera.appendChild(datos);

  const barra = document.createElement("progress");
  barra.className = "habilidad-barra";
  barra.max = 1;
  barra.value = grupo.info.progress;
  barra.setAttribute("aria-label", "Progreso del grupo " + grupo.name + " hacia el nivel " + (grupo.info.level + 1));

  item.appendChild(cabecera);
  item.appendChild(barra);

  if (grupo.subjects.length > 0) {
    const lista = document.createElement("ul");
    lista.className = "lista-habilidades lista-habilidades-grupo";
    for (let i = 0; i < grupo.subjects.length; i++) {
      lista.appendChild(crearFilaHabilidad(grupo.subjects[i]));
    }
    item.appendChild(lista);
  } else {
    // "General" creado solo con la experiencia de asignaturas borradas
    const nota = document.createElement("p");
    nota.className = "grupo-nota";
    nota.textContent = "XP de asignaturas eliminadas.";
    item.appendChild(nota);
  }

  return item;
}

// Lee un color definido en styles.css, para que el radar cambie con el tema
function colorDelTema(variable) {
  return getComputedStyle(document.body).getPropertyValue(variable).trim();
}

// Recorta un texto con "…" hasta que quepa en el ancho indicado
function recortarTexto(contexto, texto, anchoMaximo) {
  if (contexto.measureText(texto).width <= anchoMaximo) {
    return texto;
  }
  let recortado = texto;
  while (recortado.length > 1 && contexto.measureText(recortado + "…").width > anchoMaximo) {
    recortado = recortado.slice(0, -1);
  }
  return recortado + "…";
}

function trazarPoligono(contexto, puntos) {
  contexto.beginPath();
  for (let i = 0; i < puntos.length; i++) {
    if (i === 0) {
      contexto.moveTo(puntos[i].x, puntos[i].y);
    } else {
      contexto.lineTo(puntos[i].x, puntos[i].y);
    }
  }
  contexto.closePath();
}

// Da al canvas del radar un tamaño en px de pantalla (nítido en pantallas densas)
function ajustarTamanoRadar(tamano, escalaPantalla) {
  radarCanvas.width = tamano * escalaPantalla;
  radarCanvas.height = tamano * escalaPantalla;
  radarCanvas.style.width = tamano + "px";
  radarCanvas.style.height = tamano + "px";
}

function dibujarRadar(grupos) {
  // Con «Progreso» oculto el contenedor mide 0: no tocamos el canvas y se
  // redibuja al abrir la pestaña (spec 003, RF-2.5)
  if (radarContenedor.clientWidth === 0) {
    return;
  }

  // El tamaño se adapta al ancho disponible (máximo 320 px).
  // Antes de medir encogemos el canvas: si no, el dibujo anterior ensancha el
  // contenedor y el radar nunca se haría más pequeño.
  radarCanvas.style.width = "0px";
  radarCanvas.style.height = "0px";
  let tamano = Math.min(radarContenedor.clientWidth, 320);
  const escalaPantalla = window.devicePixelRatio || 1;
  ajustarTamanoRadar(tamano, escalaPantalla);

  // Al crecer el canvas puede aparecer la barra de scroll y estrechar el
  // contenedor. Si el ancho cambió, se ajusta al nuevo una sola vez (sin
  // volver a encoger, que quitaría otra vez la barra) para no entrar en un
  // bucle (ajuste aprobado en spec 003, T7).
  const tamanoNuevo = Math.min(radarContenedor.clientWidth, 320);
  if (tamanoNuevo !== tamano && tamanoNuevo > 0) {
    tamano = tamanoNuevo;
    ajustarTamanoRadar(tamano, escalaPantalla);
  }

  const contexto = radarCanvas.getContext("2d");
  contexto.setTransform(escalaPantalla, 0, 0, escalaPantalla, 0, 0);
  contexto.clearRect(0, 0, tamano, tamano);

  const centro = tamano / 2;
  // Espacio alrededor del radar para escribir los nombres de los grupos
  const margenNombres = 70;
  const separacionNombre = 10;
  const radio = centro - margenNombres;
  const escala = SkillsLogic.getRadarScale(grupos);
  const numeroGrupos = grupos.length;

  const colorLineas = colorDelTema("--borde");
  const colorTexto = colorDelTema("--texto");
  const colorRelleno = colorDelTema("--primario");

  // Anillos: uno por cada nivel de la escala
  contexto.lineWidth = 1;
  contexto.strokeStyle = colorLineas;
  for (let nivel = 1; nivel <= escala; nivel++) {
    const valores = [];
    for (let i = 0; i < numeroGrupos; i++) {
      valores.push(nivel);
    }
    trazarPoligono(contexto, SkillsLogic.getRadarPoints(valores, escala, centro, centro, radio));
    contexto.stroke();
  }

  // Ejes: del centro a cada punta
  const bordes = SkillsLogic.getRadarPoints(grupos.map(function () { return escala; }), escala, centro, centro, radio);
  for (let i = 0; i < bordes.length; i++) {
    contexto.beginPath();
    contexto.moveTo(centro, centro);
    contexto.lineTo(bordes[i].x, bordes[i].y);
    contexto.stroke();
  }

  // Polígono con el nivel (con progreso) de cada grupo
  const niveles = grupos.map(function (grupo) { return grupo.info.levelWithProgress; });
  const puntos = SkillsLogic.getRadarPoints(niveles, escala, centro, centro, radio);
  trazarPoligono(contexto, puntos);
  contexto.globalAlpha = 0.3;
  contexto.fillStyle = colorRelleno;
  contexto.fill();
  contexto.globalAlpha = 1;
  contexto.lineWidth = 2;
  contexto.strokeStyle = colorRelleno;
  contexto.stroke();

  // Nombre de cada grupo junto a su punta
  const posicionesNombres = SkillsLogic.getRadarPoints(grupos.map(function () { return escala; }), escala, centro, centro, radio + separacionNombre);
  contexto.font = "12px system-ui, sans-serif";
  contexto.fillStyle = colorTexto;
  for (let i = 0; i < numeroGrupos; i++) {
    const posicion = posicionesNombres[i];
    if (posicion.x < centro - 1) {
      contexto.textAlign = "right";
    } else if (posicion.x > centro + 1) {
      contexto.textAlign = "left";
    } else {
      contexto.textAlign = "center";
    }
    contexto.textBaseline = posicion.y < centro - 1 ? "bottom" : (posicion.y > centro + 1 ? "top" : "middle");
    // Ancho libre hasta el borde del canvas (con 4 px de holgura)
    let anchoMaximo;
    if (contexto.textAlign === "left") {
      anchoMaximo = tamano - posicion.x - 4;
    } else if (contexto.textAlign === "right") {
      anchoMaximo = posicion.x - 4;
    } else {
      anchoMaximo = tamano - 8;
    }
    contexto.fillText(recortarTexto(contexto, grupos[i].name, anchoMaximo), posicion.x, posicion.y);
  }

  // Resumen para lectores de pantalla (la lista de abajo tiene el detalle completo)
  const resumen = grupos.map(function (grupo) { return grupo.name + " nivel " + grupo.info.level; }).join(", ");
  radarCanvas.setAttribute("aria-label", "Radar de habilidades por grupo: " + resumen);
}

function mostrarHabilidades() {
  const modelo = SkillsLogic.buildSkillsModel(cargarSesiones(), cargarConfiguracion(), obtenerFechaLocal());
  listaHabilidades.innerHTML = "";

  // Radar solo con 3 grupos o más; si no, aviso
  if (modelo.showRadar) {
    radarContenedor.classList.remove("oculto");
    radarAviso.classList.add("oculto");
    dibujarRadar(modelo.groups);
  } else {
    radarContenedor.classList.add("oculto");
    radarAviso.classList.remove("oculto");
  }

  if (modelo.subjects.length === 0 && modelo.groups.length === 0) {
    habilidadesVacio.classList.remove("oculto");
    return;
  }
  habilidadesVacio.classList.add("oculto");

  for (let i = 0; i < modelo.groups.length; i++) {
    listaHabilidades.appendChild(crearBloqueGrupo(modelo.groups[i]));
  }
}

function actualizarPantalla() {
  const sesiones = cargarSesiones();
  mostrarRacha(sesiones);
  mostrarMinutosSemana(sesiones);
  mostrarDiasEsteMes(sesiones);
  mostrarMapaCalor(sesiones);
  mostrarHabilidades();
  mostrarSesiones(sesiones);
}

// ---------------------
// Guardar sesión
// ---------------------

// Pone hoy en el campo fecha y no deja elegir días posteriores en el calendario
function ponerFechaDeHoy() {
  const hoy = obtenerFechaLocal();
  campoFecha.value = hoy;
  campoFecha.max = hoy;
}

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

  // Las fechas tienen formato AAAA-MM-DD, así que se pueden comparar como texto
  if (fecha > obtenerFechaLocal()) {
    mostrarMensaje("No puedes registrar sesiones en fechas futuras.", "error");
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

  // Creamos la nueva sesión. Guarda la dificultad que tiene ahora su asignatura,
  // para que cambiarla más adelante no altere la experiencia ya ganada.
  const nuevaSesion = {
    id: Date.now(),
    fecha: fecha,
    tema: tema,
    minutos: minutos,
    dificultad: obtenerDificultad(cargarConfiguracion(), tema)
  };

  // La guardamos junto con las anteriores
  const sesiones = cargarSesiones();
  sesiones.push(nuevaSesion);
  guardarSesiones(sesiones);

  // Limpiamos el formulario y actualizamos la pantalla
  formulario.reset();
  ponerFechaDeHoy();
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
// Pestañas (spec 003)
// ---------------------

const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
// Always starts on «Hoy» (index 0); it is never saved (RF-1.3, RF-1.4)
let activeTabIndex = 0;
// Heat map horizontal scroll saved when leaving «Progreso» (null = never opened)
let heatmapScroll = null;
const mapaScroll = document.querySelector(".mapa-scroll");

function activateTab(index) {
  // 1. Activating the tab that is already active does nothing (RF-2.1)
  if (index === activeTabIndex) {
    return;
  }

  // 2. Leaving «Progreso»: save the heat map scroll, because hiding the panel
  //    resets it to 0 (RF-2.6). Only in memory, never in localStorage.
  if (tabs[activeTabIndex].id === "pestana-progreso") {
    heatmapScroll = { left: mapaScroll.scrollLeft, viewportWidth: window.innerWidth };
  }

  // 3. Mark the active tab and show only its panel (RF-1.2, RF-5.2, RF-5.7)
  tabs.forEach(function (tab, i) {
    const isActive = i === index;
    tab.setAttribute("aria-selected", isActive ? "true" : "false");
    tab.tabIndex = isActive ? 0 : -1;
    document.getElementById(tab.getAttribute("aria-controls")).hidden = !isActive;
  });
  activeTabIndex = index;

  // 4. Entering «Progreso»: redraw the radar now that the panel is visible (RF-2.4)
  if (tabs[index].id === "pestana-progreso") {
    mostrarHabilidades();
    // Restore the map scroll only if the window width did not change; the first
    // time, or after a width change, it goes back to the left (RF-2.6).
    // innerWidth includes the scrollbar, so the radar redraw does not change it.
    const sameWidth = heatmapScroll !== null && heatmapScroll.viewportWidth === window.innerWidth;
    mapaScroll.scrollLeft = sameWidth ? heatmapScroll.left : 0;
  }

  // 5. Back to the top, focus on the activated tab (RF-2.7)
  window.scrollTo(0, 0);
  tabs[index].focus();
}

// ---------------------
// Inicio
// ---------------------

function iniciar() {
  aplicarTema(cargarTema());
  botonTema.addEventListener("click", cambiarTema);

  ponerFechaDeHoy();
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

  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () {
      activateTab(i);
    });
  });

  // Arrows, Home and End move between tabs. Enter and Space already fire
  // "click" on a <button>, so they are covered by the listener above (RF-5.5).
  document.querySelector('[role="tablist"]').addEventListener("keydown", function (evento) {
    const currentIndex = tabs.indexOf(evento.target);
    if (currentIndex === -1) {
      return;
    }
    const nextIndex = TabsLogic.getNextTabIndex(currentIndex, evento.key, tabs.length);
    if (nextIndex >= 0) {
      evento.preventDefault();
      activateTab(nextIndex);
    }
  });

  renderizarAsignaturas();
  actualizarPantalla();
  iniciarLlama();

  // Si cambia el ancho de la ventana, el radar se redibuja a su nuevo tamaño
  window.addEventListener("resize", mostrarHabilidades);
}

iniciar();

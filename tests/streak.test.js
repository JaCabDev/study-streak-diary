process.env.TZ = "Europe/Madrid"; // Must be the first line: before any require or Date (RF-7.2)

const test = require("node:test");
const assert = require("node:assert/strict");
const S = require("../streak-logic.js");

// "Today" is always fixed so the tests are deterministic (Wednesday).
const TODAY = "2026-12-30";

function session(fecha, minutos) {
  return { id: 1, fecha: fecha, tema: "Programación", minutos: minutos };
}

// T2 — RF-7.2
test("la zona horaria de España está aplicada (desfase -60 en enero y -120 en julio)", () => {
  assert.equal(new Date(2026, 0, 15).getTimezoneOffset(), -60);
  assert.equal(new Date(2026, 6, 15).getTimezoneOffset(), -120);
});

// T2 — RF-5.1
test("isValidStudySession acepta fecha real no futura y minutos enteros >= 1", () => {
  assert.equal(S.isValidStudySession(session("2026-12-30", 30), TODAY), true);
  assert.equal(S.isValidStudySession(session("2026-12-01", 1), TODAY), true);
  assert.equal(S.isValidStudySession(session("2025-01-31", 120), TODAY), true);
});

// T2 — RF-6.2: minutos «30» como texto de solo dígitos es válido
test("isValidStudySession acepta minutos como texto de solo dígitos «30»", () => {
  assert.equal(S.isValidStudySession(session("2026-12-29", "30"), TODAY), true);
});

// T2 — RF-5.1: fecha futura
test("isValidStudySession rechaza una fecha futura", () => {
  assert.equal(S.isValidStudySession(session("2026-12-31", 30), TODAY), false);
  assert.equal(S.isValidStudySession(session("2027-01-01", 30), TODAY), false);
});

// T2 — RF-6.2: cada fecha no válida de la lista cerrada
test("isValidStudySession rechaza las fechas no válidas de RF-6.2", () => {
  const casos = {
    "no existe (2026-02-30)": "2026-02-30",
    "mal formada (2026-12-3)": "2026-12-3",
    "null": null,
    "vacía": "",
    "numérica (20261230)": 20261230
  };
  for (const nombre of Object.keys(casos)) {
    assert.equal(S.isValidStudySession(session(casos[nombre], 30), TODAY), false, nombre);
  }
});

// T2 — RF-6.2: cada valor de minutos no válido de la lista cerrada
test("isValidStudySession rechaza los minutos no válidos de RF-6.2", () => {
  const casos = {
    "0": 0,
    "-5": -5,
    "abc": "abc",
    "1.5": 1.5,
    "true": true,
    "1e1": "1e1",
    "0x1E": "0x1E",
    "« 30 » con espacios": " 30 ",
    "«0» como texto": "0",
    "null": null,
    "undefined": undefined
  };
  for (const nombre of Object.keys(casos)) {
    assert.equal(S.isValidStudySession(session("2026-12-29", casos[nombre]), TODAY), false, nombre);
  }
});

// T2 — RF-6.2: sesión null o que no es un objeto
test("isValidStudySession rechaza una sesión null o que no es un objeto", () => {
  for (const valor of [null, undefined, "2026-12-29", 30, true]) {
    assert.equal(S.isValidStudySession(valor, TODAY), false, String(valor));
  }
});

// Helper: sessions of 30 min, one per date
function sessionsOn(dates) {
  return dates.map((fecha) => session(fecha, 30));
}

// T3 — RF-5.2: lógica común
test("getStreakByDay da la racha de cada día, con días desordenados y repetidos", () => {
  const map = S.getStreakByDay(sessionsOn(["2026-12-29", "2026-12-27", "2026-12-28", "2026-12-28", "2026-12-25"]));
  assert.deepEqual(map, { "2026-12-25": 1, "2026-12-27": 1, "2026-12-28": 2, "2026-12-29": 3 });
});

test("getStreakByDay sin sesiones da un objeto vacío", () => {
  assert.deepEqual(S.getStreakByDay([]), {});
});

// T3 — RF-2.1, RF-7.1: cambio de mes
test("la racha continúa al cambiar de mes (31 ene → 1 feb y 28 feb → 1 mar)", () => {
  assert.equal(S.getCurrentStreak(sessionsOn(["2026-01-30", "2026-01-31", "2026-02-01"]), "2026-02-01"), 3);
  assert.equal(S.getCurrentStreak(sessionsOn(["2026-02-27", "2026-02-28", "2026-03-01"]), "2026-03-01"), 3);
});

// T3 — RF-7.1: cambio de año
test("la racha continúa al cambiar de año (31 dic → 1 ene)", () => {
  assert.equal(S.getCurrentStreak(sessionsOn(["2026-12-30", "2026-12-31", "2027-01-01"]), "2027-01-01"), 3);
  assert.equal(S.getBestStreak(sessionsOn(["2026-12-30", "2026-12-31", "2027-01-01"]), "2027-01-01"), 3);
});

// T3 — RF-7.1, RF-7.2: cambio de hora en España (29 mar y 25 oct de 2026)
test("la racha cruza el cambio al horario de verano (27–31 mar 2026) sin cortarse ni duplicarse", () => {
  const dias = ["2026-03-27", "2026-03-28", "2026-03-29", "2026-03-30", "2026-03-31"];
  assert.equal(S.getCurrentStreak(sessionsOn(dias), "2026-03-31"), 5);
  assert.equal(S.getBestStreak(sessionsOn(dias), "2026-03-31"), 5);
});

test("la racha cruza el cambio al horario de invierno (23–27 oct 2026) sin cortarse ni duplicarse", () => {
  const dias = ["2026-10-23", "2026-10-24", "2026-10-25", "2026-10-26", "2026-10-27"];
  assert.equal(S.getCurrentStreak(sessionsOn(dias), "2026-10-27"), 5);
  assert.equal(S.getBestStreak(sessionsOn(dias), "2026-10-27"), 5);
});

// T3 — RF-2.4: dos sesiones el mismo día
test("dos sesiones el mismo día cuentan como un solo día", () => {
  const sesiones = [session("2026-12-29", 20), session("2026-12-30", 30), session("2026-12-30", 45)];
  assert.equal(S.getCurrentStreak(sesiones, TODAY), 2);
  assert.equal(S.getBestStreak(sesiones, TODAY), 2);
});

// T3 — RF-2.2, RF-2.3
test("hoy sin sesión pero ayer sí: la racha sigue viva y se cuenta desde ayer", () => {
  assert.equal(S.getCurrentStreak(sessionsOn(["2026-12-27", "2026-12-28", "2026-12-29"]), TODAY), 3);
});

test("ni hoy ni ayer: racha 0, pero la mejor racha se mantiene", () => {
  const sesiones = sessionsOn(["2026-12-26", "2026-12-27", "2026-12-28"]);
  assert.equal(S.getCurrentStreak(sesiones, TODAY), 0);
  assert.equal(S.getBestStreak(sesiones, TODAY), 3);
});

// T3 — RF-2.4, RF-3.1: fechas futuras
test("las fechas futuras no cuentan para la racha ni para la mejor racha", () => {
  const sesiones = sessionsOn(["2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02"]);
  assert.equal(S.getCurrentStreak(sesiones, TODAY), 1);
  assert.equal(S.getBestStreak(sesiones, TODAY), 1);
});

// T3 — RF-3.1: varios tramos
test("la mejor racha es el tramo más largo, con días únicos", () => {
  const sesiones = sessionsOn([
    "2026-11-01", "2026-11-02", "2026-11-02", "2026-11-03",          // 3 (con un día repetido)
    "2026-11-10", "2026-11-11", "2026-11-12", "2026-11-13", "2026-11-14", // 5
    "2026-12-29", "2026-12-30"                                          // 2 (la actual)
  ]);
  assert.equal(S.getBestStreak(sesiones, TODAY), 5);
  assert.equal(S.getCurrentStreak(sesiones, TODAY), 2);
});

// T3 — RF-2.3, RF-3.2: sin sesiones o datos que no son un array
test("sin sesiones o con datos que no son un array, racha y mejor racha dan 0", () => {
  for (const valor of [[], null, undefined, "abc", 5, {}]) {
    assert.equal(S.getCurrentStreak(valor, TODAY), 0, String(valor));
    assert.equal(S.getBestStreak(valor, TODAY), 0, String(valor));
  }
});

// T3 — RF-6.2: sesiones no válidas mezcladas
test("las sesiones no válidas de RF-6.2 no cuentan como día y cortan la racha", () => {
  const sesiones = [
    session("2026-12-26", 30),
    session("2026-12-27", 30),
    session("2026-12-28", 0),        // 0 minutos: no cuenta y corta
    session("2026-12-28", "abc"),
    session("2026-12-28", " 30 "),
    session("2026-12-29", 30),
    session("2026-12-30", "30"),     // texto de solo dígitos: sí cuenta
    session("2026-02-30", 30),
    session("2026-12-3", 30),
    session(null, 30),
    session(20261230, 30),
    session("2026-12-25", -5),
    session("2026-12-25", 1.5),
    session("2026-12-25", true),
    session("2026-12-25", "1e1"),
    session("2026-12-25", "0x1E"),
    null,
    "2026-12-28"
  ];
  assert.equal(S.getCurrentStreak(sesiones, TODAY), 2);
  assert.equal(S.getBestStreak(sesiones, TODAY), 2);
});

test("un día con una sesión válida y otra no válida cuenta por la válida", () => {
  const sesiones = [session("2026-12-29", 30), session("2026-12-30", 0), session("2026-12-30", 15)];
  assert.equal(S.getCurrentStreak(sesiones, TODAY), 2);
});

// Sessions with every invalid row of RF-6.2, all inside this week and month
function invalidSessionsOn(fecha) {
  return [
    session("2026-02-30", 30), session("2026-12-3", 30), session(null, 30), session("", 30), session(20261230, 30),
    session(fecha, 0), session(fecha, -5), session(fecha, "abc"), session(fecha, 1.5),
    session(fecha, true), session(fecha, "1e1"), session(fecha, "0x1E"), session(fecha, " 30 "),
    null, "texto"
  ];
}

// T4 — RF-4.1: semana de lunes a hoy
test("getWeekMinutes con hoy en lunes: solo cuenta hoy", () => {
  // 2026-12-28 es lunes
  const sesiones = [session("2026-12-27", 40), session("2026-12-28", 25), session("2026-12-28", 10)];
  assert.equal(S.getWeekMinutes(sesiones, "2026-12-28"), 35);
});

test("getWeekMinutes con hoy en domingo: de lunes a domingo", () => {
  // 2027-01-03 es domingo; su lunes es 2026-12-28
  const sesiones = [session("2026-12-27", 100), session("2026-12-28", 10), session("2026-12-31", 20), session("2027-01-03", 30)];
  assert.equal(S.getWeekMinutes(sesiones, "2027-01-03"), 60);
});

test("getWeekMinutes con una semana que cruza el cambio de mes (hoy 2026-04-01)", () => {
  // 2026-04-01 es miércoles; su lunes es 2026-03-30
  const sesiones = [session("2026-03-29", 100), session("2026-03-30", 20), session("2026-03-31", 15), session("2026-04-01", 5)];
  assert.equal(S.getWeekMinutes(sesiones, "2026-04-01"), 40);
});

test("getWeekMinutes: las fechas futuras no suman", () => {
  const sesiones = [session("2026-12-30", 30), session("2026-12-31", 50), session("2027-01-02", 60)];
  assert.equal(S.getWeekMinutes(sesiones, TODAY), 30);
});

test("getWeekMinutes: las filas no válidas de RF-6.2 no suman y «30» suma 30", () => {
  const sesiones = invalidSessionsOn("2026-12-29").concat([session("2026-12-29", "30"), session("2026-12-30", 10)]);
  assert.equal(S.getWeekMinutes(sesiones, TODAY), 40);
});

test("getWeekMinutes sin sesiones o con datos que no son un array da 0", () => {
  for (const valor of [[], null, undefined, "abc", {}]) {
    assert.equal(S.getWeekMinutes(valor, TODAY), 0, String(valor));
  }
});

// T4 — RF-4.2: mes desde el día 1
test("getMonthStudyDays con hoy día 1: solo cuenta hoy", () => {
  const sesiones = [session("2026-11-30", 30), session("2026-12-01", 30)];
  assert.equal(S.getMonthStudyDays(sesiones, "2026-12-01"), 1);
});

test("getMonthStudyDays: las sesiones del mes anterior no cuentan", () => {
  const sesiones = [session("2026-11-28", 30), session("2026-11-30", 30), session("2026-12-02", 30), session("2026-12-15", 30)];
  assert.equal(S.getMonthStudyDays(sesiones, TODAY), 2);
});

test("getMonthStudyDays: varias sesiones el mismo día cuentan como 1", () => {
  const sesiones = [session("2026-12-10", 30), session("2026-12-10", 20), session("2026-12-10", 5), session("2026-12-11", 30)];
  assert.equal(S.getMonthStudyDays(sesiones, TODAY), 2);
});

test("getMonthStudyDays: las fechas futuras no cuentan", () => {
  const sesiones = [session("2026-12-30", 30), session("2026-12-31", 30), session("2027-01-01", 30)];
  assert.equal(S.getMonthStudyDays(sesiones, TODAY), 1);
});

test("getMonthStudyDays: las filas no válidas de RF-6.2 no cuentan y «30» sí", () => {
  const sesiones = invalidSessionsOn("2026-12-20").concat([session("2026-12-29", "30")]);
  assert.equal(S.getMonthStudyDays(sesiones, TODAY), 1);
});

test("getMonthStudyDays sin sesiones o con datos que no son un array da 0", () => {
  for (const valor of [[], null, undefined, "abc", {}]) {
    assert.equal(S.getMonthStudyDays(valor, TODAY), 0, String(valor));
  }
});

// T7 — RF-8.2: el historial solo muestra sesiones válidas
test("getHistorySessions oculta null, texto, fechas no válidas, 0 min y futuras", () => {
  const valida = { id: 1, fecha: "2026-12-29", tema: "Inglés", minutos: 30 };
  const sesiones = [
    null, "texto", 30,
    { id: 2, fecha: 20261230, tema: "Inglés", minutos: 30 },
    { id: 3, fecha: "2026-02-30", tema: "Inglés", minutos: 30 },
    { id: 4, fecha: "2026-12-3", tema: "Inglés", minutos: 30 },
    { id: 5, fecha: "2026-12-29", tema: "Inglés", minutos: 0 },
    { id: 6, fecha: "2026-12-31", tema: "Inglés", minutos: 30 },
    valida
  ];
  assert.deepEqual(S.getHistorySessions(sesiones, TODAY), [valida]);
});

test("getHistorySessions oculta cada entrada no válida de RF-6.2 sin lanzar errores", () => {
  assert.deepEqual(S.getHistorySessions(invalidSessionsOn("2026-12-29"), TODAY), []);
});

// T7 — RF-8.4: orden por fecha desc y, en empate, id desc
test("getHistorySessions ordena por fecha más reciente y, el mismo día, por id mayor", () => {
  const a = { id: 10, fecha: "2026-12-28", tema: "Inglés", minutos: 30 };
  const b = { id: 20, fecha: "2026-12-30", tema: "Inglés", minutos: 30 };
  const c = { id: 30, fecha: "2026-12-30", tema: "Inglés", minutos: 30 };
  const sinId = { fecha: "2026-12-30", tema: "Inglés", minutos: 30 };
  assert.deepEqual(S.getHistorySessions([a, sinId, b, c], TODAY), [c, b, sinId, a]);
});

test("getHistorySessions no cambia la lista original", () => {
  const sesiones = [session("2026-12-28", 30), session("2026-12-30", 30)];
  const copia = JSON.parse(JSON.stringify(sesiones));
  S.getHistorySessions(sesiones, TODAY);
  assert.deepEqual(sesiones, copia);
});

test("getHistorySessions con datos que no son un array da []", () => {
  for (const valor of [null, undefined, "abc", 5, {}]) {
    assert.deepEqual(S.getHistorySessions(valor, TODAY), [], String(valor));
  }
});

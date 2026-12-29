const test = require("node:test");
const assert = require("node:assert/strict");
const H = require("../heatmap-logic.js");

// "Today" is always fixed so the tests are deterministic (Tuesday).
const TODAY = "2026-12-29";

function session(fecha, minutos) {
  return { id: 1, fecha: fecha, tema: "Programación", minutos: minutos };
}

function findDay(model, date) {
  return model.days.find((d) => d.date === date);
}

// T03 — RF-2.7
test("normalizeDateString acepta fechas reales y rechaza las inválidas", () => {
  assert.equal(H.normalizeDateString("2026-12-29"), "2026-12-29");
  assert.equal(H.normalizeDateString("2024-02-29"), "2024-02-29");
  for (const bad of ["", null, undefined, 20261229, "2026-2-1", "2026-02-30", "2025-02-29", "no-fecha", "29/12/2026", "2026-13-01"]) {
    assert.equal(H.normalizeDateString(bad), null, String(bad));
  }
});

// T04 — RF-2.6
test("isValidMinutes acepta enteros >= 0 y rechaza el resto", () => {
  for (const ok of [0, 1, 45, 600, "30"]) {
    assert.equal(H.isValidMinutes(ok), true, String(ok));
  }
  for (const bad of ["", " ", null, undefined, "abc", -1, 1.5, "1.5", NaN, Infinity, {}, []]) {
    assert.equal(H.isValidMinutes(bad), false, String(bad));
  }
});

// T05 — RF-1.1, RF-1.2, RF-1.6, RNF-5
test("addLocalDays cruza meses, años y bisiestos en fecha local", () => {
  assert.equal(H.addLocalDays("2026-12-31", 1), "2027-01-01");
  assert.equal(H.addLocalDays("2027-01-01", -1), "2026-12-31");
  assert.equal(H.addLocalDays("2024-02-28", 1), "2024-02-29");
  assert.equal(H.addLocalDays("2025-02-28", 1), "2025-03-01");
  assert.equal(H.addLocalDays("2026-12-29", -83), "2026-10-07");
});

test("getWeekdayIndexMondayFirst: lunes = 0 ... domingo = 6", () => {
  assert.equal(H.getWeekdayIndexMondayFirst("2026-12-28"), 0); // lunes
  assert.equal(H.getWeekdayIndexMondayFirst("2026-12-29"), 1); // martes
  assert.equal(H.getWeekdayIndexMondayFirst("2026-12-27"), 6); // domingo
  assert.equal(H.getWeekdayIndexMondayFirst("2026-10-07"), 2); // miércoles
});

// T06 — RF-1.1, RF-1.3, RF-1.4
test("getHeatmapWindowDays devuelve exactamente 84 días que terminan hoy", () => {
  const days = H.getHeatmapWindowDays(TODAY, 84);
  assert.equal(days.length, 84);
  assert.equal(days[83], TODAY);
  assert.equal(days[0], "2026-10-07");
  const sorted = days.slice().sort();
  assert.deepEqual(days, sorted);
  assert.equal(new Set(days).size, 84);
});

test("getHeatmapWindowDays con hoy inválido devuelve []", () => {
  assert.deepEqual(H.getHeatmapWindowDays("basura", 84), []);
  assert.deepEqual(H.getHeatmapWindowDays(undefined, 84), []);
});

// T07 — RF-2.3
test("getIntensityLevel respeta los bordes de la escala", () => {
  const cases = [[0, 0], [1, 1], [29, 1], [30, 2], [59, 2], [60, 3], [119, 3], [120, 4], [600, 4]];
  for (const [minutes, level] of cases) {
    assert.equal(H.getIntensityLevel(minutes), level, minutes + " min");
  }
});

// T08 — RF-2.1, RF-2.2, RF-2.4 .. RF-2.8
test("buildMinutesByDay suma por día e ignora lo que no cuenta", () => {
  const windowDays = H.getHeatmapWindowDays(TODAY, 84);
  const sessions = [
    session("2026-12-29", 20),
    session("2026-12-29", 15),          // misma fecha: se suma
    session("2026-12-30", 50),          // futura
    session("2026-10-06", 50),          // fuera de ventana (día 85)
    session("2026-02-30", 50),          // fecha inexistente
    session("", 50),                    // fecha vacía
    session("2026-12-28", "abc"),       // minutos no numéricos
    session("2026-12-28", -5),          // negativos
    session("2026-12-28", 2.5),         // decimales
    session("2026-12-28", undefined),   // ausentes
    session("2026-12-27", 0),           // 0 es válido
    null
  ];
  const result = H.buildMinutesByDay(sessions, TODAY, windowDays);
  assert.deepEqual(result, { "2026-12-29": 35, "2026-12-27": 0 });
});

test("buildMinutesByDay con entrada que no es array devuelve {} sin lanzar", () => {
  const windowDays = H.getHeatmapWindowDays(TODAY, 84);
  assert.deepEqual(H.buildMinutesByDay(null, TODAY, windowDays), {});
  assert.deepEqual(H.buildMinutesByDay("basura", TODAY, windowDays), {});
});

// T09 — RF-3.5, RF-3.6, RF-3.7, RF-5.3
test("formatos del detalle y de la etiqueta accesible", () => {
  assert.equal(H.formatHeatmapDate("2026-12-29"), "29/12/26");
  assert.equal(H.formatHeatmapDetail("2026-12-29", 75), "29/12/26 — 75 min");
  assert.equal(H.formatHeatmapDetail("2026-12-29", 0), "29/12/26 — Sin estudio");
  assert.equal(H.formatAccessibleLabel("2026-12-29", 75), "29/12/26, 75 min");
  assert.equal(H.formatAccessibleLabel("2026-12-29", 0), "29/12/26, sin estudio");
});

// T10 — RF-1.1 .. RF-1.4, RF-2.4
test("buildHeatmapModel sin sesiones: 84 días en nivel 0", () => {
  const model = H.buildHeatmapModel([], TODAY, 84);
  assert.equal(model.days.length, 84);
  assert.ok(model.days.every((d) => d.level === 0 && d.minutes === 0));
});

test("buildHeatmapModel agrupa en columnas lunes-domingo con huecos null", () => {
  const model = H.buildHeatmapModel([], TODAY, 84);
  // 07/10/2026 es miércoles y hoy (29/12) es martes -> 13 columnas
  assert.equal(model.weeks.length, 13);
  assert.ok(model.weeks.every((w) => w.length === 7));
  // Primera columna: lunes y martes fuera de la ventana
  assert.equal(model.weeks[0][0], null);
  assert.equal(model.weeks[0][1], null);
  assert.equal(model.weeks[0][2].date, "2026-10-07");
  // Última columna: lunes 28 y martes 29 (hoy); el resto no se pinta
  const last = model.weeks[12];
  assert.equal(last[0].date, "2026-12-28");
  assert.equal(last[1].date, TODAY);
  assert.deepEqual(last.slice(2), [null, null, null, null, null]);
  // Cada celda está en su día de la semana y nunca después de hoy
  const cells = model.weeks.flat().filter(Boolean);
  assert.equal(cells.length, 84);
  model.weeks.forEach((w) => w.forEach((cell, i) => {
    if (cell) {
      assert.equal(cell.weekdayIndex, i);
      assert.ok(cell.date <= TODAY);
    }
  }));
});

test("buildHeatmapModel: 12 columnas completas si hoy es domingo, 13 si es lunes", () => {
  const model = H.buildHeatmapModel([], "2026-12-28", 84);
  // 84 días que terminan en lunes empiezan en martes -> 13 columnas
  // 84 días que terminan en domingo empiezan en lunes -> 12 columnas completas
  const sunday = H.buildHeatmapModel([], "2026-12-27", 84);
  assert.equal(sunday.weeks.length, 12);
  assert.ok(sunday.weeks.every((w) => w.every(Boolean)));
  assert.equal(model.weeks.length, 13);
});

test("buildHeatmapModel calcula minutos y nivel por día", () => {
  const model = H.buildHeatmapModel([
    session("2026-12-29", 20),
    session("2026-12-29", 15),
    session("2026-12-28", "abc"),
    session("2026-12-27", 130)
  ], TODAY, 84);
  assert.equal(findDay(model, "2026-12-29").minutes, 35);
  assert.equal(findDay(model, "2026-12-29").level, 2);
  assert.equal(findDay(model, "2026-12-29").detail, "29/12/26 — 35 min");
  assert.equal(findDay(model, "2026-12-28").level, 0); // solo inválidos (RF-2.8)
  assert.equal(findDay(model, "2026-12-28").detail, "28/12/26 — Sin estudio");
  assert.equal(findDay(model, "2026-12-27").level, 4);
});

// T11 — RF-1.7
test("buildHeatmapModel genera una etiqueta por cada mes de la ventana", () => {
  const model = H.buildHeatmapModel([], TODAY, 84);
  assert.deepEqual(model.monthLabels, [
    { weekIndex: 0, label: "oct" },
    { weekIndex: 4, label: "nov" },
    { weekIndex: 9, label: "dic" }
  ]);
});

test("buildHeatmapModel con cambio de año", () => {
  const model = H.buildHeatmapModel([], "2027-01-10", 84);
  assert.equal(model.days[83].date, "2027-01-10");
  assert.equal(model.monthLabels[model.monthLabels.length - 1].label, "ene");
});

// T12 — datos corruptos (RF-2.6, RF-2.7, RNF-8)
test("buildHeatmapModel no lanza con datos corruptos", () => {
  for (const bad of [null, undefined, "basura", 42, {}, [1, "x", null, [], { fecha: 5 }]]) {
    const model = H.buildHeatmapModel(bad, TODAY, 84);
    assert.equal(model.days.length, 84);
    assert.ok(model.days.every((d) => d.level === 0));
  }
});

test("buildHeatmapModel con hoy inválido devuelve un modelo vacío", () => {
  assert.deepEqual(H.buildHeatmapModel([], "nada", 84), { days: [], weeks: [], monthLabels: [] });
});

test("buildHeatmapModel no modifica las sesiones recibidas", () => {
  const sessions = [session("2026-12-29", 20)];
  const copy = JSON.parse(JSON.stringify(sessions));
  H.buildHeatmapModel(sessions, TODAY, 84);
  assert.deepEqual(sessions, copy);
});

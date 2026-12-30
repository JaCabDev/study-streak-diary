const test = require("node:test");
const assert = require("node:assert/strict");
const S = require("../skills-logic.js");
const Heatmap = require("../heatmap-logic.js");

// "Today" is always fixed so the tests are deterministic.
const TODAY = "2026-12-30";

function session(fecha, minutos, tema) {
  return { id: 1, fecha: fecha, tema: tema || "Programación", minutos: minutos };
}

test("skills-logic se puede cargar en Node", () => {
  assert.equal(typeof S, "object");
});

// T3 — RF-3.7 y definición de sesión válida
test("isValidSession: fecha real no futura y minutos enteros >= 1", () => {
  assert.equal(S.isValidSession(session("2026-12-30", 30), TODAY), true);
  assert.equal(S.isValidSession(session("2026-12-01", 0), TODAY), false);
  assert.equal(S.isValidSession(session("2026-12-31", 30), TODAY), false); // futura
  assert.equal(S.isValidSession(session("2026-02-30", 30), TODAY), false); // no existe
  assert.equal(S.isValidSession(session("", 30), TODAY), false);
  assert.equal(S.isValidSession(session("2026-12-30", -5), TODAY), false);
  assert.equal(S.isValidSession(session("2026-12-30", 1.5), TODAY), false);
  assert.equal(S.isValidSession(session("2026-12-30", "abc"), TODAY), false);
  assert.equal(S.isValidSession(null, TODAY), false);
  assert.equal(S.isValidSession("texto", TODAY), false);
});

// T3 — RF-3.5, RF-3.7
test("buildStreakByDay cuenta días seguidos de cualquier asignatura", () => {
  const streaks = S.buildStreakByDay([
    session("2026-12-26", 30, "Inglés"),
    session("2026-12-27", 30, "Programación"), // otra asignatura: cuenta igual
    session("2026-12-28", 30, "Inglés"),
    session("2026-12-28", 10, "Bases de datos"), // mismo día: un solo día
    // 29: sin sesión -> hueco
    session("2026-12-30", 20, "Inglés")
  ], TODAY);
  assert.deepEqual(streaks, {
    "2026-12-26": 1,
    "2026-12-27": 2,
    "2026-12-28": 3,
    "2026-12-30": 1
  });
});

test("buildStreakByDay ignora sesiones futuras e inválidas", () => {
  const streaks = S.buildStreakByDay([
    session("2026-12-29", 30),
    session("2026-12-30", "abc"), // minutos inválidos: hoy no cuenta
    session("2026-12-31", 30),    // futura
    session("2026-02-30", 30)     // fecha inexistente
  ], TODAY);
  assert.deepEqual(streaks, { "2026-12-29": 1 });
});

// Spec 004 — RF-5.4: un día con solo sesiones de 0 minutos corta la racha de la XP
test("buildStreakByDay: un día con solo una sesión de 0 min no cuenta y corta la racha", () => {
  const streaks = S.buildStreakByDay([
    session("2026-12-28", 30),
    session("2026-12-29", 0),
    session("2026-12-30", 30)
  ], TODAY);
  assert.equal(streaks["2026-12-30"], 1);
});

test("buildStreakByDay cruza el cambio de año y acepta cualquier orden", () => {
  const streaks = S.buildStreakByDay([
    session("2027-01-02", 30),
    session("2026-12-31", 30),
    session("2027-01-01", 30)
  ], "2027-01-02");
  assert.deepEqual(streaks, { "2026-12-31": 1, "2027-01-01": 2, "2027-01-02": 3 });
});

test("buildStreakByDay con datos que no son array devuelve {}", () => {
  assert.deepEqual(S.buildStreakByDay(null, TODAY), {});
  assert.deepEqual(S.buildStreakByDay("basura", TODAY), {});
});

// T4 — RF-1.3, RF-3.4
test("normalizeDifficulty: solo facil, media o dificil; el resto es media", () => {
  assert.equal(S.normalizeDifficulty("facil"), "facil");
  assert.equal(S.normalizeDifficulty("media"), "media");
  assert.equal(S.normalizeDifficulty("dificil"), "dificil");
  for (const other of [undefined, null, "", "MEDIA", "difícil", "x", 2, {}]) {
    assert.equal(S.normalizeDifficulty(other), "media", String(other));
  }
});

// T4 — RF-3.2
test("getDifficultyMultiplier: fácil x1, media x1,5, difícil x2", () => {
  assert.equal(S.getDifficultyMultiplier("facil"), 1);
  assert.equal(S.getDifficultyMultiplier("media"), 1.5);
  assert.equal(S.getDifficultyMultiplier("dificil"), 2);
  assert.equal(S.getDifficultyMultiplier("rara"), 1.5);
});

// T4 — RF-3.1, RF-3.3, RF-3.4, RF-3.6
function assertClose(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-9, actual + " debería ser " + expected);
}

test("getSessionXp = minutos x dificultad de la sesión x racha de ese día", () => {
  const streaks = { "2026-12-28": 1, "2026-12-29": 2, "2026-12-30": 3 };
  // Ejemplo de la spec: 60 min, difícil, racha 3 -> 60 x 2 x 1,3 = 156
  const hard = { fecha: "2026-12-30", tema: "Programación", minutos: 60, dificultad: "dificil" };
  assertClose(S.getSessionXp(hard, streaks), 156);
  // 30 min, fácil, racha 1 -> 30 x 1 x 1,1 = 33
  assertClose(S.getSessionXp({ fecha: "2026-12-28", minutos: 30, dificultad: "facil" }, streaks), 33);
});

test("getSessionXp: sesión antigua sin dificultad cuenta como media", () => {
  const streaks = { "2026-12-28": 1 };
  // 30 x 1,5 x 1,1 = 49,5 (se guarda con decimales)
  assertClose(S.getSessionXp({ fecha: "2026-12-28", minutos: 30 }, streaks), 49.5);
  assertClose(S.getSessionXp({ fecha: "2026-12-28", minutos: 30, dificultad: "???" }, streaks), 49.5);
});

test("getSessionXp: 0 minutos da 0 XP", () => {
  assert.equal(S.getSessionXp({ fecha: "2026-12-28", minutos: 0, dificultad: "dificil" }, { "2026-12-28": 5 }), 0);
});

test("getSessionXp usa la dificultad guardada en la sesión, no la actual de la asignatura", () => {
  // Las dos sesiones son de la misma asignatura, pero cada una guarda la suya
  const streaks = { "2026-12-29": 1 };
  const before = { fecha: "2026-12-29", tema: "Inglés", minutos: 10, dificultad: "facil" };
  const after = { fecha: "2026-12-29", tema: "Inglés", minutos: 10, dificultad: "dificil" };
  assertClose(S.getSessionXp(before, streaks), 11);
  assertClose(S.getSessionXp(after, streaks), 22);
});

// T5 — RF-4.1, RF-4.2
test("getXpForLevel: 30 XP para el nivel 2 y 15 más en cada nivel", () => {
  const expected = { 1: 0, 2: 30, 3: 75, 4: 135, 5: 210, 10: 810 };
  for (const level in expected) {
    assert.equal(S.getXpForLevel(Number(level)), expected[level], "nivel " + level);
  }
});

// T5 — RF-3.9, RF-4.1, RF-4.5
test("getLevelInfo empieza en nivel 1 con 0 XP", () => {
  const info = S.getLevelInfo(0);
  assert.equal(info.level, 1);
  assert.equal(info.shownXp, 0);
  assert.equal(info.nextLevelXp, 30);
  assert.equal(info.missingXp, 30);
  assert.equal(info.progress, 0);
  assert.equal(info.levelWithProgress, 1);
});

test("getLevelInfo en los bordes entre niveles", () => {
  const cases = [
    // [xp, nivel, xp mostrada, faltan]
    [29.9, 1, 29, 1],
    [30, 2, 30, 45],
    [74, 2, 74, 1],
    [74.99, 2, 74, 1],
    [75, 3, 75, 60],
    [810, 10, 810, 165]
  ];
  for (const [xp, level, shown, missing] of cases) {
    const info = S.getLevelInfo(xp);
    assert.equal(info.level, level, xp + " XP -> nivel");
    assert.equal(info.shownXp, shown, xp + " XP -> mostrada");
    assert.equal(info.missingXp, missing, xp + " XP -> faltan");
  }
});

test("getLevelInfo: con decimales siempre redondea a la baja y nunca dice faltan 0 sin subir", () => {
  const info = S.getLevelInfo(29.5);
  assert.equal(info.shownXp, 29);
  assert.equal(info.level, 1);
  assert.equal(info.missingXp, 1);
});

test("getLevelInfo calcula el progreso hacia el siguiente nivel", () => {
  // Nivel 2 va de 30 a 75 XP (45 de tramo); con 52 XP recorridos: 22 / 45
  const info = S.getLevelInfo(52.5);
  assert.equal(info.level, 2);
  assertClose(info.progress, 22 / 45);
  assertClose(info.levelWithProgress, 2 + 22 / 45);
});

test("getLevelInfo no tiene nivel máximo", () => {
  const info = S.getLevelInfo(100000);
  assert.ok(info.level > 50);
  assert.ok(S.getXpForLevel(info.level) <= 100000);
  assert.ok(S.getXpForLevel(info.level + 1) > 100000);
  assert.equal(info.nextLevelXp, S.getXpForLevel(info.level + 1));
});

test("getLevelInfo con valores no válidos se comporta como 0 XP", () => {
  for (const bad of [-10, NaN, undefined, null, "abc"]) {
    const info = S.getLevelInfo(bad);
    assert.equal(info.level, 1, String(bad));
    assert.equal(info.shownXp, 0, String(bad));
  }
});

// T6 — RF-4.3
test("buildSkillsModel suma la XP de cada asignatura en el orden de la lista", () => {
  const config = {
    asignaturas: ["Inglés", "Programación", "Bases de datos"],
    detalles: { "Inglés": { dificultad: "facil" }, "Programación": { dificultad: "dificil" } }
  };
  const sessions = [
    // 29 y 30 seguidos: racha 1 y 2
    { fecha: "2026-12-29", tema: "Programación", minutos: 60, dificultad: "dificil" }, // 60 x 2 x 1,1 = 132
    { fecha: "2026-12-30", tema: "Inglés", minutos: 30, dificultad: "facil" },         // 30 x 1 x 1,2 = 36
    { fecha: "2026-12-30", tema: "Programación", minutos: 10, dificultad: "dificil" }  // 10 x 2 x 1,2 = 24
  ];
  const model = S.buildSkillsModel(sessions, config, TODAY);
  assert.deepEqual(model.subjects.map((s) => s.name), ["Inglés", "Programación", "Bases de datos"]);
  assert.deepEqual(model.subjects.map((s) => s.difficulty), ["facil", "dificil", "media"]);
  assertClose(model.subjects[0].xp, 36);
  assertClose(model.subjects[1].xp, 156);
  assert.equal(model.subjects[2].xp, 0);
  assert.equal(model.subjects[1].info.level, 4); // 156 XP: nivel 4 empieza en 135
  assert.equal(model.subjects[2].info.level, 1);
  assert.equal(model.orphanXp, 0);
});

// T6 — RF-3.8
test("buildSkillsModel: sesiones sin asignatura exacta van a XP huérfana", () => {
  const config = { asignaturas: ["Inglés"], detalles: {} };
  const sessions = [
    { fecha: "2026-12-30", tema: "Física", minutos: 10, dificultad: "facil" }, // asignatura borrada: 10 x 1 x 1,1 = 11
    { fecha: "2026-12-30", tema: "inglés", minutos: 10 }                      // otra mayúscula: 10 x 1,5 x 1,1 = 16,5
  ];
  const model = S.buildSkillsModel(sessions, config, TODAY);
  assert.equal(model.subjects[0].xp, 0);
  assertClose(model.orphanXp, 27.5);
});

// T6 — RF-1.3, RF-3.6
test("buildSkillsModel: configuración antigua (solo nombres) = todas media", () => {
  const model = S.buildSkillsModel([], { asignaturas: ["Inglés", "Programación"] }, TODAY);
  assert.deepEqual(model.subjects.map((s) => s.difficulty), ["media", "media"]);
  assert.ok(model.subjects.every((s) => s.xp === 0 && s.info.level === 1));
});

test("buildSkillsModel usa la dificultad de cada sesión, no la vigente de la asignatura", () => {
  // La asignatura es ahora difícil, pero la sesión se guardó como fácil
  const config = { asignaturas: ["Inglés"], detalles: { "Inglés": { dificultad: "dificil" } } };
  const sessions = [{ fecha: "2026-12-30", tema: "Inglés", minutos: 10, dificultad: "facil" }];
  const model = S.buildSkillsModel(sessions, config, TODAY);
  assert.equal(model.subjects[0].difficulty, "dificil");
  assertClose(model.subjects[0].xp, 11);
});

test("buildSkillsModel ignora sesiones futuras e inválidas", () => {
  const config = { asignaturas: ["Inglés"] };
  const sessions = [
    { fecha: "2026-12-31", tema: "Inglés", minutos: 100 },
    { fecha: "2026-12-30", tema: "Inglés", minutos: "abc" },
    { fecha: "no-fecha", tema: "Inglés", minutos: 100 }
  ];
  const model = S.buildSkillsModel(sessions, config, TODAY);
  assert.equal(model.subjects[0].xp, 0);
  assert.equal(model.orphanXp, 0);
});

// T6 — datos corruptos
test("buildSkillsModel no lanza con datos corruptos", () => {
  const badConfigs = [null, undefined, "basura", 42, {}, { asignaturas: "x" }, { asignaturas: ["Inglés", null, 5, ""], detalles: "x" }];
  const badSessions = [null, undefined, "basura", 42, {}, [null, 5, "x", { fecha: 5 }]];
  for (const config of badConfigs) {
    for (const sessions of badSessions) {
      const model = S.buildSkillsModel(sessions, config, TODAY);
      assert.ok(Array.isArray(model.subjects));
      assert.equal(model.orphanXp, 0);
    }
  }
  const mixed = S.buildSkillsModel([], { asignaturas: ["Inglés", null, 5, ""], detalles: "x" }, TODAY);
  assert.deepEqual(mixed.subjects.map((s) => s.name), ["Inglés"]);
  assert.equal(mixed.subjects[0].difficulty, "media");
});

// T11 — RF-2.2, RF-2.3
test("getGroupKey: sin mayúsculas ni espacios extremos; vacío es General", () => {
  assert.equal(S.getGroupKey("Idiomas"), "idiomas");
  assert.equal(S.getGroupKey("  IDIOMAS "), "idiomas");
  assert.equal(S.getGroupKey(""), "general");
  assert.equal(S.getGroupKey("   "), "general");
  assert.equal(S.getGroupKey(undefined), "general");
  assert.equal(S.getGroupKey(null), "general");
  assert.equal(S.getGroupKey(5), "general");
  assert.equal(S.getGroupKey("General"), "general");
});

function groupSummary(model) {
  return model.groups.map((g) => g.name + ": " + g.subjects.map((s) => s.name).join(", "));
}

// T11 — RF-2.2, RF-2.3
test("buildSkillsModel agrupa asignaturas; mismo grupo aunque cambien mayúsculas o espacios", () => {
  const config = {
    asignaturas: ["Inglés", "Programación", "Francés", "Bases de datos", "Alemán"],
    detalles: {
      "Inglés": { grupo: "Idiomas" },
      "Programación": { grupo: "Técnicas" },
      "Francés": { grupo: " idiomas " },
      "Bases de datos": { grupo: "TÉCNICAS" },
      "Alemán": { grupo: "IDIOMAS" }
    }
  };
  const model = S.buildSkillsModel([], config, TODAY);
  // Orden de primera aparición y nombre de la primera asignatura que lo usa
  assert.deepEqual(groupSummary(model), [
    "Idiomas: Inglés, Francés, Alemán",
    "Técnicas: Programación, Bases de datos"
  ]);
});

test("buildSkillsModel: sin grupo, vacío o «general» escrito van al mismo grupo General", () => {
  const config = {
    asignaturas: ["A", "B", "C", "D"],
    detalles: { "B": { grupo: "   " }, "C": { grupo: "general" }, "D": { dificultad: "facil" } }
  };
  const model = S.buildSkillsModel([], config, TODAY);
  assert.deepEqual(groupSummary(model), ["General: A, B, C, D"]);
});

test("buildSkillsModel: el nombre visible es el de la primera asignatura del grupo", () => {
  const config = { asignaturas: ["A", "B"], detalles: { "A": { grupo: " general " }, "B": {} } };
  const model = S.buildSkillsModel([], config, TODAY);
  assert.equal(model.groups.length, 1);
  assert.equal(model.groups[0].name, "general");
});

// T11 — RF-4.4, RF-3.8
test("buildSkillsModel: la XP de un grupo es la suma de sus asignaturas", () => {
  const config = {
    asignaturas: ["Inglés", "Francés", "Programación"],
    detalles: {
      "Inglés": { grupo: "Idiomas" },
      "Francés": { grupo: "Idiomas" },
      "Programación": { grupo: "Técnicas" }
    }
  };
  const sessions = [
    { fecha: "2026-12-30", tema: "Inglés", minutos: 20, dificultad: "facil" },   // 20 x 1 x 1,1 = 22
    { fecha: "2026-12-30", tema: "Francés", minutos: 10, dificultad: "dificil" }, // 10 x 2 x 1,1 = 22
    { fecha: "2026-12-30", tema: "Programación", minutos: 10, dificultad: "facil" } // 11
  ];
  const model = S.buildSkillsModel(sessions, config, TODAY);
  assertClose(model.groups[0].xp, 44);
  assert.equal(model.groups[0].info.level, 2);
  assertClose(model.groups[1].xp, 11);
  assert.equal(model.groups[1].info.level, 1);
});

test("buildSkillsModel: la XP huérfana suma en General, que se crea si hace falta", () => {
  const config = { asignaturas: ["Inglés"], detalles: { "Inglés": { grupo: "Idiomas" } } };
  const sessions = [{ fecha: "2026-12-30", tema: "Física", minutos: 10, dificultad: "facil" }]; // 11
  const model = S.buildSkillsModel(sessions, config, TODAY);
  assert.deepEqual(groupSummary(model), ["Idiomas: Inglés", "General: "]);
  assertClose(model.groups[1].xp, 11);

  // Si General ya existe, se suma a lo que tenga
  const config2 = { asignaturas: ["Inglés", "Otra"], detalles: { "Inglés": { grupo: "Idiomas" } } };
  const sessions2 = sessions.concat([{ fecha: "2026-12-30", tema: "Otra", minutos: 10, dificultad: "facil" }]);
  const model2 = S.buildSkillsModel(sessions2, config2, TODAY);
  assert.deepEqual(groupSummary(model2), ["Idiomas: Inglés", "General: Otra"]);
  assertClose(model2.groups[1].xp, 22);
});

test("buildSkillsModel: sin XP huérfana no se crea un grupo General vacío", () => {
  const config = { asignaturas: ["Inglés"], detalles: { "Inglés": { grupo: "Idiomas" } } };
  const model = S.buildSkillsModel([], config, TODAY);
  assert.deepEqual(groupSummary(model), ["Idiomas: Inglés"]);
});

// T11 — RF-5.4
test("buildSkillsModel: showRadar solo con 3 grupos o más", () => {
  const config = (grupos) => ({
    asignaturas: grupos.map((g, i) => "Asignatura " + i),
    detalles: Object.fromEntries(grupos.map((g, i) => ["Asignatura " + i, { grupo: g }]))
  });
  assert.equal(S.buildSkillsModel([], config([]), TODAY).showRadar, false);
  assert.equal(S.buildSkillsModel([], config(["A"]), TODAY).showRadar, false);
  assert.equal(S.buildSkillsModel([], config(["A", "B"]), TODAY).showRadar, false);
  assert.equal(S.buildSkillsModel([], config(["A", "B", "C"]), TODAY).showRadar, true);
  assert.equal(S.buildSkillsModel([], config(["A", "B", "c", "a"]), TODAY).showRadar, true);
});

// T12 — RF-5.3
function groupAtLevel(level) {
  return { info: { level: level, levelWithProgress: level } };
}

test("getRadarScale: mayor nivel entero + 1, con un mínimo de 5", () => {
  assert.equal(S.getRadarScale([]), 5);
  assert.equal(S.getRadarScale([groupAtLevel(1), groupAtLevel(1), groupAtLevel(1)]), 5);
  assert.equal(S.getRadarScale([groupAtLevel(4), groupAtLevel(2)]), 5);
  assert.equal(S.getRadarScale([groupAtLevel(1), groupAtLevel(7), groupAtLevel(3)]), 8);
});

function assertPoint(point, x, y) {
  assertClose(point.x, x);
  assertClose(point.y, y);
}

test("getRadarPoints: primera punta arriba y en sentido horario", () => {
  // 4 grupos, escala 5, centro (100, 100), radio 50
  const points = S.getRadarPoints([5, 2.5, 0, 5], 5, 100, 100, 50);
  assert.equal(points.length, 4);
  assertPoint(points[0], 100, 50);  // arriba, al borde
  assertPoint(points[1], 125, 100); // derecha, a mitad
  assertPoint(points[2], 100, 100); // abajo, en el centro (valor 0)
  assertPoint(points[3], 50, 100);  // izquierda, al borde
});

test("getRadarPoints con 3 grupos reparte las puntas cada 120 grados", () => {
  const points = S.getRadarPoints([1, 1, 1], 1, 0, 0, 10);
  assertPoint(points[0], 0, -10);
  assertPoint(points[1], 10 * Math.cos(Math.PI / 6), 10 * Math.sin(Math.PI / 6));
  assertPoint(points[2], -10 * Math.cos(Math.PI / 6), 10 * Math.sin(Math.PI / 6));
});

test("getRadarPoints no se sale del radio aunque el valor supere la escala", () => {
  const points = S.getRadarPoints([10], 5, 100, 100, 50);
  assertPoint(points[0], 100, 50);
});

// T20 — RF-2.6
test("applyDefaultDetails rellena solo el grupo y la dificultad que falten", () => {
  const defaults = {
    "Programación": { dificultad: "dificil", grupo: "Desarrollo" },
    "Inglés": { dificultad: "media", grupo: "Idiomas" },
    "Bases de datos": { dificultad: "dificil", grupo: "Sistemas y datos" }
  };
  const config = {
    asignaturas: ["Programación", "Inglés", "Bases de datos", "Física"],
    detalles: {
      "Inglés": { dificultad: "facil" },
      "Bases de datos": { grupo: "" }
    }
  };
  const original = JSON.stringify(config);

  const result = S.applyDefaultDetails(config, defaults);

  assert.deepEqual(result.detalles["Programación"], { dificultad: "dificil", grupo: "Desarrollo" });
  assert.deepEqual(result.detalles["Inglés"], { dificultad: "facil", grupo: "Idiomas" });
  assert.deepEqual(result.detalles["Bases de datos"], { grupo: "", dificultad: "dificil" });
  assert.equal(result.detalles["Física"], undefined);
  assert.deepEqual(result.asignaturas, config.asignaturas);
  assert.equal(JSON.stringify(config), original, "no modifica la configuración recibida");
});

test("applyDefaultDetails acepta una configuración sin detalles", () => {
  const result = S.applyDefaultDetails({ asignaturas: ["Inglés"] }, { "Inglés": { dificultad: "media", grupo: "Idiomas" } });
  assert.deepEqual(result.detalles, { "Inglés": { dificultad: "media", grupo: "Idiomas" } });
});

// T13 — RNF-7
test("buildSkillsModel calcula 1000 sesiones en menos de 100 ms", () => {
  const difficulties = ["facil", "media", "dificil"];
  const names = [];
  const details = {};
  for (let i = 0; i < 20; i++) {
    names.push("Asignatura " + i);
    details["Asignatura " + i] = { dificultad: difficulties[i % 3], grupo: "Grupo " + (i % 5) };
  }
  // 1000 sesiones repartidas en unos 330 días hasta hoy (3 por día)
  const sessions = [];
  for (let i = 0; i < 1000; i++) {
    sessions.push({
      id: i,
      fecha: Heatmap.addLocalDays(TODAY, -Math.floor(i / 3)),
      tema: names[i % names.length],
      minutos: 15 + (i % 90),
      dificultad: difficulties[i % 3]
    });
  }
  const config = { asignaturas: names, detalles: details };

  // Se mide 3 veces y se usa la más rápida: así un pico puntual del ordenador
  // (otro programa ocupando la CPU) no hace fallar el test por error.
  let model;
  let fastest = Infinity;
  for (let i = 0; i < 3; i++) {
    const start = performance.now();
    model = S.buildSkillsModel(sessions, config, TODAY);
    fastest = Math.min(fastest, performance.now() - start);
  }

  assert.equal(model.groups.length, 5);
  assert.ok(model.groups.every((g) => g.xp > 0));
  assert.ok(fastest < 100, "tardó " + fastest.toFixed(1) + " ms");
});

// T3 — RF-3.5
test("getStreakMultiplier: +0,1 por día de racha con tope x2", () => {
  assert.equal(S.getStreakMultiplier(1), 1.1);
  assert.equal(S.getStreakMultiplier(3), 1.3);
  assert.equal(S.getStreakMultiplier(5), 1.5);
  assert.equal(S.getStreakMultiplier(10), 2);
  assert.equal(S.getStreakMultiplier(30), 2);
  assert.equal(S.getStreakMultiplier(0), 1);
  assert.equal(S.getStreakMultiplier(undefined), 1);
});

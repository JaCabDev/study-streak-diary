const test = require("node:test");
const assert = require("node:assert/strict");
const T = require("../tabs-logic.js");

// Four tabs: 0 Hoy, 1 Progreso, 2 Asignaturas, 3 Historial.
const COUNT = 4;

// T1 — RF-5.3
test("ArrowRight y ArrowLeft mueven a la pestaña siguiente y anterior", () => {
  assert.equal(T.getNextTabIndex(1, "ArrowRight", COUNT), 2);
  assert.equal(T.getNextTabIndex(2, "ArrowLeft", COUNT), 1);
});

// T1 — RF-5.3
test("las flechas dan la vuelta en los extremos", () => {
  assert.equal(T.getNextTabIndex(3, "ArrowRight", COUNT), 0);
  assert.equal(T.getNextTabIndex(0, "ArrowLeft", COUNT), 3);
});

// T1 — RF-5.4
test("Home va a la primera y End a la última desde cualquier índice", () => {
  for (let i = 0; i < COUNT; i++) {
    assert.equal(T.getNextTabIndex(i, "Home", COUNT), 0);
    assert.equal(T.getNextTabIndex(i, "End", COUNT), 3);
  }
});

// T1 — RF-5.3, RF-5.4
test("las teclas que no son de navegación devuelven -1", () => {
  for (const key of ["Enter", " ", "a", "Tab"]) {
    assert.equal(T.getNextTabIndex(1, key, COUNT), -1);
  }
});

// T1 — RF-5.3, RF-5.4
test("las entradas inválidas devuelven -1", () => {
  assert.equal(T.getNextTabIndex(0, "ArrowRight", 0), -1);
  assert.equal(T.getNextTabIndex(-1, "ArrowRight", COUNT), -1);
  assert.equal(T.getNextTabIndex(4, "ArrowLeft", COUNT), -1);
  assert.equal(T.getNextTabIndex(5, "Home", COUNT), -1);
});

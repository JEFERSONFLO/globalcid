import assert from "node:assert/strict";
import test from "node:test";

const { getLogoutFeedback } = await import(
  "../features/auth/utils/logoutFeedback.ts"
);

test("confirma cuando el backend cerró la sesión", () => {
  assert.deepEqual(getLogoutFeedback(true), {
    type: "success",
    text1: "Sesión cerrada correctamente",
  });
});

test("informa un cierre solamente local cuando el backend falla", () => {
  assert.deepEqual(getLogoutFeedback(false), {
    type: "info",
    text1: "Sesión cerrada en este dispositivo",
    text2: "No se pudo confirmar el cierre con el servidor.",
  });
});

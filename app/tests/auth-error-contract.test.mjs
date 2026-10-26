import assert from "node:assert/strict";
import test from "node:test";

const { getAuthErrorMessage } = await import(
  "../features/auth/utils/authError.ts"
);

test("conserva un mensaje válido enviado por el backend", () => {
  const error = {
    response: {
      data: {
        message: "Credenciales inválidas",
      },
    },
  };

  assert.equal(
    getAuthErrorMessage(error, "No se pudo iniciar sesión"),
    "Credenciales inválidas",
  );
});

test("usa el fallback cuando el backend envía un mensaje vacío", () => {
  const error = {
    response: {
      data: {
        message: "   ",
      },
    },
  };

  assert.equal(
    getAuthErrorMessage(error, "No se pudo iniciar sesión"),
    "No se pudo iniciar sesión",
  );
});

test("distingue un fallo de conexión sin respuesta HTTP", () => {
  assert.equal(
    getAuthErrorMessage({ request: {} }, "No se pudo iniciar sesión"),
    "No se pudo conectar con el servidor",
  );
});

test("usa el fallback para errores desconocidos", () => {
  assert.equal(
    getAuthErrorMessage({}, "No se pudo iniciar sesión"),
    "No se pudo iniciar sesión",
  );
});

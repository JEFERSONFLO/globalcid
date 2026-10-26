import test from "node:test";
import assert from "node:assert/strict";
import {
  buildLoginPayload,
  getLoginError,
  getLoginFormVisibility,
  LOGIN_VERIFICATION_NOTICE,
} from "./auth.contract.ts";

test("construye el payload normal sin enviar un codigo ausente", () => {
  assert.deepEqual(
    buildLoginPayload({
      email: "admin@example.com",
      password: "Password123!",
      remember_session: false,
    }),
    {
      email: "admin@example.com",
      password: "Password123!",
      remember_session: false,
    },
  );
});

test("incluye el codigo de verificacion cuando existe", () => {
  assert.deepEqual(
    buildLoginPayload({
      email: "admin@example.com",
      password: "Password123!",
      remember_session: true,
      verification_code: "123456",
    }),
    {
      email: "admin@example.com",
      password: "Password123!",
      remember_session: true,
      verification_code: "123456",
    },
  );
});

test("reconoce que el backend requiere verificacion", () => {
  assert.deepEqual(
    getLoginError({
      response: {
        status: 403,
        data: { code: "LOGIN_VERIFICATION_REQUIRED" },
      },
    }),
    {
      code: "LOGIN_VERIFICATION_REQUIRED",
      message: "Se requiere el código enviado a tu correo.",
      status: 403,
    },
  );
});

test("explica que el OTP se solicita despues de validar la contrasena", () => {
  assert.equal(
    LOGIN_VERIFICATION_NOTICE,
    "Tu contraseña fue validada. Debido a varios intentos fallidos, revisa tu correo e ingresa el código para completar el acceso.",
  );
});

test("oculta las credenciales cuando el desafio OTP esta activo", () => {
  assert.deepEqual(getLoginFormVisibility(false), {
    showCredentials: true,
    showVerification: false,
  });
  assert.deepEqual(getLoginFormVisibility(true), {
    showCredentials: false,
    showVerification: true,
  });
});

test("mantiene visible el desafio para un codigo invalido", () => {
  assert.deepEqual(
    getLoginError({
      response: {
        status: 401,
        data: { code: "INVALID_VERIFICATION_CODE" },
      },
    }),
    {
      code: "INVALID_VERIFICATION_CODE",
      message: "El código es incorrecto o expiró.",
      status: 401,
    },
  );
});

test("traduce credenciales invalidas y rate limit sin revelar detalles", () => {
  assert.equal(
    getLoginError({
      response: {
        status: 401,
        data: { code: "INVALID_CREDENTIALS" },
      },
    }).message,
    "Correo o contraseña incorrectos.",
  );
  assert.equal(
    getLoginError({ response: { status: 429, data: {} } }).message,
    "Demasiados intentos. Espera un momento antes de volver a intentarlo.",
  );
});

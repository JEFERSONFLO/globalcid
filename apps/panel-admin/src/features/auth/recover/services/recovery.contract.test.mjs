import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  getRecoveryError,
  isRecoveryCodeValid,
  isRecoveryPasswordValid,
} from "./recovery.contract.ts";

test("acepta únicamente códigos de recuperación de seis dígitos", () => {
  assert.equal(isRecoveryCodeValid("123456"), true);
  assert.equal(isRecoveryCodeValid("12345"), false);
  assert.equal(isRecoveryCodeValid("12345a"), false);
});

test("requiere una contraseña de al menos ocho caracteres y confirmación idéntica", () => {
  assert.equal(isRecoveryPasswordValid("Password123!", "Password123!"), true);
  assert.equal(isRecoveryPasswordValid("short", "short"), false);
  assert.equal(isRecoveryPasswordValid("Password123!", "OtherPassword123!"), false);
});

test("traduce el límite de solicitudes sin revelar la cuenta", () => {
  assert.equal(
    getRecoveryError({ response: { status: 429 } }),
    "Demasiados intentos. Espera un momento antes de volver a intentarlo.",
  );
});

test("el perfil Staff reutiliza el flujo de código y no el endpoint legado", () => {
  const serviceSource = readFileSync(
    new URL("../../../Perfil/service/user.me.service.ts", import.meta.url),
    "utf8",
  );
  const pageSource = readFileSync(
    new URL("../../../Perfil/page/PerfilPage.tsx", import.meta.url),
    "utf8",
  );

  assert.doesNotMatch(serviceSource, /admin\/user\/reset\/password/);
  assert.match(serviceSource, /requestRecoveryCode/);
  assert.match(pageSource, /mutateAsync\(userForm\.email\)/);
  assert.match(pageSource, /navigate\("\/reset-password"\)/);
});

test("el perfil y el worker Firebase usan APIs compatibles con el router y worker activos", () => {
  const pageSource = readFileSync(
    new URL("../../../Perfil/page/PerfilPage.tsx", import.meta.url),
    "utf8",
  );
  const notificationHookSource = readFileSync(
    new URL("../../../../hooks/useFirebaseNotifications.ts", import.meta.url),
    "utf8",
  );
  const workerSource = readFileSync(
    new URL("../../../../../firebase-messaging-sw.js", import.meta.url),
    "utf8",
  );

  assert.match(pageSource, /from "react-router"/);
  assert.doesNotMatch(pageSource, /from "react-router-dom"/);
  assert.match(
    notificationHookSource,
    /new URL\(\s*["']\/firebase-messaging-sw\.js["'],\s*window\.location\.origin,?\s*\)/,
  );
  assert.doesNotMatch(workerSource, /import\.meta/);
  assert.match(workerSource, /new URL\(self\.location\.href\)/);
});

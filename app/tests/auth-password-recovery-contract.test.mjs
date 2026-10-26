import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("los hooks muestran el error actual y no un estado atrasado", () => {
  for (const path of [
    "features/auth/hooks/useRecoverPassword.ts",
    "features/auth/hooks/useValidateCode.ts",
    "features/auth/hooks/useResetPassword.ts",
  ]) {
    const source = read(path);
    assert.match(source, /text2:\s*err\.message/);
    assert.doesNotMatch(source, /text2:\s*error!/);
  }
});

test("la pantalla exige un carácter especial igual que el backend", () => {
  const source = read(
    "features/auth/components/RecoverPassword/ResetPasswordForm.tsx",
  );

  assert.match(source, /special:/);
  assert.match(source, /validations\.special/);
});

test("la recuperación no persiste correo, código ni contraseña", () => {
  const sources = [
    read("features/auth/hooks/useRecoverPassword.ts"),
    read("features/auth/hooks/useValidateCode.ts"),
    read("features/auth/hooks/useResetPassword.ts"),
  ].join("\n");

  assert.doesNotMatch(sources, /AsyncStorage|SecureStore/);
});

test("el código OTP no se expone en los parámetros de navegación", () => {
  const validateForm = read(
    "features/auth/components/RecoverPassword/ValidateCodeForm.tsx",
  );
  const resetForm = read(
    "features/auth/components/RecoverPassword/ResetPasswordForm.tsx",
  );

  assert.match(
    validateForm,
    /setValidatedRecoveryCode\(validation\.data\.code\)/,
  );
  assert.match(validateForm, /router\.push\("\/reset-password"\)/);
  assert.doesNotMatch(validateForm, /reset-password\?code=/);
  assert.doesNotMatch(resetForm, /useLocalSearchParams/);
});

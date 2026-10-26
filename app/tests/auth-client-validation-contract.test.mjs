import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const root = path.resolve(import.meta.dirname, "..");
const read = (relativePath) =>
  fs.readFileSync(path.join(root, relativePath), "utf8");

test("login valida el DTO antes de llamar al backend", () => {
  const source = read("features/auth/components/LoginForm.tsx");
  assert.match(source, /loginSchema\.safeParse/);
  assert.match(source, /handleLogin\(validation\.data\)/);
});

test("recuperación y OTP validan sus DTO antes de llamar al backend", () => {
  const recover = read(
    "features/auth/components/RecoverPassword/RecoverPasswordForm.tsx",
  );
  const code = read(
    "features/auth/components/RecoverPassword/ValidateCodeForm.tsx",
  );
  assert.match(recover, /recoverPasswordSchema\.safeParse/);
  assert.match(code, /validateCodeSchema\.safeParse/);
});

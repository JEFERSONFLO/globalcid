import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) =>
  readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("la billetera no consulta datos sin una sesión válida", () => {
  const wallet = read("context/WalletContext.tsx");

  assert.match(wallet, /useSession\(\)/);
  assert.match(wallet, /enabled:\s*sessionValid/);
});

test("la validación de créditos no consulta ni muestra alertas tras logout", () => {
  const validation = read("context/WalletValidationContext.tsx");

  assert.match(validation, /useSession\(\)/);
  assert.match(validation, /if\s*\(!sessionValid\)\s*return/);
  assert.match(validation, /showAlert:\s*sessionValid\s*&&\s*showAlert/);
});

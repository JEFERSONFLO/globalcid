import assert from "node:assert/strict";
import test from "node:test";

const { getProcessableGoogleToken } = await import(
  "../features/auth/utils/googleTokenGate.ts"
);

test("ignora respuestas sin token", () => {
  assert.equal(getProcessableGoogleToken(null, null), null);
  assert.equal(getProcessableGoogleToken("", null), null);
  assert.equal(getProcessableGoogleToken("   ", null), null);
});

test("impide procesar dos veces el mismo token", () => {
  assert.equal(
    getProcessableGoogleToken("token-a", "token-a"),
    null,
  );
});

test("permite procesar un token nuevo", () => {
  assert.equal(
    getProcessableGoogleToken("token-b", "token-a"),
    "token-b",
  );
});

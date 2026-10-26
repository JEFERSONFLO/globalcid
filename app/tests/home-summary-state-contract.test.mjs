import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) =>
  readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("el árbol raíz monta una sola fuente compartida de billetera", () => {
  const layout = read("app/_layout.tsx");
  const providers = layout.match(/<WalletProvider>/g) ?? [];

  assert.equal(providers.length, 1);
});

test("el score conserva el valor real recibido", async () => {
  const { getDisplayedScore } = await import(
    "../features/user/score/getDisplayedScore.ts"
  );

  assert.equal(getDisplayedScore(null), "0");
  assert.equal(getDisplayedScore(0), "0");
  assert.equal(getDisplayedScore(4.5), "4.5");
  assert.equal(getDisplayedScore(5), "5");
});

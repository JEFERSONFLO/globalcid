import assert from "node:assert/strict";
import test from "node:test";

test("el refresco ejecuta todo y conserva los fallos parciales", async () => {
  const { settleHomeRefresh } = await import(
    "../features/home/hooks/homeRefresh.ts"
  );
  const calls = [];

  const results = await settleHomeRefresh([
    async () => {
      await new Promise((resolve) => setTimeout(resolve, 5));
      calls.push("lenta");
      return "ok";
    },
    () => {
      calls.push("socket");
    },
    async () => {
      calls.push("fallida");
      throw new Error("fallo aislado");
    },
  ]);

  assert.deepEqual(calls.sort(), ["fallida", "lenta", "socket"]);
  assert.deepEqual(
    results.map(({ status }) => status),
    ["fulfilled", "fulfilled", "rejected"],
  );
});

test("el refresco vacío finaliza correctamente", async () => {
  const { settleHomeRefresh } = await import(
    "../features/home/hooks/homeRefresh.ts"
  );

  assert.deepEqual(await settleHomeRefresh([]), []);
});

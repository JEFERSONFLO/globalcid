import test from "node:test";
import assert from "node:assert/strict";
import { QueryClient } from "@tanstack/react-query";
import {
  clearPrivateSessionCache,
  clearPrivateSessionCacheForLogout,
} from "../../../services/queryClient.ts";

test("limpia todas las identidades privadas y conserva cache publica", () => {
  const client = new QueryClient();
  client.setQueryData(["auth-session"], { ok: true });
  client.setQueryData(["access"], { permissions: [{ key: "view_admin" }] });
  client.setQueryData(["permission"], { allowed: true });
  client.setQueryData(["user"], { id: "staff-account-one" });
  client.setQueryData(["public-catalog"], ["visible"]);

  clearPrivateSessionCache(client);

  assert.equal(client.getQueryData(["auth-session"]), undefined);
  assert.equal(client.getQueryData(["access"]), undefined);
  assert.equal(client.getQueryData(["permission"]), undefined);
  assert.equal(client.getQueryData(["user"]), undefined);
  assert.deepEqual(client.getQueryData(["public-catalog"]), ["visible"]);
});

test("logout no limpia cache privada tras 403 o fallo de red", () => {
  for (const error of [
    { response: { status: 403 } },
    new Error("network unavailable"),
  ]) {
    const client = new QueryClient();
    client.setQueryData(["auth-session"], { ok: true });
    client.setQueryData(["access"], { permissions: [] });
    client.setQueryData(["user"], { id: "staff-account-one" });

    assert.equal(clearPrivateSessionCacheForLogout(error, client), false);
    assert.deepEqual(client.getQueryData(["auth-session"]), { ok: true });
    assert.deepEqual(client.getQueryData(["access"]), { permissions: [] });
    assert.deepEqual(client.getQueryData(["user"]), {
      id: "staff-account-one",
    });
  }
});

test("logout limpia cache privada después de éxito o 401", () => {
  for (const error of [undefined, { response: { status: 401 } }]) {
    const client = new QueryClient();
    client.setQueryData(["auth-session"], { ok: true });
    client.setQueryData(["access"], { permissions: [] });
    client.setQueryData(["user"], { id: "staff-account-one" });

    assert.equal(clearPrivateSessionCacheForLogout(error, client), true);
    assert.equal(client.getQueryData(["auth-session"]), undefined);
    assert.equal(client.getQueryData(["access"]), undefined);
    assert.equal(client.getQueryData(["user"]), undefined);
  }
});

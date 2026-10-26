import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const count = (source, value) => source.split(value).length - 1;

test("logout limpia y navega una sola vez", () => {
  const logoutHookSource = read("features/user/hooks/useLogout.ts");

  assert.equal(count(logoutHookSource, "AsyncStorage.clear()"), 0);
  assert.equal(count(logoutHookSource, 'router.replace("/login")'), 1);
  assert.doesNotMatch(logoutHookSource, /router\.push\("\/login"\)/);
  assert.match(logoutHookSource, /finally/);
  assert.equal(count(logoutHookSource, "clearUserData()"), 1);
});

test("la limpieza de datos no decide navegación", () => {
  const clearDataSource = read("hooks/useClearUserData.ts");

  assert.doesNotMatch(clearDataSource, /router\.(push|replace)/);
  assert.equal(count(clearDataSource, "AsyncStorage.clear()"), 0);
  assert.equal(count(clearDataSource, "deleteToken()"), 1);
  assert.equal(count(clearDataSource, "AsyncStorage.multiRemove("), 1);
  assert.equal(count(clearDataSource, "deleteUser()"), 1);
});

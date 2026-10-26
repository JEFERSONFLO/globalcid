import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) =>
  readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("el menú del Home usa el flujo real de cierre de sesión", () => {
  const menu = read(
    "features/home/components/header/HeaderSubContent.tsx",
  );

  assert.match(menu, /useLogout\(\)/);
  assert.match(menu, /onPress=\{postLogout\}/);
  assert.doesNotMatch(menu, /console\.log\("Cerrar sesión"\)/);
});

test("las listas del Home usan identificadores estables", () => {
  const quick = read("features/home/components/tabs/QuickReservations.tsx");
  const scheduled = read("features/home/components/tabs/ScheduledTrips.tsx");

  assert.match(quick, /keyExtractor=\{\(item\)\s*=>\s*item\.id\}/);
  assert.match(scheduled, /keyExtractor=\{\(item\)\s*=>\s*item\.id\}/);
  assert.doesNotMatch(quick, /index\.toString\(\)/);
  assert.doesNotMatch(scheduled, /index\.toString\(\)/);
});

test("las pestañas distinguen carga y error de un resultado vacío", () => {
  for (const path of [
    "features/home/components/tabs/QuickReservations.tsx",
    "features/home/components/tabs/ScheduledTrips.tsx",
  ]) {
    const source = read(path);
    assert.match(source, /isLoading/);
    assert.match(source, /error/);
    assert.match(source, /errorMessage/);
  }
});

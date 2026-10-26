import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const layout = readFileSync(
  new URL("../app/_layout.tsx", import.meta.url),
  "utf8",
);
const initialization = readFileSync(
  new URL("../hooks/root/useAppInitialization.ts", import.meta.url),
  "utf8",
);

test("los servicios privados solo se montan con sesión válida", () => {
  assert.match(layout, /function SessionAwareApp\(\)/);
  assert.match(layout, /const \{ sessionValid \} = useSession\(\)/);
  assert.match(layout, /if \(!sessionValid\) return <AppNavigator\s*\/>/);
  assert.match(
    layout,
    /<AuthenticatedProviders>[\s\S]*<AppNavigator\s*\/>[\s\S]*<\/AuthenticatedProviders>/,
  );
});

test("el arranque conserva un solo navegador y el status bar oculto", () => {
  assert.equal((layout.match(/<Stack(?:\s|>)/g) ?? []).length, 1);
  assert.match(layout, /<StatusBar\s+hidden\s*\/>/);
});

test("las notificaciones se inicializan una sola vez con su provider real", () => {
  assert.doesNotMatch(initialization, /useFirebaseNotifications/);
  assert.equal(
    (layout.match(/useFirebaseNotifications\(\)/g) ?? []).length,
    1,
  );
  assert.match(
    layout,
    /<NotificationProviderMessage>[\s\S]*<NotificationsWrapper>/,
  );
});

test("la inicialización raíz solo carga recursos esenciales", () => {
  assert.doesNotMatch(initialization, /expo-location/);
  assert.doesNotMatch(initialization, /requestForegroundPermissionsAsync/);
  assert.doesNotMatch(initialization, /getCurrentPositionAsync/);
  assert.match(initialization, /useFonts/);
});

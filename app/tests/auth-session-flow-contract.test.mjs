import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("el layout activa el proveedor de sesión", () => {
  const layoutSource = read("app/_layout.tsx");

  assert.match(layoutSource, /<SessionProvider>/);
  assert.match(layoutSource, /<\/SessionProvider>/);
  assert.doesNotMatch(layoutSource, /\{\/\*\s*<SessionProvider>/);
});

test("la entrada consulta el estado remoto en vez de confiar solo en el token", () => {
  const indexSource = read("app/index.tsx");
  const initializationSource = read("hooks/root/useAppInitialization.ts");

  assert.match(indexSource, /useSession/);
  assert.doesNotMatch(indexSource, /isLoggedIn/);
  assert.doesNotMatch(initializationSource, /isLoggedIn/);
});

test("checkSession diferencia un 401 de un error de conectividad", () => {
  const authServiceSource = read("features/auth/service/authService.ts");

  assert.match(authServiceSource, /error\?\.response\?\.status === 401/);
  assert.match(authServiceSource, /throw error/);
  assert.match(authServiceSource, /reason:\s*"unauthorized"/);
});

test("el login revalida la sesión antes de entrar al flujo privado", () => {
  const sessionPersistenceSource = read(
    "features/auth/utils/persistValidatedSession.ts",
  );
  const loginHookSource = read("features/auth/hooks/useLogin.ts");
  const driverLoginHookSource = read("features/auth/hooks/useLogindriver.ts");
  const googleLoginHookSource = read("features/auth/hooks/useGoogleLoginToken.ts");

  assert.match(sessionPersistenceSource, /await refetchSession\(\)/);
  assert.match(sessionPersistenceSource, /result\.data\?\.valid/);
  assert.match(sessionPersistenceSource, /await deleteToken\(\)/);

  for (const source of [
    loginHookSource,
    driverLoginHookSource,
    googleLoginHookSource,
  ]) {
    assert.match(source, /persistValidatedSession/);
  }
});

test("las pantallas iniciales de registro son públicas", () => {
  const sessionProviderSource = read("context/SessionProvider.tsx");

  assert.match(sessionProviderSource, /"register"/);
  assert.match(sessionProviderSource, /"regiter"/);
});

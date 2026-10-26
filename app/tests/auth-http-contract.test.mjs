import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const sourceFiles = (directory) => {
  const root = fileURLToPath(new URL(`../${directory}`, import.meta.url));
  return readdirSync(root, {
    recursive: true,
    withFileTypes: true,
  })
    .filter((entry) => entry.isFile() && /\.(ts|tsx)$/.test(entry.name))
    .map((entry) => readFileSync(join(entry.parentPath, entry.name), "utf8"));
};

test("el cliente HTTP centraliza el bearer token", () => {
  const axiosSource = read("services/axiosInstance.ts");
  const authServiceSource = read("features/auth/service/authService.ts");
  const userServiceSource = read("features/user/service/UserService.ts");

  assert.match(axiosSource, /interceptors\.request\.use/);
  assert.match(axiosSource, /getToken\(\)/);
  assert.doesNotMatch(authServiceSource, /Authorization:\s*`Bearer/);
  assert.doesNotMatch(userServiceSource, /Authorization:\s*`Bearer/);
});

test("ningún servicio Auth o User construye manualmente el bearer token", () => {
  const sources = [
    ...sourceFiles("features/auth"),
    ...sourceFiles("features/user"),
  ];

  for (const source of sources) {
    assert.doesNotMatch(source, /Authorization:\s*`Bearer/);
  }
});

test("logout y validación no envían la configuración como cuerpo", () => {
  const authServiceSource = read("features/auth/service/authService.ts");
  const userServiceSource = read("features/user/service/UserService.ts");

  assert.match(userServiceSource, /api\.post\("\/logout"\)/);
  assert.match(
    authServiceSource,
    /api\.post<ValidateTokenResponse>\(\s*"\/logout\/validate-token-auth"\s*\)/s,
  );
  assert.match(authServiceSource, /api\.get\("\/login\/check-session"\)/);
});

test("los flujos Auth no imprimen respuestas que pueden contener el JWT", () => {
  for (const file of [
    "features/auth/hooks/useLogin.ts",
    "features/auth/hooks/useLogindriver.ts",
    "features/auth/hooks/useGoogleLoginToken.ts",
  ]) {
    const source = read(file);
    assert.doesNotMatch(source, /console\.log\([^)]*response/);
  }
});

test("el JWT se guarda cifrado y se elimina de AsyncStorage", () => {
  const storage = read("services/asyncStorageService.ts");
  const clearUserData = read("hooks/useClearUserData.ts");
  const config = read("app.config.js");

  assert.match(storage, /from "expo-secure-store"/);
  assert.match(storage, /SecureStore\.setItemAsync/);
  assert.match(storage, /SecureStore\.getItemAsync/);
  assert.match(storage, /SecureStore\.deleteItemAsync/);
  assert.doesNotMatch(storage, /AsyncStorage\.setItem\("userToken"/);
  assert.match(clearUserData, /deleteToken\(\)/);
  assert.doesNotMatch(clearUserData, /AsyncStorage\.clear\(\)/);
  assert.match(config, /"expo-secure-store"/);
});

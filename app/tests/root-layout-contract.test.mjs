import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const source = readFileSync(
  new URL("../app/_layout.tsx", import.meta.url),
  "utf8",
);

test("el layout provee insets sin imponer márgenes a todas las pantallas", () => {
  assert.match(source, /SafeAreaProvider/);
  assert.match(source, /<SafeAreaProvider>/);
  assert.doesNotMatch(source, /<SafeAreaView/);
});

test("el layout respeta la barra de estado oculta configurada", () => {
  assert.match(source, /<StatusBar\s+hidden\s*\/>/);
});

test("el CustomAlert consume el contexto que realmente lo envuelve", () => {
  assert.match(
    source,
    /useWalletValidation[\s\S]*from "@\/context\/WalletValidationContext"/,
  );
  assert.doesNotMatch(
    source,
    /features\/user\/hooks\/wallet\/usevalidWallet/,
  );
  assert.match(source, /function WalletAlert\(\)/);
  assert.match(
    source,
    /<WalletValidationProvider>[\s\S]*<WalletAlert\s*\/>[\s\S]*<\/WalletValidationProvider>/,
  );
});

test("Expo Router no se inicializa por segunda vez desde el layout", () => {
  assert.doesNotMatch(source, /import "expo-router\/entry"/);
});

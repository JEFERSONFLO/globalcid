import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import test from "node:test";

const homeRoot = fileURLToPath(
  new URL("../features/home", import.meta.url),
);

const entries = readdirSync(homeRoot, {
  recursive: true,
  withFileTypes: true,
});

test("el módulo Home no contiene implementaciones históricas txt", () => {
  const historicalFiles = entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".txt"))
    .map((entry) => entry.name);

  assert.deepEqual(historicalFiles, []);
});

test("las carpetas internas del Home usan nombres consistentes en minúsculas", () => {
  const uppercaseDirectories = entries
    .filter((entry) => entry.isDirectory() && /[A-Z]/.test(entry.name))
    .map((entry) => entry.name);

  assert.deepEqual(uppercaseDirectories, []);
});

test("la cabecera no conserva un nivel components redundante", () => {
  const redundantDirectory = entries.some(
    (entry) =>
      entry.isDirectory() &&
      entry.name === "components" &&
      entry.parentPath.endsWith("Header"),
  );

  assert.equal(redundantDirectory, false);
});

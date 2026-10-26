import assert from "node:assert/strict";
import test from "node:test";

const { buildAuthDeviceInfo } = await import(
  "../features/auth/utils/deviceInfo.ts"
);

test("normaliza datos ausentes del dispositivo sin caracteres espurios", () => {
  const result = buildAuthDeviceInfo({
    brand: null,
    modelName: null,
    osName: "android",
    osVersion: null,
  });

  assert.deepEqual(result, {
    deviceBrand: "Desconocido",
    deviceModel: "Desconocido",
    deviceOs: "android",
    browserName: "Desconocido",
    browserVersion: "Desconocido",
  });

  for (const value of Object.values(result)) {
    assert.doesNotMatch(value, /}/);
  }
});

test("conserva marca, modelo y versión disponibles", () => {
  assert.deepEqual(
    buildAuthDeviceInfo({
      brand: "Honor",
      modelName: "ALI-NX3",
      osName: "android",
      osVersion: "16",
    }),
    {
      deviceBrand: "Honor",
      deviceModel: "ALI-NX3",
      deviceOs: "android 16",
      browserName: "Desconocido",
      browserVersion: "Desconocido",
    },
  );
});

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { getDriverModeDecision } from "../features/profile/driverMode/driverModeDecision.ts";

const read = (path) =>
  readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("un conductor aprobado entra a su panel", () => {
  assert.deepEqual(getDriverModeDecision({ status: "Approved" }), {
    type: "dashboard",
  });
});

test("un registro pendiente continúa en el paso exacto del backend", () => {
  assert.deepEqual(
    getDriverModeDecision({
      status: "Pending",
      step: "VEHICLE_DOCUMENTS",
    }),
    {
      type: "registration",
      step: "VEHICLE_DOCUMENTS",
    },
  );
});

test("un registro completo pendiente espera aprobación", () => {
  assert.deepEqual(
    getDriverModeDecision({ status: "Pending", step: "COMPLETED" }),
    {
      type: "alert",
      title: "Cuenta pendiente",
      message: "Tu cuenta aún está pendiente de aprobación.",
    },
  );
});

test("una cuenta rechazada conserva el mensaje existente", () => {
  assert.deepEqual(getDriverModeDecision({ status: "Rejected" }), {
    type: "alert",
    title: "Cuenta rechazada",
    message: "Tu solicitud fue rechazada. Contacta soporte.",
  });
});

test("una cuenta inexistente inicia el registro desde el primer paso", () => {
  assert.deepEqual(getDriverModeDecision({ status: "noaccount" }), {
    type: "registration",
    step: "PROFILE_INITIAL",
  });
});

test("una respuesta desconocida no activa el modo conductor", () => {
  assert.deepEqual(getDriverModeDecision({ status: "Unexpected" }), {
    type: "alert",
    title: "Error",
    message: "Estado desconocido del conductor.",
  });
});

test("el servicio usa el bearer central y los pasos reales del backend", () => {
  const service = read("features/profile/service/statusDriver.service.ts");

  assert.doesNotMatch(service, /getToken|ensureTokenExists|Authorization/);
  assert.match(
    service,
    /api\.get<StatusValidDriver>\("\/driver\/valid\/status"\)/,
  );
  for (const step of [
    "SELECT_SEAT_VEHICLE",
    "FACE_VERIFICATION",
    "VEHICLE",
    "VEHICLE_DOCUMENTS",
    "VEHICLE_GALLERY",
    "ROUTES_VEHICLE",
    "COMPLETED",
  ]) {
    assert.match(service, new RegExp(`"${step}"`));
  }
});

test("el estado del conductor se consulta solo al pulsar", () => {
  const hook = read("features/profile/hooks/useDriverStatus.ts");
  const config = read("features/profile/components/config/config.tsx");

  assert.match(hook, /enabled:\s*false/);
  assert.match(config, /isFetching/);
  assert.match(config, /getDriverModeDecision/);
  assert.match(
    config,
    /router\.replace\("\/\(tabs\)\/mod\/driver\/dashboard\/dashboard"\)/,
  );
  assert.match(config, /stepsItem:\s*decision\.step/);
  assert.doesNotMatch(config, /stepsItem:\s*step/);
  assert.doesNotMatch(config, /step:\s*step\s*\|\|\s*"CHECK_ALIAS"/);
});

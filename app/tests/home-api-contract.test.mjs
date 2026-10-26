import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) =>
  readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("los servicios del Home coinciden con los endpoints REST existentes", () => {
  const routes = read("features/routes/services/routes.service.ts");
  const user = read("features/user/service/UserService.ts");
  const wallet = read("features/user/service/WalletService.ts");
  const score = read("features/user/service/score/scoreService.ts");
  const devices = read("features/devices/services/deviceService.ts");

  assert.match(routes, /api\.get<Route\[\]>\("\/app\/route\/all"/);
  assert.match(routes, /params:\s*\{\s*type\s*\}/);
  assert.match(user, /api\.get\("\/user\/me"\)/);
  assert.match(
    wallet,
    /api\.get(?:<WalletSummary>)?\("\/credits\/me"\)/,
  );
  assert.match(
    score,
    /api\.get(?:<ScoreSummary>)?\("\/score\/me"\)/,
  );
  assert.match(devices, /api\.post\("\/devices\/token-fcm"/);
});

test("los servicios compartidos usan nombres explícitos y retornos tipados", () => {
  const routes = read("features/routes/services/routes.service.ts");
  const wallet = read("features/user/service/WalletService.ts");
  const score = read("features/user/service/score/scoreService.ts");

  assert.match(
    routes,
    /export const getRoutes\s*=\s*async\s*\(type:\s*TripMode\):\s*Promise<Route\[\]>/,
  );
  assert.match(wallet, /export const getWalletSummary/);
  assert.match(wallet, /Promise<WalletSummary>/);
  assert.match(score, /export const getScoreSummary/);
  assert.match(score, /Promise<ScoreSummary>/);
  assert.doesNotMatch(routes, /console\.log/);
});

test("las rutas rápidas y programadas usan los valores aceptados por el backend", () => {
  const routes = read("features/routes/services/routes.service.ts");
  const quick = read("features/home/components/tabs/QuickReservations.tsx");
  const reserved = read("features/home/components/tabs/ScheduledTrips.tsx");

  assert.match(routes, /["']RESERVED["']\s*\|\s*["']QUICK["']/);
  assert.match(quick, /useRoutes\("QUICK"\)/);
  assert.match(reserved, /useRoutes\("RESERVED"\)/);
});

test("el refresco WebSocket solicitado por el Home tiene un receptor backend", () => {
  const availability = read("features/home/hooks/useAvailableVehicles.tsx");
  const gateway = readFileSync(
    "C:\\Users\\fflor\\Desktop\\NextBoost\\AppReservas\\app-reservas-backend\\src\\presentation\\websocket\\presence\\presence.gateway.ts",
    "utf8",
  );

  assert.match(availability, /socket\.emit\("getAvailableVehicles"\)/);
  assert.match(gateway, /@SubscribeMessage\(['"]getAvailableVehicles['"]\)/);
  assert.match(gateway, /vehiclesAvailable/);
});

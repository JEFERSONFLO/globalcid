import assert from "node:assert/strict";
import { test } from "node:test";
import { fetchCajaRoutes } from "../src/features/tickets/caja/services/caja-routes.ts";

const route = (id) => ({ id, name: "Lima-Pisco", origin: "Lima", destination: "Pisco" });
const bus = (id, routeId, status = "ACTIVE") => ({
  id, status, route: routeId ? { id: routeId, name: "Lima-Pisco" } : null,
  plate: `PLACA-${id}`, name: "Bus", model: "Modelo", type: "BUS",
  seatsTotal: 42, services: [], availabilities: [],
});

// Solo sustituye HTTP: la selección por ID, el conteo y la paginación son reales.
function clientFor(routes, pages, failOnPage) {
  const total = pages.reduce((count, page) => count + page.length, 0);
  return {
    async get(url, config) {
      if (url === "/app/route/all") {
        assert.equal(config.params.type, "RESERVED");
        return { data: routes };
      }
      assert.equal(url, "/company/buses");
      const { page, limit } = config.params;
      assert.equal(limit, 100);
      if (page === failOnPage) throw new Error("No tienes el permiso 'view_buses'");
      assert.ok(page >= 1 && page <= pages.length, "Página de buses fuera de rango");
      return { data: {
        data: pages[page - 1],
        meta: { total, page, limit, lastPage: Math.ceil(total / limit) },
      } };
    },
  };
}

test("con cinco rutas homónimas conserva solo el ID asociado al bus de la empresa", async () => {
  const routes = ["ajena-1", "ajena-2", "propia", "ajena-3", "ajena-4"].map(route);
  const result = await fetchCajaRoutes(clientFor(routes, [[bus("bus-1", "propia")]]));
  assert.deepEqual(result, [{ ...route("propia"), busCount: 1 }]);
});

test("no fusiona dos rutas de la empresa por compartir nombre", async () => {
  const result = await fetchCajaRoutes(clientFor(
    [route("propia-1"), route("propia-2")],
    [[bus("bus-1", "propia-1"), bus("bus-2", "propia-2")]],
  ));
  assert.deepEqual(result, [
    { ...route("propia-1"), busCount: 1 },
    { ...route("propia-2"), busCount: 1 },
  ]);
});

test("cuenta buses activos únicos y excluye mantenimiento, inactivos y buses sin ruta", async () => {
  const result = await fetchCajaRoutes(clientFor(
    [route("propia"), route("solo-inactivos"), route("propia")],
    [[bus("bus-1", "propia"), bus("bus-1", "propia"), bus("bus-2", "propia"),
      bus("bus-3", "propia", "MAINTENANCE"), bus("bus-4", "solo-inactivos", "INACTIVE"),
      bus("bus-5", null)]],
  ));
  assert.deepEqual(result, [{ ...route("propia"), busCount: 2 }]);
});

test("incluye la ruta de un bus que aparece en la segunda página", async () => {
  const firstPage = Array.from({ length: 100 }, (_, i) => bus(`bus-${i}`, "primera"));
  const result = await fetchCajaRoutes(clientFor(
    [route("primera"), route("segunda")],
    [firstPage, [bus("bus-100", "segunda")]],
  ));
  assert.deepEqual(result, [
    { ...route("primera"), busCount: 100 },
    { ...route("segunda"), busCount: 1 },
  ]);
});

test("una empresa sin buses no recibe rutas del catálogo global", async () => {
  assert.deepEqual(await fetchCajaRoutes(clientFor([route("ajena")], [[]])), []);
});

test("excluye rutas que ya no figuran en el catálogo de rutas activas reservadas", async () => {
  assert.deepEqual(await fetchCajaRoutes(clientFor([], [[bus("bus-1", "desactivada")]])), []);
});

test("un error de permisos no se convierte en rutas globales ni en una lista vacía", async () => {
  await assert.rejects(
    fetchCajaRoutes(clientFor([route("ajena")], [[]], 1)),
    /view_buses/,
  );
});

test("si falla una página posterior no devuelve conteos parciales", async () => {
  const firstPage = Array.from({ length: 100 }, (_, i) => bus(`bus-${i}`, "propia"));
  await assert.rejects(
    fetchCajaRoutes(clientFor([route("propia")], [firstPage, [bus("bus-100", "propia")]], 2)),
    /view_buses/,
  );
});

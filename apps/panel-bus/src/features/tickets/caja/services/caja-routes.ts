import type { AxiosInstance } from "axios";
import type { BusResponse } from "../../../Buses/types/Bus.type";
import type { RoutesResponse } from "../../../Buses/types/Route.type";

export type CajaRoute = RoutesResponse & { busCount: number };

export async function fetchCajaRoutes(client: Pick<AxiosInstance, "get">): Promise<CajaRoute[]> {
  const fetchBusPage = (page: number) => client.get<BusResponse>("/company/buses", {
    params: { page, limit: 100 },
  });
  const [catalogue, firstPage] = await Promise.all([
    client.get<RoutesResponse[]>("/app/route/all", { params: { type: "RESERVED" } }),
    fetchBusPage(1),
  ]);

  // El endpoint autentica y limita los buses a la empresa de la sesión.
  // Hay que recorrer todas las páginas, no solo los primeros cien buses.
  const buses = [...firstPage.data.data];
  for (let page = 2; page <= firstPage.data.meta.lastPage; page++) {
    const response = await fetchBusPage(page);
    buses.push(...response.data.data);
  }

  const busIdsByRoute = new Map<string, Set<string>>();
  for (const bus of buses) {
    if (bus.status !== "ACTIVE" || !bus.route?.id) continue;
    const ids = busIdsByRoute.get(bus.route.id) ?? new Set<string>();
    ids.add(bus.id);
    busIdsByRoute.set(bus.route.id, ids);
  }

  const routes = new Map<string, CajaRoute>();
  for (const route of catalogue.data) {
    const busCount = busIdsByRoute.get(route.id)?.size ?? 0;
    // Los nombres pueden repetirse legítimamente; la relación siempre es por ID.
    if (busCount > 0) routes.set(route.id, { ...route, busCount });
  }
  return [...routes.values()];
}

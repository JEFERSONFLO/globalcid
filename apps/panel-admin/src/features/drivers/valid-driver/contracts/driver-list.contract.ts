import type { Meta } from "../../../../interfaces/Meta.interface";
import type { Driver, DriverStatus } from "../types/driver.type";

export interface DriverListFilters {
  page: number;
  limit: number;
  search?: string;
  status?: DriverStatus;
}

export interface DriverListResponse {
  data: Driver[];
  meta: Meta;
}

export function buildDriverListQuery(
  filters: DriverListFilters,
): URLSearchParams {
  const query = new URLSearchParams({
    page: String(filters.page),
    limit: String(filters.limit),
  });

  const search = filters.search?.trim();
  if (search) {
    query.set("search", search);
  }
  if (filters.status) {
    query.set("status", filters.status);
  }

  return query;
}

export function buildDriverDetailPath(id: string): string {
  return `driver/admin/${encodeURIComponent(id)}/details`;
}

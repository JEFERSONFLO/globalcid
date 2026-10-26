import { useQuery } from "@tanstack/react-query";
import { companyTenant } from "../service/reservar.service";
import { CompanyResponse, companyTenantData } from "../types/companyType";

export const useCompanyTenant = (data: companyTenantData) => {
  return useQuery<CompanyResponse[]>({
    queryKey: ["companyTenant", data],
    queryFn: () => companyTenant(data),
    enabled: !!data,
    retry: 1,
  });
};

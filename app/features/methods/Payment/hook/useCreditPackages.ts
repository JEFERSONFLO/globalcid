import { useQuery } from "@tanstack/react-query";
import { CreditPackage } from "../interfaces/CreditPackage.interface";
import { getCreditPackages } from "../service/packages.service";

interface UseCreditPackagesParams {
    hasOffer?: boolean;
}

export const useCreditPackages = ({ hasOffer }: UseCreditPackagesParams = {}) => {
    return useQuery<CreditPackage[]>({
        queryKey: ["credit-packages", hasOffer],
        queryFn: () => getCreditPackages(hasOffer),
        staleTime: 1000 * 60 * 5,
        retry: 1,
    });
};

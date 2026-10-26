import { useMutation, useQuery } from "@tanstack/react-query";
import { getPakages, getSubscriptions, postcreateOfferPakage, postcreatePakage, postcreateSubscriptionPakage } from "../services/plansAndSubscription.service";
import type { OfferPakageDto, Pakagedto, PakagesResponse, SubscriptionResponse, SubsriptionPakage } from "../types/pakage.type";



export const usePakage = () => {
    return useMutation({
        mutationFn: (data: Pakagedto) => postcreatePakage(data)
    })
}

export const useOffercreate = () => {
    return useMutation({
        mutationFn: (data: OfferPakageDto) => postcreateOfferPakage(data)
    })
}

export const useSubscriptionPakage = () => {
    return useMutation({
        mutationFn: (data: SubsriptionPakage) => postcreateSubscriptionPakage(data)
    })
}

export const usePakagesGet = () => {
    return useQuery<PakagesResponse[]>({
        queryKey: ["Pakages"],
        queryFn: getPakages,
        staleTime: 5 * 60 * 1000,
        retry: 2,
    });
};
export const useSubscriptionsGet = () => {
    return useQuery<SubscriptionResponse[]>({
        queryKey: ["Subs"],
        queryFn: getSubscriptions,
        staleTime: 5 * 60 * 1000,
        retry: 2,
    });
};
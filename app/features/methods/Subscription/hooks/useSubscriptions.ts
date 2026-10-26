import { useQuery } from "@tanstack/react-query";
import { findAllSubscription } from "../services/subscription.service";
import { SubscriptionPlan } from "../types/types.subscription";

export const useSubscriptions = () => {
    return useQuery<SubscriptionPlan[], Error>({
        queryKey: ["subscriptions"],
        queryFn: findAllSubscription,
        staleTime: 1000 * 60 * 5,
        retry: 1,
    });
};

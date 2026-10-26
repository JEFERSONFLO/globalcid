import { useMutation } from "@tanstack/react-query";
import { createSubscription } from "../services/subscription.service";
import {
    CreateSubscription,
    SubscriptionResponse,
} from "../types/types.subscription";

export const useSubscription = () => {
    return useMutation<
        SubscriptionResponse,
        Error,
        CreateSubscription
    >({
        mutationFn: createSubscription,
    });
};

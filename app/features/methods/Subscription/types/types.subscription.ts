
export interface CreateSubscription {
    payer_email: string;
    subscriptionId: number;
}

export interface SubscriptionResponse {
    init_point: string;
}
export interface SubscriptionPlan {
    id: number;
    planCode: string;
    price: number;
    tripsAllowed: number;
    description: string;
    name: string;
    createdAt: string;
    updatedAt: string;
    popular: boolean
}

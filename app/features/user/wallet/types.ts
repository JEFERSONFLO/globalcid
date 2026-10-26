export type SubscriptionPlan = {
  id: number;
  planCode: string;
  name: string;
  price: number;
  tripsAllowed: number;
  description: string;
};

export type SubscriptionInfo = {
  id: number;
  active: boolean;
  tripsRemaining: number;
  startAt: string;
  endAt: string;
  subscription: {
    id: number;
    planCode: string;
    price: number;
    tripsAllowed: number;
    status: string;
    paymentMethod: string | null;
    plan: SubscriptionPlan;
  };
};

export type WalletSummary = {
  amount: number;
  credits: number;
  subscription: SubscriptionInfo | null;
};

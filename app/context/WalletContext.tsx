import { getWalletSummary } from "@/features/user/service/WalletService";
import { SubscriptionInfo } from "@/features/user/wallet/types";
import { useQuery } from "@tanstack/react-query";
import React, { createContext, useContext } from "react";
import { useSession } from "./SessionProvider";

type WalletContextType = {
  amount: number | null;
  credits: number | null;
  subscription: SubscriptionInfo | null;
  loading: boolean;
  errorMessage: string;
  refetch: () => Promise<void>;
  isSubscribed: boolean;
};

export const walletQueryKey = ["user", "wallet"] as const;

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const WalletProvider = ({ children }: { children: React.ReactNode }) => {
  const { sessionValid } = useSession();
  const query = useQuery({
    queryKey: walletQueryKey,
    queryFn: getWalletSummary,
    enabled: sessionValid,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });
  const subscription = query.data?.subscription ?? null;

  return (
    <WalletContext.Provider
      value={{
        amount: query.data?.amount ?? null,
        credits: query.data?.credits ?? null,
        subscription,
        loading: query.isLoading,
        errorMessage: query.error?.message ?? "",
        refetch: async () => {
          if (!sessionValid) return;
          await query.refetch();
        },
        isSubscribed: subscription?.active ?? false,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
};

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error("useWallet debe usarse dentro de un WalletProvider");
  }
  return context;
};

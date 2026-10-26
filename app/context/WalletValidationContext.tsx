import { validCredit } from "@/features/user/service/wallet/wallet.service";
import { useQuery } from "@tanstack/react-query";
import React, { createContext, useCallback, useContext, useState } from "react";
import { useSession } from "./SessionProvider";

type AlertType = "info" | "error";

type WalletValidationContextType = {
  showAlert: boolean;
  alertMessage: string;
  alertType: AlertType;
  refetch: () => Promise<void>;
  setShowAlert: (visible: boolean) => void;
};

const WalletValidationContext = createContext<
  WalletValidationContextType | undefined
>(undefined);

export const WalletValidationProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const { sessionValid } = useSession();
  const [dismissedAt, setDismissedAt] = useState(0);
  const query = useQuery({
    queryKey: ["user", "wallet-validation"],
    queryFn: validCredit,
    enabled: sessionValid,
    retry: false,
  });

  const resultMessage =
    typeof query.data === "string" ? query.data : "";
  const alertMessage =
    query.error?.message ?? resultMessage;
  const alertType: AlertType =
    resultMessage.includes("viaje gratis") ||
    resultMessage.includes("viajes gratis")
      ? "info"
      : "error";
  const lastResultAt = Math.max(query.dataUpdatedAt, query.errorUpdatedAt);
  const showAlert =
    sessionValid && Boolean(alertMessage) && lastResultAt > dismissedAt;

  const setShowAlert = useCallback((visible: boolean) => {
    setDismissedAt(visible ? 0 : Date.now());
  }, []);

  const refetch = useCallback(async () => {
    if (!sessionValid) return;
    await query.refetch();
  }, [query, sessionValid]);

  return (
    <WalletValidationContext.Provider
      value={{
        showAlert: sessionValid && showAlert,
        alertMessage,
        alertType,
        refetch,
        setShowAlert,
      }}
    >
      {children}
    </WalletValidationContext.Provider>
  );
};

export const useWalletValidation = () => {
  const context = useContext(WalletValidationContext);
  if (!context) {
    throw new Error(
      "useWalletValidation debe usarse dentro de un WalletValidationProvider",
    );
  }
  return context;
};

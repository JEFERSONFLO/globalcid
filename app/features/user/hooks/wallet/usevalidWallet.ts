import { useCallback, useEffect, useState } from "react";
import { validCredit } from "../../service/wallet/wallet.service";

type AlertType = "info" | "error";

interface UseWalletValidationResult {
    showAlert: boolean;
    alertMessage: string;
    alertType: AlertType;
    refetch: () => void;
    setShowAlert: React.Dispatch<React.SetStateAction<boolean>>;
}

export function useWalletValidation(): UseWalletValidationResult {
    const [showAlert, setShowAlert] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const [alertType, setAlertType] = useState<AlertType>("error");

    const fetchValidation = useCallback(async () => {
        try {
            const result = await validCredit();

            if (typeof result === "string") {
                setAlertMessage(result);

                // 📌 Detecta si es un mensaje de viajes gratis
                if (result.includes("viaje gratis") || result.includes("viajes gratis")) {
                    setAlertType("info");
                } else {
                    setAlertType("error");
                }

                setShowAlert(true);
            } else {
                setShowAlert(false);
            }
        } catch (error) {
            //console.error("Error validando wallet:", error);
            setAlertMessage("Ocurrió un error al validar tu wallet.");
            setAlertType("error");
        }
    }, []);

    useEffect(() => {
        fetchValidation();
    }, [fetchValidation]);

    return {
        showAlert,
        alertMessage,
        alertType,
        refetch: fetchValidation,
        setShowAlert
    };
}

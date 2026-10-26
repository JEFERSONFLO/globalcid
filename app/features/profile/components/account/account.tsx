// GLOBALCID_PROFILE_V5
import ProfileSettingsCard, { SettingsItem } from "../common/ProfileSettingsCard";
import { useLogout } from "@/features/user/hooks/useLogout";
import React, { useState } from "react";

import CustomAlert, { ButtonConfig } from "@/components/CustomAlert";
import { useDeleteAccount } from "../../hooks/useDelete";

export default function Account() {
    const { postLogout } = useLogout();
    const { mutate: sendDeleteCode } = useDeleteAccount();
    const [alertVisible, setAlertVisible] = useState(false);
    const [alertConfig, setAlertConfig] = useState<{
        title: string;
        message: string;
        buttons: ButtonConfig[];
    }>({ title: "", message: "", buttons: [] });

    const dangerColor = "#FF3B30";

    const handleDeleteAccount = () => {
        sendDeleteCode(undefined, {
            onSuccess: (data) => {
                setAlertConfig({
                    title: "Éxito",
                    message: data?.message ?? "Código enviado correctamente.",
                    buttons: [
                        {
                            text: "Aceptar",
                            mode: "success",
                            onPress: () => setAlertVisible(false),
                        },
                    ],
                });
                setAlertVisible(true);
            },
            onError: (error: any) => {
                setAlertConfig({
                    title: "Error",
                    message: error?.message ?? "No se pudo enviar el código.",
                    buttons: [
                        {
                            text: "Aceptar",
                            mode: "danger",
                            onPress: () => setAlertVisible(false),
                        },
                    ],
                });
                setAlertVisible(true);
            },
        });
    };

    const configItems: SettingsItem[] = [
        {
            icon: "log-out-outline",
            label: "Cerrar sesión",
            iconColor: dangerColor,
            labelStyle: { color: dangerColor },
            itemStyle: { borderBottomColor: "#f8f8f8" },
            onPress: () => {
                setAlertConfig({
                    title: "Cerrar sesión",
                    message: "¿Estás seguro de que quieres cerrar sesión?",
                    buttons: [
                        {
                            text: "Cancelar",
                            mode: "default",
                            onPress: () => setAlertVisible(false),
                        },
                        {
                            text: "Cerrar sesión",
                            mode: "danger",
                            onPress: () => {
                                setAlertVisible(false);
                                postLogout();
                            },
                        },
                    ],
                });
                setAlertVisible(true);
            },
        },
        {
            icon: "trash-outline",
            label: "Eliminar cuenta",
            iconColor: dangerColor,
            labelStyle: { color: dangerColor },
            itemStyle: { borderBottomColor: "#f8f8f8" },
            onPress: () => {
                setAlertConfig({
                    title: "Eliminar cuenta",
                    message:
                        "¿Estás seguro de que quieres eliminar tu cuenta? Esta acción no se puede deshacer.",
                    buttons: [
                        {
                            text: "Cancelar",
                            mode: "default",
                            onPress: () => setAlertVisible(false),
                        },
                        {
                            text: "Eliminar",
                            mode: "danger",
                            onPress: () => {
                                setAlertVisible(false);
                                handleDeleteAccount();
                            },
                        },
                    ],
                });
                setAlertVisible(true);
            },
        },
    ];

    return (
        <>
            <ProfileSettingsCard title="Cuenta" items={configItems} />
            <CustomAlert
                visible={alertVisible}
                title={alertConfig.title}
                message={alertConfig.message}
                buttons={alertConfig.buttons}
                onClose={() => setAlertVisible(false)}
            />
        </>
    );
}

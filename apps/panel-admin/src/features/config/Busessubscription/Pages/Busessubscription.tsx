import {
    Autorenew,
    CheckCircle,
    ErrorOutline,
    Save,
    Security,
    Visibility,
    VisibilityOff,
    VpnKey,
} from "@mui/icons-material";
import { useTheme } from "@mui/material";
import { useEffect, useState } from "react";
import { useCreatePaymentGateway, usePaymentGateway, useUpdatePaymentGateway } from "../../MercadoPagoSubscripciones/hook/usePaymentGateway";
import type { PaymentGatewayDto, Typo } from "../../MercadoPagoSubscripciones/interfaces/interfaces";
import Help from "../Components/help";

function BusinessSubscription() {
    const theme = useTheme();
    const type: Typo = "BUSINESS_SUBSCRIPTION";

    // Hooks reales
    const { data } = usePaymentGateway(type);
    const createMutation = useCreatePaymentGateway();
    const updateMutation = useUpdatePaymentGateway();

    // Local state para inputs - solo Access Token
    const [form, setForm] = useState<PaymentGatewayDto>({
        type,
        mpAccessTokenProd: "",
        mpClientIdProd: "",
        mpClientSecretProd: "",
        mpPublicKeyProd: "",
        mpAccessTokenSandbox: "",
        mpClientIdSandbox: "",
        mpClientSecretSandbox: "",
        mpPublicKeySandbox: "",
        useSandbox: true,
    });

    // Estados para mostrar/ocultar tokens
    const [showProdToken, setShowProdToken] = useState(false);
    const [showSandboxToken, setShowSandboxToken] = useState(false);

    // Llenar el formulario cuando los datos de la API estén disponibles
    useEffect(() => {
        if (data) {
            setForm({
                type,
                mpAccessTokenProd: data.mpAccessTokenProd || "",
                mpClientIdProd: data.mpClientIdProd || "",
                mpClientSecretProd: data.mpClientSecretProd || "",
                mpPublicKeyProd: data.mpPublicKeyProd || "",
                mpAccessTokenSandbox: data.mpAccessTokenSandbox || "",
                mpClientIdSandbox: data.mpClientIdSandbox || "",
                mpClientSecretSandbox: data.mpClientSecretSandbox || "",
                mpPublicKeySandbox: data.mpPublicKeySandbox || "",
                useSandbox: data.useSandbox ?? true,
            });
        }
    }, [data, type]);

    const handleChange = (
        key: keyof PaymentGatewayDto,
        value: string | boolean
    ) => {
        setForm((prev) => ({ ...prev, [key]: value }));
    };

    const handleSave = () => {
        if (data?.id) {
            // Si ya existe un registro, actualizar
            updateMutation.mutate({
                ...form,
                type,
            });
        } else {
            // Si no existe, crear
            createMutation.mutate(form);
        }
    };

    // Función para alternar visibilidad de tokens
    const toggleVisibility = (
        type: "prodToken" | "sandboxToken"
    ) => {
        switch (type) {
            case "prodToken":
                setShowProdToken(!showProdToken);
                break;
            case "sandboxToken":
                setShowSandboxToken(!showSandboxToken);
                break;
        }
    };

    // Determinar si está guardando
    const isSaving = createMutation.isPending || updateMutation.isPending;

    return (
        <div
            className="min-h-screen p-6"
            style={{
                backgroundColor: theme.palette.background.default,
                color: theme.palette.text.primary,
            }}
        >
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
                    <VpnKey fontSize="large" />
                    Configuración de Suscripciones Business
                </h1>
                <p className="text-lg" style={{ color: theme.palette.text.secondary }}>
                    Configura los tokens de acceso para procesar <strong>suscripciones de negocio</strong>
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Configuración de Tokens */}
                <div
                    className="rounded-xl p-6 lg:col-span-2"
                    style={{
                        backgroundColor: theme.palette.background.paper,
                        border: `1px solid ${theme.palette.divider}`,
                    }}
                >
                    <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                        <Security />
                        Tokens de Acceso para Suscripciones
                    </h2>

                    <div className="space-y-4">
                        {/* Sección Producción */}
                        <div className="mb-6">
                            <h3
                                className="text-lg font-medium mb-4"
                                style={{ color: theme.palette.primary.main }}
                            >
                                Token de Producción
                            </h3>

                            {/* Access Token Producción */}
                            <div className="mb-4">
                                <label
                                    className="block text-sm font-medium mb-2"
                                    style={{ color: theme.palette.text.secondary }}
                                >
                                    Access Token (Producción)
                                </label>
                                <div className="relative">
                                    <input
                                        type={showProdToken ? "text" : "password"}
                                        value={form.mpAccessTokenProd}
                                        onChange={(e) =>
                                            handleChange("mpAccessTokenProd", e.target.value)
                                        }
                                        placeholder="APP_USR-XXXXXXXXXXXX..."
                                        className="w-full p-3 pr-12 rounded-lg border focus:outline-none focus:ring-2 transition-all"
                                        style={{
                                            backgroundColor: theme.palette.background.default,
                                            borderColor: theme.palette.divider,
                                            color: theme.palette.text.primary,
                                        }}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => toggleVisibility("prodToken")}
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2"
                                        style={{
                                            color: theme.palette.text.secondary,
                                            cursor: "pointer",
                                        }}
                                    >
                                        {showProdToken ? (
                                            <VisibilityOff fontSize="small" />
                                        ) : (
                                            <Visibility fontSize="small" />
                                        )}
                                    </button>
                                </div>
                                <p className="text-xs mt-1" style={{ color: theme.palette.text.secondary }}>
                                    Token de acceso para el entorno de producción
                                </p>
                            </div>
                        </div>

                        {/* Sección Sandbox */}
                        <div className="mb-6">
                            <h3
                                className="text-lg font-medium mb-4"
                                style={{ color: theme.palette.warning.main }}
                            >
                                Token de Sandbox (Test)
                            </h3>

                            {/* Access Token Sandbox */}
                            <div className="mb-4">
                                <label
                                    className="block text-sm font-medium mb-2"
                                    style={{ color: theme.palette.text.secondary }}
                                >
                                    Access Token (Test)
                                </label>
                                <div className="relative">
                                    <input
                                        type={showSandboxToken ? "text" : "password"}
                                        value={form.mpAccessTokenSandbox}
                                        onChange={(e) =>
                                            handleChange("mpAccessTokenSandbox", e.target.value)
                                        }
                                        placeholder="TEST-XXXXXXXXXXXX..."
                                        className="w-full p-3 pr-12 rounded-lg border focus:outline-none focus:ring-2 transition-all"
                                        style={{
                                            backgroundColor: theme.palette.background.default,
                                            borderColor: theme.palette.divider,
                                            color: theme.palette.text.primary,
                                        }}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => toggleVisibility("sandboxToken")}
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2"
                                        style={{
                                            color: theme.palette.text.secondary,
                                            cursor: "pointer",
                                        }}
                                    >
                                        {showSandboxToken ? (
                                            <VisibilityOff fontSize="small" />
                                        ) : (
                                            <Visibility fontSize="small" />
                                        )}
                                    </button>
                                </div>
                                <p className="text-xs mt-1" style={{ color: theme.palette.text.secondary }}>
                                    Token de acceso para el entorno de pruebas
                                </p>
                            </div>
                        </div>

                        {/* Switch Modo Producción */}
                        <div
                            className="flex items-center space-x-3 mt-4 p-4 rounded-lg"
                            style={{ backgroundColor: theme.palette.background.default }}
                        >
                            <input
                                type="checkbox"
                                id="useSandbox"
                                checked={!form.useSandbox}
                                onChange={(e) => handleChange("useSandbox", !e.target.checked)}
                                style={{ accentColor: theme.palette.primary.main }}
                            />
                            <label htmlFor="useSandbox" className="font-medium">
                                Modo producción activado
                            </label>
                            <span
                                className="text-sm"
                                style={{ color: theme.palette.text.secondary }}
                            >
                                {!form.useSandbox
                                    ? "Usando token de producción"
                                    : "Usando token de sandbox (test)"}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Panel de Ayuda */}
                <Help />
                {/* Estado de la Conexión */}
                <div
                    className="rounded-xl p-6 lg:col-span-3"
                    style={{
                        backgroundColor: theme.palette.background.paper,
                        border: `1px solid ${theme.palette.divider}`,
                    }}
                >
                    <h2 className="text-xl font-semibold mb-4">
                        Estado de la Conexión para Suscripciones
                    </h2>
                    <div className="flex items-center space-x-4">
                        <div className="flex items-center">
                            {data ? (
                                <CheckCircle style={{ color: theme.palette.success.main }} />
                            ) : (
                                <ErrorOutline style={{ color: theme.palette.error.main }} />
                            )}
                        </div>
                        <span style={{ color: theme.palette.text.secondary }}>
                            {data ? "Conectado" : "No conectado - Configura tus tokens"}
                        </span>
                    </div>
                </div>
            </div>

            {/* Botones de Acción */}
            <div className="flex justify-end space-x-4 mt-6">
                <button
                    className="px-6 py-3 rounded-lg font-medium border transition-colors cursor-pointer flex items-center space-x-2"
                    style={{
                        borderColor: theme.palette.divider,
                        color: theme.palette.text.primary,
                        backgroundColor: "transparent",
                    }}
                >
                    <Autorenew fontSize="small" />
                    <span>Probar Conexión de Suscripciones</span>
                </button>

                <button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="px-6 py-3 rounded-lg font-medium transition-colors cursor-pointer flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{
                        backgroundColor: theme.palette.primary.main,
                        color: "white",
                    }}
                >
                    {isSaving ? (
                        <>
                            <Autorenew className="animate-spin" fontSize="small" />
                            <span>Guardando...</span>
                        </>
                    ) : (
                        <>
                            <Save fontSize="small" />
                            <span>{data ? "Actualizar Configuración" : "Guardar Configuración"}</span>
                        </>
                    )}
                </button>
            </div>
        </div>
    );
}

export default BusinessSubscription;
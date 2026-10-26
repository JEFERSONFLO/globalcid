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

import {
    useCreatePaymentGateway,
    usePaymentGateway,
    useUpdatePaymentGateway, // Importa el nuevo hook
} from "../hook/usePaymentGateway";

import Help from "../components/help/Help";
import type { PaymentGatewayDto } from "../interfaces/interfaces";

function MercadoPagoConfig() {
    const theme = useTheme();
    const type = "SUBSCRIPTION" as const;

    // Hooks
    const { data } = usePaymentGateway("SUBSCRIPTION");
    console.log("datos del payment ", data);
    const createMutation = useCreatePaymentGateway();
    const updateMutation = useUpdatePaymentGateway(); // Hook para actualizar

    // Local state para inputs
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

    // Estados para mostrar/ocultar contraseñas
    const [showProdToken, setShowProdToken] = useState(false);
    const [showProdClientId, setShowProdClientId] = useState(false);
    const [showProdSecret, setShowProdSecret] = useState(false);
    const [showProdPublicKey, setShowProdPublicKey] = useState(false);
    const [showSandboxToken, setShowSandboxToken] = useState(false);
    const [showSandboxClientId, setShowSandboxClientId] = useState(false);
    const [showSandboxSecret, setShowSandboxSecret] = useState(false);
    const [showSandboxPublicKey, setShowSandboxPublicKey] = useState(false);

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
                type, // Asegúrate de incluir el type
            });
        } else {
            // Si no existe, crear
            createMutation.mutate(form);
        }
    };

    // Función para alternar visibilidad de todos los campos sensibles
    const toggleVisibility = (
        type:
            | "prodToken"
            | "prodClientId"
            | "prodSecret"
            | "prodPublicKey"
            | "sandboxToken"
            | "sandboxClientId"
            | "sandboxSecret"
            | "sandboxPublicKey"
    ) => {
        switch (type) {
            case "prodToken":
                setShowProdToken(!showProdToken);
                break;
            case "prodClientId":
                setShowProdClientId(!showProdClientId);
                break;
            case "prodSecret":
                setShowProdSecret(!showProdSecret);
                break;
            case "prodPublicKey":
                setShowProdPublicKey(!showProdPublicKey);
                break;
            case "sandboxToken":
                setShowSandboxToken(!showSandboxToken);
                break;
            case "sandboxClientId":
                setShowSandboxClientId(!showSandboxClientId);
                break;
            case "sandboxSecret":
                setShowSandboxSecret(!showSandboxSecret);
                break;
            case "sandboxPublicKey":
                setShowSandboxPublicKey(!showSandboxPublicKey);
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
                    Configuración de MercadoPago
                </h1>
                <p className="text-lg" style={{ color: theme.palette.text.secondary }}>
                    Configura tus credenciales de MercadoPago para procesar{" "}
                    <strong>suscripciones recurrentes</strong>
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Configuración de Credenciales */}
                <div
                    className="rounded-xl p-6 lg:col-span-2"
                    style={{
                        backgroundColor: theme.palette.background.paper,
                        border: `1px solid ${theme.palette.divider}`,
                    }}
                >
                    <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                        <Security />
                        Credenciales para Suscripciones
                    </h2>

                    <div className="space-y-4">
                        {/* Sección Producción */}
                        <div className="mb-6">
                            <h3
                                className="text-lg font-medium mb-4"
                                style={{ color: theme.palette.primary.main }}
                            >
                                Credenciales de Producción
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
                            </div>

                            {/* Client ID Producción */}
                            <div className="mb-4">
                                <label
                                    className="block text-sm font-medium mb-2"
                                    style={{ color: theme.palette.text.secondary }}
                                >
                                    Client ID (Producción)
                                </label>
                                <div className="relative">
                                    <input
                                        type={showProdClientId ? "text" : "password"}
                                        value={form.mpClientIdProd}
                                        onChange={(e) =>
                                            handleChange("mpClientIdProd", e.target.value)
                                        }
                                        placeholder="Tu Client ID de producción..."
                                        className="w-full p-3 pr-12 rounded-lg border focus:outline-none focus:ring-2 transition-all"
                                        style={{
                                            backgroundColor: theme.palette.background.default,
                                            borderColor: theme.palette.divider,
                                            color: theme.palette.text.primary,
                                        }}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => toggleVisibility("prodClientId")}
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2"
                                        style={{
                                            color: theme.palette.text.secondary,
                                            cursor: "pointer",
                                        }}
                                    >
                                        {showProdClientId ? (
                                            <VisibilityOff fontSize="small" />
                                        ) : (
                                            <Visibility fontSize="small" />
                                        )}
                                    </button>
                                </div>
                            </div>

                            {/* Client Secret Producción */}
                            <div className="mb-4">
                                <label
                                    className="block text-sm font-medium mb-2"
                                    style={{ color: theme.palette.text.secondary }}
                                >
                                    Client Secret (Producción)
                                </label>
                                <div className="relative">
                                    <input
                                        type={showProdSecret ? "text" : "password"}
                                        value={form.mpClientSecretProd}
                                        onChange={(e) =>
                                            handleChange("mpClientSecretProd", e.target.value)
                                        }
                                        placeholder="Tu Client Secret de producción..."
                                        className="w-full p-3 pr-12 rounded-lg border focus:outline-none focus:ring-2 transition-all"
                                        style={{
                                            backgroundColor: theme.palette.background.default,
                                            borderColor: theme.palette.divider,
                                            color: theme.palette.text.primary,
                                        }}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => toggleVisibility("prodSecret")}
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2"
                                        style={{
                                            color: theme.palette.text.secondary,
                                            cursor: "pointer",
                                        }}
                                    >
                                        {showProdSecret ? (
                                            <VisibilityOff fontSize="small" />
                                        ) : (
                                            <Visibility fontSize="small" />
                                        )}
                                    </button>
                                </div>
                            </div>

                            {/* Public Key Producción */}
                            <div className="mb-4">
                                <label
                                    className="block text-sm font-medium mb-2"
                                    style={{ color: theme.palette.text.secondary }}
                                >
                                    Public Key (Producción)
                                </label>
                                <div className="relative">
                                    <input
                                        type={showProdPublicKey ? "text" : "password"}
                                        value={form.mpPublicKeyProd}
                                        onChange={(e) =>
                                            handleChange("mpPublicKeyProd", e.target.value)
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
                                        onClick={() => toggleVisibility("prodPublicKey")}
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2"
                                        style={{
                                            color: theme.palette.text.secondary,
                                            cursor: "pointer",
                                        }}
                                    >
                                        {showProdPublicKey ? (
                                            <VisibilityOff fontSize="small" />
                                        ) : (
                                            <Visibility fontSize="small" />
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Sección Sandbox */}
                        <div className="mb-6">
                            <h3
                                className="text-lg font-medium mb-4"
                                style={{ color: theme.palette.warning.main }}
                            >
                                Credenciales de Sandbox (Test)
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
                            </div>

                            {/* Client ID Sandbox */}
                            <div className="mb-4">
                                <label
                                    className="block text-sm font-medium mb-2"
                                    style={{ color: theme.palette.text.secondary }}
                                >
                                    Client ID (Test)
                                </label>
                                <div className="relative">
                                    <input
                                        type={showSandboxClientId ? "text" : "password"}
                                        value={form.mpClientIdSandbox}
                                        onChange={(e) =>
                                            handleChange("mpClientIdSandbox", e.target.value)
                                        }
                                        placeholder="Tu Client ID de sandbox..."
                                        className="w-full p-3 pr-12 rounded-lg border focus:outline-none focus:ring-2 transition-all"
                                        style={{
                                            backgroundColor: theme.palette.background.default,
                                            borderColor: theme.palette.divider,
                                            color: theme.palette.text.primary,
                                        }}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => toggleVisibility("sandboxClientId")}
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2"
                                        style={{
                                            color: theme.palette.text.secondary,
                                            cursor: "pointer",
                                        }}
                                    >
                                        {showSandboxClientId ? (
                                            <VisibilityOff fontSize="small" />
                                        ) : (
                                            <Visibility fontSize="small" />
                                        )}
                                    </button>
                                </div>
                            </div>

                            {/* Client Secret Sandbox */}
                            <div className="mb-4">
                                <label
                                    className="block text-sm font-medium mb-2"
                                    style={{ color: theme.palette.text.secondary }}
                                >
                                    Client Secret (Test)
                                </label>
                                <div className="relative">
                                    <input
                                        type={showSandboxSecret ? "text" : "password"}
                                        value={form.mpClientSecretSandbox}
                                        onChange={(e) =>
                                            handleChange("mpClientSecretSandbox", e.target.value)
                                        }
                                        placeholder="Tu Client Secret de sandbox..."
                                        className="w-full p-3 pr-12 rounded-lg border focus:outline-none focus:ring-2 transition-all"
                                        style={{
                                            backgroundColor: theme.palette.background.default,
                                            borderColor: theme.palette.divider,
                                            color: theme.palette.text.primary,
                                        }}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => toggleVisibility("sandboxSecret")}
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2"
                                        style={{
                                            color: theme.palette.text.secondary,
                                            cursor: "pointer",
                                        }}
                                    >
                                        {showSandboxSecret ? (
                                            <VisibilityOff fontSize="small" />
                                        ) : (
                                            <Visibility fontSize="small" />
                                        )}
                                    </button>
                                </div>
                            </div>

                            {/* Public Key Sandbox */}
                            <div className="mb-4">
                                <label
                                    className="block text-sm font-medium mb-2"
                                    style={{ color: theme.palette.text.secondary }}
                                >
                                    Public Key (Test)
                                </label>
                                <div className="relative">
                                    <input
                                        type={showSandboxPublicKey ? "text" : "password"}
                                        value={form.mpPublicKeySandbox}
                                        onChange={(e) =>
                                            handleChange("mpPublicKeySandbox", e.target.value)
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
                                        onClick={() => toggleVisibility("sandboxPublicKey")}
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2"
                                        style={{
                                            color: theme.palette.text.secondary,
                                            cursor: "pointer",
                                        }}
                                    >
                                        {showSandboxPublicKey ? (
                                            <VisibilityOff fontSize="small" />
                                        ) : (
                                            <Visibility fontSize="small" />
                                        )}
                                    </button>
                                </div>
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
                                    ? "Usando credenciales de producción"
                                    : "Usando credenciales de sandbox (test)"}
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
                            {data ? "Conectado" : "No conectado - Configura tus credenciales"}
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

export default MercadoPagoConfig;
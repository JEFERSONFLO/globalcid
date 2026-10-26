import {
    AccountBalance,
    Edit,
    Payment,
    Save,
    Security,
    Visibility,
    VisibilityOff,
} from "@mui/icons-material";
import { Alert, CircularProgress, Snackbar, useTheme } from "@mui/material";
import { useEffect, useState } from "react";
import MercadoPagoIcon from "../../../components/svg/MercadoPago";
import {
    useConfigurePaymentGateway,
    useGetPaymentGateway,
} from "../../config/hooks/usePaymentGateway";
import type {
    Metadata,
    Provider,
} from "../../config/services/paymentGateway.service";

const MercadoPagoPage = () => {
    const theme = useTheme();
    const { mutate: configurePaymentGateway, isPending } =
        useConfigurePaymentGateway();
    const {
        data: paymentGatewayData,
        isLoading,
        error,
    } = useGetPaymentGateway("MercadoPago");

    const [config, setConfig] = useState<{
        provider: Provider;
        publicKey: string;
        secretKey: string;
        metadata: Metadata;
    }>({
        provider: "MercadoPago",
        publicKey: "",
        secretKey: "",
        metadata: {
            mode: "production",
            currency: "PEN",
        },
    });

    const [isEditing, setIsEditing] = useState(false);
    const [showPublicKey, setShowPublicKey] = useState(false);
    const [showSecretKey, setShowSecretKey] = useState(false);
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: "",
        type: "success" as "success" | "error",
    });

    // Cargar datos cuando estén disponibles
    useEffect(() => {
        if (paymentGatewayData) {
            setConfig({
                provider: paymentGatewayData.provider,
                publicKey: paymentGatewayData.publicKey,
                secretKey: paymentGatewayData.secretKey.includes("*")
                    ? ""
                    : paymentGatewayData.secretKey,
                metadata: paymentGatewayData.metadata,
            });
        }
    }, [paymentGatewayData]);

    const handleSave = () => {
        if (!config.publicKey || !config.secretKey) {
            showSnackbar("Access Token y Public Key son requeridos", "error");
            return;
        }

        configurePaymentGateway(config, {
            onSuccess: () => {
                showSnackbar("Configuración guardada correctamente", "success");
                setIsEditing(false);
            },
            onError: (error) => {
                showSnackbar("Error al guardar la configuración", "error");
                console.error("Error:", error);
            },
        });
    };

    const handleTestConnection = () => {
        showSnackbar("Probando conexión con Mercado Pago...", "success");
    };

    const handleEdit = () => {
        setIsEditing(true);
    };
    void handleEdit
    const handleCancel = () => {
        if (paymentGatewayData) {
            setConfig({
                provider: paymentGatewayData.provider,
                publicKey: paymentGatewayData.publicKey,
                secretKey: paymentGatewayData.secretKey.includes("*")
                    ? ""
                    : paymentGatewayData.secretKey,
                metadata: paymentGatewayData.metadata,
            });
        }
        setIsEditing(false);
    };

    const handleChange = (field: keyof typeof config, value: any) => {
        setConfig((prev) => ({ ...prev, [field]: value }));
    };

    const handleMetadataChange = (field: keyof Metadata, value: any) => {
        setConfig((prev) => ({
            ...prev,
            metadata: {
                ...prev.metadata,
                [field]: value,
            },
        }));
    };

    const showSnackbar = (message: string, type: "success" | "error") => {
        setSnackbar({ open: true, message, type });
    };

    const hasExistingConfig = !!paymentGatewayData;

    if (isLoading) {
        return (
            <div
                className="min-h-screen flex justify-center items-center"
                style={{ backgroundColor: theme.palette.background.default }}
            >
                <CircularProgress />
            </div>
        );
    }

    if (error) {
        return (
            <div
                className="min-h-screen flex justify-center items-center"
                style={{ backgroundColor: theme.palette.background.default }}
            >
                <Alert severity="error" className="rounded-lg">
                    Error al cargar la configuración
                </Alert>
            </div>
        );
    }

    return (
        <div
            className="min-h-screen p-6"
            style={{ backgroundColor: theme.palette.background.default }}
        >
            {/* Header */}
            <div className="flex items-center gap-4 mb-8">
                <Payment
                    style={{
                        fontSize: 48,
                        color: theme.palette.primary.main,
                    }}
                />
                <div>
                    <h1
                        className="text-3xl font-bold"
                        style={{ color: theme.palette.text.primary }}
                    >
                        Configuración de Mercado Pago
                    </h1>
                    <p
                        className="text-lg"
                        style={{ color: theme.palette.text.secondary }}
                    >
                        {hasExistingConfig
                            ? "Gestiona la configuración existente"
                            : "Configura las credenciales de Mercado Pago"}
                    </p>
                </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-6">
                {/* Sidebar - Información del Proveedor */}
                <div
                    className="w-full lg:w-96 p-6 rounded-xl border lg:sticky lg:top-4"
                    style={{
                        backgroundColor: theme.palette.background.paper,
                        borderColor: theme.palette.divider,
                        height: "fit-content",
                    }}
                >
                    <h2
                        className="text-xl font-semibold text-center mb-6"
                        style={{ color: theme.palette.text.primary }}
                    >
                        Proveedor de Pago
                    </h2>

                    <div className="flex flex-col items-center gap-6">
                        <div
                            className="p-6 rounded-xl border-2 text-center w-full"
                            style={{
                                borderColor: theme.palette.primary.main,
                                backgroundColor:
                                    theme.palette.mode === "dark"
                                        ? "rgba(30, 144, 255, 0.1)"
                                        : "rgba(9, 105, 218, 0.05)",
                            }}
                        >
                            <div className=" flex justify-center"> <MercadoPagoIcon /></div>
                            <p
                                className="text-lg font-semibold mt-4"
                                style={{ color: theme.palette.text.primary }}
                            >
                                Mercado Pago
                            </p>
                            <p
                                className="text-sm mt-2"
                                style={{ color: theme.palette.text.secondary }}
                            >
                                Solución de pagos online
                            </p>
                        </div>

                        {/* Estado de la configuración - Diseño mejorado */}
                        <div className="w-full space-y-4">
                            <div className="grid grid-cols-3 gap-3">
                                {/* Estado */}
                                <div
                                    className="text-center p-3 rounded-lg"
                                    style={{
                                        backgroundColor: theme.palette.background.default,
                                        border: `1px solid ${theme.palette.divider}`,
                                    }}
                                >
                                    <p
                                        className="text-xs font-medium mb-1"
                                        style={{ color: theme.palette.text.secondary }}
                                    >
                                        Estado
                                    </p>
                                    <div
                                        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${hasExistingConfig
                                            ? "bg-green-100 text-green-800"
                                            : "bg-gray-100 text-gray-800"
                                            }`}
                                    >
                                        {hasExistingConfig ? "✓ Activo" : "✗ Inactivo"}
                                    </div>
                                </div>

                                {/* Modo */}
                                <div
                                    className="text-center p-3 rounded-lg"
                                    style={{
                                        backgroundColor: theme.palette.background.default,
                                        border: `1px solid ${theme.palette.divider}`,
                                    }}
                                >
                                    <p
                                        className="text-xs font-medium mb-1"
                                        style={{ color: theme.palette.text.secondary }}
                                    >
                                        Modo
                                    </p>
                                    <div
                                        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${config.metadata.mode === "production"
                                            ? "bg-green-100 text-green-800"
                                            : "bg-yellow-100 text-yellow-800"
                                            }`}
                                    >
                                        {config.metadata.mode === "production"
                                            ? "Producción"
                                            : "Sandbox"}
                                    </div>
                                </div>

                                {/* Moneda */}
                                <div
                                    className="text-center p-3 rounded-lg"
                                    style={{
                                        backgroundColor: theme.palette.background.default,
                                        border: `1px solid ${theme.palette.divider}`,
                                    }}
                                >
                                    <p
                                        className="text-xs font-medium mb-1"
                                        style={{ color: theme.palette.text.secondary }}
                                    >
                                        Moneda
                                    </p>
                                    <div className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                        S/ PEN
                                    </div>
                                </div>
                            </div>

                            {/* Información adicional */}
                            <div
                                className="p-4 rounded-lg text-center"
                                style={{
                                    backgroundColor:
                                        theme.palette.mode === "dark"
                                            ? "rgba(30, 144, 255, 0.05)"
                                            : "rgba(9, 105, 218, 0.02)",
                                    border: `1px solid ${theme.palette.divider}`,
                                }}
                            >
                                <p
                                    className="text-sm font-medium"
                                    style={{ color: theme.palette.text.primary }}
                                >
                                    {hasExistingConfig
                                        ? "Configuración Activa"
                                        : "Sin Configuración"}
                                </p>
                                <p
                                    className="text-xs mt-1"
                                    style={{ color: theme.palette.text.secondary }}
                                >
                                    {hasExistingConfig
                                        ? "Tu cuenta está conectada con Mercado Pago"
                                        : "Configura las credenciales para comenzar"}
                                </p>
                            </div>
                        </div>

                        {!isEditing ? (
                            <button
                                onClick={() => setIsEditing(true)}
                                className="flex items-center gap-2 w-full px-4 py-3 rounded-lg text-white font-medium transition-colors hover:opacity-90"
                                style={{ backgroundColor: theme.palette.primary.main }}
                            >
                                <Edit fontSize="small" />
                                {hasExistingConfig
                                    ? "Editar Configuración"
                                    : "Crear Configuración"}
                            </button>
                        ) : (
                            <div className="w-full flex flex-col gap-3">
                                <button
                                    onClick={handleCancel}
                                    className="w-full px-4 py-3 rounded-lg border font-medium transition-colors hover:bg-gray-50"
                                    style={{
                                        borderColor: theme.palette.divider,
                                        color: theme.palette.text.primary,
                                    }}
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={handleSave}
                                    disabled={isPending}
                                    className="flex items-center gap-2 w-full px-4 py-3 rounded-lg text-white font-medium transition-colors disabled:opacity-50 hover:opacity-90"
                                    style={{ backgroundColor: theme.palette.primary.main }}
                                >
                                    {isPending ? (
                                        <CircularProgress size={16} style={{ color: "white" }} />
                                    ) : (
                                        <Save fontSize="small" />
                                    )}
                                    {isPending ? "Guardando..." : "Guardar Cambios"}
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Main Content */}
                <div className="flex-1 flex flex-col gap-6">
                    {/* Configuración General */}
                    <div
                        className="p-6 rounded-xl border"
                        style={{
                            backgroundColor: theme.palette.background.paper,
                            borderColor: theme.palette.divider,
                        }}
                    >
                        <h2
                            className="text-xl font-semibold mb-4"
                            style={{ color: theme.palette.text.primary }}
                        >
                            Configuración General
                        </h2>

                        <div className="space-y-6">
                            {/* Modo de operación */}
                            <div
                                className="flex items-center justify-between p-4 rounded-lg border"
                                style={{
                                    backgroundColor: theme.palette.background.default,
                                    borderColor: theme.palette.divider,
                                }}
                            >
                                <div>
                                    <p
                                        className="font-medium"
                                        style={{ color: theme.palette.text.primary }}
                                    >
                                        Modo de Operación
                                    </p>
                                    <p
                                        className="text-sm mt-1"
                                        style={{ color: theme.palette.text.secondary }}
                                    >
                                        {config.metadata.mode === "production"
                                            ? "Modo producción - Transacciones reales"
                                            : "Modo sandbox - Ambiente de pruebas"}
                                    </p>
                                </div>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <span
                                        className="text-sm font-medium"
                                        style={{ color: theme.palette.text.secondary }}
                                    >
                                        Sandbox
                                    </span>
                                    <div className="relative">
                                        <input
                                            type="checkbox"
                                            checked={config.metadata.mode === "production"}
                                            onChange={(e) =>
                                                handleMetadataChange(
                                                    "mode",
                                                    e.target.checked ? "production" : "sandbox"
                                                )
                                            }
                                            disabled={!isEditing}
                                            className="sr-only"
                                        />
                                        <div
                                            className={`w-12 h-6 rounded-full transition-colors ${config.metadata.mode === "production"
                                                ? "bg-green-500"
                                                : "bg-gray-300"
                                                }`}
                                        >
                                            <div
                                                className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${config.metadata.mode === "production"
                                                    ? "transform translate-x-7"
                                                    : "transform translate-x-1"
                                                    }`}
                                            />
                                        </div>
                                    </div>
                                    <span
                                        className="text-sm font-medium"
                                        style={{ color: theme.palette.text.secondary }}
                                    >
                                        Producción
                                    </span>
                                </label>
                            </div>

                            {/* Botón de prueba de conexión */}
                            {isEditing && (
                                <button
                                    onClick={handleTestConnection}
                                    disabled={!config.publicKey || !config.secretKey || isPending}
                                    className="w-full px-4 py-3 rounded-lg border font-medium transition-colors disabled:opacity-50 hover:bg-gray-50"
                                    style={{
                                        borderColor: theme.palette.divider,
                                        color: theme.palette.text.primary,
                                    }}
                                >
                                    Probar Conexión con Mercado Pago
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Credenciales */}
                    <div
                        className="p-6 rounded-xl border"
                        style={{
                            backgroundColor: theme.palette.background.paper,
                            borderColor: theme.palette.divider,
                        }}
                    >
                        <h2
                            className="text-xl font-semibold mb-4"
                            style={{ color: theme.palette.text.primary }}
                        >
                            Credenciales de API
                        </h2>

                        <div className="space-y-6">
                            <div className="flex flex-col gap-2">
                                <label
                                    className="text-sm font-medium"
                                    style={{ color: theme.palette.text.secondary }}
                                >
                                    Access Token
                                </label>
                                <div className="relative">
                                    <Security
                                        className="absolute left-3 top-1/2 transform -translate-y-1/2"
                                        style={{ color: theme.palette.text.disabled }}
                                    />
                                    <input
                                        type={showSecretKey ? "text" : "password"}
                                        value={config.secretKey}
                                        onChange={(e) => handleChange("secretKey", e.target.value)}
                                        disabled={!isEditing}
                                        placeholder="APP_USR-XXXXXXXXXXXX..."
                                        className="w-full pl-10 pr-12 py-3 rounded-lg border transition-colors"
                                        style={{
                                            backgroundColor: theme.palette.background.paper,
                                            borderColor: theme.palette.divider,
                                            color: theme.palette.text.primary,
                                        }}
                                    />
                                    <button
                                        onClick={() => setShowSecretKey(!showSecretKey)}
                                        disabled={!isEditing}
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 hover:bg-gray-100 rounded p-1 transition-colors"
                                        style={{ color: theme.palette.text.secondary }}
                                    >
                                        {showSecretKey ? (
                                            <VisibilityOff fontSize="small" />
                                        ) : (
                                            <Visibility fontSize="small" />
                                        )}
                                    </button>
                                </div>
                                <p
                                    className="text-xs"
                                    style={{ color: theme.palette.text.secondary }}
                                >
                                    Tu Access Token de Mercado Pago (credencial privada)
                                </p>
                            </div>

                            <div className="flex flex-col gap-2">
                                <label
                                    className="text-sm font-medium"
                                    style={{ color: theme.palette.text.secondary }}
                                >
                                    Public Key
                                </label>
                                <div className="relative">
                                    <Security
                                        className="absolute left-3 top-1/2 transform -translate-y-1/2"
                                        style={{ color: theme.palette.text.disabled }}
                                    />
                                    <input
                                        type={showPublicKey ? "text" : "password"}
                                        value={config.publicKey}
                                        onChange={(e) => handleChange("publicKey", e.target.value)}
                                        disabled={!isEditing}
                                        placeholder="APP_USR-XXXXXXXXXXXX..."
                                        className="w-full pl-10 pr-12 py-3 rounded-lg border transition-colors"
                                        style={{
                                            backgroundColor: theme.palette.background.paper,
                                            borderColor: theme.palette.divider,
                                            color: theme.palette.text.primary,
                                        }}
                                    />
                                    <button
                                        onClick={() => setShowPublicKey(!showPublicKey)}
                                        disabled={!isEditing}
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 hover:bg-gray-100 rounded p-1 transition-colors"
                                        style={{ color: theme.palette.text.secondary }}
                                    >
                                        {showPublicKey ? (
                                            <VisibilityOff fontSize="small" />
                                        ) : (
                                            <Visibility fontSize="small" />
                                        )}
                                    </button>
                                </div>
                                <p
                                    className="text-xs"
                                    style={{ color: theme.palette.text.secondary }}
                                >
                                    Tu Public Key de Mercado Pago (credencial pública)
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Configuración de Moneda */}
                    <div
                        className="p-6 rounded-xl border"
                        style={{
                            backgroundColor: theme.palette.background.paper,
                            borderColor: theme.palette.divider,
                        }}
                    >
                        <h2
                            className="text-xl font-semibold mb-4"
                            style={{ color: theme.palette.text.primary }}
                        >
                            Configuración de Moneda
                        </h2>

                        <div className="flex flex-col gap-2">
                            <label
                                className="text-sm font-medium"
                                style={{ color: theme.palette.text.secondary }}
                            >
                                Moneda
                            </label>
                            <div className="relative">
                                <AccountBalance
                                    className="absolute left-3 top-1/2 transform -translate-y-1/2"
                                    style={{ color: theme.palette.text.disabled }}
                                />
                                <input
                                    value="Soles Peruanos (PEN)"
                                    disabled
                                    className="w-full pl-10 pr-4 py-3 rounded-lg border opacity-60"
                                    style={{
                                        backgroundColor: theme.palette.background.paper,
                                        borderColor: theme.palette.divider,
                                        color: theme.palette.text.primary,
                                    }}
                                />
                            </div>
                            <p
                                className="text-xs"
                                style={{ color: theme.palette.text.secondary }}
                            >
                                La moneda está configurada automáticamente para Soles Peruanos
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <Snackbar
                open={snackbar.open}
                autoHideDuration={4000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            >
                <Alert
                    severity={snackbar.type}
                    onClose={() => setSnackbar({ ...snackbar, open: false })}
                    className="rounded-lg"
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </div>
    );
};

export default MercadoPagoPage;

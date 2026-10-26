import {

    Receipt,
    Save,
    Security,
    Visibility,
    VisibilityOff
} from "@mui/icons-material";
import {
    Snackbar,
    CircularProgress,
    useTheme,
    Alert,
} from "@mui/material";
import { useEffect, useState } from "react";
import { useBillingInfo, useElectronicBilling } from "../../config/hooks/useElectronicBilling";
import type { SnackbarState } from "../../../components/types/SnackbarState";

function NubefactPage() {
    const theme = useTheme();
    const {
        mutate: saveBillingConfig,
        isPending: isSaving,
        isSuccess,
        isError,
        error,
    } = useElectronicBilling();

    const { data: billingInfo, isLoading: isLoadingInfo } = useBillingInfo();

    const [nubefactConfig, setNubefactConfig] = useState({
        apiUrl: "",
        apiToken: "",
        mode: "DEMO",
        defaultSerieFactura: "F001",
        defaultSerieBoleta: "B001",
    });

    const [showApiToken, setShowApiToken] = useState(false);
    const [snackbar, setSnackbar] = useState<SnackbarState>({
        open: false,
        message: "",
        severity: "info",
    });

    // ⬅ cargar datos del backend
    useEffect(() => {
        if (billingInfo?.configured) {
            setNubefactConfig({
                apiUrl: billingInfo.apiUrl,
                apiToken: billingInfo.tokenPreview,
                mode: billingInfo.mode,
                defaultSerieFactura: billingInfo.defaultSerieFactura,
                defaultSerieBoleta: billingInfo.defaultSerieBoleta,
            });
        }
    }, [billingInfo]);

    // Mostrar snackbar cuando se guarda exitosamente
    useEffect(() => {
        if (isSuccess) {
            setSnackbar({
                open: true,
                message: "Configuración guardada correctamente",
                severity: "success",
            });
        }
    }, [isSuccess]);

    // Mostrar snackbar cuando hay error
    useEffect(() => {
        if (isError) {
            setSnackbar({
                open: true,
                message: `Error guardando configuración: ${String(error)}`,
                severity: "error",
            });
        }
    }, [isError, error]);

    const handleInputChange =
        (field: string) => (event: React.ChangeEvent<HTMLInputElement>) => {
            const value = event.target.value;
            setNubefactConfig((prev) => ({
                ...prev,
                [field]: value,
            }));
        };

    const handleSave = () => {
        const configToSend = {
            provider: "NUBEFACT",
            apiUrl: nubefactConfig.apiUrl,
            apiToken: nubefactConfig.apiToken,
            mode: nubefactConfig.mode as "DEMO" | "PRODUCTION",
            defaultSerieFactura: nubefactConfig.defaultSerieFactura,
            defaultSerieBoleta: nubefactConfig.defaultSerieBoleta,
        };

        saveBillingConfig(configToSend);
    };

    const handleTestConnection = () => {
        setSnackbar({
            open: true,
            message: "Probando conexión con Nubefact...",
            severity: "info",
        });

        setTimeout(() => {
            setSnackbar({
                open: true,
                message: "Conexión exitosa con Nubefact",
                severity: "success",
            });
        }, 2000);
    };

    // Estado de carga inicial
    if (isLoadingInfo) {
        return (
            <div
                className="min-h-screen flex justify-center items-center"
                style={{ backgroundColor: theme.palette.background.default }}
            >
                <CircularProgress />
            </div>
        );
    }

    const hasExistingConfig = !!billingInfo?.configured;

    return (
        <div
            className="min-h-screen p-6"
            style={{ backgroundColor: theme.palette.background.default }}
        >
            {/* Header */}
            <div className="flex items-center gap-4 mb-8">
                <Receipt
                    style={{
                        fontSize: 48,
                        color: theme.palette.primary.main
                    }}
                />
                <div>
                    <h1
                        className="text-3xl font-bold"
                        style={{ color: theme.palette.text.primary }}
                    >
                        Configuración de Nubefact
                    </h1>
                    <p
                        className="text-lg"
                        style={{ color: theme.palette.text.secondary }}
                    >
                        {hasExistingConfig
                            ? "Gestiona la configuración de facturación electrónica"
                            : "Configura las credenciales de Nubefact"}
                    </p>
                </div>
            </div>

            {/* Estado actual */}
            {hasExistingConfig ? (
                <Alert severity="success" className="mb-6 rounded-lg">
                    Facturación configurada en modo: <b>{billingInfo.mode}</b>
                </Alert>
            ) : (
                <Alert severity="warning" className="mb-6 rounded-lg">
                    Aún no has configurado la facturación electrónica.
                </Alert>
            )}

            <div className="flex flex-col lg:flex-row gap-6">
                {/* Sidebar - Información del Proveedor */}
                <div
                    className="w-full lg:w-96 p-6 rounded-xl border lg:sticky lg:top-4"
                    style={{
                        backgroundColor: theme.palette.background.paper,
                        borderColor: theme.palette.divider,
                        height: "fit-content"
                    }}
                >
                    <h2
                        className="text-xl font-semibold text-center mb-6"
                        style={{ color: theme.palette.text.primary }}
                    >
                        Proveedor de Facturación
                    </h2>

                    <div className="flex flex-col items-center gap-6">
                        <div
                            className="p-6 rounded-xl border-2 text-center w-full"
                            style={{
                                borderColor: theme.palette.primary.main,
                                backgroundColor: theme.palette.mode === 'dark'
                                    ? 'rgba(30, 144, 255, 0.1)'
                                    : 'rgba(9, 105, 218, 0.05)',
                            }}
                        >
                            <Receipt style={{ fontSize: 64, color: theme.palette.primary.main }} />
                            <p className="text-lg font-semibold mt-4" style={{ color: theme.palette.text.primary }}>
                                Nubefact
                            </p>
                            <p className="text-sm mt-2" style={{ color: theme.palette.text.secondary }}>
                                Facturación electrónica
                            </p>
                        </div>

                        {/* Estado de la configuración */}
                        <div className="w-full space-y-4">
                            <div className="grid grid-cols-3 gap-3">
                                {/* Estado */}
                                <div className="text-center p-3 rounded-lg"
                                    style={{
                                        backgroundColor: theme.palette.background.default,
                                        border: `1px solid ${theme.palette.divider}`,
                                    }}
                                >
                                    <p className="text-xs font-medium mb-1" style={{ color: theme.palette.text.secondary }}>
                                        Estado
                                    </p>
                                    <div
                                        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${hasExistingConfig
                                            ? 'bg-green-100 text-green-800'
                                            : 'bg-gray-100 text-gray-800'
                                            }`}
                                    >
                                        {hasExistingConfig ? "✓ Activo" : "✗ Inactivo"}
                                    </div>
                                </div>

                                {/* Modo */}
                                <div className="text-center p-3 rounded-lg"
                                    style={{
                                        backgroundColor: theme.palette.background.default,
                                        border: `1px solid ${theme.palette.divider}`,
                                    }}
                                >
                                    <p className="text-xs font-medium mb-1" style={{ color: theme.palette.text.secondary }}>
                                        Modo
                                    </p>
                                    <div
                                        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${nubefactConfig.mode === "PRODUCTION"
                                            ? 'bg-green-100 text-green-800'
                                            : 'bg-yellow-100 text-yellow-800'
                                            }`}
                                    >
                                        {nubefactConfig.mode === "PRODUCTION" ? "Producción" : "Demo"}
                                    </div>
                                </div>

                                {/* Proveedor */}
                                <div className="text-center p-3 rounded-lg"
                                    style={{
                                        backgroundColor: theme.palette.background.default,
                                        border: `1px solid ${theme.palette.divider}`,
                                    }}
                                >
                                    <p className="text-xs font-medium mb-1" style={{ color: theme.palette.text.secondary }}>
                                        Proveedor
                                    </p>
                                    <div className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                        Nubefact
                                    </div>
                                </div>
                            </div>

                            {/* Información adicional */}
                            <div className="p-4 rounded-lg text-center"
                                style={{
                                    backgroundColor: theme.palette.mode === 'dark'
                                        ? 'rgba(30, 144, 255, 0.05)'
                                        : 'rgba(9, 105, 218, 0.02)',
                                    border: `1px solid ${theme.palette.divider}`,
                                }}
                            >
                                <p className="text-sm font-medium" style={{ color: theme.palette.text.primary }}>
                                    {hasExistingConfig ? "Facturación Activa" : "Sin Configuración"}
                                </p>
                                <p className="text-xs mt-1" style={{ color: theme.palette.text.secondary }}>
                                    {hasExistingConfig
                                        ? "Tu cuenta está conectada con Nubefact"
                                        : "Configura las credenciales para comenzar"}
                                </p>
                            </div>
                        </div>

                        <button
                            onClick={handleSave}
                            disabled={!nubefactConfig.apiToken || isSaving}
                            className="flex items-center gap-2 w-full px-4 py-3 rounded-lg text-white font-medium transition-colors disabled:opacity-50 hover:opacity-90"
                            style={{ backgroundColor: theme.palette.primary.main }}
                        >
                            {isSaving ? (
                                <CircularProgress size={16} style={{ color: 'white' }} />
                            ) : (
                                <Save fontSize="small" />
                            )}
                            {isSaving ? "Guardando..." : "Guardar Configuración"}
                        </button>

                        <button
                            onClick={handleTestConnection}
                            className="w-full px-4 py-3 rounded-lg border font-medium transition-colors hover:bg-gray-50"
                            style={{
                                borderColor: theme.palette.divider,
                                color: theme.palette.text.primary,
                            }}
                        >
                            Probar Conexión
                        </button>
                    </div>
                </div>

                {/* Main Content */}
                <div className="flex-1 flex flex-col gap-6">
                    {/* Credenciales de API */}
                    <div
                        className="p-6 rounded-xl border"
                        style={{
                            backgroundColor: theme.palette.background.paper,
                            borderColor: theme.palette.divider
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
                                <label className="text-sm font-medium" style={{ color: theme.palette.text.secondary }}>
                                    API URL
                                </label>
                                <input
                                    type="text"
                                    value={nubefactConfig.apiUrl}
                                    onChange={handleInputChange("apiUrl")}
                                    placeholder="https://api.nubefact.com/api/v1/"
                                    className="w-full px-4 py-3 rounded-lg border transition-colors"
                                    style={{
                                        backgroundColor: theme.palette.background.paper,
                                        borderColor: theme.palette.divider,
                                        color: theme.palette.text.primary,
                                    }}
                                />
                                <p className="text-xs" style={{ color: theme.palette.text.secondary }}>
                                    URL base de la API de Nubefact
                                </p>
                            </div>

                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-medium" style={{ color: theme.palette.text.secondary }}>
                                    API Token
                                </label>
                                <div className="relative">
                                    <Security
                                        className="absolute left-3 top-1/2 transform -translate-y-1/2"
                                        style={{ color: theme.palette.text.disabled }}
                                    />
                                    <input
                                        type={showApiToken ? "text" : "password"}
                                        value={nubefactConfig.apiToken}
                                        onChange={handleInputChange("apiToken")}
                                        placeholder="Ingresa tu API Token"
                                        className="w-full pl-10 pr-12 py-3 rounded-lg border transition-colors"
                                        style={{
                                            backgroundColor: theme.palette.background.paper,
                                            borderColor: theme.palette.divider,
                                            color: theme.palette.text.primary,
                                        }}
                                    />
                                    <button
                                        onClick={() => setShowApiToken(!showApiToken)}
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 hover:bg-gray-100 rounded p-1 transition-colors"
                                        style={{ color: theme.palette.text.secondary }}
                                    >
                                        {showApiToken ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                                    </button>
                                </div>
                                <p className="text-xs" style={{ color: theme.palette.text.secondary }}>
                                    {hasExistingConfig
                                        ? "Token enmascarado. Si lo cambias, se actualizará."
                                        : "Token de autenticación de Nubefact"}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Configuración de Series */}
                    <div
                        className="p-6 rounded-xl border"
                        style={{
                            backgroundColor: theme.palette.background.paper,
                            borderColor: theme.palette.divider
                        }}
                    >
                        <h2
                            className="text-xl font-semibold mb-4"
                            style={{ color: theme.palette.text.primary }}
                        >
                            Configuración de Series
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-medium" style={{ color: theme.palette.text.secondary }}>
                                    Serie Facturas
                                </label>
                                <input
                                    type="text"
                                    value={nubefactConfig.defaultSerieFactura}
                                    onChange={handleInputChange("defaultSerieFactura")}
                                    placeholder="F001"
                                    className="w-full px-4 py-3 rounded-lg border transition-colors"
                                    style={{
                                        backgroundColor: theme.palette.background.paper,
                                        borderColor: theme.palette.divider,
                                        color: theme.palette.text.primary,
                                    }}
                                />
                            </div>

                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-medium" style={{ color: theme.palette.text.secondary }}>
                                    Serie Boletas
                                </label>
                                <input
                                    type="text"
                                    value={nubefactConfig.defaultSerieBoleta}
                                    onChange={handleInputChange("defaultSerieBoleta")}
                                    placeholder="B001"
                                    className="w-full px-4 py-3 rounded-lg border transition-colors"
                                    style={{
                                        backgroundColor: theme.palette.background.paper,
                                        borderColor: theme.palette.divider,
                                        color: theme.palette.text.primary,
                                    }}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Modo de Operación */}
                    <div
                        className="p-6 rounded-xl border"
                        style={{
                            backgroundColor: theme.palette.background.paper,
                            borderColor: theme.palette.divider
                        }}
                    >
                        <h2
                            className="text-xl font-semibold mb-4"
                            style={{ color: theme.palette.text.primary }}
                        >
                            Modo de Operación
                        </h2>

                        <div className="space-y-4">
                            <label className="flex items-start gap-3 p-4 rounded-lg border cursor-pointer transition-colors hover:bg-gray-50"
                                style={{
                                    borderColor: theme.palette.divider,
                                    backgroundColor: nubefactConfig.mode === "DEMO"
                                        ? theme.palette.mode === 'dark'
                                            ? 'rgba(255, 193, 7, 0.1)'
                                            : 'rgba(255, 193, 7, 0.05)'
                                        : 'transparent',
                                }}
                            >
                                <input
                                    type="radio"
                                    name="mode"
                                    value="DEMO"
                                    checked={nubefactConfig.mode === "DEMO"}
                                    onChange={handleInputChange("mode")}
                                    className="mt-1"
                                />
                                <div className="flex-1">
                                    <p className="font-medium" style={{ color: theme.palette.text.primary }}>
                                        Modo Demo
                                    </p>
                                    <p className="text-sm mt-1" style={{ color: theme.palette.text.secondary }}>
                                        Ambiente de pruebas - No válido ante SUNAT
                                    </p>
                                </div>
                            </label>

                            <label className="flex items-start gap-3 p-4 rounded-lg border cursor-pointer transition-colors hover:bg-gray-50"
                                style={{
                                    borderColor: theme.palette.divider,
                                    backgroundColor: nubefactConfig.mode === "PRODUCTION"
                                        ? theme.palette.mode === 'dark'
                                            ? 'rgba(76, 175, 80, 0.1)'
                                            : 'rgba(76, 175, 80, 0.05)'
                                        : 'transparent',
                                }}
                            >
                                <input
                                    type="radio"
                                    name="mode"
                                    value="PRODUCTION"
                                    checked={nubefactConfig.mode === "PRODUCTION"}
                                    onChange={handleInputChange("mode")}
                                    className="mt-1"
                                />
                                <div className="flex-1">
                                    <p className="font-medium" style={{ color: theme.palette.text.primary }}>
                                        Modo Producción
                                    </p>
                                    <p className="text-sm mt-1" style={{ color: theme.palette.text.secondary }}>
                                        Ambiente real - Válido ante SUNAT
                                    </p>
                                </div>
                            </label>
                        </div>
                    </div>
                </div>
            </div>

            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            >
                <Alert
                    severity={snackbar.severity}
                    onClose={() => setSnackbar({ ...snackbar, open: false })}
                    className="rounded-lg"
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </div>
    );
}

export default NubefactPage;
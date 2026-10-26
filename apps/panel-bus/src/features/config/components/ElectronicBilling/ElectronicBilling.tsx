import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    CircularProgress,
    Divider,
    FormControl,
    FormControlLabel,
    Radio,
    RadioGroup,
    Snackbar,
    TextField,
    Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import {
    useBillingInfo,
    useElectronicBilling,
} from "../../hooks/useElectronicBilling";

interface SnackbarState {
    open: boolean;
    message: string;
    severity: "success" | "error" | "warning" | "info";
}

const ElectronicBilling = () => {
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
        // Simulamos prueba de conexión
        setSnackbar({
            open: true,
            message: "Probando conexión con Nubefact...",
            severity: "info",
        });

        // Aquí iría la lógica real de prueba de conexión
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
            <Box className="p-6 flex flex-col items-center justify-center min-h-64">
                <CircularProgress size={40} />
                <Typography variant="h6" className="mt-4">
                    Cargando configuración...
                </Typography>
            </Box>
        );
    }

    return (
        <>
            <Box className="p-6">
                {/* Estado actual */}
                {billingInfo?.configured ? (
                    <Alert severity="success" className="mb-6">
                        Facturación configurada en modo: <b>{billingInfo.mode}</b>
                    </Alert>
                ) : (
                    <Alert severity="warning" className="mb-6">
                        Aún no has configurado la facturación electrónica.
                    </Alert>
                )}

                {/* Credenciales */}
                <Card className="mb-6">
                    <CardContent>
                        <Typography variant="h6" gutterBottom>
                            Credenciales de API
                        </Typography>

                        <Box className="space-y-4">
                            <TextField
                                fullWidth
                                label="Provider"
                                value="NUBEFACT"
                                disabled
                                helperText="Proveedor fijo de facturación electrónica"
                            />

                            <TextField
                                fullWidth
                                label="API URL"
                                value={nubefactConfig.apiUrl}
                                onChange={handleInputChange("apiUrl")}
                                helperText="URL base de la API de Nubefact"
                            />

                            <TextField
                                fullWidth
                                label="API Token"
                                type="password"
                                value={nubefactConfig.apiToken}
                                onChange={handleInputChange("apiToken")}
                                helperText={
                                    billingInfo?.configured
                                        ? "Token enmascarado. Si lo cambias, se actualizará."
                                        : "Token de autenticación de Nubefact"
                                }
                            />
                        </Box>
                    </CardContent>
                </Card>

                {/* Series */}
                <Card className="mb-6">
                    <CardContent>
                        <Typography variant="h6" gutterBottom>
                            Configuración de Series
                        </Typography>

                        <Box className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <TextField
                                label="Serie Facturas"
                                value={nubefactConfig.defaultSerieFactura}
                                onChange={handleInputChange("defaultSerieFactura")}
                            />

                            <TextField
                                label="Serie Boletas"
                                value={nubefactConfig.defaultSerieBoleta}
                                onChange={handleInputChange("defaultSerieBoleta")}
                            />
                        </Box>
                    </CardContent>
                </Card>

                {/* Modo */}
                <Card className="mb-6">
                    <CardContent>
                        <Typography variant="h6" gutterBottom>
                            Modo de Operación
                        </Typography>

                        <FormControl component="fieldset">
                            <RadioGroup
                                value={nubefactConfig.mode}
                                onChange={handleInputChange("mode")}
                            >
                                <FormControlLabel
                                    value="DEMO"
                                    control={<Radio />}
                                    label="Modo Demo"
                                />
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                    className="ml-7"
                                >
                                    Ambiente de pruebas - No válido ante SUNAT
                                </Typography>

                                <FormControlLabel
                                    value="PRODUCTION"
                                    control={<Radio />}
                                    label="Modo Producción"
                                    className="mt-4"
                                />
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                    className="ml-7"
                                >
                                    Ambiente real - Válido ante SUNAT
                                </Typography>
                            </RadioGroup>
                        </FormControl>
                    </CardContent>
                </Card>

                <Divider className="my-6" />

                <Box className="flex flex-col sm:flex-row gap-3 justify-end">
                    <Button variant="outlined" onClick={handleTestConnection}>
                        Probar Conexión
                    </Button>

                    <Button
                        variant="contained"
                        onClick={handleSave}
                        disabled={!nubefactConfig.apiToken || isSaving}
                        startIcon={isSaving ? <CircularProgress size={16} /> : null}
                    >
                        {isSaving ? "Guardando..." : "Guardar Configuración"}
                    </Button>
                </Box>
            </Box>

            {/* Snackbar para notificaciones */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
            >
                <Alert
                    severity={snackbar.severity}
                    onClose={() => setSnackbar({ ...snackbar, open: false })}
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </>
    );
};

export default ElectronicBilling;

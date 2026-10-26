import {
    AccountBalance,
    Payment,
    Security,
    Visibility,
    Warning
} from "@mui/icons-material";
import { useTheme } from "@mui/material";
import { useConnectMercadoPago, useConnectMercadoPagoValid } from "../hook/useConnect";
import { useEffect } from "react";
import ConnectInfo from "../components/ConnectInfo";


const ConnectMercadoPagoPage = () => {
    const theme = useTheme();
    const { mutate: connectMP } = useConnectMercadoPago();
    const { mutate: validateConnection, data: validationData, isPending: isValidating } = useConnectMercadoPagoValid();

    // Validar la conexión al cargar el componente
    useEffect(() => {
        validateConnection();
    }, [validateConnection]);

    // Si está validando, mostrar loading
    if (isValidating) {
        return (
            <div
                className="min-h-screen p-6 flex items-center justify-center"
                style={{
                    backgroundColor: theme.palette.background.default,
                    color: theme.palette.text.primary
                }}
            >
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto mb-4"
                        style={{ borderColor: theme.palette.primary.main }} />
                    <p style={{ color: theme.palette.text.secondary }}>Validando conexión...</p>
                </div>
            </div>
        );
    }

    // Si ya está conectado, mostrar el componente ConnectInfo
    if (validationData?.isValid) {
        return <ConnectInfo />;
    }

    // Si no está conectado, mostrar el formulario de conexión
    return (
        <div
            className="min-h-screen p-6"
            style={{
                backgroundColor: theme.palette.background.default,
                color: theme.palette.text.primary
            }}
        >
            {/* Header */}
            <div className="max-w-4xl mx-auto">
                <div className="flex items-center gap-3 mb-8">
                    <Payment
                        className="text-4xl"
                        style={{ color: theme.palette.primary.main }}
                    />
                    <h1 className="text-3xl font-bold">Conectar Mercado Pago</h1>
                </div>

                {/* Important Notice */}
                <div
                    className="mb-6 p-4 rounded-lg border-l-4 flex items-start gap-3"
                    style={{
                        backgroundColor: theme.palette.mode === 'dark' ? '#1c2128' : '#f6f8fa',
                        borderLeftColor: theme.palette.warning.main
                    }}
                >
                    <Warning style={{ color: theme.palette.warning.main }} />
                    <div>
                        <h3 className="font-semibold mb-2" style={{ color: theme.palette.warning.main }}>
                            Importante: Tipo de Cuenta Requerido
                        </h3>
                        <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                            Solo debes conectar tu cuenta de Mercado Pago si te registraste con una cuenta
                            <strong> por comisión</strong>. Si tienes otro tipo de cuenta, esta conexión no funcionará correctamente.
                        </p>
                    </div>
                </div>

                {/* Main Card */}
                <div
                    className="rounded-lg shadow-lg p-6 mb-6"
                    style={{
                        backgroundColor: theme.palette.background.paper,
                        border: `1px solid ${theme.palette.mode === 'dark' ? '#30363d' : '#d0d7de'}`
                    }}
                >
                    {/* Security Info */}
                    <div className="flex items-start gap-4 mb-6 p-4 rounded-lg"
                        style={{ backgroundColor: theme.palette.mode === 'dark' ? '#1c2128' : '#f6f8fa' }}>
                        <Security
                            style={{ color: theme.palette.success.main }}
                            className="mt-1"
                        />
                        <div>
                            <h3 className="font-semibold mb-2">Conexión Segura</h3>
                            <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                                Tu información de Mercado Pago está protegida con encriptación de grado bancario.
                                Solo se accederá a los datos necesarios para procesar pagos.
                            </p>
                        </div>
                    </div>

                    {/* Benefits */}
                    <div className="grid md:grid-cols-2 gap-4 mb-8">
                        <div className="flex items-center gap-3 p-3 rounded-lg"
                            style={{ backgroundColor: theme.palette.mode === 'dark' ? '#1c2128' : '#f6f8fa' }}>
                            <AccountBalance style={{ color: theme.palette.primary.main }} />
                            <span className="text-sm">Pagos automatizados</span>
                        </div>
                        <div className="flex items-center gap-3 p-3 rounded-lg"
                            style={{ backgroundColor: theme.palette.mode === 'dark' ? '#1c2128' : '#f6f8fa' }}>
                            <Visibility style={{ color: theme.palette.primary.main }} />
                            <span className="text-sm">Transacciones en tiempo real</span>
                        </div>
                    </div>

                    {/* Account Type Requirement */}
                    <div className="mb-6 p-4 rounded-lg"
                        style={{ backgroundColor: theme.palette.mode === 'dark' ? '#1c2128' : '#f6f8fa' }}>
                        <h4 className="font-semibold mb-2 text-sm" style={{ color: theme.palette.primary.main }}>
                            Requisito de Cuenta
                        </h4>
                        <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                            <strong>Cuenta por Comisión:</strong> Esta conexión está diseñada específicamente para cuentas
                            que operan bajo el modelo de comisiones. Verifica que tu cuenta cumpla con este requisito antes de continuar.
                        </p>
                    </div>

                    {/* Connect Button */}
                    <button
                        className="w-full py-3 px-4 rounded-lg font-semibold transition-all duration-200 hover:shadow-lg flex items-center justify-center gap-2"
                        style={{
                            backgroundColor: theme.palette.primary.main,
                            color: '#ffffff'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = theme.palette.primary.dark;
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = theme.palette.primary.main;
                        }}
                        onClick={() => connectMP()}
                    >
                        <Payment />
                        Conectar con Mercado Pago
                    </button>

                    {/* Footer Text */}
                    <p className="text-center mt-4 text-sm" style={{ color: theme.palette.text.secondary }}>
                        Serás redirigido a Mercado Pago para autorizar la conexión
                    </p>
                </div>

                {/* Additional Info */}
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                    <div className="text-center p-4 rounded-lg"
                        style={{ backgroundColor: theme.palette.background.paper }}>
                        <div className="font-semibold mb-1" style={{ color: theme.palette.primary.main }}>
                            Sincronización instantánea
                        </div>
                        <div style={{ color: theme.palette.text.secondary }}>
                            Tus pagos se reflejan inmediatamente
                        </div>
                    </div>
                    <div className="text-center p-4 rounded-lg"
                        style={{ backgroundColor: theme.palette.background.paper }}>
                        <div className="font-semibold mb-1" style={{ color: theme.palette.primary.main }}>
                            Soporte 24/7
                        </div>
                        <div style={{ color: theme.palette.text.secondary }}>
                            Ayuda siempre disponible
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ConnectMercadoPagoPage;
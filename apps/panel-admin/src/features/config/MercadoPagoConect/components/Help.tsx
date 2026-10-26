import { useTheme } from "@mui/material";
import { ContentCopy } from "@mui/icons-material";
import { useState } from "react";

const HelpDriver = () => {
    const theme = useTheme();
    const [copied, setCopied] = useState(false);
    const callbackUrl = "https://globalcid.nextboostperu.com/mercadopago/callback";

    const handleCopyCallback = async () => {
        try {
            await navigator.clipboard.writeText(callbackUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('Error al copiar: ', err);
        }
    };

    return (
        <div
            className="rounded-xl p-6"
            style={{
                backgroundColor: theme.palette.background.paper,
                border: `1px solid ${theme.palette.divider}`
            }}
        >
            <h2 className="text-xl font-semibold mb-4">Ayuda para Conexión de Conductores</h2>

            <div className="space-y-4">
                <div className="p-3 rounded-lg" style={{ backgroundColor: theme.palette.info.light }}>
                    <h3 className="font-medium mb-1">🚗 Conexión de Cuentas</h3>
                    <p className="text-xs" style={{ color: theme.palette.info.dark }}>
                        Esta configuración permite a los conductores conectar sus cuentas de MercadoPago
                    </p>
                </div>

                <div>
                    <h3 className="font-medium mb-2">¿Dónde encuentro mis credenciales?</h3>
                    <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                        Ve a tu panel de MercadoPago → Developers → Tu aplicación → Credenciales
                    </p>
                </div>

                {/* Callback URL para OAuth */}
                <div className="p-3 rounded-lg border" style={{ borderColor: theme.palette.warning.main, backgroundColor: theme.palette.warning.light + '20' }}>
                    <h3 className="font-medium mb-2 flex items-center gap-2">
                        🔄 Callback URL para OAuth
                    </h3>
                    <p className="text-sm mb-2" style={{ color: theme.palette.text.secondary }}>
                        Configura esta URL en tu panel de MercadoPago como Redirect URI:
                    </p>
                    <div className="flex items-center gap-2">
                        <code
                            className="flex-1 p-2 text-xs rounded border break-all"
                            style={{
                                backgroundColor: theme.palette.background.default,
                                borderColor: theme.palette.divider,
                                color: theme.palette.text.primary
                            }}
                        >
                            {callbackUrl}
                        </code>
                        <button
                            onClick={handleCopyCallback}
                            className="flex items-center gap-1 px-3 py-2 rounded text-xs transition-colors cursor-pointer"
                            style={{
                                backgroundColor: copied ? theme.palette.success.main : theme.palette.primary.main,
                                color: 'white'
                            }}
                        >
                            <ContentCopy fontSize="small" />
                            {copied ? '¡Copiado!' : 'Copiar'}
                        </button>
                    </div>
                    <p className="text-xs mt-2" style={{ color: theme.palette.warning.dark }}>
                        ⚠️ Esta URL debe coincidir exactamente con la configurada en MercadoPago
                    </p>
                </div>

                <div>
                    <h3 className="font-medium mb-2">Credenciales Necesarias</h3>
                    <ul className="text-sm list-disc list-inside space-y-1" style={{ color: theme.palette.text.secondary }}>
                        <li><strong>MTP_CLIENT_ID_DRIVER:</strong> Identificador único de tu aplicación</li>
                        <li><strong>MTP_CLIENT_SECRET_DRIVER:</strong> Clave secreta para autenticación</li>
                        <li><strong>MTP_REDIRECT_URI_DRIVER:</strong> URL de callback para OAuth</li>
                    </ul>
                </div>

                {/* Instrucciones para configurar el callback */}
                <div className="p-3 rounded-lg border" style={{ borderColor: theme.palette.info.main, backgroundColor: theme.palette.info.light + '20' }}>
                    <h3 className="font-medium mb-2">📋 Cómo configurar el Callback</h3>
                    <ol className="text-sm space-y-1 list-decimal list-inside" style={{ color: theme.palette.text.secondary }}>
                        <li>Ve a tu panel de MercadoPago</li>
                        <li>Navega a Developers → Tu aplicación</li>
                        <li>En la sección "Redirect URIs" agrega la URL</li>
                        <li>Pega la URL proporcionada arriba</li>
                        <li>Guarda los cambios</li>
                        <li>Verifica que coincida exactamente</li>
                    </ol>
                </div>

                <div>
                    <h3 className="font-medium mb-2">Flujo de Conexión OAuth</h3>
                    <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                        Los conductores serán redirigidos a MercadoPago para autorizar la conexión y luego regresarán a tu aplicación a través de esta URL
                    </p>
                </div>

                <div>
                    <h3 className="font-medium mb-2">Modo Test vs Producción</h3>
                    <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                        <strong>Sandbox:</strong> Para pruebas con cuentas de prueba<br />
                        <strong>Producción:</strong> Para entorno real con transacciones reales
                    </p>
                </div>

                <div className="p-3 rounded-lg" style={{ backgroundColor: theme.palette.warning.light }}>
                    <h3 className="font-medium mb-1">⚠️ Configuración Importante</h3>
                    <p className="text-xs" style={{ color: theme.palette.warning.dark }}>
                        Asegúrate de configurar la misma Redirect URI en el dashboard de MercadoPago y en tu aplicación
                    </p>
                </div>

                <div className="p-3 rounded-lg" style={{ backgroundColor: theme.palette.background.default }}>
                    <h3 className="font-medium mb-1">💡 ¿Para qué sirve?</h3>
                    <p className="text-xs" style={{ color: theme.palette.text.secondary }}>
                        Los conductores podrán recibir pagos directamente en sus cuentas de MercadoPago mediante el flujo OAuth
                    </p>
                </div>

                <div>
                    <h3 className="font-medium mb-2">Permisos Requeridos</h3>
                    <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                        Tu aplicación necesita permisos para: leer información de la cuenta, procesar pagos y gestionar disposiciones
                    </p>
                </div>

                <div className="p-3 rounded-lg" style={{ backgroundColor: theme.palette.success.light + '20' }}>
                    <h3 className="font-medium mb-1">✅ Flujo Completo</h3>
                    <p className="text-xs" style={{ color: theme.palette.success.dark }}>
                        Conductor inicia conexión → Redirección a MercadoPago → Autorización → Callback a tu app → Conexión exitosa
                    </p>
                </div>
            </div>
        </div>
    )
}

export default HelpDriver;
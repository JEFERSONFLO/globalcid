import { useTheme } from "@mui/material";
import { ContentCopy } from "@mui/icons-material";
import { useState } from "react";

const HelpOneTimePayments = () => {
    const theme = useTheme();
    const [copied, setCopied] = useState(false);
    const webhookUrl = "https://globalcid.nextboostperu.com/Payments/webhook";

    const handleCopyWebhook = async () => {
        try {
            await navigator.clipboard.writeText(webhookUrl);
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
            <h2 className="text-xl font-semibold mb-4">Ayuda para Pagos Únicos</h2>

            <div className="space-y-4">
                <div className="p-3 rounded-lg" style={{ backgroundColor: theme.palette.info.light }}>
                    <h3 className="font-medium mb-1">💳 Configuración de Pagos Únicos</h3>
                    <p className="text-xs" style={{ color: theme.palette.info.dark }}>
                        Esta configuración permite procesar pagos únicos y compras de créditos
                    </p>
                </div>

                <div>
                    <h3 className="font-medium mb-2">¿Dónde encuentro mis credenciales?</h3>
                    <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                        Ve a tu panel de MercadoPago → Developers → Tu aplicación → Credenciales
                    </p>
                </div>

                {/* Webhook URL para Pagos Únicos */}
                <div className="p-3 rounded-lg border" style={{ borderColor: theme.palette.warning.main, backgroundColor: theme.palette.warning.light + '20' }}>
                    <h3 className="font-medium mb-2 flex items-center gap-2">
                        🌐 Webhook URL para Pagos Únicos
                    </h3>
                    <p className="text-sm mb-2" style={{ color: theme.palette.text.secondary }}>
                        Configura esta URL en tu panel de MercadoPago para recibir notificaciones de pagos:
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
                            {webhookUrl}
                        </code>
                        <button
                            onClick={handleCopyWebhook}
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
                        ⚠️ Esta URL es esencial para recibir notificaciones de pagos únicos
                    </p>
                </div>

                <div>
                    <h3 className="font-medium mb-2">Credenciales Requeridas</h3>
                    <ul className="text-sm list-disc list-inside space-y-1" style={{ color: theme.palette.text.secondary }}>
                        <li><strong>Access Token:</strong> Token de acceso para la API</li>
                        <li><strong>Client ID:</strong> Identificador único de tu aplicación</li>
                        <li><strong>Client Secret:</strong> Clave secreta para autenticación</li>
                        <li><strong>Public Key:</strong> Llave pública para el frontend</li>
                    </ul>
                </div>

                <div>
                    <h3 className="font-medium mb-2">Diferencias entre Entornos</h3>
                    <div className="text-sm space-y-2" style={{ color: theme.palette.text.secondary }}>
                        <div>
                            <strong>🔒 Producción:</strong>
                            <ul className="list-disc list-inside ml-4">
                                <li>Transacciones reales con dinero real</li>
                                <li>Credenciales comienzan con "APP_USR-"</li>
                                <li>Requiere aplicación aprobada</li>
                            </ul>
                        </div>
                        <div>
                            <strong>🧪 Sandbox (Test):</strong>
                            <ul className="list-disc list-inside ml-4">
                                <li>Transacciones de prueba sin dinero real</li>
                                <li>Credenciales comienzan con "TEST-"</li>
                                <li>Ideal para desarrollo y testing</li>
                            </ul>
                        </div>
                    </div>
                </div>

                <div>
                    <h3 className="font-medium mb-2">Flujo de Pagos Únicos</h3>
                    <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                        Los usuarios podrán realizar compras únicas de créditos o servicios específicos
                    </p>
                </div>

                {/* Instrucciones para configurar el webhook */}
                <div className="p-3 rounded-lg border" style={{ borderColor: theme.palette.info.main, backgroundColor: theme.palette.info.light + '20' }}>
                    <h3 className="font-medium mb-2">📋 Cómo configurar el Webhook</h3>
                    <ol className="text-sm space-y-1 list-decimal list-inside" style={{ color: theme.palette.text.secondary }}>
                        <li>Ve a tu panel de MercadoPago</li>
                        <li>Navega a Developers → Webhooks</li>
                        <li>Crea un nuevo webhook</li>
                        <li>Pega la URL proporcionada arriba</li>
                        <li>Selecciona eventos de pago: payment.created, payment.updated, etc.</li>
                        <li>Guarda la configuración</li>
                    </ol>
                </div>

                <div className="p-3 rounded-lg" style={{ backgroundColor: theme.palette.warning.light }}>
                    <h3 className="font-medium mb-1">⚠️ Seguridad de Credenciales</h3>
                    <p className="text-xs" style={{ color: theme.palette.warning.dark }}>
                        Nunca compartas tus Client Secret. Estas credenciales deben mantenerse seguras en tu servidor
                    </p>
                </div>

                <div className="p-3 rounded-lg" style={{ backgroundColor: theme.palette.background.default }}>
                    <h3 className="font-medium mb-1">💡 Casos de Uso</h3>
                    <p className="text-xs" style={{ color: theme.palette.text.secondary }}>
                        Ideal para: compra de créditos, pagos por servicios específicos, transacciones únicas
                    </p>
                </div>

                <div>
                    <h3 className="font-medium mb-2">Configuración de Redirect URIs</h3>
                    <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                        Asegúrate de configurar las URLs de retorno en el dashboard de MercadoPago para:
                        éxito, pendiente y fallo de pagos
                    </p>
                </div>

                <div>
                    <h3 className="font-medium mb-2">Prueba tu Configuración</h3>
                    <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                        Usa el botón "Probar Conexión" para verificar que tus credenciales sean correctas
                        antes de activar el modo producción
                    </p>
                </div>
            </div>
        </div>
    )
}

export default HelpOneTimePayments;
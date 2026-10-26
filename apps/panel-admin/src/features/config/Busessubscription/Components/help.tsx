import { useTheme } from '@mui/material';
import { ContentCopy } from "@mui/icons-material";
import { useState } from "react";

const Help = () => {
    const theme = useTheme();
    const [copiedWebhook, setCopiedWebhook] = useState(false);

    const webhookUrl = "https://globalcid.nextboostperu.com/BusSubscriptionsPanel/webhook";

    const handleCopyWebhook = async () => {
        try {
            await navigator.clipboard.writeText(webhookUrl);
            setCopiedWebhook(true);
            setTimeout(() => setCopiedWebhook(false), 2000);
        } catch (err) {
            console.error('Error al copiar webhook: ', err);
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
            <h2 className="text-xl font-semibold mb-4">Ayuda para Suscripciones Business</h2>

            <div className="space-y-4">
                <div className="p-3 rounded-lg" style={{ backgroundColor: theme.palette.info.light + '20' }}>
                    <h3 className="font-medium mb-1">💼 Suscripciones Business</h3>
                    <p className="text-xs" style={{ color: theme.palette.info.dark }}>
                        Esta configuración es para gestionar suscripciones recurrentes de negocio
                    </p>
                </div>

                <div>
                    <h3 className="font-medium mb-2">¿Dónde encuentro mi Access Token?</h3>
                    <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                        Ve a tu panel de MercadoPago → Developers → Credenciales → Access Token
                    </p>
                </div>

                {/* Webhook URL */}
                <div className="p-3 rounded-lg border" style={{ borderColor: theme.palette.warning.main, backgroundColor: theme.palette.warning.light + '20' }}>
                    <h3 className="font-medium mb-2 flex items-center gap-2">
                        🌐 Webhook URL
                    </h3>
                    <p className="text-sm mb-2" style={{ color: theme.palette.text.secondary }}>
                        Configura esta URL en tu panel de MercadoPago para recibir notificaciones:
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
                                backgroundColor: copiedWebhook ? theme.palette.success.main : theme.palette.primary.main,
                                color: 'white'
                            }}
                        >
                            <ContentCopy fontSize="small" />
                            {copiedWebhook ? '¡Copiado!' : 'Copiar'}
                        </button>
                    </div>
                    <p className="text-xs mt-2" style={{ color: theme.palette.warning.dark }}>
                        ⚠️ Esta URL es esencial para recibir notificaciones de suscripciones
                    </p>
                </div>

                <div>
                    <h3 className="font-medium mb-2">Para Suscripciones Recurrentes</h3>
                    <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                        Ideal para planes de suscripción mensuales, anuales o personalizados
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
                        <li>Selecciona eventos de suscripción: subscription.created, subscription.updated, etc.</li>
                        <li>Guarda la configuración</li>
                    </ol>
                </div>

                <div>
                    <h3 className="font-medium mb-2">Eventos Importantes</h3>
                    <ul className="text-sm list-disc list-inside space-y-1" style={{ color: theme.palette.text.secondary }}>
                        <li><strong>subscription.created:</strong> Nueva suscripción creada</li>
                        <li><strong>subscription.updated:</strong> Suscripción modificada</li>
                        <li><strong>subscription.cancelled:</strong> Suscripción cancelada</li>
                        <li><strong>payment.created:</strong> Pago de suscripción procesado</li>
                    </ul>
                </div>

                <div className="p-3 rounded-lg" style={{ backgroundColor: theme.palette.background.default }}>
                    <h3 className="font-medium mb-1">💡 Flujo de Suscripción</h3>
                    <p className="text-xs" style={{ color: theme.palette.text.secondary }}>
                        Los clientes se suscriben una vez y los pagos se procesan automáticamente según la frecuencia configurada
                    </p>
                </div>

                <div className="p-3 rounded-lg" style={{ backgroundColor: theme.palette.warning.light }}>
                    <h3 className="font-medium mb-1">⚠️ Configuración Requerida</h3>
                    <p className="text-xs" style={{ color: theme.palette.warning.dark }}>
                        Asegúrate de configurar correctamente el webhook para recibir notificaciones en tiempo real
                    </p>
                </div>

                <div>
                    <h3 className="font-medium mb-2">Modo Producción vs Sandbox</h3>
                    <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                        <strong>Sandbox:</strong> Ideal para pruebas con suscripciones simuladas<br />
                        <strong>Producción:</strong> Para suscripciones reales con transacciones en vivo
                    </p>
                </div>
            </div>
        </div>
    )
}

export default Help
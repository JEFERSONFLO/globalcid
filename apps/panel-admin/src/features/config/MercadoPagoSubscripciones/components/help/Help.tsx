import { useTheme } from "@mui/material";
import { ContentCopy } from "@mui/icons-material";
import { useState } from "react";

const Help = () => {
    const theme = useTheme();
    const [copied, setCopied] = useState(false);
    const webhookUrl = "https://globalcid.nextboostperu.com/Subscriptions/webhook";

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
            <h2 className="text-xl font-semibold mb-4">Ayuda para Suscripciones</h2>

            <div className="space-y-4">
                <div className="p-3 rounded-lg" style={{ backgroundColor: theme.palette.info.light }}>
                    <h3 className="font-medium mb-1">🔒 Solo Suscripciones</h3>
                    <p className="text-xs" style={{ color: theme.palette.info.dark }}>
                        Esta configuración es exclusiva para pagos recurrentes y suscripciones
                    </p>
                </div>

                <div>
                    <h3 className="font-medium mb-2">¿Dónde encuentro mis credenciales?</h3>
                    <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                        Ve a tu panel de MercadoPago → Developers → Credenciales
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
                                backgroundColor: copied ? theme.palette.success.main : theme.palette.primary.main,
                                color: 'white'
                            }}
                        >
                            <ContentCopy fontSize="small" />
                            {copied ? '¡Copiado!' : 'Copiar'}
                        </button>
                    </div>
                    <p className="text-xs mt-2" style={{ color: theme.palette.warning.dark }}>
                        ⚠️ Esta URL es esencial para el funcionamiento de las suscripciones
                    </p>
                </div>

                <div>
                    <h3 className="font-medium mb-2">Para Suscripciones Recurrentes</h3>
                    <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                        Estas credenciales permiten crear y gestionar suscripciones mensuales/anuales
                    </p>
                </div>

                <div>
                    <h3 className="font-medium mb-2">No para Compras Únicas</h3>
                    <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                        Esta integración no procesa pagos únicos, solo suscripciones recurrentes
                    </p>
                </div>

                <div className="p-3 rounded-lg" style={{ backgroundColor: theme.palette.background.default }}>
                    <h3 className="font-medium mb-1">💡 Configuración de Planes</h3>
                    <p className="text-xs" style={{ color: theme.palette.text.secondary }}>
                        Recuerda configurar los planes de suscripción en tu panel de MercadoPago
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
                        <li>Selecciona los eventos de suscripción</li>
                        <li>Guarda la configuración</li>
                    </ol>
                </div>
            </div>
        </div>
    )
}

export default Help
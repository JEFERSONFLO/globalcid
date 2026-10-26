import {
    Help as HelpIcon
} from "@mui/icons-material";

interface HelpProps {
    theme: any
}

const Help = ({
    theme
}: HelpProps) => {
    return (
        <div
            className="mb-4 p-4 rounded-lg border"
            style={{
                backgroundColor: theme.palette.info.light + '20',
                borderColor: theme.palette.info.main
            }}
        >
            <h3 className="font-semibold mb-2 flex items-center gap-2">
                <HelpIcon fontSize="small" />
                ¿Cómo obtener las coordenadas?
            </h3>

            <ul className="list-disc list-inside space-y-1 text-sm">
                <li><strong>Google Maps:</strong> Haz clic derecho en cualquier ubicación y selecciona "¿Qué hay aquí?"</li>
                <li><strong>Google Maps:</strong> Las coordenadas aparecerán en la parte inferior en formato lat, lng</li>
                <li><strong>Ejemplo:</strong> Latitud: -12.0464, Longitud: -77.0428 (para Lima, Perú)</li>
                <li><strong>Formato:</strong> Usa números decimales, positivos para Norte/Este, negativos para Sur/Oeste</li>
                <li><strong>Precisión:</strong> 4-6 decimales son suficientes para la mayoría de casos</li>
            </ul>

            <div
                className="mt-3 rounded-md p-3 text-sm"
                style={{
                    backgroundColor: theme.palette.warning.light + "20",
                    border: `1px solid ${theme.palette.warning.main}`
                }}
            >
                <strong>Recomendación:</strong> Se recomienda ingresar las coordenadas
                manualmente en los campos de latitud y longitud, copiándolas directamente
                desde Google Maps para evitar errores de ubicación.
            </div>
        </div>
    )
}

export default Help;
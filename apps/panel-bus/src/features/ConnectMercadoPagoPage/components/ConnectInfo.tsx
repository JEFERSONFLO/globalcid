// ConnectInfo.tsx
import { useTheme } from "@mui/material";

const ConnectInfo = () => {
    const theme = useTheme();

    return (
        <div
            className="min-h-screen p-6"
            style={{
                backgroundColor: theme.palette.background.default,
                color: theme.palette.text.primary
            }}
        >
            <div className="max-w-4xl mx-auto">
                <h1 className="text-3xl font-bold mb-8">Información de Conexión</h1>
                <div
                    className="rounded-lg shadow-lg p-6"
                    style={{
                        backgroundColor: theme.palette.background.paper,
                        border: `1px solid ${theme.palette.mode === 'dark' ? '#30363d' : '#d0d7de'}`
                    }}
                >
                    <p style={{ color: theme.palette.text.secondary }}>
                        Tu cuenta de Mercado Pago está conectada correctamente.
                    </p>
                    {/* Aquí puedes agregar más contenido cuando tengas la información específica */}
                </div>
            </div>
        </div>
    );
};

export default ConnectInfo;
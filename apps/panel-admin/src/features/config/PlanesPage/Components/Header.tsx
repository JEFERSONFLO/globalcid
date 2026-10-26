import { useTheme } from '@mui/material';
const Header = () => {
    const theme = useTheme();
    return (
        <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Gestión de Paquetes y Suscripciones</h1>
            <p className="text-gray-600" style={{ color: theme.palette.text.secondary }}>
                Administra tus paquetes de servicios, ofertas y suscripciones
            </p>
        </div>

    )
}

export default Header
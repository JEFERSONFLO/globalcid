import { useTheme } from '@mui/material';
import DirectionsBusIcon from "@mui/icons-material/DirectionsBus";
import type { VehicleFormData } from '../../types/Route.type';
interface HeaderProps {
    initialData?: VehicleFormData | null;
    handleClose: () => void
}
const Header = ({ initialData, handleClose }: HeaderProps) => {
    const theme = useTheme();
    return (
        <div
            className="flex items-center justify-between p-6 border-b shrink-0"
            style={{
                borderColor: theme.palette.divider,
            }}
        >
            <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg"
                    style={{ backgroundColor: theme.palette.primary.light + '20' }}>
                    <DirectionsBusIcon
                        style={{
                            color: theme.palette.primary.main,
                            fontSize: '1.75rem'
                        }}
                    />
                </div>
                <div>
                    <h2 className="text-2xl font-bold">
                        {initialData ? "Editar Vehículo" : "Agregar Nuevo Vehículo"}
                    </h2>
                    <p className="text-sm mt-1" style={{ color: theme.palette.text.secondary }}>
                        Complete todos los campos requeridos
                    </p>
                </div>
            </div>
            <button
                onClick={handleClose}
                className="p-2 rounded-lg hover:bg-opacity-10 transition-all"
                style={{
                    backgroundColor: theme.palette.action.hover,
                }}
            >
                <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
        </div>
    )
}

export default Header
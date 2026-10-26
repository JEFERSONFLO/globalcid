import { useTheme } from "@mui/material/styles";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import { Button } from "../../../ui/buttons/Buttons";
import { useDriversRecent } from "../hook/useDashboard";
import type { DriverStatus } from "../../drivers/valid-driver/types/driver.type";
import { useNavigate } from "react-router";

interface DriverRecentResponse {
    id: string;
    alias: string;
    avatar: string;
    status: DriverStatus;
}

interface DriversWidgetProps {
    drivers?: DriverRecentResponse[];
}

export default function DriversWidget({ drivers = [] }: DriversWidgetProps) {
    const theme = useTheme();
    const navigate = useNavigate();
    const { data: driversData, isLoading, error } = useDriversRecent();

    // Función para traducir el estado al español
    const getStatusText = (status: DriverStatus): string => {
        const statusMap: Record<DriverStatus, string> = {
            "Pending": "Pendiente",
            "Approved": "Aprobado",
            "Rejected": "Rechazado"
        };
        return statusMap[status];
    };

    // Función para manejar el clic en "Ver"
    const handleViewDriver = (alias: string) => {
        navigate(`/drivers?search=${encodeURIComponent(alias)}`);
    };

    // Función para ver todos los conductores
    const handleViewAll = () => {
        navigate('/drivers');
    };

    // Determinar qué datos mostrar
    const displayDrivers = drivers.length > 0 ? drivers : driversData || [];

    // Estados de carga y error
    if (isLoading) {
        return (
            <div
                className="rounded-lg border p-5 shadow-sm h-full"
                style={{
                    backgroundColor: theme.palette.background.paper,
                    borderColor: theme.palette.divider,
                }}
            >
                <div className="mb-4 flex items-center justify-between">
                    <h3
                        className="text-base font-semibold"
                        style={{ color: theme.palette.text.primary }}
                    >
                        Conductores Recientes
                    </h3>
                    <Button
                        variant="link"
                        size="sm"
                        style={{ color: theme.palette.text.primary }}
                        onClick={handleViewAll}
                    >
                        Ver todos
                    </Button>
                </div>
                <div className="flex items-center justify-center h-32">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div
                className="rounded-lg border p-5 shadow-sm h-full"
                style={{
                    backgroundColor: theme.palette.background.paper,
                    borderColor: theme.palette.divider,
                }}
            >
                <div className="mb-4 flex items-center justify-between">
                    <h3
                        className="text-base font-semibold"
                        style={{ color: theme.palette.text.primary }}
                    >
                        Conductores Recientes
                    </h3>
                    <Button
                        variant="link"
                        size="sm"
                        style={{ color: theme.palette.text.primary }}
                        onClick={handleViewAll}
                    >
                        Ver todos
                    </Button>
                </div>
                <div className="flex items-center justify-center h-32 text-red-500">
                    Error al cargar los conductores
                </div>
            </div>
        );
    }

    return (
        <div
            className="rounded-lg border p-5 shadow-sm h-full overflow-auto"
            style={{
                backgroundColor: theme.palette.background.paper,
                borderColor: theme.palette.divider,
            }}
        >
            <div className="mb-4 flex items-center justify-between">
                <h3
                    className="text-base font-semibold"
                    style={{ color: theme.palette.text.primary }}
                >
                    Conductores Recientes
                </h3>
                <Button
                    variant="link"
                    size="sm"
                    style={{ color: theme.palette.text.primary }}
                    onClick={handleViewAll}
                >
                    Ver todos
                </Button>
            </div>
            <div className="overflow-x-auto">
                {displayDrivers.length === 0 ? (
                    <div className="flex items-center justify-center h-32 text-gray-500">
                        No hay conductores recientes
                    </div>
                ) : (
                    <table className="w-full text-sm">
                        <thead
                            style={{
                                color: theme.palette.text.secondary,
                                borderBottom: `1px solid ${theme.palette.divider}`,
                            }}
                        >
                            <tr>
                                <th className="pb-2 text-center">Avatar</th>
                                <th className="pb-2 text-left">Alias</th>
                                <th className="pb-2 text-center">Estado</th>
                                <th className="pb-2 text-center">Acción</th>
                            </tr>
                        </thead>
                        <tbody>
                            {displayDrivers.map((driver) => (
                                <tr
                                    key={driver.id}
                                    style={{
                                        borderBottom: `1px solid ${theme.palette.divider}`,
                                    }}
                                    className="hover:bg-opacity-50"
                                >
                                    {/* Avatar */}
                                    <td className="py-3">
                                        <div className="flex justify-center items-center">
                                            {driver.avatar ? (
                                                <img
                                                    src={driver.avatar}
                                                    alt={driver.alias}
                                                    className="h-10 w-10 rounded-full object-cover"
                                                />
                                            ) : (
                                                <div
                                                    className="h-10 w-10 flex items-center justify-center rounded-full text-white font-medium"
                                                    style={{ backgroundColor: theme.palette.primary.main }}
                                                >
                                                    {driver.alias
                                                        .split(" ")
                                                        .map((n) => n[0])
                                                        .join("")
                                                        .toUpperCase()}
                                                </div>
                                            )}
                                        </div>
                                    </td>

                                    {/* Alias */}
                                    <td className="py-3">
                                        <span style={{ color: theme.palette.text.primary }}>
                                            {driver.alias}
                                        </span>
                                    </td>

                                    {/* Estado */}
                                    <td className="py-3">
                                        <div className="flex justify-center">
                                            {driver.status === "Approved" && (
                                                <span
                                                    className="inline-flex items-center rounded-full bg-opacity-20 px-2 py-1 text-xs"
                                                    style={{
                                                        backgroundColor: `${theme.palette.success.main}20`,
                                                        color: theme.palette.success.main,
                                                    }}
                                                >
                                                    <CheckCircle2 className="mr-1 h-3 w-3" /> {getStatusText(driver.status)}
                                                </span>
                                            )}
                                            {driver.status === "Pending" && (
                                                <span
                                                    className="inline-flex items-center rounded-full bg-opacity-20 px-2 py-1 text-xs"
                                                    style={{
                                                        backgroundColor: `${theme.palette.warning.main}20`,
                                                        color: theme.palette.warning.main,
                                                    }}
                                                >
                                                    <Clock className="mr-1 h-3 w-3" /> {getStatusText(driver.status)}
                                                </span>
                                            )}
                                            {driver.status === "Rejected" && (
                                                <span
                                                    className="inline-flex items-center rounded-full bg-opacity-20 px-2 py-1 text-xs"
                                                    style={{
                                                        backgroundColor: `${theme.palette.error.main}20`,
                                                        color: theme.palette.error.main,
                                                    }}
                                                >
                                                    <XCircle className="mr-1 h-3 w-3" /> {getStatusText(driver.status)}
                                                </span>
                                            )}
                                        </div>
                                    </td>

                                    {/* Acción */}
                                    <td className="py-3">
                                        <div className="flex justify-center">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handleViewDriver(driver.alias)}
                                            >
                                                Ver
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}

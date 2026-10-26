import { useTheme } from "@mui/material/styles";
import { Building, Car, Minus, TrendingDown, TrendingUp, User, Users } from "lucide-react";
import { useUserTypesCount } from "../hook/useDashboard";


export interface UserStats {
    id: number;
    type: "passenger" | "driver" | "company";
    label: string;
    count: number;
    trend: "up" | "down" | "stable";
    change: number;
}

interface UsersChartProps {
    userStats?: UserStats[];
}

export default function UsersChart({ userStats = [] }: UsersChartProps) {
    const theme = useTheme();

    const { data: queryData, isLoading, error } = useUserTypesCount();

    const getUserTypeIcon = (type: string) => {
        switch (type) {
            case "passenger":
                return (
                    <User
                        className="h-4 w-4"
                        style={{ color: theme.palette.primary.main }}
                    />
                );
            case "driver":
                return (
                    <Car
                        className="h-4 w-4"
                        style={{ color: theme.palette.secondary.main }}
                    />
                );
            case "company":
                return (
                    <Building
                        className="h-4 w-4"
                        style={{ color: theme.palette.success.main }}
                    />
                );
            default:
                return (
                    <Users
                        className="h-4 w-4"
                        style={{ color: theme.palette.info.main }}
                    />
                );
        }
    };

    const getUserTypeColor = (type: string) => {
        switch (type) {
            case "passenger":
                return theme.palette.primary.main;
            case "driver":
                return theme.palette.secondary.main;
            case "company":
                return theme.palette.success.main;
            default:
                return theme.palette.info.main;
        }
    };

    const getTrendIcon = (trend: string) => {
        switch (trend) {
            case "up":
                return <TrendingUp className="h-3 w-3 text-green-500" />;
            case "down":
                return <TrendingDown className="h-3 w-3 text-red-500" />;
            default:
                return <Minus className="h-3 w-3 text-yellow-500" />;
        }
    };

    // Determinar qué datos usar: props -> query -> nada
    const displayStats = userStats.length > 0
        ? userStats
        : queryData
            ? queryData
            : [];

    const totalUsers = displayStats.reduce((sum, stat) => sum + stat.count, 0);
    const maxCount = displayStats.length > 0 ? Math.max(...displayStats.map(stat => stat.count)) : 0;

    const handleWidgetClick = () => {
        /*  navigate("/users"); */
    };

    const handleStatClick = (e: React.MouseEvent, stat: UserStats) => {
        void stat
        e.stopPropagation();
        /*    navigate(`/users?type=${stat.type}`); */
    };

    // Estado de carga
    if (isLoading) {
        return (
            <div
                className="rounded-xl border p-4 shadow-lg h-full overflow-hidden"
                style={{
                    backgroundColor: theme.palette.background.paper,
                    borderColor: theme.palette.divider,
                }}
            >
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <div
                            className="p-1.5 rounded-md"
                            style={{
                                backgroundColor: `${theme.palette.primary.main}10`,
                            }}
                        >
                            <Users
                                className="h-4 w-4"
                                style={{ color: theme.palette.primary.main }}
                            />
                        </div>
                        <div>
                            <div className="h-4 w-20 bg-gray-200 rounded animate-pulse mb-1"></div>
                            <div className="h-3 w-16 bg-gray-200 rounded animate-pulse"></div>
                        </div>
                    </div>
                    <div className="text-right">
                        <div className="h-6 w-12 bg-gray-200 rounded animate-pulse mb-1"></div>
                        <div className="h-5 w-10 bg-gray-200 rounded animate-pulse"></div>
                    </div>
                </div>

                {/* Skeleton para las barras */}
                <div className="space-y-3">
                    {[1, 2, 3].map((item) => (
                        <div key={item}>
                            <div className="flex items-center justify-between mb-1">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 bg-gray-200 rounded-full animate-pulse"></div>
                                    <div className="h-4 w-16 bg-gray-200 rounded animate-pulse"></div>
                                </div>
                                <div className="h-4 w-8 bg-gray-200 rounded animate-pulse"></div>
                            </div>
                            <div className="w-full h-2 bg-gray-200 rounded-full animate-pulse"></div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    // Estado de error
    if (error) {
        return (
            <div
                className="rounded-xl border p-4 shadow-lg h-full overflow-hidden cursor-pointer"
                style={{
                    backgroundColor: theme.palette.background.paper,
                    borderColor: theme.palette.divider,
                }}
                onClick={handleWidgetClick}
            >
                <div className="flex flex-col items-center justify-center py-8 text-center">
                    <Users
                        className="h-12 w-12 mb-3 opacity-50"
                        style={{ color: theme.palette.error.main }}
                    />
                    <h4
                        className="text-sm font-semibold mb-1"
                        style={{ color: theme.palette.error.main }}
                    >
                        Error al cargar datos
                    </h4>
                    <p
                        className="text-xs"
                        style={{ color: theme.palette.text.secondary }}
                    >
                        No se pudieron cargar las estadísticas
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div
            className="rounded-xl border p-4 shadow-lg h-full transition-all duration-300 hover:shadow-xl overflow-hidden cursor-pointer"
            style={{
                backgroundColor: theme.palette.background.paper,
                borderColor: theme.palette.divider,
            }}
            onClick={handleWidgetClick}
        >
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <div
                        className="p-1.5 rounded-md transition-all duration-300 hover:scale-105"
                        style={{
                            backgroundColor: `${theme.palette.primary.main}10`,
                        }}
                    >
                        <Users
                            className="h-4 w-4"
                            style={{ color: theme.palette.primary.main }}
                        />
                    </div>
                    <div>
                        <h3
                            className="text-sm font-semibold"
                            style={{ color: theme.palette.text.primary }}
                        >
                            Usuarios
                        </h3>
                        <p
                            className="text-xs"
                            style={{ color: theme.palette.text.secondary }}
                        >
                            Distribución por tipo
                        </p>
                    </div>
                </div>
                <div className="text-right">
                    <div
                        className="text-lg font-bold mb-0.5"
                        style={{ color: theme.palette.primary.main }}
                    >
                        {totalUsers.toLocaleString()}
                    </div>
                    <div
                        className="text-xs font-medium px-1.5 py-0.5 rounded-full"
                        style={{
                            backgroundColor: `${theme.palette.primary.main}10`,
                            color: theme.palette.primary.main,
                        }}
                    >
                        TOTAL
                    </div>
                </div>
            </div>

            {/* Gráfico de Barras Horizontales */}
            <div className="mb-4 space-y-3">
                {displayStats.map((stat) => {
                    const percentage = maxCount > 0 ? (stat.count / maxCount) * 100 : 0;
                    return (
                        <div
                            key={stat.id}
                            className="group cursor-pointer transition-all duration-300"
                            onClick={(e) => handleStatClick(e, stat)}
                        >
                            <div className="flex items-center justify-between mb-1">
                                <div className="flex items-center gap-2">
                                    <div
                                        className="w-3 h-3 rounded-full transition-transform duration-300 group-hover:scale-110"
                                        style={{ backgroundColor: getUserTypeColor(stat.type) }}
                                    />
                                    <div className="flex items-center gap-1.5">
                                        {getUserTypeIcon(stat.type)}
                                        <span
                                            className="text-sm font-medium"
                                            style={{ color: theme.palette.text.primary }}
                                        >
                                            {stat.label}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="flex items-center gap-1">
                                        {getTrendIcon(stat.trend)}
                                        <span
                                            className={`text-xs ${stat.trend === "up"
                                                ? "text-green-600"
                                                : stat.trend === "down"
                                                    ? "text-red-600"
                                                    : "text-yellow-600"
                                                }`}
                                        >
                                            {stat.trend === "up" ? "+" : stat.trend === "down" ? "-" : ""}{stat.change}
                                        </span>
                                    </div>
                                    <div
                                        className="text-sm font-semibold"
                                        style={{ color: getUserTypeColor(stat.type) }}
                                    >
                                        {stat.count.toLocaleString()}
                                    </div>
                                </div>
                            </div>

                            {/* Barra de progreso */}
                            <div
                                className="w-full h-2 rounded-full overflow-hidden transition-all duration-500"
                                style={{
                                    backgroundColor: theme.palette.action.hover,
                                }}
                            >
                                <div
                                    className="h-full rounded-full transition-all duration-700 ease-out"
                                    style={{
                                        width: `${percentage}%`,
                                        backgroundColor: getUserTypeColor(stat.type),
                                    }}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Resumen de Estadísticas */}
            <div className="grid grid-cols-3 gap-2 pt-3 border-t"
                style={{ borderColor: theme.palette.divider }}
            >
                {displayStats.map((stat) => (
                    <div
                        key={stat.id}
                        className="text-center group cursor-pointer transition-all duration-300 hover:scale-105"
                        onClick={(e) => handleStatClick(e, stat)}
                    >
                        <div
                            className="text-base font-bold mb-0.5"
                            style={{ color: getUserTypeColor(stat.type) }}
                        >
                            {stat.count.toLocaleString()}
                        </div>
                        <div className="flex items-center justify-center gap-1 mb-1">
                            <div
                                className="w-1.5 h-1.5 rounded-full"
                                style={{ backgroundColor: getUserTypeColor(stat.type) }}
                            />
                            <div
                                className="text-xs font-medium"
                                style={{ color: theme.palette.text.secondary }}
                            >
                                {stat.label}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Estado vacío */}
            {displayStats.length === 0 && (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                    <Users
                        className="h-12 w-12 mb-3 opacity-50"
                        style={{ color: theme.palette.text.secondary }}
                    />
                    <h4
                        className="text-sm font-semibold mb-1"
                        style={{ color: theme.palette.text.primary }}
                    >
                        Sin datos
                    </h4>
                    <p
                        className="text-xs"
                        style={{ color: theme.palette.text.secondary }}
                    >
                        No hay datos de usuarios
                    </p>
                </div>
            )}
        </div>
    );
}
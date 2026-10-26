import { useTheme } from "@mui/material/styles";
import {
    CartesianGrid,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis
} from "recharts";
import { useDriversStatusChart } from "../hook/useDashboard";
import type { DriversStatusChart } from "../types/types";

interface DriversStatusWidgetProps {
    pieData?: DriversStatusChart[];
}

export default function DriversStatusWidget({
    pieData = [],
}: DriversStatusWidgetProps) {
    const theme = useTheme();
    const { data: chartData, isLoading, error } = useDriversStatusChart();

    // Función para traducir los estados al español
    const translateStatus = (status: string): string => {
        const statusMap: Record<string, string> = {
            "Approved": "Aprobado",
            "Rejected": "Rechazado",
            "Pending": "Pendiente"
        };
        return statusMap[status] || status;
    };

    // Preparar los datos para mostrar con estados en español
    const displayData = (pieData.length > 0 ? pieData : chartData || [])
        .map(item => ({
            name: translateStatus(item.status),
            conductores: item.count,
        }));

    // Estados de carga y error
    if (isLoading) {
        return (
            <div
                className="rounded-lg border p-5 shadow-sm h-full flex flex-col"
                style={{
                    backgroundColor: theme.palette.background.paper,
                    borderColor: theme.palette.divider,
                }}
            >
                <h3
                    className="mb-3 text-base font-semibold"
                    style={{ color: theme.palette.text.primary }}
                >
                    Estado de Conductores
                </h3>
                <div className="flex-1 flex items-center justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div
                className="rounded-lg border p-5 shadow-sm h-full flex flex-col"
                style={{
                    backgroundColor: theme.palette.background.paper,
                    borderColor: theme.palette.divider,
                }}
            >
                <h3
                    className="mb-3 text-base font-semibold"
                    style={{ color: theme.palette.text.primary }}
                >
                    Estado de Conductores
                </h3>
                <div className="flex-1 flex items-center justify-center text-red-500">
                    Error al cargar los datos del gráfico
                </div>
            </div>
        );
    }

    return (
        <div
            className="rounded-lg border p-5 shadow-sm h-full flex flex-col "
            style={{
                backgroundColor: theme.palette.background.paper,
                borderColor: theme.palette.divider,
            }}
        >
            <h3
                className="mb-3 text-base font-semibold"
                style={{ color: theme.palette.text.primary }}
            >
                Estado de Conductores
            </h3>
            <div className="flex-1 min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                        data={displayData}
                        margin={{
                            top: 20,
                            right: 30,
                            left: 20,
                            bottom: 5,
                        }}
                    >
                        <CartesianGrid
                            strokeDasharray="3 3"
                            stroke={theme.palette.divider}
                        />
                        <XAxis
                            dataKey="name"
                            stroke={theme.palette.text.secondary}
                            fontSize={12}
                        />
                        <YAxis
                            stroke={theme.palette.text.secondary}
                            fontSize={12}
                        />
                        <Tooltip
                            formatter={(value) => [String(value ?? 0), "Conductores"]}
                            contentStyle={{
                                borderRadius: "10px",
                                borderColor: theme.palette.divider,
                                backgroundColor: theme.palette.background.paper,
                                color: theme.palette.text.primary,
                            }}
                        />
                        <Line
                            type="monotone"
                            dataKey="conductores"
                            stroke={theme.palette.primary.main}
                            strokeWidth={2}
                            dot={{ fill: theme.palette.primary.main, strokeWidth: 2, r: 4 }}
                            activeDot={{ r: 6, fill: theme.palette.primary.dark }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}

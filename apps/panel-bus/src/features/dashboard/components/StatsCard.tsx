import { useTheme } from "@mui/material/styles";
import { TrendingUp, TrendingDown } from "lucide-react";

interface StatDetail {
    label: string;
    value: string;
    change: string;
    color: string;
}

interface Stat {
    id: number;
    title: string;
    value: string;
    change: string;
    icon: React.ElementType;
    color: string;
    bg: string;
    details?: StatDetail[];
}

interface Props {
    stat: Stat;
}

export const StatsCard: React.FC<Props> = ({ stat }) => {
    const theme = useTheme();
    const { title, value, change, icon: Icon, color, bg, details } = stat;

    // Función para determinar si el cambio es positivo
    const isPositive = (val: string) => {
        const num = parseFloat(val.replace("%", ""));
        return num > 0;
    };

    // Normaliza el cambio para mostrar siempre + o -
    const normalizeChange = (val: string) => {
        const num = parseFloat(val.replace("%", ""));
        if (num > 0) return `+${val}`;
        if (num < 0) return `-${Math.abs(num)}%`;
        return val; // 0%
    };

    return (
        <div
            className="rounded-lg border p-4 transition-all hover:shadow-sm"
            style={{
                backgroundColor: theme.palette.background.paper,
                borderColor: theme.palette.divider,
                color: theme.palette.text.primary,
            }}
        >
            <div className="flex items-center justify-between">
                <h3
                    className="text-xs font-medium uppercase tracking-wide"
                    style={{ color: theme.palette.text.secondary }}
                >
                    {title}
                </h3>
                <span
                    className="flex items-center rounded-full px-2 py-1 text-xs font-medium"
                    style={{ backgroundColor: bg, color }}
                >
                    {isPositive(change) ? (
                        <TrendingUp className="mr-1 h-3 w-3" />
                    ) : (
                        <TrendingDown className="mr-1 h-3 w-3" />
                    )}
                    {normalizeChange(change)}
                </span>
            </div>

            <div className="mt-3 flex items-center gap-3">
                <div
                    className="flex h-8 w-8 items-center justify-center rounded-full"
                    style={{ backgroundColor: bg }}
                >
                    <Icon className="h-4 w-4" style={{ color }} />
                </div>
                <p className="text-xl font-bold">{value}</p>
            </div>

            {details && (
                <div
                    className="mt-3 pt-3 border-t"
                    style={{ borderColor: theme.palette.divider }}
                >
                    <div className="grid grid-cols-3 gap-2">
                        {details.map((detail, index) => (
                            <div key={index} className="text-center">
                                <p
                                    className="text-xs font-medium"
                                    style={{ color: theme.palette.text.secondary }}
                                >
                                    {detail.label}
                                </p>
                                <p className="text-sm font-bold" style={{ color: detail.color }}>
                                    {detail.value}
                                </p>
                                <p
                                    className="flex items-center justify-center text-xs"
                                    style={{
                                        color: isPositive(detail.change)
                                            ? "#10b981"
                                            : "#ef4444",
                                    }}
                                >
                                    {isPositive(detail.change) ? (
                                        <TrendingUp className="mr-1 h-3 w-3" />
                                    ) : (
                                        <TrendingDown className="mr-1 h-3 w-3" />
                                    )}
                                    {normalizeChange(detail.change)}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

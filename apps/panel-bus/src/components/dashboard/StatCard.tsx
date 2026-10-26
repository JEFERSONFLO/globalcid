import { Box, useTheme } from "@mui/material";
import { TrendingUp, TrendingDown } from "@mui/icons-material";
import React from "react";

export type Detail = {
    label: string;
    value: string | number;
    change: string; // "+5%" o "-3%"
    color?: string;
};

export type Stat = {
    id: string;
    title: string;
    value: string | number;
    change: string; // "+10%" o "-2%"
    icon: React.ElementType;
    color: string;
    bg: string;
    details?: Detail[];
};

export function StatCard({
    id,
    title,
    value,
    change,
    icon: Icon,
    color,
    bg,
    details,
}: Stat) {
    const theme = useTheme();

    return (
        <Box
            key={id}
            className="rounded-lg border p-4 transition-all hover:shadow-sm"
            sx={{
                backgroundColor: theme.palette.background.paper,
                borderColor: theme.palette.divider,
                color: theme.palette.text.primary,
            }}
        >
            {/* Header */}
            <Box className="flex items-center justify-between">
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
                    {change.startsWith("+") ? (
                        <TrendingUp className="mr-1 h-3 w-3" />
                    ) : (
                        <TrendingDown className="mr-1 h-3 w-3" />
                    )}
                    {change}
                </span>
            </Box>

            {/* Valor + Icono */}
            <Box className="mt-3 flex items-center gap-3">
                <Box
                    className="flex h-8 w-8 items-center justify-center rounded-full"
                    style={{ backgroundColor: bg }}
                >
                    <Icon className="h-4 w-4" style={{ color }} />
                </Box>
                <p className="text-xl font-bold">{value}</p>
            </Box>

            {/* Detalles extras */}
            {details && (
                <Box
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
                                <p
                                    className="text-sm font-bold"
                                    style={{ color: detail.color || theme.palette.text.primary }}
                                >
                                    {detail.value}
                                </p>
                                <p
                                    className="flex items-center justify-center text-xs"
                                    style={{
                                        color: detail.change.startsWith("+")
                                            ? "#10b981"
                                            : "#ef4444",
                                    }}
                                >
                                    {detail.change.startsWith("+") ? (
                                        <TrendingUp className="mr-1 h-3 w-3" />
                                    ) : (
                                        <TrendingDown className="mr-1 h-3 w-3" />
                                    )}
                                    {detail.change}
                                </p>
                            </div>
                        ))}
                    </div>
                </Box>
            )}
        </Box>
    );
}

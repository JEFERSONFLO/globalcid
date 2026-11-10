import { useTheme } from "@mui/material";
import { Check, X } from "lucide-react";
import type { ReactNode } from "react";
import type { Meta } from "../../interfaces/Meta.interface.ts";

export interface HeaderItems {
    label: string;
    key: string;
    render?: (value: any, row: any) => ReactNode;
}

interface DataTableProps {
    isLoading: boolean;
    labelLoading: string;
    headerLabel: HeaderItems[];
    data: any[];
    meta?: Meta;
    page?: number;
    limit?: number;
    onPageChange?: (page: number) => void;
    onLimitChange?: (limit: number) => void;
}

const renderCellValue = (
    value: any,
    row: any,
    customRender?: (value: any, row: any) => ReactNode,
) => {
    if (customRender) {
        return customRender(value, row);
    }

    if (value === null || value === undefined) {
        return <span className="text-gray-400 italic">—</span>;
    }

    if (typeof value === "boolean") {
        return (
            <span
                className={`inline-flex items-center gap-1 ${value ? "text-green-600" : "text-red-600"}`}
            >
                {value ? <Check size={14} /> : <X size={14} />}
                {value ? "Sí" : "No"}
            </span>
        );
    }

    if (value instanceof Date) {
        return value.toLocaleDateString();
    }

    if (typeof value === "object" && !Array.isArray(value)) {
        if (value.name) return value.name;

        if (value.label) return value.label;

        const str = JSON.stringify(value);
        return str.length > 50 ? str.substring(0, 50) + "..." : str;
    }

    if (Array.isArray(value)) {
        return value.length > 0 ? value.join(", ") : "—";
    }

    return value.toString();
};

// Componente SkeletonRow
const SkeletonRow = ({ columns }: { columns: number }) => {
    const theme = useTheme();
    return (
        <tr className="border-b" style={{ borderColor: theme.palette.divider }}>
            {Array.from({ length: columns }).map((_, index) => (
                <td key={index} className="p-4">
                    <div
                        className="h-5 rounded animate-pulse"
                        style={{
                            backgroundColor: theme.palette.action.hover,
                            width: `${Math.floor(Math.random() * 40) + 60}%`,
                        }}
                    />
                </td>
            ))}
        </tr>
    );
};

const DataTable = ({
    isLoading,
    labelLoading,
    headerLabel,
    data,
    meta,
    page = 1,
    limit = 10,
    onPageChange,
    onLimitChange,
}: DataTableProps) => {
    const theme = useTheme();

    const totalPages = meta?.lastPage || 1;

    const handlePageChange = (newPage: number) => {
        if (onPageChange && newPage >= 1 && newPage <= totalPages) {
            onPageChange(newPage);
        }
    };

    const handleLimitChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        if (onLimitChange) {
            onLimitChange(Number(e.target.value));
        }
    };

    // Cantidad de filas skeleton a mostrar
    const skeletonRows = Math.min(limit, 10);

    return (
        <div
            className="rounded-xl overflow-hidden"
            style={{
                backgroundColor: theme.palette.background.paper,
                border: `1px solid ${theme.palette.divider}`,
            }}
        >
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr style={{ backgroundColor: theme.palette.action.hover }}>
                            {headerLabel.map((item, idx) => (
                                <th key={idx} className="text-left p-4 font-semibold">
                                    {item.label}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {isLoading ? (
                            <>
                                <tr className="sr-only"><td>{labelLoading}</td></tr>
                                {Array.from({ length: skeletonRows }).map((_, index) => (
                                    <SkeletonRow key={index} columns={headerLabel.length} />
                                ))}
                            </>
                        ) : data.length === 0 ? (
                            // Mostrar mensaje de datos vacíos
                            <tr>
                                <td
                                    colSpan={headerLabel.length}
                                    className="text-center py-12 text-gray-500"
                                >
                                    No hay datos disponibles
                                </td>
                            </tr>
                        ) : (
                            // Mostrar datos reales
                            data.map((row, rowIndex) => (
                                <tr
                                    key={row.id || rowIndex}
                                    className="border-b"
                                    style={{ borderColor: theme.palette.divider }}
                                >
                                    {headerLabel.map((header, colIndex) => {
                                        const value = header.key
                                            .split(".")
                                            .reduce((obj, key) => obj?.[key], row);

                                        return (
                                            <td key={colIndex} className="p-4">
                                                {renderCellValue(value, row, header.render)}
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {meta && !isLoading && (
                <div
                    className="select-none flex items-center justify-between px-4 py-3 border-t"
                    style={{ borderColor: theme.palette.divider }}
                >
                    <div className="flex items-center gap-4 text-sm">
                        <span style={{ color: theme.palette.text.secondary }}>
                            Mostrando {meta.total === 0 ? 0 : (page - 1) * limit + 1} -{" "}
                            {Math.min(page * limit, meta.total)} de {meta.total}
                        </span>
                        <select
                            value={limit}
                            onChange={handleLimitChange}
                            className="rounded-md border px-2 py-1 text-sm  cursor-pointer"
                            style={{
                                backgroundColor: theme.palette.background.paper,
                                borderColor: theme.palette.divider,
                                color: theme.palette.text.primary,
                            }}
                        >
                            <option value={5}>5</option>
                            <option value={10}>10</option>
                            <option value={25}>25</option>
                            <option value={50}>50</option>
                            <option value={100}>100</option>
                            <option value={200}>200</option>
                        </select>
                    </div>

                    <div className="flex items-center gap-1">
                        <button
                            onClick={() => handlePageChange(page - 1)}
                            disabled={page === 1}
                            className="px-3 py-1 rounded-md text-sm disabled:opacity-40 cursor-pointer"
                            style={{
                                color: theme.palette.text.primary,
                                backgroundColor: theme.palette.action.hover,
                            }}
                        >
                            Anterior
                        </button>
                        <span className="px-4 py-1 text-sm font-medium">
                            {page} / {totalPages}
                        </span>
                        <button
                            onClick={() => handlePageChange(page + 1)}
                            disabled={page === totalPages}
                            className="px-3 py-1 rounded-md text-sm disabled:opacity-40 cursor-pointer"
                            style={{
                                color: theme.palette.text.primary,
                                backgroundColor: theme.palette.action.hover,
                            }}
                        >
                            Siguiente
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DataTable;

import { Check, X } from "lucide-react";
import type { ReactNode } from "react";
import type { Meta } from "../../features/Terminales/interfaces/Terminal.interface";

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
    return (
        <tr className="border-b border-slate-200 dark:border-slate-700">
            {Array.from({ length: columns }).map((_, index) => (
                <td key={index} className="p-4">
                    <div
                        className="h-5 rounded animate-pulse"
                        style={{ width: `${60 + (index % 3) * 15}%` }}
                    />
                </td>
            ))}
        </tr>
    );
};

const DataTable = ({
    isLoading,
    labelLoading: _labelLoading,
    headerLabel,
    data,
    meta,
    page = 1,
    limit = 10,
    onPageChange,
    onLimitChange,
}: DataTableProps) => {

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
        <div aria-busy={isLoading} aria-label={isLoading ? _labelLoading : undefined} className="overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
            <div className="overflow-x-auto">
                <table className="w-full" aria-label="Tabla de datos">
                    <thead>
                        <tr className="bg-slate-100 dark:bg-slate-800">
                            {headerLabel.map((item, idx) => (
                                <th key={idx} className="text-left p-4 font-semibold">
                                    {item.label}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {isLoading ? (
                            // Mostrar skeleton rows
                            Array.from({ length: skeletonRows }).map((_, index) => (
                                <SkeletonRow key={index} columns={headerLabel.length} />
                            ))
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
                                    className="border-b border-slate-200 dark:border-slate-700"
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
                    className="select-none flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 dark:border-slate-700"
                >
                    <div className="flex items-center gap-4 text-sm">
                        <span className="text-slate-600 dark:text-slate-300">
                            Mostrando {(page - 1) * limit + 1} -{" "}
                            {Math.min(page * limit, meta.total)} de {meta.total}
                        </span>
                        <select
                            value={limit}
                            onChange={handleLimitChange}
                            className="rounded-md border px-2 py-1 text-sm  cursor-pointer"

                        >
                            <option value={5}>5</option>
                            <option value={10}>10</option>
                            <option value={25}>25</option>
                            <option value={50}>50</option>
                        </select>
                    </div>

                    <div className="flex items-center gap-1">
                        <button
                            onClick={() => handlePageChange(page - 1)}
                            disabled={page === 1}
                            className="rounded-md bg-slate-100 px-3 py-1 text-sm disabled:opacity-40 dark:bg-slate-800"
                        >
                            Anterior
                        </button>
                        <span className="px-4 py-1 text-sm font-medium">
                            {page} / {totalPages}
                        </span>
                        <button
                            onClick={() => handlePageChange(page + 1)}
                            disabled={page === totalPages}
                            className="rounded-md bg-slate-100 px-3 py-1 text-sm disabled:opacity-40 dark:bg-slate-800"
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
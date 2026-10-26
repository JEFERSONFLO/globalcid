import { useId } from 'react';
import { Download, LayoutGrid, Search, Table2 } from 'lucide-react';
import type { StatusBus } from '../types/Bus.type';

interface Option {
    label: string;
    value: string;
}

interface UserFiltersPanelProps<
    TStatus extends string | null = string | null,
    TRole extends string | null = string | null
> {
    searchText: string;
    setSearchText: (value: string) => void;
    roleFilter: TRole;
    setRoleFilter: (value: TRole) => void;
    statusFilter: TStatus;
    setStatusFilter: (value: TStatus) => void;
    viewMode?: 'table' | 'card';
    setViewMode?: (mode: 'table' | 'card') => void;
    handleExportData?: () => void;
    selectedItems?: any[];
    handleBulkDelete?: () => void;
    handleBulkStatusChange?: (status: StatusBus) => void;
    roleOptions?: Option[];
    statusOptions?: Option[];
    showExport?: boolean;
    showViewToggle?: boolean;
    showBulkActions?: boolean;
}

export function BusesFiltersPanel<
    TStatus extends string | null = string | null,
    TRole extends string | null = string | null
>({
    searchText,
    setSearchText,
    roleFilter,
    setRoleFilter,
    statusFilter,
    setStatusFilter,
    viewMode,
    setViewMode,
    handleExportData,
    roleOptions = [],
    statusOptions = [],
    showExport = true,
    showViewToggle = true,

}: UserFiltersPanelProps<TStatus, TRole>) {
    const searchId = useId();
    const roleId = useId();
    const statusId = useId();

    const fieldClass =
        'h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100';

    return (
        <section className="mb-6 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="flex flex-wrap items-end gap-4">
                <div className="min-w-[250px] flex-1 sm:flex-none">
                    <label htmlFor={searchId} className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
                        Buscar
                    </label>
                    <div className="relative">
                        <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                        <input
                            id={searchId}
                            type="search"
                            value={searchText}
                            onChange={(event) => setSearchText(event.target.value)}
                            placeholder="Buscar"
                            className={`${fieldClass} pl-9`}
                        />
                    </div>
                </div>

                {roleOptions.length > 0 && (
                    <div className="min-w-[120px]">
                        <label htmlFor={roleId} className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
                            Rol
                        </label>
                        <select
                            id={roleId}
                            value={roleFilter ?? ''}
                            onChange={(event) => setRoleFilter((event.target.value || null) as TRole)}
                            className={fieldClass}
                        >
                            <option value="">Todos</option>
                            {roleOptions.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                </option>
                            ))}
                        </select>
                    </div>
                )}

                {statusOptions.length > 0 && (
                    <div className="min-w-[120px]">
                        <label htmlFor={statusId} className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
                            Estado
                        </label>
                        <select
                            id={statusId}
                            value={statusFilter ?? ''}
                            onChange={(event) => setStatusFilter((event.target.value || null) as TStatus)}
                            className={fieldClass}
                        >
                            <option value="">Todos</option>
                            {statusOptions.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                </option>
                            ))}
                        </select>
                    </div>
                )}

                {showViewToggle && viewMode && setViewMode && (
                    <div role="group" aria-label="Modo de vista" className="flex h-10 overflow-hidden rounded-lg border border-slate-300 dark:border-slate-600">
                        <button
                            type="button"
                            aria-label="Vista tabla"
                            aria-pressed={viewMode === 'table'}
                            onClick={() => setViewMode('table')}
                            className={`flex w-10 items-center justify-center transition-colors ${viewMode === 'table' ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-700'}`}
                        >
                            <Table2 aria-hidden="true" className="h-4 w-4" />
                        </button>
                        <button
                            type="button"
                            aria-label="Vista tarjeta"
                            aria-pressed={viewMode === 'card'}
                            onClick={() => setViewMode('card')}
                            className={`flex w-10 items-center justify-center border-l border-slate-300 transition-colors dark:border-slate-600 ${viewMode === 'card' ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-700'}`}
                        >
                            <LayoutGrid aria-hidden="true" className="h-4 w-4" />
                        </button>
                    </div>
                )}

                <div className="min-w-0 flex-1" />

                {showExport && handleExportData && (
                    <button
                        type="button"
                        title="Exportar datos"
                        aria-label="Exportar datos"
                        onClick={handleExportData}
                        className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                        <Download aria-hidden="true" className="h-5 w-5" />
                    </button>
                )}
            </div>
        </section>
    );
};

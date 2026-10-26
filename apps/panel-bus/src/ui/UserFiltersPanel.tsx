import { Check, LayoutGrid, List, Search, Trash2, Download, X } from 'lucide-react';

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
    selectedItems?: unknown[];
    handleBulkDelete?: () => void;
    handleBulkStatusChange?: (status: string) => void;
    roleOptions?: Option[];
    statusOptions?: Option[];
    showExport?: boolean;
    showViewToggle?: boolean;
    showBulkActions?: boolean;
}

const controlClass = 'h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100';
const actionClass = 'inline-flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-medium hover:bg-slate-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500 dark:hover:bg-slate-700';

export function UserFiltersPanel<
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
    selectedItems = [],
    handleBulkDelete,
    handleBulkStatusChange,
    roleOptions = [],
    statusOptions = [],
    showExport = true,
    showViewToggle = true,
    showBulkActions = true,
}: UserFiltersPanelProps<TStatus, TRole>) {
    return (
        <section aria-label="Filtros de usuarios" className="mb-6 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <div className="flex flex-wrap items-end gap-3">
                <label className="flex min-w-[250px] flex-1 flex-col gap-1 text-sm font-medium text-slate-700 dark:text-slate-200">
                    Buscar
                    <span className="relative">
                        <Search size={17} aria-hidden="true" className="pointer-events-none absolute left-3 top-3 text-slate-500" />
                        <input type="search" value={searchText} onChange={(event) => setSearchText(event.target.value)} className={`${controlClass} w-full pl-9`} />
                    </span>
                </label>
                {roleOptions.length > 0 && (
                    <label className="flex min-w-[140px] flex-col gap-1 text-sm font-medium text-slate-700 dark:text-slate-200">
                        Rol
                        <select className={controlClass} value={roleFilter ?? ''} onChange={(event) => setRoleFilter((event.target.value || null) as TRole)}>
                            <option value="">Todos</option>
                            {roleOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                        </select>
                    </label>
                )}
                {statusOptions.length > 0 && (
                    <label className="flex min-w-[140px] flex-col gap-1 text-sm font-medium text-slate-700 dark:text-slate-200">
                        Estado
                        <select className={controlClass} value={statusFilter ?? ''} onChange={(event) => setStatusFilter((event.target.value || null) as TStatus)}>
                            <option value="">Todos</option>
                            {statusOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                        </select>
                    </label>
                )}
                {showViewToggle && viewMode && setViewMode && (
                    <div role="group" aria-label="Modo de visualización" className="flex overflow-hidden rounded-lg border border-slate-300 dark:border-slate-600">
                        <button type="button" aria-label="Vista tabla" aria-pressed={viewMode === 'table'} onClick={() => setViewMode('table')} className={`${actionClass} rounded-none ${viewMode === 'table' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100' : ''}`}><List size={18} /></button>
                        <button type="button" aria-label="Vista tarjeta" aria-pressed={viewMode === 'card'} onClick={() => setViewMode('card')} className={`${actionClass} rounded-none ${viewMode === 'card' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100' : ''}`}><LayoutGrid size={18} /></button>
                    </div>
                )}
                {showExport && handleExportData && (
                    <button type="button" title="Exportar datos" aria-label="Exportar datos" onClick={handleExportData} className={actionClass}><Download size={18} /> Exportar</button>
                )}
            </div>
            {showBulkActions && selectedItems.length > 0 && (
                <div className="mt-4 flex flex-wrap items-center gap-2 rounded-lg bg-slate-100 p-3 text-slate-800 dark:bg-slate-800 dark:text-slate-100">
                    <span className="mr-2 text-sm font-semibold">{selectedItems.length} seleccionados</span>
                    {handleBulkDelete && <button type="button" onClick={handleBulkDelete} className={actionClass}><Trash2 size={16} /> Eliminar</button>}
                    {handleBulkStatusChange && <>
                        <button type="button" onClick={() => handleBulkStatusChange('active')} className={actionClass}><Check size={16} /> Activar</button>
                        <button type="button" onClick={() => handleBulkStatusChange('inactive')} className={actionClass}><X size={16} /> Desactivar</button>
                    </>}
                </div>
            )}
        </section>
    );
}

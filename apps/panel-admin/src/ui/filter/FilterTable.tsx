import { useTheme } from "@mui/material";
import { Search, Download } from "lucide-react";
import type { ReactNode } from "react";

export interface FilterOption<T = any> {
  label: string;
  value: T;
}

export interface SelectFilterConfig<T = any> {
  key: string; // identificador único del filtro
  label: string; // label visible (ej: "Rol", "Estado", "Categoría")
  value: T | null;
  onChange: (value: T | null) => void;
  options: FilterOption<T>[];
  minWidth?: number;
}

export interface ViewOption {
  value: string;
  icon: ReactNode;
  label: string; // para aria-label / tooltip
}

export interface BulkAction {
  key: string;
  label: string;
  icon?: ReactNode;
  onClick: () => void;
  color?: "primary" | "error" | "success" | "warning" | "info";
}

interface FilterPanelProps {
  // búsqueda
  searchText?: string;
  setSearchText?: (value: string) => void;
  searchLabel?: string;
  showSearch?: boolean;

  // filtros tipo select, totalmente genéricos
  filters?: SelectFilterConfig[];

  // toggle de vista (tabla/tarjeta, lista/grid, etc)
  viewMode?: string;
  setViewMode?: (mode: string) => void;
  viewOptions?: ViewOption[];

  // exportar
  handleExportData?: () => void;
  showExport?: boolean;

  // acciones masivas, genéricas
  selectedItems?: any[];
  bulkActions?: BulkAction[];

  // slot libre para meter lo que sea extra a la derecha
  extraActions?: ReactNode;
}

const colorToPaletteKey: Record<
  NonNullable<BulkAction["color"]>,
  "primary" | "error" | "success" | "warning" | "info"
> = {
  primary: "primary",
  error: "error",
  success: "success",
  warning: "warning",
  info: "info",
};

export function FilterPanel({
  searchText,
  setSearchText,
  searchLabel = "Buscar",
  showSearch = true,

  filters = [],

  viewMode,
  setViewMode,
  viewOptions = [],

  handleExportData,
  showExport = true,

  selectedItems = [],
  bulkActions = [],

  extraActions,
}: FilterPanelProps) {
  const theme = useTheme();

  return (
    <div
      className="rounded-xl p-6"
      style={{
        backgroundColor: theme.palette.background.paper,
     /*    border: `1px solid ${theme.palette.divider}`, */
      }}
    >
      <div className="flex flex-col md:flex-row gap-4 items-center">

        {showSearch && setSearchText && (
          <div className="flex-1 relative">
            <Search
              size={16}
              className="absolute left-3 top-1/2 transform -translate-y-1/2"
              style={{ color: theme.palette.text.secondary }}
            />
            <input
              type="search"
              placeholder={searchLabel}
              value={searchText ?? ""}
              onChange={(e) => setSearchText(e.target.value)}
              className="w-full  pl-10 pr-4 py-2 rounded-lg text-sm outline-none"
              style={{
                backgroundColor: theme.palette.background.default,
                color: theme.palette.text.primary,
                border: `1px solid ${theme.palette.divider}`,
              }}
            />
          </div>
        )}
        <div className="flex gap-4">
          {filters.map((filter) => (
            <select
              key={filter.key}
              value={
                filter.value === null || filter.value === undefined
                  ? ""
                  : String(filter.value)
              }
              onChange={(e) => {
                const raw = e.target.value;
                if (raw === "") {
                  filter.onChange(null);
                  return;
                }
                const matched = filter.options.find(
                  (opt) => String(opt.value) === raw,
                );
                filter.onChange(matched ? matched.value : (raw as any));
              }}

              className="rounded-lg px-3 py-2 text-sm outline-none"
              style={{
                backgroundColor: theme.palette.background.default,
                color: theme.palette.text.primary,
                border: `1px solid ${theme.palette.divider}`,
              }}
            >
              <option value="">{filter.label}: Todos</option>
              {filter.options.map((opt) => (
                <option key={String(opt.value)} value={String(opt.value)}>
                  {opt.label}
                </option>
              ))}
            </select>
          ))}
        </div>


        {viewMode && setViewMode && viewOptions.length > 0 && (
          <div
            className="flex rounded-lg overflow-hidden"
            style={{ border: `1px solid ${theme.palette.divider}` }}
          >
            {viewOptions.map((view) => {
              const isActive = view.value === viewMode;
              return (
                <button
                  key={view.value}
                  type="button"
                  aria-label={view.label}
                  title={view.label}
                  onClick={() => setViewMode(view.value)}
                  className="p-2 flex items-center justify-center"
                  style={{
                    backgroundColor: isActive
                      ? theme.palette.primary.main + "20"
                      : "transparent",
                    color: isActive
                      ? theme.palette.primary.main
                      : theme.palette.text.secondary,
                  }}
                >
                  {view.icon}
                </button>
              );
            })}
          </div>
        )}

        <div className="flex-grow" />

        {extraActions}

        {showExport && handleExportData && (
          <button
            type="button"
            title="Exportar datos"
            onClick={handleExportData}
            className="p-2 rounded-lg hover:opacity-80"
            style={{
              backgroundColor: theme.palette.action.hover,
              color: theme.palette.text.secondary,
            }}
          >
            <Download size={16} />
          </button>
        )}
      </div>

      {bulkActions.length > 0 && selectedItems.length > 0 && (
        <div
          className="flex items-center gap-2 mt-3 p-2 rounded-lg"
          style={{ backgroundColor: theme.palette.action.selected }}
        >
          <span
            className="text-sm font-medium mr-2"
            style={{ color: theme.palette.text.primary }}
          >
            {selectedItems.length} seleccionados
          </span>
          {bulkActions.map((action) => {
            const paletteKey = colorToPaletteKey[action.color ?? "primary"];
            const mainColor = theme.palette[paletteKey].main;
            return (
              <button
                key={action.key}
                type="button"
                onClick={action.onClick}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium hover:opacity-80"
                style={{
                  backgroundColor: mainColor + "20",
                  color: mainColor,
                }}
              >
                {action.icon}
                {action.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

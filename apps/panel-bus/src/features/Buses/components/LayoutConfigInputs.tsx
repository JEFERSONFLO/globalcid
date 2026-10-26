import type { VehicleFormData, VehicleLayout } from "../types/Route.type";

interface Props {
  layoutData: VehicleLayout;
  vehicleData: VehicleFormData;
  handleChange: (
    field: "rows" | "columnsLeft" | "columnsRight" | "showRearSeats"
  ) => (event: any) => void;
}

const numberInputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100";

export const LayoutConfigInputs: React.FC<Props> = ({
  layoutData,
  vehicleData,
  handleChange,
}) => {
  return (
    <section className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <h3 className="mb-4 text-lg font-semibold text-slate-900 dark:text-slate-100">
        Configuración de Asientos - Piso Actual
      </h3>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <label className="block space-y-1.5">
          <span className="block text-sm font-medium text-slate-700 dark:text-slate-200">Filas</span>
          <input
            className={numberInputClass}
            type="number"
            min={1}
            value={layoutData.rows}
            onChange={handleChange("rows")}
          />
          <span className="block text-xs text-slate-500 dark:text-slate-400">
            Número de filas de asientos
          </span>
        </label>

        <label className="block space-y-1.5">
          <span className="block text-sm font-medium text-slate-700 dark:text-slate-200">Columnas Izquierda</span>
          <input
            className={numberInputClass}
            type="number"
            min={1}
            max={5}
            value={layoutData.columns.left}
            onChange={handleChange("columnsLeft")}
          />
          <span className="block text-xs text-slate-500 dark:text-slate-400">
            Asientos en columna izquierda
          </span>
        </label>

        <label className="block space-y-1.5">
          <span className="block text-sm font-medium text-slate-700 dark:text-slate-200">Columnas Derecha</span>
          <input
            className={numberInputClass}
            type="number"
            min={1}
            max={5}
            value={layoutData.columns.right}
            onChange={handleChange("columnsRight")}
          />
          <span className="block text-xs text-slate-500 dark:text-slate-400">
            Asientos en columna derecha
          </span>
        </label>

        <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700 dark:bg-slate-800 dark:text-slate-200">
          <strong>Total Pisos:</strong> {vehicleData.floors}
        </p>

        <div className="space-y-2 sm:col-span-2">
          <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
            <input
              type="checkbox"
              checked={layoutData.showRearSeats}
              onChange={handleChange("showRearSeats")}
              className="h-4 w-4 rounded border-slate-300 text-blue-600 accent-blue-600 focus:ring-2 focus:ring-blue-500/20"
            />
            Incluir asientos traseros
          </label>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Cuando está activado, se mostrarán hasta 2 asientos adicionales en
            la parte trasera del vehículo.
          </p>
        </div>
      </div>
    </section>
  );
};

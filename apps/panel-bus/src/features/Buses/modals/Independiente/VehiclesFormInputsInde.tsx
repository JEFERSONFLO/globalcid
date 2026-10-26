import {
  Armchair,
  CarFront,
  Hash,
  PackageCheck,
  RectangleHorizontal,
  Ruler,
  Scale,
} from "lucide-react";
import type { ChangeEvent, InputHTMLAttributes, ReactNode } from "react";
import type { RoutesResponse, VehicleFormData } from "../../types/Route.type";
import type { LegacyVehicleFormData } from "../../types/LegacyVehicle.type";

interface Props {
  formData: LegacyVehicleFormData;
  setFormData: React.Dispatch<React.SetStateAction<LegacyVehicleFormData>>;
  errors: Partial<Record<keyof VehicleFormData, string>>;
  handleChange: (
    field: keyof VehicleFormData
  ) => (event: React.ChangeEvent<HTMLInputElement>) => void;
  routes: RoutesResponse[];
  setLayoutModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  updateSeatsForFloor: (floor: number, seats: number) => void;
}

const VEHICLE_SEATS_CONFIG = {
  auto: { min: 4, max: 5, default: 5 },
  "station-wagon": { min: 5, max: 7, default: 7 },
  suv: { min: 5, max: 7, default: 7 },
  minivan: { min: 7, max: 8, default: 8 },
  van: { min: 8, max: 15, default: 15 },
  camioneta: { min: 5, max: 7, default: 7 },
  microbus: { min: 16, max: 25, default: 25 },
};

const fieldClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:bg-slate-100";

interface InputFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
  icon?: ReactNode;
  suffix?: string;
}

function InputField({
  label,
  error,
  hint,
  icon,
  suffix,
  className = "",
  id,
  ...inputProps
}: InputFieldProps) {
  const fieldId = id ?? `vehicle-${label.toLowerCase().replace(/\s+/g, "-")}`;
  return (
    <div className="min-w-0 space-y-1.5">
      <label htmlFor={fieldId} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">
            {icon}
          </span>
        )}
        <input
          {...inputProps}
          id={fieldId}
          className={`${fieldClass} ${icon ? "pl-10" : ""} ${suffix ? "pr-12" : ""} ${error ? "border-red-500" : ""} ${className}`}
          aria-invalid={Boolean(error)}
        />
        {suffix && (
          <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-slate-500">
            {suffix}
          </span>
        )}
      </div>
      {(error || hint) && (
        <p className={`text-xs ${error ? "text-red-600" : "text-slate-500"}`}>
          {error || hint}
        </p>
      )}
    </div>
  );
}

interface SelectFieldProps {
  label: string;
  value: string;
  onChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  error?: string;
  children: ReactNode;
  icon?: ReactNode;
}

function SelectField({ label, value, onChange, error, icon, children }: SelectFieldProps) {
  const fieldId = `vehicle-${label.toLowerCase().replace(/\s+/g, "-")}`;
  return (
    <div className="min-w-0 space-y-1.5">
      <label htmlFor={fieldId} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">
            {icon}
          </span>
        )}
        <select
          id={fieldId}
          value={value}
          onChange={onChange}
          aria-invalid={Boolean(error)}
          className={`${fieldClass} ${icon ? "pl-10" : ""} ${error ? "border-red-500" : ""}`}
        >
          {children}
        </select>
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

export const VehiclesFormInputsInde: React.FC<Props> = ({
  formData,
  setFormData,
  errors,
  handleChange,
  routes = [],
  setLayoutModalOpen,
  updateSeatsForFloor,
}) => {
  // El manejador existente recibe el evento de TextField como evento de input;
  // el select nativo conserva target.value con el mismo significado.
  const selectChange = (field: keyof VehicleFormData) =>
    (event: ChangeEvent<HTMLSelectElement>) =>
      handleChange(field)(event as unknown as ChangeEvent<HTMLInputElement>);

  const handleVehicleTypeChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const vehicleType = event.target.value as keyof typeof VEHICLE_SEATS_CONFIG;
    handleChange("vehicleType")(
      event as unknown as ChangeEvent<HTMLInputElement>
    );

    if (vehicleType && VEHICLE_SEATS_CONFIG[vehicleType]) {
      const seatsConfig = VEHICLE_SEATS_CONFIG[vehicleType];
      updateSeatsForFloor(1, seatsConfig.default);
      if (vehicleType === "microbus" && formData.floors === 1) {
        setFormData((prev) => ({ ...prev, floors: 1 }));
      }
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-slate-50 p-4 shadow-sm sm:p-6">
        <h3 className="mb-5 flex items-center gap-2 text-lg font-semibold text-slate-900">
          <CarFront className="h-5 w-5 text-blue-600" aria-hidden="true" />
          Información Básica del Vehículo
        </h3>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <SelectField
            label="Tipo de Vehículo"
            value={formData.vehicleType}
            onChange={handleVehicleTypeChange}
            error={errors.vehicleType}
            icon={<CarFront className="h-4 w-4" aria-hidden="true" />}
          >
            <option value="">Seleccione un tipo</option>
            <option value="auto">Automóvil (4-5 asientos)</option>
            <option value="station-wagon">Station Wagon (5-7 asientos)</option>
            <option value="suv">SUV (5-7 asientos)</option>
            <option value="minivan">Minivan (7-8 asientos)</option>
            <option value="van">Van (8-15 asientos)</option>
            <option value="camioneta">Camioneta (5-7 asientos)</option>
            <option value="microbus">Microbús (16-25 asientos)</option>
          </SelectField>
          <InputField
            label="Marca"
            value={formData.brand}
            onChange={handleChange("brand")}
            error={errors.brand}
            placeholder="Ej: Toyota"
            icon={<CarFront className="h-4 w-4" aria-hidden="true" />}
          />
          <InputField
            label="Modelo"
            value={formData.model}
            onChange={handleChange("model")}
            error={errors.model}
            placeholder="Ej: Corolla 2023"
          />
          <InputField
            label="Placa"
            value={formData.plate}
            onChange={handleChange("plate")}
            error={errors.plate}
            placeholder="Ej: ABC-123"
            icon={<Hash className="h-4 w-4" aria-hidden="true" />}
          />
          <SelectField
            label="Ruta Asignada"
            value={formData.routeId}
            onChange={selectChange("routeId")}
            error={errors.routeId}
          >
            <option value="">Seleccione una ruta</option>
            {routes.map((route) => (
              <option key={route.id} value={route.id}>
                {route.name}
              </option>
            ))}
          </SelectField>
          <SelectField
            label="Tipo de Servicio"
            value={formData.type}
            onChange={selectChange("type")}
            error={errors.type}
          >
            <option value="">Seleccione un tipo</option>
            <option value="standard">Económico</option>
            <option value="premium">Premium</option>
            <option value="vip">VIP</option>
          </SelectField>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-slate-50 p-4 shadow-sm sm:p-6">
        <h3 className="mb-5 flex items-center gap-2 text-lg font-semibold text-slate-900">
          <Armchair className="h-5 w-5 text-blue-600" aria-hidden="true" />
          Capacidad y Configuración
        </h3>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <InputField
            label="Número de Pisos"
            type="number"
            min={1}
            max={2}
            value={formData.floors}
            onChange={handleChange("floors")}
            error={errors.floors}
            icon={<Hash className="h-4 w-4" aria-hidden="true" />}
          />
          {formData.seatsDistribution.map((floor) => (
            <InputField
              key={floor.floor}
              label={`Asientos Piso ${floor.floor}`}
              type="number"
              min={1}
              max={
                VEHICLE_SEATS_CONFIG[
                  formData.vehicleType as keyof typeof VEHICLE_SEATS_CONFIG
                ]?.max || 50
              }
              value={floor.seats}
              onChange={(event) =>
                updateSeatsForFloor(floor.floor, Number(event.target.value))
              }
              hint={
                formData.vehicleType &&
                VEHICLE_SEATS_CONFIG[
                  formData.vehicleType as keyof typeof VEHICLE_SEATS_CONFIG
                ]
                  ? `Rango recomendado: ${VEHICLE_SEATS_CONFIG[formData.vehicleType as keyof typeof VEHICLE_SEATS_CONFIG].min}-${VEHICLE_SEATS_CONFIG[formData.vehicleType as keyof typeof VEHICLE_SEATS_CONFIG].max} asientos`
                  : "Seleccione un tipo de vehículo"
              }
              icon={<Armchair className="h-4 w-4" aria-hidden="true" />}
            />
          ))}
          <InputField
            label="Total de Asientos"
            type="number"
            value={formData.seatsTotal}
            readOnly
            icon={<Armchair className="h-4 w-4" aria-hidden="true" />}
          />
          <div className="flex items-end">
            <button
              type="button"
              onClick={() => setLayoutModalOpen(true)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-blue-600 bg-white px-4 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <RectangleHorizontal className="h-4 w-4" aria-hidden="true" />
              Configuración de Asientos
            </button>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-slate-50 p-4 shadow-sm sm:p-6">
        <h3 className="mb-5 flex items-center gap-2 text-lg font-semibold text-slate-900">
          <PackageCheck className="h-5 w-5 text-blue-600" aria-hidden="true" />
          Configuración de Carga o Paquetes
        </h3>
        <label className={`flex items-center gap-3 text-sm text-slate-700 ${formData.allowPackages ? "mb-5" : ""}`}>
          <input
            type="checkbox"
            checked={formData.allowPackages}
            onChange={handleChange("allowPackages")}
            className="h-4 w-4 rounded border-slate-300 text-blue-600 accent-blue-600"
          />
          Permitir transporte de equipaje o paquetes
        </label>
        {formData.allowPackages && (
          <div className="grid gap-5 sm:grid-cols-2">
            <InputField
              label="Peso Máximo"
              type="number"
              min={0}
              step={0.1}
              value={formData.maxWeight}
              onChange={handleChange("maxWeight")}
              error={errors.maxWeight}
              suffix="kg"
              icon={<Scale className="h-4 w-4" aria-hidden="true" />}
            />
            <InputField
              label="Tamaño Máximo"
              value={formData.maxSize}
              onChange={handleChange("maxSize")}
              error={errors.maxSize}
              hint="Formato: Largo x Ancho x Alto (Ej: 1.2m x 1.5m x 1m)"
              placeholder="1.2m x 1.5m x 1m"
              icon={<Ruler className="h-4 w-4" aria-hidden="true" />}
            />
          </div>
        )}
      </section>
    </div>
  );
};

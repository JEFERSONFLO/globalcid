import {
  Business as BusinessIcon,
  Category as CategoryIcon,
  ConfirmationNumber as ConfirmationNumberIcon,
  DirectionsBus as DirectionsBusIcon,
  DirectionsCar as DirectionsCarIcon,
  EventSeat as EventSeatIcon,
  Layers as LayersIcon,
  LocalShipping as LocalShippingIcon,
  Route as RouteIcon,
  Scale as ScaleIcon,
  Straighten as StraightenIcon,
} from "@mui/icons-material";
import { Checkbox, useTheme } from "@mui/material";
import type { RoutesResponse, VehicleFormData } from "../types/Route.type";
import { useMemo, memo } from "react";

/** Solo los campos escalares pueden representarse como el valor de un input. */
type ScalarVehicleField = {
  [K in keyof VehicleFormData]: VehicleFormData[K] extends string | number
    ? K
    : never;
}[keyof VehicleFormData];

interface Props {
  formData: VehicleFormData;
  errors: Partial<Record<keyof VehicleFormData, string>>;
  handleChange: (
    field: keyof VehicleFormData,
  ) => (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => void;
  routes: RoutesResponse[];
}

const VehicleFormInputsComponent: React.FC<Props> = ({
  formData,
  errors,
  handleChange,
  routes = [],
}) => {
  const theme = useTheme();

  // Memoizar valores para evitar recálculos
  const inputStyles = useMemo(
    () => ({
      base: {
        backgroundColor: theme.palette.background.paper,
        borderColor: theme.palette.mode === "dark"
          ? "rgba(255, 255, 255, 0.12)"
          : "rgba(0, 0, 0, 0.23)",
        color: theme.palette.text.primary,
      },
      error: {
        borderColor: theme.palette.error.main,
        color: theme.palette.error.main,
      },
      success: {
        borderColor: theme.palette.success.main,
        color: theme.palette.success.main,
      },
      label: {
        color: theme.palette.text.secondary,
      },
      sectionTitle: {
        color: theme.palette.text.primary,
      },
      checkboxBg: {
        backgroundColor: theme.palette.action.hover,
      },
      helperText: {
        color: theme.palette.text.secondary,
      },
      icon: {
        default: theme.palette.text.secondary,
        error: theme.palette.error.main,
        success: theme.palette.success.main,
        primary: theme.palette.primary.main,
      }
    }),
    [theme],
  );

  // Renderizar inputs de manera optimizada
  const renderInput = (
    field: ScalarVehicleField,
    label: string,
    icon: React.ReactNode,
    type: "text" | "number" | "select" = "text",
    options?: { value: string; label: string }[],
    extraProps?: React.InputHTMLAttributes<
      HTMLInputElement | HTMLSelectElement
    >,
  ) => (
    <div className="space-y-1">
      <label
        className="text-sm font-medium"
        style={{ color: inputStyles.label.color }}
      >
        {label}
      </label>
      <div className="relative">
        <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
          {icon}
        </div>
        {type === "select" ? (
          <select
            value={String(formData[field])}
            onChange={handleChange(field)}
            className="w-full pl-10 pr-3 py-2.5 rounded-lg border focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
            style={{
              backgroundColor: inputStyles.base.backgroundColor,
              borderColor: errors[field]
                ? inputStyles.error.borderColor
                : inputStyles.base.borderColor,
              color: inputStyles.base.color,
            }}
            {...extraProps}
          >
            {options?.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        ) : (
          <input
            type={type}
            value={formData[field]}
            onChange={handleChange(field)}
            className="w-full pl-10 pr-3 py-2.5 rounded-lg border focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
            style={{
              backgroundColor: inputStyles.base.backgroundColor,
              borderColor: errors[field]
                ? inputStyles.error.borderColor
                : inputStyles.base.borderColor,
              color: inputStyles.base.color,
            }}
            {...extraProps}
          />
        )}
        {errors[field] && (
          <div
            className="text-sm mt-0.5"
            style={{ color: inputStyles.error.color }}
          >
            {errors[field]}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Información Básica */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <DirectionsBusIcon style={{ color: inputStyles.icon.primary }} />
          <h3
            className="text-lg font-semibold"
            style={{ color: inputStyles.sectionTitle.color }}
          >
            Información Básica del Vehículo
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {renderInput(
            "vehicleType",
            "Tipo de Vehículo",
            <DirectionsCarIcon
              style={{
                color: errors.vehicleType
                  ? inputStyles.icon.error
                  : inputStyles.icon.default
              }}
            />,
            "select",
            [
              { value: "", label: "Seleccione un tipo" },
              { value: "auto", label: "Automóvil" },
              { value: "suv", label: "SUV" },
              { value: "minivan", label: "Minivan" },
              { value: "van", label: "Van" },
              { value: "minibus", label: "Minibús" },
              { value: "bus", label: "Bus" },
            ],
          )}

          {renderInput(
            "brand",
            "Marca",
            <BusinessIcon
              style={{
                color: errors.brand
                  ? inputStyles.icon.error
                  : inputStyles.icon.default
              }}
            />,
            "text",
            undefined,
            { placeholder: "Ej: Mercedes-Benz" },
          )}

          {renderInput(
            "model",
            "Modelo",
            <BusinessIcon
              style={{
                color: errors.model
                  ? inputStyles.icon.error
                  : inputStyles.icon.default
              }}
            />,
            "text",
            undefined,
            { placeholder: "Ej: Tourismo 500" },
          )}

          {renderInput(
            "plate",
            "Placa",
            <ConfirmationNumberIcon
              style={{
                color: errors.plate
                  ? inputStyles.icon.error
                  : inputStyles.icon.default
              }}
            />,
            "text",
            undefined,
            { placeholder: "Ej: ABC-123" },
          )}

          {renderInput(
            "routeId",
            "Ruta Asignada",
            <RouteIcon
              style={{
                color: errors.routeId
                  ? inputStyles.icon.error
                  : inputStyles.icon.default
              }}
            />,
            "select",
            [
              { value: "", label: "Seleccione una ruta" },
              ...routes.map((route) => ({
                value: route.id,
                label: route.name,
              })),
            ],
          )}

          {renderInput(
            "type",
            "Tipo de Servicio",
            <CategoryIcon
              style={{
                color: errors.type
                  ? inputStyles.icon.error
                  : inputStyles.icon.default
              }}
            />,
            "select",
            [
              { value: "", label: "Seleccione un tipo" },
              { value: "standard", label: "Estándar" },
              { value: "premium", label: "Premium" },
              { value: "vip", label: "VIP" },
            ],
          )}
        </div>
      </div>

      {/* Capacidad y Configuración */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <EventSeatIcon style={{ color: inputStyles.icon.primary }} />
          <h3
            className="text-lg font-semibold"
            style={{ color: inputStyles.sectionTitle.color }}
          >
            Capacidad y Configuración
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {renderInput(
            "floors",
            "Pisos",
            <LayersIcon
              style={{
                color: errors.floors
                  ? inputStyles.icon.error
                  : inputStyles.icon.default
              }}
            />,
            "number",
            undefined,
            {
              min: "1",
              max: "3",
              placeholder: "Ej: 1",
            },
          )}

          {renderInput(
            "seatsTotal",
            "Total de Asientos",
            <EventSeatIcon
              style={{
                color: errors.seatsTotal
                  ? inputStyles.icon.error
                  : inputStyles.icon.default
              }}
            />,
            "number",
            undefined,
            {
              min: "1",
              placeholder: "Ej: 24",
            },
          )}

          {/* Campo para mostrar el SVG Layout ID seleccionado (solo lectura) */}
          <div className="space-y-1 md:col-span-2">
            <label
              className="text-sm font-medium"
              style={{ color: inputStyles.label.color }}
            >
              Layout de Asientos (ID)
            </label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                <EventSeatIcon
                  style={{
                    color: formData.svgLayoutId
                      ? inputStyles.icon.success
                      : inputStyles.icon.default
                  }}
                />
              </div>
              <input
                type="text"
                value={formData.svgLayoutId || "No seleccionado"}
                readOnly
                className="w-full pl-10 pr-3 py-2.5 rounded-lg border focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                style={{
                  backgroundColor: inputStyles.base.backgroundColor,
                  borderColor: formData.svgLayoutId
                    ? inputStyles.success.borderColor
                    : inputStyles.base.borderColor,
                  color: inputStyles.base.color,
                }}
              />
            </div>
            {formData.svgLayoutId && (
              <div
                className="text-xs italic mt-1"
                style={{ color: inputStyles.success.color }}
              >
                Layout seleccionado: {formData.svgLayoutId}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Configuración de Paquetes */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <LocalShippingIcon style={{ color: inputStyles.icon.primary }} />
          <h3
            className="text-lg font-semibold"
            style={{ color: inputStyles.sectionTitle.color }}
          >
            Configuración de Paquetes
          </h3>
        </div>

        <div className="space-y-4">
          <div
            className="flex items-center gap-2 p-3 rounded-lg"
            style={{ backgroundColor: theme.palette.action.hover }}
          >
            <Checkbox
              checked={formData.allowPackages}
              onChange={handleChange("allowPackages")}
              sx={{
                color: theme.palette.primary.main,
                '&.Mui-checked': {
                  color: theme.palette.primary.main,
                },
              }}
            />
            <span style={{ color: inputStyles.sectionTitle.color }}>
              Permitir transporte de paquetes
            </span>
          </div>

          {formData.allowPackages && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                {renderInput(
                  "maxWeight",
                  "Peso Máximo (kg)",
                  <ScaleIcon
                    style={{
                      color: errors.maxWeight
                        ? inputStyles.icon.error
                        : inputStyles.icon.default
                    }}
                  />,
                  "number",
                  undefined,
                  {
                    min: "0",
                    step: "0.1",
                    placeholder: "Ej: 50",
                  },
                )}

                {renderInput(
                  "maxSize",
                  "Tamaño Máximo",
                  <StraightenIcon
                    style={{
                      color: errors.maxSize
                        ? inputStyles.icon.error
                        : inputStyles.icon.default
                    }}
                  />,
                  "text",
                  undefined,
                  {
                    placeholder: "Ej: 2m x 1.5m x 1m",
                  },
                )}
              </div>
              <div
                className="text-xs italic"
                style={{ color: inputStyles.helperText.color }}
              >
                Formato: Largo x Ancho x Alto
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

// Usar memo para evitar re-renders innecesarios
export const VehicleFormInputs = memo(VehicleFormInputsComponent);
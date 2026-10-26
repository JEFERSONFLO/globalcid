import { useTheme } from "@mui/material";
import { isAxiosError } from "axios";
import { useEffect, useState } from "react";
import { VehicleFormInputs } from "../components/VehiclesFormInputs";
import { useCreateBus } from "../hook/useBuses";
import type {
  RoutesResponse,
  SeatAssignment,
  VehicleFormData,
} from "../types/Route.type";
import { LayoutConfigModal } from "./LayoutConfigModal";
import Header from "./components/Header";

interface AddVehicleModalProps {
  open: boolean;
  onClose: () => void;
  routes: RoutesResponse[];
  initialData?: VehicleFormData | null;
}

export const AddVehicleModal: React.FC<AddVehicleModalProps> = ({
  open,
  onClose,
  routes,
  initialData,
}) => {
  const theme = useTheme();
  const { mutate: createBus, isPending: isCreating } = useCreateBus();

  const [formData, setFormData] = useState<VehicleFormData>({
    brand: "",
    model: "",
    plate: "",
    floors: 1,
    seatsTotal: 0,
    routeId: "",
    allowPackages: false,
    maxWeight: 0,
    maxSize: "",
    type: "",
    vehicleType: "",
    svgLayoutId: "",
    seatAssignments: [],
  });

  const [errors, setErrors] = useState<
    Partial<Record<keyof VehicleFormData, string>>
  >({});
  const [layoutModalOpen, setLayoutModalOpen] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [selectedLayoutInfo, setSelectedLayoutInfo] = useState<{
    layoutId: string;
    seatAssignments: SeatAssignment[];
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    setSubmitError(null);

    if (initialData) {
      setFormData(initialData);
    } else {
      setFormData({
        brand: "",
        model: "",
        plate: "",
        floors: 1,
        seatsTotal: 0,
        routeId: "",
        allowPackages: false,
        maxWeight: 0,
        maxSize: "",
        type: "",
        vehicleType: "",
        svgLayoutId: "",
        seatAssignments: [],
      });
    }
    setSelectedLayoutInfo(null);
  }, [initialData, open]);

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof VehicleFormData, string>> = {};
    if (!formData.brand.trim()) newErrors.brand = "Marca es requerida";
    if (!formData.model.trim()) newErrors.model = "Modelo es requerido";
    if (!formData.plate.trim()) newErrors.plate = "Placa es requerida";
    if (formData.floors < 1) newErrors.floors = "Debe tener al menos 1 piso";
    if (formData.seatsTotal < 1)
      newErrors.seatsTotal = "Debe tener al menos 1 asiento";
    if (!formData.routeId) newErrors.routeId = "Ruta es requerida";
    if (formData.allowPackages && formData.maxWeight <= 0)
      newErrors.maxWeight = "Peso máximo debe ser mayor a 0";
    if (formData.allowPackages && !formData.maxSize.trim())
      newErrors.maxSize = "Tamaño máximo es requerido para paquetes";
    if (!formData.svgLayoutId)
      newErrors.svgLayoutId = "Debe seleccionar un layout";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveVehicle = (vehicleData: VehicleFormData) => {
    setSubmitError(null);
    console.log(
      "Datos del vehículo a guardar:",
      JSON.stringify(vehicleData, null, 2),
    );

    createBus(vehicleData, {
      onSuccess: () => {
        console.log("Vehículo creado correctamente");
        onClose();
      },
      onError: (error: unknown) => {
        const apiMessage = isAxiosError<{ message?: string | string[] }>(error)
          ? error.response?.data?.message
          : undefined;
        const message = Array.isArray(apiMessage)
          ? apiMessage.join(". ")
          : apiMessage;
        setSubmitError(message || (error instanceof Error
          ? error.message
          : "No se pudo crear el vehículo."));
        console.error("Error al crear el vehículo:", error);
      },
    });
  };

  const handleSubmit = () => {
    if (validateForm()) {
      handleSaveVehicle(formData);
    }
  };

  const handleChange =
    (field: keyof VehicleFormData) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      const value =
        event.target.type === "checkbox"
          ? (event.target as HTMLInputElement).checked
          : event.target.value;

      if (
        field === "floors" ||
        field === "seatsTotal" ||
        field === "maxWeight"
      ) {
        setFormData((prev) => ({
          ...prev,
          [field]: Number(value) || 0,
        }));
      } else {
        setFormData((prev) => ({
          ...prev,
          [field]: value,
        }));
      }

      if (errors[field]) {
        setErrors((prev) => ({ ...prev, [field]: undefined }));
      }
      setSubmitError(null);
    };

  const handleClose = () => {
    setErrors({});
    setSubmitError(null);
    setSelectedLayoutInfo(null);
    onClose();
  };

  const handleLayoutSave = (
    layoutId: string,
    seatAssignments: SeatAssignment[],
  ) => {
    setSelectedLayoutInfo({
      layoutId,
      seatAssignments,
    });

    setFormData((prev) => ({
      ...prev,
      svgLayoutId: layoutId,
      seatAssignments: seatAssignments,
    }));

    setLayoutModalOpen(false);

    console.log(`Layout seleccionado: ${layoutId}`);
    console.log(`Asientos asignados: ${seatAssignments.length}`);
    seatAssignments.forEach((assignment) => {
      console.log(`Asiento ${assignment.seatSvgId}: ${assignment.name}`);
    });
  };

  if (!open) return null;

  // Estilos memoizados para el tema
  const styles = {
    overlay: {
      backgroundColor: theme.palette.mode === 'dark' 
        ? 'rgba(0, 0, 0, 0.7)' 
        : 'rgba(0, 0, 0, 0.5)',
    },
    modal: {
      backgroundColor: theme.palette.background.paper,
      color: theme.palette.text.primary,
      boxShadow: theme.shadows[20],
    },
    footer: {
      borderColor: theme.palette.divider,
      backgroundColor: theme.palette.mode === 'dark'
        ? 'rgba(22, 27, 34, 0.5)'
        : 'rgba(246, 248, 250, 0.5)',
    },
    button: {
      secondary: {
        border: `1px solid ${theme.palette.mode === 'dark'
          ? 'rgba(240, 246, 252, 0.1)'
          : 'rgba(208, 215, 222, 0.8)'
        }`,
        color: theme.palette.text.primary,
        backgroundColor: theme.palette.mode === 'dark'
          ? 'rgba(22, 27, 34, 0.7)'
          : 'rgba(246, 248, 250, 0.7)',
        hover: {
          backgroundColor: theme.palette.mode === 'dark'
            ? 'rgba(48, 54, 61, 0.8)'
            : 'rgba(235, 237, 240, 0.8)',
        }
      },
      primary: {
        backgroundColor: theme.palette.primary.main,
        color: '#ffffff',
        hover: {
          backgroundColor: theme.palette.primary.dark,
        },
        disabled: {
          opacity: 0.5,
        }
      }
    },
    layoutSuccess: {
      backgroundColor: theme.palette.mode === 'dark'
        ? 'rgba(46, 125, 50, 0.2)'
        : 'rgba(232, 245, 233, 0.9)',
      borderColor: theme.palette.mode === 'dark'
        ? 'rgba(46, 125, 50, 0.3)'
        : '#a5d6a7',
      textColor: theme.palette.mode === 'dark'
        ? '#81c784'
        : '#2e7d32',
    },
    spinner: {
      borderColor: theme.palette.primary.main,
    },
    loadingText: {
      color: theme.palette.text.secondary,
    }
  };

  return (
    <>
      <div 
        className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
        style={styles.overlay}
      >
        <div
          className="w-full max-w-6xl my-8 rounded-xl max-h-[90vh] flex flex-col"
          style={styles.modal}
        >
          {/* Header */}
          <Header initialData={initialData} handleClose={handleClose} />

          {/* Content - Scroll interno solamente */}
          <div className="flex-1 overflow-y-auto">
            {submitError && (
              <div
                role="alert"
                className="mx-6 mt-4 rounded-lg border px-4 py-3 text-sm"
                style={{
                  color: theme.palette.error.main,
                  backgroundColor: theme.palette.action.hover,
                  borderColor: theme.palette.error.main,
                }}
              >
                {submitError}
              </div>
            )}
            <div className="p-6">
              {isCreating ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <div
                    className="animate-spin rounded-full h-12 w-12 border-b-2 mb-4"
                    style={{ borderColor: styles.spinner.borderColor }}
                  ></div>
                  <p style={styles.loadingText}>
                    Guardando vehículo...
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Mostrar información del layout seleccionado */}
                  {selectedLayoutInfo && (
                    <div 
                      className="rounded-lg p-4 border"
                      style={{
                        backgroundColor: styles.layoutSuccess.backgroundColor,
                        borderColor: styles.layoutSuccess.borderColor,
                      }}
                    >
                      <p 
                        className="font-medium mb-2"
                        style={{ color: styles.layoutSuccess.textColor }}
                      >
                        ✅ Layout seleccionado correctamente
                      </p>
                      <p 
                        className="text-sm"
                        style={{ color: styles.layoutSuccess.textColor }}
                      >
                        <strong>ID del Layout:</strong>{" "}
                        {selectedLayoutInfo.layoutId}
                      </p>
                      <p 
                        className="text-sm"
                        style={{ color: styles.layoutSuccess.textColor }}
                      >
                        <strong>Asientos del layout:</strong> {formData.seatsTotal}
                        <span className="block">
                          <strong>Nombres personalizados:</strong>{" "}
                          {selectedLayoutInfo.seatAssignments.length}
                        </span>
                      </p>
                      {selectedLayoutInfo.seatAssignments.length > 0 && (
                        <div 
                          className="mt-2 text-xs"
                          style={{ color: styles.layoutSuccess.textColor }}
                        >
                          <strong>Asignaciones:</strong>
                          <ul className="list-disc list-inside mt-1">
                            {selectedLayoutInfo.seatAssignments.map(
                              (assignment, index) => (
                                <li key={index}>
                                  {assignment.seatSvgId}: {assignment.name}
                                </li>
                              ),
                            )}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}

                  <VehicleFormInputs
                    formData={formData}
                    errors={errors}
                    handleChange={handleChange}
                    routes={routes}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div
            className="flex items-center justify-end gap-3 p-6 border-t shrink-0"
            style={styles.footer}
          >
            <button
              onClick={() => setLayoutModalOpen(true)}
              className="px-6 py-3 rounded-lg font-medium transition-all hover:shadow"
              style={{
                ...styles.button.secondary,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = styles.button.secondary.hover.backgroundColor;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = styles.button.secondary.backgroundColor;
              }}
            >
              {selectedLayoutInfo ? "Cambiar Layout" : "Seleccionar Layout"}
            </button>
            <button
              onClick={handleClose}
              className="px-6 py-3 rounded-lg font-medium transition-all hover:shadow"
              style={{
                ...styles.button.secondary,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = styles.button.secondary.hover.backgroundColor;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = styles.button.secondary.backgroundColor;
              }}
            >
              Cancelar
            </button>
            <button
              onClick={handleSubmit}
              disabled={
                !formData.brand ||
                !formData.model ||
                !formData.plate ||
                !formData.routeId ||
                !formData.type ||
                !formData.svgLayoutId ||
                isCreating
              }
              className="px-6 py-3 rounded-lg font-medium text-white transition-all hover:shadow disabled:cursor-not-allowed"
              style={{
                backgroundColor: styles.button.primary.backgroundColor,
                boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1)",
                opacity: (!formData.brand ||
                  !formData.model ||
                  !formData.plate ||
                  !formData.routeId ||
                  !formData.type ||
                  !formData.svgLayoutId ||
                  isCreating) ? styles.button.primary.disabled.opacity : 1,
              }}
              onMouseEnter={(e) => {
                if (!e.currentTarget.disabled) {
                  e.currentTarget.style.backgroundColor = styles.button.primary.hover.backgroundColor;
                }
              }}
              onMouseLeave={(e) => {
                if (!e.currentTarget.disabled) {
                  e.currentTarget.style.backgroundColor = styles.button.primary.backgroundColor;
                }
              }}
            >
              {isCreating ? (
                <span className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Guardando...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  {initialData ? "Actualizar" : "Guardar"}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {layoutModalOpen && (
        <LayoutConfigModal
          open={layoutModalOpen}
          onClose={() => setLayoutModalOpen(false)}
          onSave={handleLayoutSave}
          vehicleData={formData}
          vehicleType={formData.vehicleType}
        />
      )}
    </>
  );
};
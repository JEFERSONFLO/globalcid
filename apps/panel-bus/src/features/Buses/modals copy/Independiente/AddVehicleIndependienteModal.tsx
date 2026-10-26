import { BusFront, LoaderCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { useCreateBus } from "../../hook/useBuses";
import type { LegacyVehicleFormData } from "../../types/LegacyVehicle.type";
import type {
    RoutesResponse,
    VehicleFormData,
    VehicleLayout,
    VehicleSeat,
} from "../../types/Route.type";
import { LayoutConfigModalInde } from "./LayoutConfigModalInde";
import { VehiclesFormInputsInde } from "./VehiclesFormInputsInde";

interface AddVehicleModalProps {
    open: boolean;
    onClose: () => void;
    routes: RoutesResponse[];
    initialData?: VehicleFormData | null;
}

export const AddVehicleIndependienteModal: React.FC<AddVehicleModalProps> = ({
    open,
    onClose,
    routes,
    initialData,
}) => {
    const { mutate: createBus, isPending: isCreating } = useCreateBus();

    const defaultLayout: VehicleLayout = {
        rows: 0,
        columns: { left: 0, right: 0 },
        floor: 1,
        layoutType: "",
        specialSeats: [],
        showRearSeats: false,
    };

    const defaultFormData: LegacyVehicleFormData = {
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
        layout: defaultLayout,
        seats: [],
        seatsDistribution: [{ floor: 1, seats: 0 }],
        vehicleType: "",
        svgLayoutId: "",
        seatAssignments: [],
    };

    const [formData, setFormData] = useState<LegacyVehicleFormData>(defaultFormData);

    const [errors, setErrors] = useState<
        Partial<Record<keyof VehicleFormData, string>>
    >({});
    const [layoutModalOpen, setLayoutModalOpen] = useState(false);

    useEffect(() => {
        // Existing SVG records may not have the fields of the legacy layout editor.
        setFormData({ ...defaultFormData, ...initialData });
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

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSaveVehicle = (vehicleData: VehicleFormData) => {
        console.log(
            'datos que se envían al vehículo::::::>',
            JSON.stringify(vehicleData, null, 2)
        );

        createBus(vehicleData, {
            onSuccess: () => console.log("Vehículo creado correctamente"),
            onError: (error) => console.error("Error al crear el vehículo:", error),
        });
    };

    const handleSubmit = () => {
        if (validateForm()) {
            handleSaveVehicle(formData);
            onClose();
        }
    };

    const handleChange =
        (field: keyof VehicleFormData) =>
            (event: React.ChangeEvent<HTMLInputElement>) => {
                const value =
                    event.target.type === "checkbox"
                        ? event.target.checked
                        : event.target.value;

                if (field === "floors") {
                    const newFloors = Number(value);
                    const newDistribution = Array.from({ length: newFloors }, (_, i) => ({
                        floor: i + 1,
                        seats: formData.seatsDistribution[i]?.seats || 0,
                    }));

                    setFormData((prev) => ({
                        ...prev,
                        floors: newFloors,
                        seatsDistribution: newDistribution,
                        seatsTotal: newDistribution.reduce((sum, f) => sum + f.seats, 0),
                    }));

                    if (errors[field])
                        setErrors((prev) => ({ ...prev, [field]: undefined }));
                    return;
                }

                if (field === "seatsTotal" || field === "maxWeight") {
                    setFormData((prev) => ({
                        ...prev,
                        [field]: Number(value),
                    }));
                } else {
                    setFormData((prev) => ({
                        ...prev,
                        [field]: value,
                    }));
                }

                if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
            };

    const updateSeatsForFloor = (floor: number, seats: number) => {
        setFormData((prev) => {
            const newDistribution = prev.seatsDistribution.map((f) =>
                f.floor === floor ? { ...f, seats } : f
            );
            return {
                ...prev,
                seatsDistribution: newDistribution,
                seatsTotal: newDistribution.reduce((sum, f) => sum + f.seats, 0),
            };
        });
    };

    const handleClose = () => {
        setErrors({});
        onClose();
    };

    const handleLayoutSave = (
        payload: VehicleLayout & { seats?: VehicleSeat[] }
    ) => {
        setFormData((prev) => ({
            ...prev,
            layout: payload,
            seats: payload.seats || prev.seats,
        }));
    };

    if (isCreating) {
        return (
            <div className="flex h-[80vh] items-center justify-center" role="status" aria-label="Guardando vehículo">
                <LoaderCircle className="h-8 w-8 animate-spin text-blue-600" aria-hidden="true" />
            </div>
        );
    }

    return (
        <>
            {open && (
                <div className="fixed inset-0 z-[1200] flex items-center justify-center p-3 sm:p-6">
                    <button
                        type="button"
                        className="absolute inset-0 cursor-default bg-black/50"
                        onClick={handleClose}
                        aria-label="Cerrar formulario de vehículo"
                    />
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-label="Agregar Nuevo Vehículo"
                        onKeyDown={(event) => {
                            if (event.key === "Escape") handleClose();
                        }}
                        className="relative z-10 flex max-h-[calc(100vh-1.5rem)] w-full max-w-5xl flex-col overflow-hidden rounded-xl bg-white text-slate-900 shadow-2xl dark:bg-slate-900 dark:text-slate-100 sm:max-h-[calc(100vh-3rem)]"
                    >
                        <header className="flex items-center gap-2 border-b border-slate-200 px-6 py-4 text-lg font-semibold dark:border-slate-700">
                            <BusFront className="h-5 w-5" aria-hidden="true" />
                            Agregar Nuevo Vehículo
                        </header>
                        <div className="min-h-0 flex-1 overflow-y-auto p-6">
                            <VehiclesFormInputsInde
                                formData={formData}
                                setFormData={setFormData}
                                errors={errors}
                                handleChange={handleChange}
                                routes={routes}
                                setLayoutModalOpen={setLayoutModalOpen}
                                updateSeatsForFloor={updateSeatsForFloor}
                            />
                        </div>
                        <footer className="flex flex-wrap justify-end gap-3 border-t border-slate-200 p-6 dark:border-slate-700">
                            <button
                                type="button"
                                onClick={handleClose}
                                className="rounded-lg border border-slate-300 px-5 py-2.5 font-medium hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-600 dark:hover:bg-slate-800"
                            >
                                Cancelar
                            </button>
                            <button
                                type="button"
                                onClick={handleSubmit}
                                disabled={
                                    !formData.brand ||
                                    !formData.model ||
                                    !formData.plate ||
                                    !formData.routeId ||
                                    !formData.type
                                }
                                className="min-w-[120px] rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {initialData ? "Actualizar" : "Guardar"}
                            </button>
                        </footer>
                    </section>
                </div>
            )}

            <LayoutConfigModalInde
                open={layoutModalOpen}
                onClose={() => setLayoutModalOpen(false)}
                onSave={handleLayoutSave}
                vehicleData={{
                    ...formData,
                    floors: formData.floors,
                    seatsDistribution: formData.seatsDistribution,
                    seatsTotal: formData.seatsTotal,
                }}
            />
        </>
    );
};

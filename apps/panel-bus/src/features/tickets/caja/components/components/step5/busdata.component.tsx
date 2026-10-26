import { Package, Ruler, Scale, Truck, DollarSign } from "lucide-react";
import type { BusAvailabilityResponse } from "../../../interface/busAvailability";

interface BusDataStepseisProps {
    theme: any;
    busData: BusAvailabilityResponse;
}

const BusDataStepseis = ({ theme, busData }: BusDataStepseisProps) => {
    const cargoSizeString = `${(busData.bus.cargoMaxLength ?? 0) / 1000}m × ${(busData.bus.cargoMaxWidth ?? 0) / 1000}m × ${(busData.bus.cargoMaxHeight ?? 0) / 1000}m`;

    const packageSizeString = `${(busData.bus.packageMaxLength ?? 0) / 1000}m × ${(busData.bus.packageMaxWidth ?? 0) / 1000}m × ${(busData.bus.packageMaxHeight ?? 0) / 1000}m`;

    return (
        <div
            className="mb-6 p-4 rounded-lg border"
            style={{
                borderColor: theme.palette.divider,
                backgroundColor: theme.palette.background.default,
            }}
        >
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <Package size={20} />
                Límites del Bus para Encomiendas
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                <div>
                    <span className="font-medium">Bus:</span> {busData.bus.name}
                </div>

                <div>
                    <span className="font-medium">Placa:</span> {busData.bus.plate}
                </div>

                {/* CAPACIDAD TOTAL DEL VEHÍCULO */}

                <div className="md:col-span-2 mt-2">
                    <div className="font-semibold flex items-center gap-2">
                        <Truck size={16} />
                        Capacidad total del vehículo
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <Scale size={16} />
                    <span className="font-medium">Peso total:</span>
                    <span className="font-bold">
                        {(busData.bus.cargoMaxWeight ?? 0) / 1000} kg
                    </span>
                </div>

                <div className="flex items-center gap-2">
                    <Ruler size={16} />
                    <span className="font-medium">Espacio de carga:</span>
                    <span className="font-bold">{cargoSizeString}</span>
                </div>

                {/* LÍMITES POR ENCOMIENDA */}

                <div className="md:col-span-2 mt-4">
                    <div className="font-semibold flex items-center gap-2">
                        <Package size={16} />
                        Límite por encomienda
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <Scale size={16} />
                    <span className="font-medium">Peso máximo:</span>
                    <span className="font-bold">
                        {(busData.bus.packageMaxWeight ?? 0) / 1000} kg
                    </span>
                </div>

                <div className="flex items-center gap-2">
                    <Ruler size={16} />
                    <span className="font-medium">Tamaño máximo:</span>
                    <span className="font-bold">{packageSizeString}</span>
                </div>

                {/* TARIFAS */}

                <div className="md:col-span-2 mt-4">
                    <div className="font-semibold flex items-center gap-2">
                        <DollarSign size={16} />
                        Tarifas de encomienda
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <Scale size={16} />
                    <span className="font-medium">Precio por Kg:</span>
                    <span className="font-bold">
                        S/ {Number(busData.bus.packagePricePerKg ?? 0).toFixed(2)}
                    </span>
                </div>

                <div className="flex items-center gap-2">
                    <Package size={16} />
                    <span className="font-medium">Precio por m³:</span>
                    <span className="font-bold">
                        S/ {Number(busData.bus.packagePricePerM3 ?? 0).toFixed(2)}
                    </span>
                </div>
            </div>
        </div>
    );
};

export default BusDataStepseis;
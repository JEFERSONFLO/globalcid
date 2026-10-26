import { useTheme } from "@mui/material";
import { LayoutAsientos } from "./layout-step4";
import { useAddProduct, useByIdBuses } from "../../hooks/useCaja";
import { useEffect } from "react";
import type { BusAvailabilityResponse } from "../../interface/busAvailability";
import type { MyCashiersResponse } from "../../interface/caja.interface";

interface AsientoSeleccionado {
  id: string;
  name: string;
}

interface Step4Props {
  selectedCashier: MyCashiersResponse | null;
  asientosSeleccionados: AsientoSeleccionado[];
  setStep: (param: number) => void;
  busSeleccionado: string;
  seleccionarAsiento: (seatId: string, seatName: string) => void;
  onBusDataLoad?: (busData: BusAvailabilityResponse) => void;
}

const Step4 = ({
  asientosSeleccionados,
  setStep,
  busSeleccionado,
  seleccionarAsiento,
  onBusDataLoad,
  selectedCashier,
}: Step4Props) => {
  const theme = useTheme();
  const { data: bus, isLoading } = useByIdBuses(busSeleccionado);
  const { mutate: addToCart, isPending } = useAddProduct();

  useEffect(() => {
    if (bus && onBusDataLoad) {
      onBusDataLoad(bus);
    }
  }, [bus, onBusDataLoad]);

  if (isLoading) {
    return <div>Cargando asientos...</div>;
  }

  if (!bus) {
    return <div>No se encontró información del bus.</div>;
  }

  const handleContinuar = () => {
    if (asientosSeleccionados.length === 0) {
      setStep(5);
      return
    }
    /*   const data = {
        name_description: "SERVICIO DE TRANSPORTE DE PASAJEROS",
        cantidad: asientosSeleccionados.length,
        precio_unitario: Number(bus.price),
        moneda: "PEN",
        id_parent: selectedCashier?.terminal.id!,
        codigoafectacion: "10",
        icbper: 0,
      };
  
      console.log("datos del producto:", JSON.stringify(data, null, 2)); */
    addToCart(
      {
        name_description: "SERVICIO DE TRANSPORTE DE PASAJEROS",
        cantidad: asientosSeleccionados.length,
        precio_unitario: Number(bus.price),
        moneda: "PEN",
        id_parent: selectedCashier?.terminal.id!,
        codigoafectacion: "10",
        icbper: 0,
      },
      {
        onSuccess: () => {
          setStep(5);
        },
        onError: (error) => {
          console.error("Error al agregar al carrito:", error);
          // aquí puedes mostrar un toast/snackbar si tienes uno
        },
      }
    );
  };

  return (
    <div
      className="rounded-xl p-6"
      style={{ backgroundColor: theme.palette.background.paper }}
    >
      {/* Información del bus */}
      <div
        className="mb-6 p-4 rounded-lg border"
        style={{
          borderColor: theme.palette.divider,
          backgroundColor: theme.palette.background.default,
        }}
      >
        <h3 className="text-lg font-semibold mb-3">Información del Bus</h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <span className="font-medium">Nombre:</span> {bus.bus.name}
          </div>
          <div>
            <span className="font-medium">Placa:</span> {bus.bus.plate}
          </div>
          <div>
            <span className="font-medium">Modelo:</span> {bus.bus.model}
          </div>
          <div>
            <span className="font-medium">Tipo:</span> {bus.bus.type}
          </div>
          <div>
            <span className="font-medium">Pisos:</span> {bus.bus.floors}
          </div>
          <div>
            <span className="font-medium">Capacidad:</span> {bus.bus.seatsTotal}{" "}
            asientos
          </div>
          <div>
            <span className="font-medium">Precio:</span> S/ {bus.price}
          </div>
          <div>
            <span className="font-medium">Encomiendas:</span>{" "}
            {bus.bus.allowPackages ? "Sí" : "No"}
          </div>
          <div>
            <span className="font-medium">Tamaño máximo:</span>{" "}
            {bus.bus.maxSize}
          </div>
          <div>
            <span className="font-medium">Peso máximo:</span>{" "}
            {bus.bus.cargoMaxHeight} kg
          </div>
        </div>
      </div>

      <LayoutAsientos
        asientosSeleccionados={asientosSeleccionados.map(
          (asiento) => asiento.id,
        )}
        seleccionarAsiento={seleccionarAsiento} // ← directo, sin wrapper
        data={bus}
      />

      <button
        onClick={handleContinuar}
        disabled={isPending}
        className="w-full mt-6 px-4 py-3 rounded-lg font-medium text-white disabled:opacity-50"
        style={{ backgroundColor: theme.palette.primary.main }}
      >
        {isPending
          ? "Guardando..."
          : `Continuar a Encomiendas (${asientosSeleccionados.length} asientos seleccionados)`}
      </button>
    </div>
  );
};

export default Step4;

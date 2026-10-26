import { useTheme } from "@mui/material";
import { useEffect, useState } from "react";
import type { RoutesResponse } from "../../../Buses/types/Route.type";
import HeaderComponents from "../../caja/components/header.component";
import ProgressView from "../../caja/components/Progress/progress";
import Step1 from "../../caja/components/Step/Step1";
import Step2 from "../../caja/components/Step/Step2";
import Step3 from "../../caja/components/Step/Step3";
import Step4 from "../../caja/components/Step/Step4";
import Step5 from "../../caja/components/Step/Step5";
import Step6 from "../../caja/components/Step/Step6";
import SummaryPayment from "../../caja/components/summary/summaryPayment";
import {
  useMyCashiers,
  useValidateSessionFact,
} from "../../caja/hooks/useCaja";
import type { BusResponse } from "../../caja/interface/bus.interface";
import type { BusAvailabilityResponse } from "../../caja/interface/busAvailability";
import type { MyCashiersResponse } from "../../caja/interface/caja.interface";
import type { Encomiendas } from "../../caja/interface/post.interface";
import LoginFact from "../../caja/pages/LoginPage";
import { useClients, useCreateClients } from "../../clients/hooks/useClients";
import type {
  ClientDto,
  ClientResponse,
} from "../../clients/interfaces/client.interface";
// Interface para asientos seleccionados
interface AsientoSeleccionado {
  id: string;
  name: string;
}

// Interface para método de pago
interface MetodoPago {
  codigo: string;
  descripcion: string;
}

const ParcelsOrders = () => {
  const theme = useTheme();

  // Estado para la caja seleccionada
  const [selectedCashier, setSelectedCashier] =
    useState<MyCashiersResponse | null>(null);

  // Estado principal
  const [step, setStep] = useState(1);
  const [cliente, setCliente] = useState<ClientResponse>();
  const [dni, setDni] = useState<string>("");
  const [registroManual, setRegistroManual] = useState(false);
  const [nuevoCliente, setNuevoCliente] = useState<ClientDto>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    registeredByCashRegisterId: "",
    documentType: "DNI",
    documentNumber: "",
  });
  const [rutaSeleccionada, setRutaSeleccionada] = useState<RoutesResponse>();
  const [busSeleccionado, setBusSeleccionado] = useState<BusResponse>();
  const [asientosSeleccionados, setAsientosSeleccionados] = useState<
    AsientoSeleccionado[]
  >([]);
  const [encomiendas, setEncomiendas] = useState<Encomiendas[]>([]);
  const [metodoPago, setMetodoPago] = useState<MetodoPago | null>(null);
  const [pagoCon, setPagoCon] = useState("");
  const [cambio, setCambio] = useState(0);
  const [mostrarResumen, setMostrarResumen] = useState(false);
  const [busDataCompleto, setBusDataCompleto] =
    useState<BusAvailabilityResponse>();

  // Usar el hook para obtener las cajas
  const { data: cashiers = [], isLoading: isLoadingCashiers } = useMyCashiers();

  const [totalEncomiendas, setTotalEncomiendas] = useState(0);

  // Usar el hook existente para clientes
  const { data: clientsPage } = useClients(1, 100);
  const clients = clientsPage?.data ?? [];

  const { mutate: createClient } = useCreateClients();

  const createNewCliente = () => {
    const create: ClientDto = {
      firstName: nuevoCliente.firstName,
      lastName: nuevoCliente.lastName,
      email: nuevoCliente.email,
      phone: nuevoCliente.phone,
      address: nuevoCliente.address,
      registeredByCashRegisterId: selectedCashier?.id!,
      documentType: nuevoCliente.documentType,
      documentNumber: nuevoCliente.documentNumber,
    };
    createClient(create);
  };

  // Efecto para seleccionar automáticamente la caja cuando solo haya una
  useEffect(() => {
    if (cashiers.length === 1 && !selectedCashier) {
      setSelectedCashier(cashiers[0]);
    } else if (cashiers.length > 0 && !selectedCashier) {
      setSelectedCashier(cashiers[0]);
    }
  }, [cashiers, selectedCashier]);

  // Calcular totales
  const precioAsiento = busSeleccionado ? Number(busSeleccionado.price) : 0;
  const totalAsientos = asientosSeleccionados.length * precioAsiento;

  const totalGeneral = totalAsientos + totalEncomiendas;

  // Calcular cambio
  const calcularCambio = () => {
    const pago = parseFloat(pagoCon) || 0;
    const cambioCalculado = pago - totalGeneral;
    setCambio(cambioCalculado > 0 ? cambioCalculado : 0);
  };

  // Funciones
  const buscarClientePorDNI = () => {
    const encontrado = clients.find((c) => c.documentNumber === dni);
    if (encontrado) {
      setCliente(encontrado);
      setRegistroManual(false);
    } else {
      setRegistroManual(true);
      setNuevoCliente({
        ...nuevoCliente,
        documentNumber: dni,
      });
    }
  };

  const registrarClienteManual = () => {
    if (
      !nuevoCliente.firstName ||
      !nuevoCliente.lastName ||
      !nuevoCliente.documentNumber
    ) {
      alert("Complete nombre y DNI");
      return;
    }

    setRegistroManual(false);
  };

  const seleccionarAsiento = (seatId: string, seatName: string) => {
    const yaSeleccionado = asientosSeleccionados.some((a) => a.id === seatId);

    if (yaSeleccionado) {
      setAsientosSeleccionados(
        asientosSeleccionados.filter((a) => a.id !== seatId),
      );
    } else {
      if (asientosSeleccionados.length < 10) {
        setAsientosSeleccionados([
          ...asientosSeleccionados,
          { id: seatId, name: seatName },
        ]);
      }
    }
  };

  const finalizarVenta = () => {
    if (!metodoPago) {
      alert("Seleccione un método de pago");
      return;
    }

    const esEfectivo = metodoPago.descripcion
      ?.toLowerCase()
      .includes("efectivo");

    if (esEfectivo && (!pagoCon || parseFloat(pagoCon) < totalGeneral)) {
      alert("El pago debe ser igual o mayor al total");
      return;
    }

    setMostrarResumen(true);
  };

  const imprimirTicket = () => {};

  const handleBusDataLoad = (busData: any) => {
    setBusDataCompleto(busData);
  };
  const { data: sessionData } = useValidateSessionFact();
  const isAuthenticated = sessionData?.authenticated === true;

  const handleEncomiendasChange = (
    nuevasEncomiendas: Encomiendas[],
    total: number,
  ) => {
    setEncomiendas(nuevasEncomiendas);
    setTotalEncomiendas(total);
  };

  if (!isAuthenticated) {
    return <LoginFact />;
  }
  return (
    <div
      className="p-6 space-y-6"
      style={{ color: theme.palette.text.primary }}
    >
      {/* Header */}
      <HeaderComponents
        theme={theme}
        cashiers={cashiers}
        isLoadingCashiers={isLoadingCashiers}
        selectedCashier={selectedCashier}
        setSelectedCashier={setSelectedCashier}
        imprimirTicket={imprimirTicket}
        mostrarResumen={mostrarResumen}
      />

      {/* Progreso */}
      <ProgressView theme={theme} step={step} setStep={setStep} />

      {/* Contenido por paso */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Panel izquierdo: Formulario principal */}
        <div
          className={`${step === 6 ? "lg:col-span-3" : "lg:col-span-2"} space-y-6`}
        >
          {step === 1 && (
            <Step1
              dni={dni}
              setDni={setDni}
              buscarClientePorDNI={buscarClientePorDNI}
              clients={clients}
              setCliente={setCliente}
              setRegistroManual={setRegistroManual}
              cliente={cliente!}
              registroManual={registroManual}
              nuevoCliente={nuevoCliente}
              setNuevoCliente={setNuevoCliente}
              registrarClienteManual={registrarClienteManual}
              setStep={setStep}
              createNewCliente={createNewCliente}
            />
          )}

          {step === 2 && (
            <Step2
              rutaSeleccionada={rutaSeleccionada!}
              setRutaSeleccionada={setRutaSeleccionada}
              setStep={setStep}
            />
          )}

          {step === 3 && (
            <Step3
              rutaSeleccionada={rutaSeleccionada!}
              setBusSeleccionado={setBusSeleccionado}
              busSeleccionado={busSeleccionado!}
              setStep={setStep}
            />
          )}

          {step === 4 && rutaSeleccionada && busSeleccionado && (
            <Step4
              selectedCashier={selectedCashier}
              asientosSeleccionados={asientosSeleccionados}
              setStep={setStep}
              busSeleccionado={busSeleccionado.id}
              seleccionarAsiento={seleccionarAsiento}
              onBusDataLoad={handleBusDataLoad}
            />
          )}

          {step === 5 && (
            <Step5
              selectedCashier={selectedCashier}
              onEncomiendasChange={handleEncomiendasChange}
              setStep={setStep}
              busData={busDataCompleto}
            />
          )}

          {step === 6 && (
            <Step6
              theme={theme}
              selectedCashier={selectedCashier}
              cashiers={cashiers}
              cliente={cliente!}
              rutaSeleccionada={rutaSeleccionada!}
              busSeleccionado={busSeleccionado!}
              asientosSeleccionados={asientosSeleccionados}
              encomiendas={encomiendas}
              totalAsientos={totalAsientos}
              totalEncomiendas={totalEncomiendas}
              totalGeneral={totalGeneral}
              setMetodoPago={setMetodoPago}
              metodoPago={metodoPago}
              finalizarVenta={finalizarVenta}
              pagoCon={pagoCon}
              setPagoCon={setPagoCon}
              calcularCambio={calcularCambio}
              cambio={cambio}
            />
          )}
        </div>

        {/* Panel derecho: Resumen - SOLO se muestra en pasos 1-5 */}
        {step !== 6 && (
          <SummaryPayment
            theme={theme}
            selectedCashier={selectedCashier}
            cashiers={cashiers}
            cliente={cliente!}
            rutaSeleccionada={rutaSeleccionada!}
            busSeleccionado={busSeleccionado!}
            asientosSeleccionados={asientosSeleccionados}
            encomiendas={encomiendas}
            step={step}
            metodoPago={metodoPago?.descripcion || ""}
            pagoCon={pagoCon}
            setPagoCon={setPagoCon}
            calcularCambio={calcularCambio}
            cambio={cambio}
            totalGeneral={totalGeneral}
          />
        )}
      </div>
    </div>
  );
};
export default ParcelsOrders;

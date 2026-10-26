import {
  Building2,
  Calculator,
  CheckCircle,
  CreditCard,
  Receipt,
  Ticket,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { RoutesResponse } from "../../../../Buses/types/Route.type";
import type { ClientResponse } from "../../../clients/interfaces/client.interface";
import { useFacturaReservation, useMethodPayment } from "../../hooks/useCaja";
import type { BusResponse } from "../../interface/bus.interface";
import type { MyCashiersResponse } from "../../interface/caja.interface";
import type {
  Encomiendas,
  PostventaReservation,
  PostVentaReservationResponse,
} from "../../interface/post.interface";
import ClientCashierStepseis from "../components/step6/clientCashier.component";
import RutaCashierStepseis from "../components/step6/rutaCashier.component";
import CashierStepseis from "../components/step6/selectCashier.component";
import ConfirmVentaModal from "../modals/step_6/confirm.modal";
import PostVentaModal from "../modals/step_6/post.modal";


export interface AsientoSeleccionado {
  id: string;
  name: string;
}

interface MetodoPago {
  codigo: string;
  descripcion: string;
}

interface Step6Props {
  theme: any;
  selectedCashier: MyCashiersResponse | null;
  cashiers: MyCashiersResponse[];
  cliente: ClientResponse;
  rutaSeleccionada: RoutesResponse;
  busSeleccionado: BusResponse | null;
  asientosSeleccionados: AsientoSeleccionado[];
  encomiendas: Encomiendas[];
  totalAsientos: number;
  totalEncomiendas: number;
  totalGeneral: number;
  setMetodoPago: (metodo: MetodoPago) => void;
  metodoPago: MetodoPago | null;
  finalizarVenta: () => void;
  pagoCon: string;
  setPagoCon: (value: string) => void;
  calcularCambio: () => void;
  cambio: number;
}

type TipoComprobante = "03" | "01";

const Step6 = ({
  theme,
  selectedCashier,
  cashiers,
  cliente,
  rutaSeleccionada,
  busSeleccionado,
  asientosSeleccionados,
  encomiendas,
/*   totalAsientos,
  totalEncomiendas,
  totalGeneral, */
  setMetodoPago,
  metodoPago,
  finalizarVenta,
  pagoCon: pagoConProp,
  setPagoCon: setPagoConProp,
  calcularCambio: calcularCambioProp,
  cambio: cambioProp,
}: Step6Props) => {
  const { data: methodPaymentData } = useMethodPayment();
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const submittingRef = useRef(false);
  const [tipoComprobante, setTipoComprobante] = useState<TipoComprobante>("03");

  const [precioPersonalizado, setPrecioPersonalizado] = useState<number | null>(
    null,
  );
  const [editandoPrecio, setEditandoPrecio] = useState(false);
  const [precioTemporal, setPrecioTemporal] = useState<string>("");

  // Estados locales para efectivo
  const [pagoConLocal, setPagoConLocal] = useState<string>("");
  const [cambioLocal, setCambioLocal] = useState<number>(0);

  const precioBaseAsiento = busSeleccionado ? Number(busSeleccionado.price) : 0;
  const precioAsientoActual =
    precioPersonalizado !== null ? precioPersonalizado : precioBaseAsiento;
  const totalAsientosPersonalizado =
    asientosSeleccionados.length * precioAsientoActual;

  // Calcular total de encomiendas usando totalPrice real
  const totalEncomiendasReal = encomiendas.reduce(
    (sum, enc) => sum + (enc.totalPrice || 0),
    0,
  );

  const subtotal = totalAsientosPersonalizado + totalEncomiendasReal;
  const [showPostVentaModal, setShowPostVentaModal] = useState(false);

  // Cálculos de impuestos
  const IGV_PORCENTAJE = 0.18;
  const operacionesGravadas = subtotal / (1 + IGV_PORCENTAJE);
  const igv = subtotal - operacionesGravadas;
  const descuento = 0;
  const totalGeneralPersonalizado = subtotal - descuento;
  const [responseData, setResponseData] =
    useState<PostVentaReservationResponse | null>(null);
  const efectivoSeleccionado =
    metodoPago?.descripcion?.toLowerCase().includes("efectivo") ?? false;

  // Calcular cambio localmente
  const calcularCambioLocal = () => {
    const montoRecibido = parseFloat(pagoConLocal);
    if (!isNaN(montoRecibido) && montoRecibido >= totalGeneralPersonalizado) {
      setCambioLocal(montoRecibido - totalGeneralPersonalizado);
    } else {
      setCambioLocal(0);
    }
  };

  // Efecto para recalcular cambio cuando cambia pagoConLocal o total
  useEffect(() => {
    calcularCambioLocal();
  }, [pagoConLocal, totalGeneralPersonalizado]);

  // Manejar cambio de pagoCon
  const handlePagoConChange = (value: string) => {
    setPagoConLocal(value);
    setPagoConProp(value);
    calcularCambioProp();
  };

  // Sincronizar con props cuando cambien desde fuera
  useEffect(() => {
    if (pagoConProp !== pagoConLocal) {
      setPagoConLocal(pagoConProp);
    }
  }, [pagoConProp]);

  useEffect(() => {
    if (cambioProp !== cambioLocal) {
      setCambioLocal(cambioProp);
    }
  }, [cambioProp]);

  const iniciarEdicionPrecio = () => {
    setPrecioTemporal(precioAsientoActual.toString());
    setEditandoPrecio(true);
  };

  const guardarPrecio = () => {
    const nuevoPrecio = parseFloat(precioTemporal);
    if (!isNaN(nuevoPrecio) && nuevoPrecio >= 0) {
      setPrecioPersonalizado(nuevoPrecio);
    }
    setEditandoPrecio(false);
  };

  const cancelarEdicion = () => {
    setEditandoPrecio(false);
    setPrecioTemporal("");
  };

  const restablecerPrecioOriginal = () => {
    setPrecioPersonalizado(null);
    setEditandoPrecio(false);
  };

  const getIcon = (descripcion: string) => {
    const desc = descripcion.toLowerCase();

    if (desc.includes("efectivo")) return "💵";
    if (desc.includes("tarjeta")) return "💳";
    if (desc.includes("yape")) return "📱";
    if (desc.includes("plin")) return "📱";
    if (desc.includes("depósito")) return "🏦";
    if (desc.includes("transferencia")) return "💸";
    if (desc.includes("giro")) return "✉️";

    return "💳";
  };

  const metodosDePago: MetodoPago[] = methodPaymentData?.data || [];

  const handleMetodoPagoChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const metodoSeleccionado = metodosDePago.find(
      (m) => m.codigo === e.target.value,
    );
    if (metodoSeleccionado) {
      setMetodoPago(metodoSeleccionado);
    }
  };

  const clienteTieneDatosFactura = () => {
    return (
      cliente.documentNumber &&
      cliente.documentNumber.trim().length > 0 &&
      cliente.firstName &&
      cliente.firstName.trim().length > 0
    );
  };

  const getRucCliente = () => {
    return cliente.documentNumber || "";
  };

  const getRazonSocialCliente = () => {
    return cliente.firstName || "";
  };

  const generarJSONVenta = () => {
    const asientosNumeros = asientosSeleccionados.map((a) => a.name).join(", ");

    const ventaData = {
      fecha: new Date().toISOString(),
      caja: {
        id: selectedCashier?.id,
        nombre: selectedCashier?.name,
        codigo: selectedCashier?.code,
      },
      comprobante: {
        tipo: tipoComprobante,
        ruc: getRucCliente(),
        razonSocial: getRazonSocialCliente(),
      },
      cliente: {
        id: cliente.id,
        nombre: `${cliente.firstName} ${cliente.lastName}`,
        documento: cliente.documentNumber,
        tipoDocumento: cliente.documentType,
        email: cliente.email,
        telefono: cliente.phone,
        ruc: getRucCliente(),
        razonSocial: getRazonSocialCliente(),
      },
      viaje: {
        ruta: {
          origen: rutaSeleccionada.origin,
          destino: rutaSeleccionada.destination,
          nombreRuta: rutaSeleccionada.name,
        },
        bus: {
          placa: busSeleccionado?.bus.plate,
          nombre: busSeleccionado?.bus.name,
          tipo: busSeleccionado?.bus.type,
          asientosTotales: busSeleccionado?.bus.seatsTotal,
          precioBasePorAsiento: precioBaseAsiento,
          precioAplicado: precioAsientoActual,
          precioPersonalizado: precioPersonalizado !== null,
        },
        asientosSeleccionados: asientosSeleccionados.map((a) => ({
          id: a.id,
          numero: a.name,
        })),
      },
      detalle: {
        items: [
          ...(asientosSeleccionados.length > 0
            ? [
              {
                codigo: "PASAJE",
                descripcion: `SERVICIO DE TRANSPORTE DE PASAJEROS - ${rutaSeleccionada.origin} a ${rutaSeleccionada.destination}`,
                cantidad: asientosSeleccionados.length,
                unidad: "ZZ",
                precioUnitario: precioAsientoActual,
                subtotal: totalAsientosPersonalizado,
                observaciones:
                  asientosSeleccionados.length > 0
                    ? `Asientos: ${asientosNumeros}`
                    : null,
              },
            ]
            : []),
          /* , */ ...encomiendas.map((enc) => ({
              codigo: "ENCOMIENDA",
              descripcion: enc.description || "SERVICIO DE ENCOMIENDA",
              cantidad: 1,
              unidad: "ZZ",
              precioUnitario: enc.totalPrice || 0,
              subtotal: enc.totalPrice || 0,
              observaciones: `Peso: ${enc.weight} kg, Destinatario: ${enc.recipient.fullName}`,
            })),
        ],
        totales: {
          subtotal: subtotal,
          operacionesGravadas: operacionesGravadas,
          descuento: descuento,
          igv: igv,
          total: totalGeneralPersonalizado,
        },
      },
      metodoPago: {
        codigo: metodoPago?.codigo,
        descripcion: metodoPago?.descripcion,
      },
      pagoEfectivo: efectivoSeleccionado
        ? {
          montoRecibido: Number(pagoConLocal),
          cambio: cambioLocal,
        }
        : null,
    };
    return ventaData;
  };

  const handleFinalizarClick = () => {
    if (
      !metodoPago ||
      (efectivoSeleccionado &&
        (!pagoConLocal || Number(pagoConLocal) < totalGeneralPersonalizado))
    ) {
      return;
    }
    setShowConfirmModal(true);
  };


  const { mutateAsync } = useFacturaReservation();
  const asientosNumeros = asientosSeleccionados.map((a) => a.name).join(", ");

  const idParent = selectedCashier?.terminal.id!;
  console.log("id parent", idParent);
  const comentario = [
    asientosSeleccionados.length > 0
      ? `Asientos: ${asientosNumeros}`
      : null,
    encomiendas.length > 0
      ? `Encomiendas: ${encomiendas[0].description} - Peso:${encomiendas[0].weight} - Nombre de destinatario:${encomiendas[0].recipient.fullName}`
      : null,
  ]
    .filter(Boolean)
    .join("\n");

  console.log(JSON.stringify(comentario));
  const handleGuardarComprobante = async () => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setIsSaving(true);

    const data: PostventaReservation = {
      busId: busSeleccionado?.bus.id!,
      idRoute: rutaSeleccionada.id,
      seatIds: asientosSeleccionados.map((asiento) => asiento.id).join(","),
      busAvailabilityId: busSeleccionado?.id!,
      id_client: cliente.id!,
      paymentReceived: true, // Casilla de cobro verificado obligatoria en ConfirmVentaModal
      paymentMethodCode: metodoPago!.codigo,
      datafactura: {
        tipo_comprobante: tipoComprobante,
        moneda: "PEN",
        id_parent: selectedCashier?.terminal.id!,
        serie: "1",
        cliente: {
          tipoDoc: cliente.documentNumber.length === 11 ? "6" : "1",
          docIdentidad: cliente.documentNumber,
          razon_social: cliente.firstName,
          direccion: cliente.address,
          email: cliente.email,
          celular: cliente.phone,
          ubigeo: "150101",
        },
        items: [
          ...(asientosSeleccionados.length > 0
            ? [
              {
                name_description: "SERVICIO DE TRANSPORTE DE PASAJEROS",
                cantidad: asientosSeleccionados.length,
                precio_unitario: Number(precioAsientoActual.toFixed(2)),
                codigoafectacion: "10",
                icbper: 0,
              },
            ]
            : []),
          ...encomiendas.map((enc) => ({
            name_description: "SERVICIO DE ENVÍO DE ENCOMIENDAS",
            cantidad: 1,
            precio_unitario: enc.totalPrice,
            codigoafectacion: "10",
            icbper: 0,
          })),
        ],
        descuento_global: 0,
        metodo_pago: metodoPago!.codigo,
        comentario: [
          asientosSeleccionados.length > 0
            ? `<b>Asientos:</b> ${asientosNumeros}`
            : null,
          encomiendas.length > 0
            ? `<b>Encomiendas:</b> ${encomiendas[0].description} - Peso:${encomiendas[0].weight} - Nombre de destinatario:${encomiendas[0].recipient.fullName}`
            : null,
        ]
          .filter(Boolean)
          .join("<br>"),
        envio_sunat: "enviar",
      },
      // Usar datos reales de encomiendas
      encomiendas: encomiendas.map((enc) => ({
        recipient: {
          fullName: enc.recipient.fullName,
          phoneNumber: enc.recipient.phoneNumber,
          address: enc.recipient.address,
          identificationDocument: enc.recipient.identificationDocument,
          secretWord: enc.recipient.secretWord,
        },
        description: enc.description,
        photoUrl: enc.photoUrl,
        weight: enc.weight,
        length: enc.length,
        width: enc.width,
        height: enc.height,
        totalPrice: enc.totalPrice,
      })),
    };

    try {
      const response = await mutateAsync(data);

      if (response) {
        setResponseData(response);
      }

      setShowConfirmModal(false);
      setShowPostVentaModal(true);
    } catch (error) {
      console.error("Error al guardar:", error);
      alert("No se pudo confirmar la respuesta de GLOBALCID. Si el cliente ya pagó, NO vuelvas a cobrar ni registres otra venta: verifica la operación antes de continuar. Detalle: " + (error as Error).message);
    } finally {
      submittingRef.current = false;
      setIsSaving(false);
    }
  };

  const handleCerrarPostVenta = () => {
    setShowPostVentaModal(false);
    finalizarVenta();
  };

  return (
    <div
      className="rounded-xl p-6"
      style={{ backgroundColor: theme.palette.background.paper }}
    >
      <h2 className="text-xl font-bold mb-6 flex items-center gap-3">
        <Calculator size={24} />
        Resumen y Pago  {comentario}
      </h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* COLUMNA IZQUIERDA - Resumen */}
        <div>
          {selectedCashier && (
            <CashierStepseis
              theme={theme}
              selectedCashier={selectedCashier}
              cashiers={cashiers}
            />
          )}

          {cliente && (
            <ClientCashierStepseis
              theme={theme}
              cliente={cliente}
              clienteTieneDatosFactura={clienteTieneDatosFactura}
              getRucCliente={getRucCliente}
              getRazonSocialCliente={getRazonSocialCliente}
            />
          )}

          {rutaSeleccionada && (
            <RutaCashierStepseis
              theme={theme}
              busSeleccionado={busSeleccionado!}
              editandoPrecio={editandoPrecio}
              precioTemporal={precioTemporal}
              setPrecioTemporal={setPrecioTemporal}
              guardarPrecio={guardarPrecio}
              cancelarEdicion={cancelarEdicion}
              precioPersonalizado={precioPersonalizado}
              precioAsientoActual={precioAsientoActual}
              iniciarEdicionPrecio={iniciarEdicionPrecio}
              restablecerPrecioOriginal={restablecerPrecioOriginal}
              precioBaseAsiento={precioBaseAsiento}
              asientosSeleccionados={asientosSeleccionados}
              rutaSeleccionada={rutaSeleccionada}
              asientosNumeros={asientosNumeros}
              totalAsientosPersonalizado={totalAsientosPersonalizado}
              encomiendas={encomiendas}
              subtotal={subtotal}
              operacionesGravadas={operacionesGravadas}
              descuento={descuento}
              igv={igv}
              totalGeneralPersonalizado={totalGeneralPersonalizado}
            />
          )}

          {!rutaSeleccionada && (
            <div className="text-center py-8">
              <Ticket size={48} className="mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium">Resumen de compra</p>
              <p
                className="text-sm mt-2"
                style={{ color: theme.palette.text.secondary }}
              >
                Complete los datos para ver el resumen
              </p>
            </div>
          )}
        </div>

        {/* COLUMNA DERECHA - Método de Pago */}
        {rutaSeleccionada && (
          <div>
            <div className="mb-6">
              <label className="block text-sm font-medium mb-3">
                Tipo de Comprobante
              </label>
              <div className="flex gap-3">
                <button
                  onClick={() => setTipoComprobante("03")}
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium transition-all`}
                  style={{
                    backgroundColor:
                      tipoComprobante === "03"
                        ? theme.palette.primary.main
                        : theme.palette.action.hover,
                    color:
                      tipoComprobante === "03"
                        ? "white"
                        : theme.palette.text.primary,
                  }}
                >
                  <Receipt size={18} />
                  Boleta
                </button>
                <button
                  onClick={() => {
                    if (!clienteTieneDatosFactura()) {
                      alert(
                        "Este cliente no tiene RUC y Razón Social registrados. No se puede emitir factura.",
                      );
                      return;
                    }
                    setTipoComprobante("01");
                  }}
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium transition-all`}
                  style={{
                    backgroundColor:
                      tipoComprobante === "01"
                        ? theme.palette.primary.main
                        : theme.palette.action.hover,
                    color:
                      tipoComprobante === "01"
                        ? "white"
                        : theme.palette.text.primary,
                    opacity: !clienteTieneDatosFactura() ? 0.5 : 1,
                    cursor: !clienteTieneDatosFactura()
                      ? "not-allowed"
                      : "pointer",
                  }}
                  disabled={!clienteTieneDatosFactura()}
                  title={
                    !clienteTieneDatosFactura()
                      ? "El cliente no tiene RUC y Razón Social registrados"
                      : ""
                  }
                >
                  <Building2 size={18} />
                  Factura
                </button>
              </div>

              {!clienteTieneDatosFactura() && (
                <p
                  className="text-xs mt-2"
                  style={{ color: theme.palette.error?.main || "#f44336" }}
                >
                  ⚠️ El cliente no tiene RUC y Razón Social registrados. Solo
                  puede emitir Boleta.
                </p>
              )}

              <div
                className="mt-3 p-3 rounded-lg"
                style={{ backgroundColor: theme.palette.primary.main + "10" }}
              >
                <p className="text-sm font-medium mb-1">
                  Datos para {tipoComprobante === "01" ? "Factura" : "Boleta"}:
                </p>
                <p className="text-xs">RUC: {getRucCliente()}</p>
                <p className="text-xs">
                  Razón Social: {getRazonSocialCliente()}
                </p>
              </div>
            </div>

            <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold">
              <CreditCard size={20} />
              Método de Pago
            </h3>

            <div className="mb-6">
              <label className="block text-sm font-medium mb-2">
                Seleccione cómo pagará el cliente
              </label>
              <select
                value={metodoPago?.codigo}
                onChange={handleMetodoPagoChange}
                className="w-full px-4 py-2 rounded-lg cursor-pointer"
                style={{
                  backgroundColor: theme.palette.background.default,
                  color: theme.palette.text.primary,
                  border: `1px solid ${theme.palette.divider}`,
                }}
              >
                <option value="" disabled>
                  -- Seleccione un método de pago --
                </option>
                {metodosDePago.map((metodo) => (
                  <option key={metodo.codigo} value={metodo.codigo}>
                    {getIcon(metodo.descripcion)} {metodo.descripcion}{" "}
                    {metodo.codigo}
                  </option>
                ))}
              </select>
            </div>

            {efectivoSeleccionado && (
              <div className="mb-6 space-y-3">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Monto con que paga el cliente
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={pagoConLocal}
                    onChange={(e) => handlePagoConChange(e.target.value)}
                    placeholder="0.00"
                    className="w-full px-3 py-2 rounded-lg"
                    style={{
                      backgroundColor: theme.palette.background.default,
                      color: theme.palette.text.primary,
                      border: `1px solid ${theme.palette.divider}`,
                    }}
                  />
                </div>

                {cambioLocal > 0 && (
                  <div
                    className="p-3 rounded-lg"
                    style={{
                      backgroundColor: theme.palette.success.main + "20",
                    }}
                  >
                    <div className="flex justify-between">
                      <span>Cambio:</span>
                      <span
                        className="font-bold"
                        style={{ color: theme.palette.success.main }}
                      >
                        S/ {cambioLocal.toFixed(2)}
                      </span>
                    </div>
                  </div>
                )}

                {/* Mostrar mensaje si el monto es insuficiente */}
                {pagoConLocal &&
                  parseFloat(pagoConLocal) < totalGeneralPersonalizado && (
                    <div
                      className="p-2 rounded-lg text-sm text-center"
                      style={{
                        backgroundColor: theme.palette.error?.main + "20",
                        color: theme.palette.error?.main,
                      }}
                    >
                      ⚠️ El monto ingresado es insuficiente. Falta S/{" "}
                      {(
                        totalGeneralPersonalizado - parseFloat(pagoConLocal)
                      ).toFixed(2)}
                    </div>
                  )}
              </div>
            )}

            <button
              onClick={handleFinalizarClick}
              disabled={
                !metodoPago ||
                (efectivoSeleccionado &&
                  (!pagoConLocal ||
                    Number(pagoConLocal) < totalGeneralPersonalizado)) ||
                (tipoComprobante === "01" && !clienteTieneDatosFactura())
              }
              className="w-full rounded-lg px-4 py-3 text-lg font-medium text-white disabled:opacity-50"
              style={{ backgroundColor: theme.palette.success.main }}
            >
              <CheckCircle className="mr-2 inline" size={20} />
              Finalizar Venta
            </button>
          </div>
        )}
      </div>

      <ConfirmVentaModal
        theme={theme}
        open={showConfirmModal}
        isSaving={isSaving}
        cliente={cliente}
        rutaSeleccionada={rutaSeleccionada}
        metodoPago={metodoPago}
        tipoComprobante={tipoComprobante}
        asientosSeleccionados={asientosSeleccionados}
        encomiendas={encomiendas}
        totalGeneralPersonalizado={totalGeneralPersonalizado}
        getRucCliente={getRucCliente}
        getRazonSocialCliente={getRazonSocialCliente}
        generarJSONVenta={generarJSONVenta}
        onClose={() => setShowConfirmModal(false)}
        onConfirm={handleGuardarComprobante}
      />

      <PostVentaModal
        theme={theme}
        open={showPostVentaModal}
        onClose={handleCerrarPostVenta}
        cliente={cliente}
        rutaSeleccionada={rutaSeleccionada}
        busSeleccionado={busSeleccionado}
        asientosSeleccionados={asientosSeleccionados}
        encomiendas={encomiendas}
        metodoPago={metodoPago}
        tipoComprobante={tipoComprobante}
        totalGeneralPersonalizado={totalGeneralPersonalizado}
        subtotal={subtotal}
        igv={igv}
        operacionesGravadas={operacionesGravadas}
        descuento={descuento}
        precioAsientoActual={precioAsientoActual}
        totalAsientosPersonalizado={totalAsientosPersonalizado}
        selectedCashier={selectedCashier}
        getRucCliente={getRucCliente}
        getRazonSocialCliente={getRazonSocialCliente}
        responseData={responseData}
      />
    </div>
  );
};

export default Step6;

// Step5.tsx
import { useTheme } from "@mui/material";
import {
    AlertCircle,
    Package,
    Plus,
    Ruler,
    Scale,
    Trash2
} from "lucide-react";
import { useEffect, useState } from "react";
import { useAddProduct } from "../../hooks/useCaja";
import type { BusAvailabilityResponse } from "../../interface/busAvailability";
import type { MyCashiersResponse } from "../../interface/caja.interface";
import type { Encomiendas, Recipient } from "../../interface/post.interface";
import BusDataStepseis from "../components/step5/busdata.component";
import InfoStepseis from "../components/step5/info.component";
import SobrecargaStepseis from "../components/step5/sobrecarga.component";

interface Step5Props {
    selectedCashier: MyCashiersResponse | null;
    setStep: (step: number) => void;
    busData?: BusAvailabilityResponse;
    onEncomiendasChange?: (encomiendas: Encomiendas[], total: number) => void;
}

// Calcular volumen en metros cúbicos
const calcularVolumen = (
    length: number,
    width: number,
    height: number,
): number => {
    return length * width * height;
};

// Calcular precio basado en peso y volumen
const calcularPrecioPaquete = (
    weight: number,
    length: number,
    width: number,
    height: number,
    pricePerKg: number,
    pricePerM3: number,
): number => {
    const volumen = calcularVolumen(length, width, height);
    const precioPorPeso = weight * pricePerKg;
    const precioPorVolumen = volumen * pricePerM3;
    return Math.max(precioPorPeso, precioPorVolumen);
};

// Estado interno de una encomienda en edición
interface EncomiendaInterna {
    id: number;
    description: string;
    weight: number;
    length: number;
    width: number;
    height: number;
    photoUrl: string;
    recipient: Recipient;
}

const Step5 = ({
    setStep,
    selectedCashier,
    busData,
    onEncomiendasChange,
}: Step5Props) => {
    const theme = useTheme();
    const { mutate: addToCart/* , isPending */ } = useAddProduct();
    // Estado interno de encomiendas (para edición)
    const [encomiendasInternas, setEncomiendasInternas] = useState<
        EncomiendaInterna[]
    >([]);

    // Estado para el destinatario actual (se aplica a todas las encomiendas)
    const [recipientActual, setRecipientActual] = useState<Recipient>({
        fullName: "",
        phoneNumber: "",
        address: "",
        identificationDocument: "",
        secretWord: "",
    });

    // Obtener límites del bus
    const maxWeight = (busData?.bus.packageMaxWeight ?? 25000) / 1000;
    const maxLength = (busData?.bus.packageMaxLength ?? 1000) / 1000;
    const maxWidth = (busData?.bus.packageMaxWidth ?? 1000) / 1000;
    const maxHeight = (busData?.bus.packageMaxHeight ?? 1000) / 1000;

    const pricePerKg = busData?.bus.packagePricePerKg || 0;
    const pricePerM3 = busData?.bus.packagePricePerM3 || 0;
    const allowPackages = busData?.bus.allowPackages || false;

    // Convertir encomiendas internas al formato final
    const convertirAEncomiendasFinales = (
        internas: EncomiendaInterna[],
    ): Encomiendas[] => {
        return internas.map((interna) => {
            const precioUnitario = calcularPrecioPaquete(
                interna.weight,
                interna.length,
                interna.width,
                interna.height,
                pricePerKg,
                pricePerM3,
            );

            return {
                recipient: interna.recipient,
                description: interna.description,
                photoUrl: interna.photoUrl,
                weight: interna.weight,
                length: interna.length,
                width: interna.width,
                height: interna.height,
                totalPrice: precioUnitario,
            };
        });
    };

    // Notificar al padre cuando cambian las encomiendas
    useEffect(() => {
        const encomiendasFinales =
            convertirAEncomiendasFinales(encomiendasInternas);
        const total = encomiendasFinales.reduce(
            (sum, enc) => sum + enc.totalPrice,
            0,
        );
        onEncomiendasChange?.(encomiendasFinales, total);
    }, [encomiendasInternas, pricePerKg, pricePerM3]);

    // Validar si un paquete cabe en el bus
    const validarPaquete = (
        length: number,
        width: number,
        height: number,
        weight: number,
    ): { valido: boolean; razon?: string } => {
        if (length > maxLength) {
            return {
                valido: false,
                razon: `Largo ${length.toFixed(2)}m excede el máximo ${maxLength.toFixed(2)}m`,
            };
        }
        if (width > maxWidth) {
            return {
                valido: false,
                razon: `Ancho ${width.toFixed(2)}m excede el máximo ${maxWidth.toFixed(2)}m`,
            };
        }
        if (height > maxHeight) {
            return {
                valido: false,
                razon: `Alto ${height.toFixed(2)}m excede el máximo ${maxHeight.toFixed(2)}m`,
            };
        }
        if (weight > maxWeight) {
            return {
                valido: false,
                razon: `Peso ${weight.toFixed(2)}kg excede el máximo ${maxWeight}kg`,
            };
        }
        return { valido: true };
    };

    // Agregar nueva encomienda (INTERNAMENTE)
    const agregarEncomienda = () => {
        const nuevaEncomienda: EncomiendaInterna = {
            id: Date.now(),
            description: "",
            weight: 0,
            length: 0,
            width: 0,
            height: 0,
            photoUrl: "",
            recipient: { ...recipientActual },
        };
        setEncomiendasInternas([...encomiendasInternas, nuevaEncomienda]);
    };

    // Actualizar encomienda (INTERNAMENTE)
    const actualizarEncomienda = (id: number, campo: string, valor: any) => {
        setEncomiendasInternas(
            encomiendasInternas.map((enc) =>
                enc.id === id ? { ...enc, [campo]: valor } : enc,
            ),
        );
    };

    // Eliminar encomienda (INTERNAMENTE)
    const eliminarEncomienda = (id: number) => {
        setEncomiendasInternas(encomiendasInternas.filter((enc) => enc.id !== id));
    };

    // Actualizar destinatario (se aplica a todas las encomiendas)
    const actualizarRecipient = (campo: keyof Recipient, valor: string) => {
        const nuevoRecipient = { ...recipientActual, [campo]: valor };
        setRecipientActual(nuevoRecipient);

        // Actualizar el recipient en todas las encomiendas existentes
        setEncomiendasInternas(
            encomiendasInternas.map((enc) => ({
                ...enc,
                recipient: nuevoRecipient,
            })),
        );
    };

    // Calcular totales acumulados
    const pesoTotalAcumulado = encomiendasInternas.reduce(
        (total, enc) => total + (enc.weight || 0),
        0,
    );
    const cantidadTotalPaquetes = encomiendasInternas.length;

    const LIMITE_PESO_TOTAL = maxWeight;
    const LIMITE_CANTIDAD_PAQUETES = 1;

    const haySobrecargaPeso = pesoTotalAcumulado > LIMITE_PESO_TOTAL;
    const haySobrecargaCantidad =
        cantidadTotalPaquetes > LIMITE_CANTIDAD_PAQUETES;
    const haySobrecarga = haySobrecargaPeso || haySobrecargaCantidad;

    const porcentajeCapacidadPeso = Math.min(
        (pesoTotalAcumulado / LIMITE_PESO_TOTAL) * 100,
        100,
    );

    const recipientCompleto = () => {
        if (encomiendasInternas.length === 0) return true;
        return (
            recipientActual.fullName?.trim() &&
            recipientActual.identificationDocument?.trim() &&
            recipientActual.secretWord?.trim()
        );
    };

    const handleContinuar = () => {
        if (encomiendasInternas.length === 0) {
            setStep(6);
            return;
        }
        const encomienda = encomiendasInternas[0];

        const precioUnitario = encomienda
            ? calcularPrecioPaquete(
                encomienda.weight,
                encomienda.length,
                encomienda.width,
                encomienda.height,
                pricePerKg,
                pricePerM3,
            )
            : 0;

        addToCart(
            {
                name_description: "SERVICIO DE ENVÍO DE ENCOMIENDAS",
                cantidad: 1,
                precio_unitario: precioUnitario,
                moneda: "PEN",
                id_parent: selectedCashier?.terminal.id!,
                codigoafectacion: "10",
                icbper: 0,
            },
            {
                onSuccess: () => {
                    setStep(6);
                },
                onError: (error) => {
                    console.error("Error al agregar al carrito:", error);
                },
            },
        );
    };

    if (!allowPackages) {
        return (
            <div
                className="rounded-xl p-6"
                style={{ backgroundColor: theme.palette.background.paper }}
            >
                <div className="text-center py-12">
                    <AlertCircle
                        size={48}
                        className="mx-auto mb-4"
                        style={{ color: theme.palette.warning.main }}
                    />
                    <h2 className="text-xl font-bold mb-2">
                        Este bus no acepta encomiendas
                    </h2>
                    <p
                        className="text-sm"
                        style={{ color: theme.palette.text.secondary }}
                    >
                        El bus seleccionado no permite el transporte de encomiendas
                    </p>
                    <button
                        onClick={() => setStep(6)}
                        className="mt-6 px-4 py-2 rounded-lg font-medium text-white"
                        style={{ backgroundColor: theme.palette.primary.main }}
                    >
                        Continuar a Pago
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div
            className="rounded-xl p-6"
            style={{ backgroundColor: theme.palette.background.paper }}
        >
            {/* Información del bus */}
            {busData && <BusDataStepseis theme={theme} busData={busData} />}

            {/* Indicador de sobrecarga */}
            {encomiendasInternas.length > 0 && (
                <SobrecargaStepseis
                    theme={theme}
                    porcentajeCapacidadPeso={porcentajeCapacidadPeso}
                    haySobrecarga={haySobrecarga}
                    haySobrecargaPeso={haySobrecargaPeso}
                    haySobrecargaCantidad={haySobrecargaCantidad}
                    pesoTotalAcumulado={pesoTotalAcumulado}
                    LIMITE_CANTIDAD_PAQUETES={LIMITE_CANTIDAD_PAQUETES}
                    LIMITE_PESO_TOTAL={LIMITE_PESO_TOTAL}
                    cantidadTotalPaquetes={cantidadTotalPaquetes}
                />
            )}

            {/* Información del Destinatario */}
            {encomiendasInternas.length > 0 && (
                <InfoStepseis
                    theme={theme}
                    destinatario={recipientActual}
                    setDestinatario={actualizarRecipient}
                />
            )}

            <h2 className="text-xl font-bold mb-6 flex items-center gap-3">
                <Package size={24} />
                Paquetes a Enviar ({encomiendasInternas.length} paquete
                {encomiendasInternas.length !== 1 ? "s" : ""})
            </h2>

            <div className="space-y-4">
                <div
                    className="p-4 rounded-lg"
                    style={{ backgroundColor: theme.palette.action.hover }}
                >
                    <div className="flex justify-between items-center mb-4">
                        <div>
                            <h3 className="font-semibold">Agregar Paquete</h3>
                            <p
                                className="text-sm"
                                style={{ color: theme.palette.text.secondary }}
                            >
                                Peso máx: {maxWeight}kg • Dim. máx: {maxLength.toFixed(2)}m ×{" "}
                                {maxWidth.toFixed(2)}m × {maxHeight.toFixed(2)}m
                                {pricePerKg > 0 && ` • S/ ${pricePerKg}/kg`}
                                {pricePerM3 > 0 && ` • S/ ${pricePerM3}/m³`}
                            </p>
                        </div>
                        <button
                            onClick={agregarEncomienda}
                            className="px-4 py-2 rounded-lg font-medium flex items-center gap-2"
                            style={{
                                backgroundColor: theme.palette.primary.main,
                                color: "white",
                            }}
                            disabled={haySobrecarga || encomiendasInternas.length >= 1}
                        >
                            <Plus size={18} />
                            Agregar Paquete
                        </button>
                    </div>

                    {encomiendasInternas.length === 0 ? (
                        <div className="text-center py-8">
                            <Package size={48} className="mx-auto mb-4 opacity-50" />
                            <p className="text-lg font-medium">No hay paquetes agregados</p>
                            <p
                                className="text-sm mt-2"
                                style={{ color: theme.palette.text.secondary }}
                            >
                                Agregue los paquetes que el cliente desea enviar
                            </p>
                            <p
                                className="text-xs mt-2"
                                style={{ color: theme.palette.info.main }}
                            >
                                💡 Si no hay paquetes, puede continuar directamente al siguiente
                                paso
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {encomiendasInternas.map((enc, index) => {
                                const validacion = validarPaquete(
                                    enc.length || 0,
                                    enc.width || 0,
                                    enc.height || 0,
                                    enc.weight || 0,
                                );
                                const invalido = !validacion.valido;

                                return (
                                    <div
                                        key={enc.id}
                                        className="p-4 rounded-lg"
                                        style={{
                                            backgroundColor: theme.palette.background.default,
                                            border: `1px solid ${invalido ? theme.palette.error.main : theme.palette.divider}`,
                                        }}
                                    >
                                        <div className="flex justify-between items-start mb-4">
                                            <h4 className="font-medium">Paquete #{index + 1}</h4>
                                            <button
                                                onClick={() => eliminarEncomienda(enc.id)}
                                                className="p-1 rounded"
                                                style={{ color: theme.palette.error.main }}
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                                            <div className="md:col-span-2">
                                                <label className="block text-sm font-medium mb-2">
                                                    Descripción
                                                </label>
                                                <input
                                                    type="text"
                                                    value={enc.description || ""}
                                                    onChange={(e) =>
                                                        actualizarEncomienda(
                                                            enc.id,
                                                            "description",
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder="Ej: Caja de ropa"
                                                    className="w-full px-3 py-2 rounded-lg"
                                                    style={{
                                                        backgroundColor: theme.palette.background.paper,
                                                        color: theme.palette.text.primary,
                                                        border: `1px solid ${theme.palette.divider}`,
                                                    }}
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium mb-2">
                                                    <Scale size={16} className="inline mr-2" />
                                                    Peso (kg)
                                                </label>
                                                <input
                                                    type="number"
                                                    step="0.1"
                                                    value={enc.weight || 0}
                                                    onChange={(e) =>
                                                        actualizarEncomienda(
                                                            enc.id,
                                                            "weight",
                                                            parseFloat(e.target.value) || 0,
                                                        )
                                                    }
                                                    className="w-full px-3 py-2 rounded-lg"
                                                    style={{
                                                        backgroundColor: theme.palette.background.paper,
                                                        color: theme.palette.text.primary,
                                                        border: `1px solid ${invalido && (enc.weight || 0) > maxWeight ? theme.palette.error.main : theme.palette.divider}`,
                                                    }}
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium mb-2">
                                                    <Ruler size={16} className="inline mr-2" />
                                                    Largo (m)
                                                </label>
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    value={enc.length || 0}
                                                    onChange={(e) =>
                                                        actualizarEncomienda(
                                                            enc.id,
                                                            "length",
                                                            parseFloat(e.target.value) || 0,
                                                        )
                                                    }
                                                    className="w-full px-3 py-2 rounded-lg"
                                                    style={{
                                                        backgroundColor: theme.palette.background.paper,
                                                        color: theme.palette.text.primary,
                                                        border: `1px solid ${invalido && (enc.length || 0) > maxLength ? theme.palette.error.main : theme.palette.divider}`,
                                                    }}
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium mb-2">
                                                    Ancho (m)
                                                </label>
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    value={enc.width || 0}
                                                    onChange={(e) =>
                                                        actualizarEncomienda(
                                                            enc.id,
                                                            "width",
                                                            parseFloat(e.target.value) || 0,
                                                        )
                                                    }
                                                    className="w-full px-3 py-2 rounded-lg"
                                                    style={{
                                                        backgroundColor: theme.palette.background.paper,
                                                        color: theme.palette.text.primary,
                                                        border: `1px solid ${invalido && (enc.width || 0) > maxWidth ? theme.palette.error.main : theme.palette.divider}`,
                                                    }}
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium mb-2">
                                                    Alto (m)
                                                </label>
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    value={enc.height || 0}
                                                    onChange={(e) =>
                                                        actualizarEncomienda(
                                                            enc.id,
                                                            "height",
                                                            parseFloat(e.target.value) || 0,
                                                        )
                                                    }
                                                    className="w-full px-3 py-2 rounded-lg"
                                                    style={{
                                                        backgroundColor: theme.palette.background.paper,
                                                        color: theme.palette.text.primary,
                                                        border: `1px solid ${invalido && (enc.height || 0) > maxHeight ? theme.palette.error.main : theme.palette.divider}`,
                                                    }}
                                                />
                                            </div>
                                        </div>

                                        {invalido && (
                                            <p
                                                className="text-xs mt-2"
                                                style={{ color: theme.palette.error.main }}
                                            >
                                                ⚠️ {validacion.razon}
                                            </p>
                                        )}

                                        <div
                                            className="flex justify-end items-center mt-4 pt-4 border-t"
                                            style={{ borderColor: theme.palette.divider }}
                                        >
                                            <div className="text-right">
                                                <p
                                                    className="text-sm"
                                                    style={{ color: theme.palette.text.secondary }}
                                                >
                                                    Precio:
                                                </p>
                                                <p
                                                    className="font-bold"
                                                    style={{ color: theme.palette.primary.main }}
                                                >
                                                    S/{" "}
                                                    {calcularPrecioPaquete(
                                                        enc.weight,
                                                        enc.length,
                                                        enc.width,
                                                        enc.height,
                                                        pricePerKg,
                                                        pricePerM3,
                                                    ).toFixed(2)}
                                                </p>
                                                <p
                                                    className="text-xs"
                                                    style={{ color: theme.palette.text.secondary }}
                                                >
                                                    Vol:{" "}
                                                    {(enc.length * enc.width * enc.height).toFixed(3)}m³
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            {/* Resumen final */}
            {encomiendasInternas.length > 0 && recipientCompleto() && (
                <div
                    className="mt-4 p-4 rounded-lg"
                    style={{
                        backgroundColor: theme.palette.success.main + "20",
                        border: `1px solid ${theme.palette.success.main}`,
                    }}
                >
                    <div className="flex justify-between items-center">
                        <div>
                            <p className="text-sm font-medium">
                                Total de paquetes: {cantidadTotalPaquetes}
                            </p>
                            <p className="text-sm">
                                Destinatario: {recipientActual.fullName}
                            </p>
                        </div>
                        <div className="text-right">
                            <p className="text-sm">Total a pagar:</p>
                            <p
                                className="text-xl font-bold"
                                style={{ color: theme.palette.success.main }}
                            >
                                S/{" "}
                                {encomiendasInternas
                                    .reduce(
                                        (total, enc) =>
                                            total +
                                            calcularPrecioPaquete(
                                                enc.weight,
                                                enc.length,
                                                enc.width,
                                                enc.height,
                                                pricePerKg,
                                                pricePerM3,
                                            ),
                                        0,
                                    )
                                    .toFixed(2)}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Botón de continuar */}
            <button
                onClick={handleContinuar}
                className="w-full mt-6 px-4 py-3 rounded-lg font-medium text-white"
                style={{
                    backgroundColor:
                        haySobrecarga ||
                            (encomiendasInternas.length > 0 && !recipientCompleto())
                            ? theme.palette.error.main
                            : theme.palette.primary.main,
                    opacity:
                        haySobrecarga ||
                            (encomiendasInternas.length > 0 && !recipientCompleto())
                            ? 0.7
                            : 1,
                    cursor:
                        haySobrecarga ||
                            (encomiendasInternas.length > 0 && !recipientCompleto())
                            ? "not-allowed"
                            : "pointer",
                }}
                disabled={
                    haySobrecarga ||
                    (encomiendasInternas.length > 0 && !recipientCompleto())
                }
            >
                {haySobrecarga ||
                    (encomiendasInternas.length > 0 && !recipientCompleto())
                    ? haySobrecarga
                        ? "⚠️ Hay sobrecarga, no se puede continuar"
                        : "⚠️ Complete los datos del destinatario para continuar"
                    : encomiendasInternas.length === 0
                        ? "Continuar a Pago (Sin encomiendas)"
                        : `Continuar a Pago (${cantidadTotalPaquetes} paquete${cantidadTotalPaquetes !== 1 ? "s" : ""})`}
            </button>
        </div>
    );
};

export default Step5;

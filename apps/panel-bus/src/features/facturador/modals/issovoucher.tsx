import { useState } from "react";
import Modal from "@mui/material/Modal";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import { useTheme } from "@mui/material/styles";

import { Button } from "../../../ui/buttons/Buttons";
import { useIssueVoucher } from "../hooks/facturador.hook";
import type { IssueVoucherData } from "../types/issuVoucher.type";

interface IssueVoucherModelprops {
    openFacturador: boolean;
    setOpenFacturador: (open: boolean) => void;
}

const initialState: IssueVoucherData = {
    idProducto: 25,
    cantidadPos: 2,
    moneda: "PEN",
    tipo_desc: "P",
    descuentoGlobal: 10,
    descuentoGlobalP: 5,
    tipo_cambio: 3.75,
    descuentoLineaPos: 2,
    tipoigvLineaPos: 10,
    precioUnitarioLineaPos: 118,
    valorUnitarioLineaPos: 100,
    igvLineaPos: 18,
    icbperLineaPos: 0.5,
    editar_item: "NO",
    idSucursal: 1,
};

const IssoVoucherModal = ({
    openFacturador,
    setOpenFacturador,
}: IssueVoucherModelprops) => {
    const { mutate, isPending } = useIssueVoucher();
    const theme = useTheme();

    const [form, setForm] = useState<IssueVoucherData>(initialState);
    const [htmlResponse, setHtmlResponse] = useState("");

    const handleChange = (
        field: keyof IssueVoucherData,
        value: string | number
    ) => {
        setForm((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const handleSubmit = () => {
        mutate(form, {
            onSuccess: (response: any) => {
                setHtmlResponse(response.html);
            },
        });
    };

    return (
        <Modal open={openFacturador} onClose={() => setOpenFacturador(false)}>
            <div
                className="absolute top-1/2 left-1/2 max-h-[95vh] w-full max-w-6xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-lg p-6 shadow-lg"
                style={{
                    backgroundColor: theme.palette.background.paper,
                    color: theme.palette.text.primary,
                }}
            >
                <h2 className="mb-6 text-xl font-bold">
                    Emitir Comprobante de Pago
                </h2>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <TextField
                        label="ID Producto"
                        type="number"
                        fullWidth
                        value={form.idProducto}
                        onChange={(e) =>
                            handleChange("idProducto", Number(e.target.value))
                        }
                    />

                    <TextField
                        label="Cantidad"
                        type="number"
                        fullWidth
                        value={form.cantidadPos}
                        onChange={(e) =>
                            handleChange("cantidadPos", Number(e.target.value))
                        }
                    />

                    <TextField
                        select
                        label="Moneda"
                        fullWidth
                        value={form.moneda}
                        onChange={(e) =>
                            handleChange("moneda", e.target.value)
                        }
                    >
                        <MenuItem value="PEN">PEN</MenuItem>
                        <MenuItem value="USD">USD</MenuItem>
                    </TextField>

                    <TextField
                        select
                        label="Tipo Desc."
                        fullWidth
                        value={form.tipo_desc}
                        onChange={(e) =>
                            handleChange("tipo_desc", e.target.value)
                        }
                    >
                        <MenuItem value="P">Porcentaje</MenuItem>
                        <MenuItem value="M">Monto</MenuItem>
                    </TextField>

                    <TextField
                        label="Descuento Global"
                        type="number"
                        fullWidth
                        value={form.descuentoGlobal}
                        onChange={(e) =>
                            handleChange(
                                "descuentoGlobal",
                                Number(e.target.value)
                            )
                        }
                    />

                    <TextField
                        label="Descuento Global %"
                        type="number"
                        fullWidth
                        value={form.descuentoGlobalP}
                        onChange={(e) =>
                            handleChange(
                                "descuentoGlobalP",
                                Number(e.target.value)
                            )
                        }
                    />

                    <TextField
                        label="Tipo Cambio"
                        type="number"
                        fullWidth
                        value={form.tipo_cambio}
                        onChange={(e) =>
                            handleChange(
                                "tipo_cambio",
                                Number(e.target.value)
                            )
                        }
                    />

                    <TextField
                        label="Descuento Línea"
                        type="number"
                        fullWidth
                        value={form.descuentoLineaPos}
                        onChange={(e) =>
                            handleChange(
                                "descuentoLineaPos",
                                Number(e.target.value)
                            )
                        }
                    />

                    <TextField
                        label="Tipo IGV Línea"
                        type="number"
                        fullWidth
                        value={form.tipoigvLineaPos}
                        onChange={(e) =>
                            handleChange(
                                "tipoigvLineaPos",
                                Number(e.target.value)
                            )
                        }
                    />

                    <TextField
                        label="Precio Unitario"
                        type="number"
                        fullWidth
                        value={form.precioUnitarioLineaPos}
                        onChange={(e) =>
                            handleChange(
                                "precioUnitarioLineaPos",
                                Number(e.target.value)
                            )
                        }
                    />

                    <TextField
                        label="Valor Unitario"
                        type="number"
                        fullWidth
                        value={form.valorUnitarioLineaPos}
                        onChange={(e) =>
                            handleChange(
                                "valorUnitarioLineaPos",
                                Number(e.target.value)
                            )
                        }
                    />

                    <TextField
                        label="IGV Línea"
                        type="number"
                        fullWidth
                        value={form.igvLineaPos}
                        onChange={(e) =>
                            handleChange(
                                "igvLineaPos",
                                Number(e.target.value)
                            )
                        }
                    />

                    <TextField
                        label="ICBPER Línea"
                        type="number"
                        fullWidth
                        value={form.icbperLineaPos}
                        onChange={(e) =>
                            handleChange(
                                "icbperLineaPos",
                                Number(e.target.value)
                            )
                        }
                    />

                    <TextField
                        select
                        label="Editar Item"
                        fullWidth
                        value={form.editar_item}
                        onChange={(e) =>
                            handleChange(
                                "editar_item",
                                e.target.value
                            )
                        }
                    >
                        <MenuItem value="SI">SI</MenuItem>
                        <MenuItem value="NO">NO</MenuItem>
                    </TextField>

                    <TextField
                        label="ID Sucursal"
                        type="number"
                        fullWidth
                        value={form.idSucursal}
                        onChange={(e) =>
                            handleChange(
                                "idSucursal",
                                Number(e.target.value)
                            )
                        }
                    />
                </div>

                <div className="mt-6 flex justify-end gap-2">
                    <Button
                        onClick={() => setOpenFacturador(false)}
                        disabled={isPending}
                    >
                        Cancelar
                    </Button>

                    <Button
                        onClick={handleSubmit}
                        disabled={isPending}
                    >
                        {isPending ? "Emitiendo..." : "Emitir Factura"}
                    </Button>
                </div>

                {htmlResponse && (
                    <div className="mt-8">
                        <h3 className="mb-4 text-lg font-semibold">
                            HTML Renderizado
                        </h3>

                        <iframe
                            title="voucher-html"
                            className="h-[600px] w-full rounded border bg-white"
                            srcDoc={htmlResponse}
                        />
                    </div>
                )}
            </div>
        </Modal>
    );
};

export default IssoVoucherModal;
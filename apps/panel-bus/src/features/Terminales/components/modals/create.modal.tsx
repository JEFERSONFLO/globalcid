import { useTheme } from "@mui/material";
import { AlertCircle, Loader2, Plus, Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useCreateTerminal, useUbigeo } from "../../hook/useTerminal";
import type { TerminalDTO } from "../../interfaces/Terminal.interface";

interface ModalCrearTerminalProps {
    open: boolean;
    onClose: () => void;
    onSuccess?: () => void;
}

// Datos predefinidos para los tipos de comprobante
const TIPO_COMPROBANTES = [
    { label: "Factura Electrónica", tipocomp: "01", serieBase: "F", ejemplo: "F001" },
    { label: "Boleta Electrónica", tipocomp: "03", serieBase: "B", ejemplo: "B001" },
    { label: "Nota de crédito modifica Factura", tipocomp: "07", serieBase: "FN", ejemplo: "FN01" },
    { label: "Nota de Crédito modifica una Boleta", tipocomp: "08", serieBase: "BN", ejemplo: "BN01" },
    { label: "Nota de Débito modifica una Factura", tipocomp: "09", serieBase: "FD", ejemplo: "FD01" },
    { label: "Nota de Débito modifica una Boleta", tipocomp: "02", serieBase: "BD", ejemplo: "BD01" },
    { label: "Guía de Remisión", tipocomp: "00", serieBase: "T", ejemplo: "T001" },
    { label: "Nota de venta", tipocomp: "04", serieBase: "N", ejemplo: "N001" },
    { label: "Cotizaciones", tipocomp: "05", serieBase: "C", ejemplo: "C001" },
];

// Valores iniciales de serie según el ejemplo
const VALORES_INICIALES_SERIE = [
    "F001", "B001", "FN01", "BN01", "FD01", "BD01", "T001", "N001", "C001",
];

interface UbigeoOption {
    ubigeo: string;
    departamento: string;
    provincia: string;
    distrito: string;
    displayName: string;
}

const ModalCrearTerminal = ({ open, onClose, onSuccess }: ModalCrearTerminalProps) => {
    const theme = useTheme();
    const { mutate: createTerminal, isPending: isSaving } = useCreateTerminal();
    const { data: ubigeoData, isLoading: isLoadingUbigeos } = useUbigeo();

    const [formData, setFormData] = useState<Partial<TerminalDTO>>({
        codigo: "",
        nombre: "",
        direccion: "",
        pais: "PERU",
        departamento: "",
        provincia: "",
        distrito: "",
        ubigeo: "",
        telefono: "",
        correo: "",
        id_empresa: 1,
        serie: [...VALORES_INICIALES_SERIE],
        ccorrelativo: [0, 0, 0, 0, 0, 0, 0, 0, 0],
        tipocomp: ["01", "03", "07", "08", "09", "02", "00", "04", "05"],
    });

    const [localError, setLocalError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // Crear lista de todas las ubicaciones posibles
    const ubicacionesList = useMemo<UbigeoOption[]>(() => {
        if (!ubigeoData?.ubigeos) return [];

        const uniqueMap = new Map<string, UbigeoOption>();

        ubigeoData.ubigeos.forEach((ubigeo) => {
            const key = ubigeo.ubigeo;
            if (!uniqueMap.has(key)) {
                uniqueMap.set(key, {
                    ubigeo: ubigeo.ubigeo,
                    departamento: ubigeo.name,
                    provincia: ubigeo.nombre_provincia,
                    distrito: ubigeo.nombre_distrito,
                    displayName: `${ubigeo.nombre_distrito} - ${ubigeo.nombre_provincia} - ${ubigeo.name} (${ubigeo.ubigeo})`
                });
            }
        });

        return Array.from(uniqueMap.values());
    }, [ubigeoData]);

    // Filtrar ubicaciones según el término de búsqueda
    const filteredUbicaciones = useMemo(() => {
        if (!searchTerm.trim()) return [];
        const term = searchTerm.toLowerCase();
        return ubicacionesList.filter(ub =>
            ub.departamento.toLowerCase().includes(term) ||
            ub.provincia.toLowerCase().includes(term) ||
            ub.distrito.toLowerCase().includes(term) ||
            ub.ubigeo.includes(term)
        ).slice(0, 10);
    }, [ubicacionesList, searchTerm]);

    // Cerrar dropdown al hacer click fuera
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setShowDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (localError) setLocalError("");
    };

    // Seleccionar ubicación
    const handleSelectUbicacion = (ubicacion: UbigeoOption) => {
        setFormData((prev) => ({
            ...prev,
            departamento: ubicacion.departamento,
            provincia: ubicacion.provincia,
            distrito: ubicacion.distrito,
            ubigeo: ubicacion.ubigeo,
        }));
        setSearchTerm(ubicacion.displayName);
        setShowDropdown(false);
        if (localError) setLocalError("");
    };

    const handleSerieChange = (index: number, value: string) => {
        const nuevasSeries = [...(formData.serie as string[])];
        nuevasSeries[index] = value.toUpperCase();
        setFormData((prev) => ({ ...prev, serie: nuevasSeries }));
    };

    const handleCorrelativoChange = (index: number, value: string) => {
        const nuevosCorrelativos = [...(formData.ccorrelativo as number[])];
        const numValue = parseInt(value) || 0;
        nuevosCorrelativos[index] = numValue;
        setFormData((prev) => ({ ...prev, ccorrelativo: nuevosCorrelativos }));
    };

    const generarSerieAutomatica = () => {
        const codigo = formData.codigo || "001";
        const nuevasSeries = TIPO_COMPROBANTES.map((tipo) => {
            const numeroSerie = codigo.padStart(3, '0');
            return `${tipo.serieBase}${numeroSerie}`;
        });
        setFormData((prev) => ({ ...prev, serie: nuevasSeries }));
    };

    const validateForm = () => {
        if (!formData.codigo?.trim()) {
            setLocalError("El código es requerido");
            return false;
        }
        if (!formData.nombre?.trim()) {
            setLocalError("El nombre es requerido");
            return false;
        }
        if (!formData.departamento?.trim()) {
            setLocalError("Debe seleccionar una ubicación válida");
            return false;
        }

        const seriesCompletas = (formData.serie as string[]).every(s => s && s.trim() !== "");
        if (!seriesCompletas) {
            setLocalError("Debe completar todas las series");
            return false;
        }

        return true;
    };

    const handleSubmit = () => {
        if (validateForm()) {
            const terminalData: TerminalDTO = {
                codigo: formData.codigo!,
                nombre: formData.nombre!,
                direccion: formData.direccion || "",
                pais: "PERU",
                departamento: formData.departamento!,
                provincia: formData.provincia || "",
                distrito: formData.distrito || "",
                ubigeo: formData.ubigeo || "",
                telefono: formData.telefono || "",
                correo: formData.correo || "",
                id_empresa: 1, // Enviar como string
                serie: formData.serie as string[],
                ccorrelativo: formData.ccorrelativo as number[],
                tipocomp: formData.tipocomp as string[],
            };

            createTerminal(terminalData, {
                onSuccess: () => {
                    onClose();
                    onSuccess?.();
                },
                onError: (error) => {
                    setLocalError(error.message || "Error al crear la terminal");
                },
            });
        }
    };

    // Limpiar estados al cerrar
    const handleClose = () => {
        setSearchTerm("");
        setShowDropdown(false);
        onClose();
    };

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 overflow-y-auto">
            <div
                className="w-full max-w-[1400px] rounded-xl p-6 max-h-[95vh] overflow-y-auto"
                style={{
                    backgroundColor: theme.palette.background.paper,
                    color: theme.palette.text.primary,
                }}
            >
                <h2 className="text-xl font-bold mb-6">Nueva Terminal</h2>

                {localError && (
                    <div
                        className="mb-4 p-3 rounded-lg flex items-center gap-2"
                        style={{
                            backgroundColor: theme.palette.error.main + "20",
                            color: theme.palette.error.main,
                        }}
                    >
                        <AlertCircle size={18} />
                        <span>{localError}</span>
                    </div>
                )}

                {/* Layout de dos columnas */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Columna Izquierda: Datos de la Terminal */}
                    <div>
                        <h3 className="text-lg font-semibold mb-4 pb-2 border-b" style={{ borderColor: theme.palette.divider }}>
                            Datos de la Terminal
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium mb-2">Código *</label>
                                <input
                                    type="text"
                                    name="codigo"
                                    value={formData.codigo}
                                    onChange={handleInputChange}
                                    placeholder="Ej: 0001"
                                    className="w-full px-3 py-2 rounded-lg"
                                    style={{
                                        backgroundColor: theme.palette.background.default,
                                        color: theme.palette.text.primary,
                                        border: `1px solid ${theme.palette.divider}`,
                                    }}
                                    disabled={isSaving}
                                />
                                <p className="text-xs mt-1" style={{ color: theme.palette.text.secondary }}>
                                    Se usará para generar las series
                                </p>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Nombre *</label>
                                <input
                                    type="text"
                                    name="nombre"
                                    value={formData.nombre}
                                    onChange={handleInputChange}
                                    placeholder="Ej: TERMINAL PRINCIPAL"
                                    className="w-full px-3 py-2 rounded-lg"
                                    style={{
                                        backgroundColor: theme.palette.background.default,
                                        color: theme.palette.text.primary,
                                        border: `1px solid ${theme.palette.divider}`,
                                    }}
                                    disabled={isSaving}
                                />
                            </div>

                            {/* Buscador de Ubicación */}
                            <div className="md:col-span-2 relative" ref={dropdownRef}>
                                <label className="block text-sm font-medium mb-2">Buscar Ubicación *</label>
                                <div className="relative">
                                    <Search
                                        size={18}
                                        className="absolute left-3 top-1/2 transform -translate-y-1/2"
                                        style={{ color: theme.palette.text.secondary }}
                                    />
                                    <input
                                        ref={inputRef}
                                        type="text"
                                        value={searchTerm}
                                        onChange={(e) => {
                                            setSearchTerm(e.target.value);
                                            setShowDropdown(true);
                                        }}
                                        onFocus={() => setShowDropdown(true)}
                                        placeholder="Busca por departamento, provincia, distrito o ubigeo..."
                                        className="w-full pl-10 pr-4 py-2 rounded-lg"
                                        style={{
                                            backgroundColor: theme.palette.background.default,
                                            color: theme.palette.text.primary,
                                            border: `1px solid ${theme.palette.divider}`,
                                        }}
                                        disabled={isSaving || isLoadingUbigeos}
                                    />
                                </div>

                                {/* Dropdown de resultados */}
                                {showDropdown && filteredUbicaciones.length > 0 && (
                                    <div
                                        className="absolute z-10 w-full mt-1 rounded-lg shadow-lg overflow-hidden"
                                        style={{
                                            backgroundColor: theme.palette.background.paper,
                                            border: `1px solid ${theme.palette.divider}`,
                                            maxHeight: "300px",
                                            overflowY: "auto",
                                        }}
                                    >
                                        {filteredUbicaciones.map((ubicacion) => (
                                            <button
                                                key={ubicacion.ubigeo}
                                                onClick={() => handleSelectUbicacion(ubicacion)}
                                                className="w-full text-left px-4 py-2 hover:bg-gray-100 transition-colors"
                                                style={{
                                                    borderBottom: `1px solid ${theme.palette.divider}`,
                                                    color: theme.palette.text.primary,
                                                }}
                                            >
                                                <div className="font-medium">{ubicacion.distrito}</div>
                                                <div className="text-xs" style={{ color: theme.palette.text.secondary }}>
                                                    {ubicacion.provincia} - {ubicacion.departamento} | Ubigeo: {ubicacion.ubigeo}
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                )}

                                {isLoadingUbigeos && (
                                    <div className="text-sm mt-1" style={{ color: theme.palette.text.secondary }}>
                                        Cargando ubicaciones...
                                    </div>
                                )}
                            </div>

                            {/* Campos de ubicación (solo lectura) */}
                            <div>
                                <label className="block text-sm font-medium mb-2">Departamento</label>
                                <input
                                    type="text"
                                    value={formData.departamento}
                                    readOnly
                                    className="w-full px-3 py-2 rounded-lg"
                                    style={{
                                        backgroundColor: theme.palette.action.hover,
                                        color: theme.palette.text.primary,
                                        border: `1px solid ${theme.palette.divider}`,
                                    }}
                                    disabled={true}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Provincia</label>
                                <input
                                    type="text"
                                    value={formData.provincia}
                                    readOnly
                                    className="w-full px-3 py-2 rounded-lg"
                                    style={{
                                        backgroundColor: theme.palette.action.hover,
                                        color: theme.palette.text.primary,
                                        border: `1px solid ${theme.palette.divider}`,
                                    }}
                                    disabled={true}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Distrito</label>
                                <input
                                    type="text"
                                    value={formData.distrito}
                                    readOnly
                                    className="w-full px-3 py-2 rounded-lg"
                                    style={{
                                        backgroundColor: theme.palette.action.hover,
                                        color: theme.palette.text.primary,
                                        border: `1px solid ${theme.palette.divider}`,
                                    }}
                                    disabled={true}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Ubigeo</label>
                                <input
                                    type="text"
                                    value={formData.ubigeo}
                                    readOnly
                                    className="w-full px-3 py-2 rounded-lg"
                                    style={{
                                        backgroundColor: theme.palette.action.hover,
                                        color: theme.palette.text.primary,
                                        border: `1px solid ${theme.palette.divider}`,
                                    }}
                                    disabled={true}
                                />
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium mb-2">Dirección</label>
                                <input
                                    type="text"
                                    name="direccion"
                                    value={formData.direccion}
                                    onChange={handleInputChange}
                                    placeholder="Ej: AV. LOS OLIVOS 123"
                                    className="w-full px-3 py-2 rounded-lg"
                                    style={{
                                        backgroundColor: theme.palette.background.default,
                                        color: theme.palette.text.primary,
                                        border: `1px solid ${theme.palette.divider}`,
                                    }}
                                    disabled={isSaving}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Teléfono</label>
                                <input
                                    type="text"
                                    name="telefono"
                                    value={formData.telefono}
                                    onChange={handleInputChange}
                                    placeholder="Ej: 999888777"
                                    className="w-full px-3 py-2 rounded-lg"
                                    style={{
                                        backgroundColor: theme.palette.background.default,
                                        color: theme.palette.text.primary,
                                        border: `1px solid ${theme.palette.divider}`,
                                    }}
                                    disabled={isSaving}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Correo</label>
                                <input
                                    type="email"
                                    name="correo"
                                    value={formData.correo}
                                    onChange={handleInputChange}
                                    placeholder="Ej: empresa@gmail.com"
                                    className="w-full px-3 py-2 rounded-lg"
                                    style={{
                                        backgroundColor: theme.palette.background.default,
                                        color: theme.palette.text.primary,
                                        border: `1px solid ${theme.palette.divider}`,
                                    }}
                                    disabled={isSaving}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Columna Derecha: Series y Correlativos */}
                    <div>
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-semibold">Series y Correlativos</h3>
                            <button
                                type="button"
                                onClick={generarSerieAutomatica}
                                className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium"
                                style={{
                                    backgroundColor: theme.palette.info.main + "20",
                                    color: theme.palette.info.main,
                                }}
                                disabled={isSaving || !formData.codigo}
                            >
                                <Plus size={16} />
                                Generar Series con Código
                            </button>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse">
                                <thead>
                                    <tr style={{ backgroundColor: theme.palette.action.hover }}>
                                        <th className="text-left p-3 font-semibold">TIPO COMPROBANTE</th>
                                        <th className="text-left p-3 font-semibold">SERIE</th>
                                        <th className="text-left p-3 font-semibold">CORRELATIVO</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {TIPO_COMPROBANTES.map((tipo, index) => (
                                        <tr
                                            key={index}
                                            className="border-b"
                                            style={{ borderColor: theme.palette.divider }}
                                        >
                                            <td className="p-3">
                                                <div className="font-medium">{tipo.label}</div>
                                                <div className="text-xs" style={{ color: theme.palette.text.secondary }}>
                                                    Código: {tipo.tipocomp}
                                                </div>
                                            </td>
                                            <td className="p-3">
                                                <input
                                                    type="text"
                                                    value={(formData.serie as string[])[index] || ""}
                                                    onChange={(e) => handleSerieChange(index, e.target.value)}
                                                    placeholder={`Ej: ${tipo.ejemplo}`}
                                                    className="w-full px-3 py-2 rounded-lg font-mono"
                                                    style={{
                                                        backgroundColor: theme.palette.background.default,
                                                        color: theme.palette.text.primary,
                                                        border: `1px solid ${theme.palette.divider}`,
                                                    }}
                                                    disabled={isSaving}
                                                />
                                            </td>
                                            <td className="p-3">
                                                <input
                                                    type="number"
                                                    value={(formData.ccorrelativo as number[])[index] || 0}
                                                    onChange={(e) => handleCorrelativoChange(index, e.target.value)}
                                                    className="w-32 px-3 py-2 rounded-lg text-right"
                                                    style={{
                                                        backgroundColor: theme.palette.background.default,
                                                        color: theme.palette.text.primary,
                                                        border: `1px solid ${theme.palette.divider}`,
                                                    }}
                                                    disabled={isSaving}
                                                />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Botones */}
                <div className="flex justify-end gap-3 mt-8">
                    <button
                        onClick={handleClose}
                        disabled={isSaving}
                        className="px-4 py-2 rounded-lg font-medium disabled:opacity-50"
                        style={{
                            backgroundColor: theme.palette.action.hover,
                            color: theme.palette.text.primary,
                        }}
                    >
                        Cancelar
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={isSaving}
                        className="px-4 py-2 rounded-lg font-medium text-white flex items-center gap-2 disabled:opacity-50"
                        style={{ backgroundColor: theme.palette.primary.main }}
                    >
                        {isSaving ? (
                            <>
                                <Loader2 size={18} className="animate-spin" />
                                Guardando...
                            </>
                        ) : (
                            "Crear Terminal"
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ModalCrearTerminal;
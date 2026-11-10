import {
    CloudUpload as CloudUploadIcon,
    Help as HelpIcon,
    Upload as UploadIcon
} from "@mui/icons-material";
import { useTheme } from "@mui/material";
import { DownloadIcon, Loader2, MapPin, X } from "lucide-react";
import * as xlsx from 'node-xlsx';
import { useRef, useState } from "react";
import { useCreateRoute } from "../../hook/useRoute";
import type { CreateRouteDto } from "../../service/route.service";
import Help from "../helps/help.route";

interface AddRouteModalProps {
    open: boolean;
    onClose: () => void;
    showSnackbar: (message: string, severity: 'success' | 'error') => void
}

interface UploadStats {
    total: number;
    success: number;
    failed: number;
    errors: string[];
}

interface BulkRouteData {
    name: string;
    origin: string;
    originLat: number;
    originLng: number;
    destination: string;
    destinationLat: number;
    destinationLng: number;
    costPerSeat: number;
    active: boolean;
    tripMode: "RESERVED" | "QUICK" | "BOTH";
}

// Función para obtener coordenadas usando Nominatim (OpenStreetMap)
const getCoordinates = async (address: string): Promise<{ lat: number; lng: number } | null> => {
    try {
        const encodedAddress = encodeURIComponent(address);
        const response = await fetch(
            `https://nominatim.openstreetmap.org/search?q=${encodedAddress}&format=json&limit=1`
        );
        const data = await response.json();

        if (data && data.length > 0) {
            return {
                lat: parseFloat(data[0].lat),
                lng: parseFloat(data[0].lon)
            };
        }
        return null;
    } catch (error) {
        console.error('Error obteniendo coordenadas:', error);
        return null;
    }
};

export const AddRouteModal = ({ open, onClose, showSnackbar }: AddRouteModalProps) => {
    const theme = useTheme();
    const createRouteMutation = useCreateRoute();
    const [showHelp, setShowHelp] = useState(false);
    const [showUploadSection, setShowUploadSection] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [uploadStats, setUploadStats] = useState<UploadStats | null>(null);
    const [validationErrors, setValidationErrors] = useState<string[]>([]);
    const [isLoadingCoords, setIsLoadingCoords] = useState(false);
    const [newRouteForm, setNewRouteForm] = useState<CreateRouteDto>({
        name: '',
        origin: '',
        originLat: 0,
        originLng: 0,
        destination: '',
        destinationLat: 0,
        destinationLng: 0,
        costPerSeat: 0,
        active: true,
        tripMode: "QUICK"
    });

    // Función para obtener coordenadas de un lugar
    const fetchCoordinates = async (place: string, type: 'origin' | 'destination') => {
        if (!place || place.trim().length === 0) {
            showSnackbar('Ingresa un lugar válido', 'error');
            return;
        }

        setIsLoadingCoords(true);
        try {
            const coords = await getCoordinates(place);
            if (coords) {
                if (type === 'origin') {
                    setNewRouteForm(prev => ({
                        ...prev,
                        originLat: coords.lat,
                        originLng: coords.lng
                    }));
                } else {
                    setNewRouteForm(prev => ({
                        ...prev,
                        destinationLat: coords.lat,
                        destinationLng: coords.lng
                    }));
                }
                showSnackbar(`Coordenadas obtenidas para "${place}"`, 'success');
            } else {
                showSnackbar(`No se encontraron coordenadas para "${place}"`, 'error');
            }
        } catch (error) {
            showSnackbar('Error obteniendo coordenadas', 'error');
        } finally {
            setIsLoadingCoords(false);
        }
    };

    // Funciones para carga masiva
    const validateRouteData = (data: any): { isValid: boolean; errors: string[]; routeData: BulkRouteData | null } => {
        const errors: string[] = [];

        if (!data.name || typeof data.name !== 'string' || data.name.trim().length === 0) {
            errors.push(`Nombre es requerido`);
        }

        if (!data.origin || typeof data.origin !== 'string' || data.origin.trim().length === 0) {
            errors.push(`Origen es requerido`);
        }

        if (!data.destination || typeof data.destination !== 'string' || data.destination.trim().length === 0) {
            errors.push(`Destino es requerido`);
        }

        const originLat = parseFloat(data.originLat);
        const originLng = parseFloat(data.originLng);
        const destinationLat = parseFloat(data.destinationLat);
        const destinationLng = parseFloat(data.destinationLng);

        if (isNaN(originLat) || originLat < -90 || originLat > 90) {
            errors.push(`Latitud de origen inválida: ${data.originLat}`);
        }

        if (isNaN(originLng) || originLng < -180 || originLng > 180) {
            errors.push(`Longitud de origen inválida: ${data.originLng}`);
        }

        if (isNaN(destinationLat) || destinationLat < -90 || destinationLat > 90) {
            errors.push(`Latitud de destino inválida: ${data.destinationLat}`);
        }

        if (isNaN(destinationLng) || destinationLng < -180 || destinationLng > 180) {
            errors.push(`Longitud de destino inválida: ${data.destinationLng}`);
        }

        const costPerSeat = parseFloat(data.costPerSeat);
        if (isNaN(costPerSeat) || costPerSeat <= 0) {
            errors.push(`Costo por asiento inválido: ${data.costPerSeat}`);
        }

        // Validar tripMode
        const validTripModes = ["RESERVED", "QUICK", "BOTH"];
        const tripMode = data.tripMode?.toUpperCase();
        if (tripMode && !validTripModes.includes(tripMode)) {
            errors.push(`Modo de viaje inválido: ${data.tripMode}. Debe ser RESERVED, QUICK o BOTH`);
        }

        if (errors.length > 0) {
            return { isValid: false, errors, routeData: null };
        }

        return {
            isValid: true,
            errors: [],
            routeData: {
                name: data.name.trim(),
                origin: data.origin.trim(),
                originLat,
                originLng,
                destination: data.destination.trim(),
                destinationLat,
                destinationLng,
                costPerSeat,
                active: data.active === undefined ? true : Boolean(data.active),
                tripMode: (tripMode as "RESERVED" | "QUICK" | "BOTH") || "QUICK"
            }
        };
    };

    const processExcelFile = (file: File): Promise<BulkRouteData[]> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = (e: ProgressEvent<FileReader>) => {
                try {
                    const data = e.target?.result as ArrayBuffer;
                    const worksheets = xlsx.parse(data);
                    const sheet = worksheets[0];

                    if (!sheet || !sheet.data || sheet.data.length < 2) {
                        reject(new Error('El archivo Excel está vacío'));
                        return;
                    }

                    const rows = sheet.data as any[][];
                    const headers = rows[0].map((h) => String(h));
                    const routes: BulkRouteData[] = [];
                    const errors: string[] = [];

                    for (let i = 1; i < rows.length; i++) {
                        const rowArray = rows[i];
                        if (!rowArray || rowArray.length === 0) continue;

                        const row: Record<string, any> = {};
                        headers.forEach((header: string, index: number) => {
                            row[header] = rowArray[index];
                        });

                        const validation = validateRouteData(row);

                        if (validation.isValid && validation.routeData) {
                            routes.push(validation.routeData);
                        } else {
                            errors.push(`Fila ${i + 1}: ${validation.errors.join(', ')}`);
                        }
                    }

                    if (errors.length > 0) {
                        setValidationErrors(errors);
                    }

                    resolve(routes);
                } catch (error) {
                    reject(new Error('Error procesando el archivo Excel'));
                }
            };

            reader.onerror = () => {
                reject(new Error('Error leyendo el archivo'));
            };

            reader.readAsArrayBuffer(file);
        });
    };

    const processCSVFile = (file: File): Promise<BulkRouteData[]> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = (e) => {
                try {
                    const csvText = e.target?.result as string;
                    const lines = csvText.split('\n');
                    const headers = lines[0].split(',').map(h => h.trim());

                    const routes: BulkRouteData[] = [];
                    const errors: string[] = [];

                    for (let i = 1; i < lines.length; i++) {
                        if (lines[i].trim() === '') continue;

                        const values = lines[i].split(',').map(v => v.trim());
                        const row: any = {};

                        headers.forEach((header, index) => {
                            row[header] = values[index] || '';
                        });

                        const validation = validateRouteData(row);

                        if (validation.isValid && validation.routeData) {
                            routes.push(validation.routeData);
                        } else {
                            errors.push(`Fila ${i + 1}: ${validation.errors.join(', ')}`);
                        }
                    }

                    if (errors.length > 0) {
                        setValidationErrors(errors);
                    }

                    resolve(routes);
                } catch (error) {
                    reject(new Error('Error procesando el archivo CSV'));
                }
            };

            reader.onerror = () => {
                reject(new Error('Error leyendo el archivo'));
            };

            reader.readAsText(file);
        });
    };

    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setIsUploading(true);
        setUploadProgress(0);
        setUploadStats(null);
        setValidationErrors([]);

        try {
            setUploadProgress(20);

            let routesData: BulkRouteData[] = [];
            const fileExtension = file.name.split('.').pop()?.toLowerCase();

            if (fileExtension === 'xlsx' || fileExtension === 'xls') {
                routesData = await processExcelFile(file);
            } else if (fileExtension === 'csv') {
                routesData = await processCSVFile(file);
            } else {
                showSnackbar('Formato de archivo no soportado. Use .xlsx, .xls o .csv', 'error');
                setIsUploading(false);
                return;
            }

            setUploadProgress(60);

            if (routesData.length === 0) {
                showSnackbar('No se encontraron rutas válidas en el archivo', 'error');
                setIsUploading(false);
                return;
            }

            const batchSize = 10;
            const stats: UploadStats = {
                total: routesData.length,
                success: 0,
                failed: 0,
                errors: []
            };

            for (let i = 0; i < routesData.length; i += batchSize) {
                const batch = routesData.slice(i, i + batchSize);

                try {
                    await createRouteMutation.mutateAsync({ routes: batch });
                    stats.success += batch.length;
                } catch (error) {
                    stats.failed += batch.length;
                    stats.errors.push(`Error en lote ${Math.floor(i / batchSize) + 1}: ${error instanceof Error ? error.message : 'Error desconocido'}`);
                }

                setUploadProgress(60 + ((i + batch.length) / routesData.length) * 30);
            }

            setUploadProgress(100);
            setUploadStats(stats);

            if (stats.success > 0) {
                showSnackbar(`Se crearon ${stats.success} rutas exitosamente`, 'success');
            }

            if (stats.failed > 0) {
                showSnackbar(`${stats.failed} rutas no pudieron ser creadas`, 'error');
            }

        } catch (error) {
            showSnackbar('Error procesando el archivo', 'error');
            console.error('Error:', error);
        } finally {
            setIsUploading(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const downloadTemplate = (): void => {
        const data = [
            [
                'name',
                'origin',
                'originLat',
                'originLng',
                'destination',
                'destinationLat',
                'destinationLng',
                'costPerSeat',
                'active',
                'tripMode'
            ],
            [
                'Ruta 1',
                'Ciudad A',
                -12.0464,
                -77.0428,
                'Ciudad B',
                -12.0464,
                -77.0428,
                25.5,
                true,
                'QUICK'
            ],
            [
                'Ruta 2',
                'Ciudad C',
                -12.0464,
                -77.0428,
                'Ciudad D',
                -12.0464,
                -77.0428,
                30.0,
                true,
                'BOTH'
            ]
        ];

        const buffer = xlsx.build([
            {
                name: 'Plantilla',
                data
            }
        ] as any);

        // Copiamos los bytes a un ArrayBuffer propio para que BlobPart no reciba
        // directamente el Buffer de Node (Buffer<ArrayBufferLike>).
        const excelArrayBuffer = new ArrayBuffer(buffer.byteLength);
        new Uint8Array(excelArrayBuffer).set(buffer);

        const blob = new Blob([excelArrayBuffer], {
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        });

        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'plantilla-rutas.xlsx';
        a.click();
        URL.revokeObjectURL(url);
    };

    const tripModeLabels: Record<"RESERVED" | "QUICK" | "BOTH", string> = {
        RESERVED: "Solo reservas",
        QUICK: "Viaje inmediato",
        BOTH: "Reservas e inmediato",
    };

    const handleNewRouteFormChange = (field: keyof CreateRouteDto, value: any) => {
        setNewRouteForm(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleAddRoute = (e?: React.FormEvent) => {
        e?.preventDefault();

        if (!newRouteForm.name || !newRouteForm.origin || !newRouteForm.destination ||
            newRouteForm.costPerSeat! <= 0 || newRouteForm.originLat === 0 ||
            newRouteForm.originLng === 0 || newRouteForm.destinationLat === 0 ||
            newRouteForm.destinationLng === 0) {
            showSnackbar('Por favor completa todos los campos obligatorios', 'error');
            return;
        }

        createRouteMutation.mutate({ routes: [newRouteForm] }, {
            onSuccess: () => {
                setNewRouteForm({
                    name: '',
                    origin: '',
                    originLat: 0,
                    originLng: 0,
                    destination: '',
                    destinationLat: 0,
                    destinationLng: 0,
                    costPerSeat: 0,
                    active: true,
                    tripMode: "QUICK"
                });
                showSnackbar('Ruta agregada exitosamente', 'success');
                onClose();
            },
            onError: () => {
                showSnackbar('Error al crear la ruta', 'error');
            }
        });
    };

    const handleClose = () => {
        if (!createRouteMutation.isPending) {
            onClose();
        }
    };

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
            onClick={handleClose}
        >
            <div
                className="w-full max-w-6xl max-h-[90vh] overflow-hidden"
                onClick={(e) => e.stopPropagation()}
                style={{
                    backgroundColor: theme.palette.background.paper,
                    borderRadius: "12px",
                    border: `1px solid ${theme.palette.divider}`,
                }}
            >
                {/* Header */}
                <div
                    className="flex items-center justify-between px-6 py-4 border-b"
                    style={{ borderColor: theme.palette.divider }}
                >
                    <h2
                        className="text-xl font-semibold"
                        style={{ color: theme.palette.text.primary }}
                    >
                        Agregar Nueva Ruta
                    </h2>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setShowUploadSection(!showUploadSection)}
                            disabled={createRouteMutation.isPending}
                            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all disabled:opacity-50"
                            style={{
                                backgroundColor: theme.palette.primary.main,
                                color: "#fff",
                            }}
                        >
                            <UploadIcon fontSize="small" />
                            Carga Masiva
                        </button>
                        <button
                            onClick={() => setShowHelp(!showHelp)}
                            disabled={createRouteMutation.isPending}
                            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all disabled:opacity-50"
                            style={{
                                border: `1px solid ${theme.palette.divider}`,
                                color: theme.palette.text.primary,
                            }}
                        >
                            <HelpIcon fontSize="small" />
                            Ayuda
                        </button>
                        <button
                            onClick={handleClose}
                            disabled={createRouteMutation.isPending}
                            className="p-1 rounded-md hover:opacity-70 transition-opacity disabled:opacity-50"
                            style={{ color: theme.palette.text.secondary }}
                        >
                            <X size={20} />
                        </button>
                    </div>
                </div>

                {/* Body */}
                <div className="px-6 py-4 overflow-y-auto" style={{ maxHeight: "calc(90vh - 140px)" }}>
                    {/* Sección de carga masiva */}
                    {showUploadSection && (
                        <div
                            className="mb-4 p-4 rounded-lg"
                            style={{
                                backgroundColor: theme.palette.background.default,
                                border: `1px solid ${theme.palette.divider}`,
                            }}
                        >
                            <div className="flex justify-between items-center mb-3">
                                <h3
                                    className="text-lg font-semibold"
                                    style={{ color: theme.palette.text.primary }}
                                >
                                    Carga Masiva de Rutas
                                </h3>
                                <button
                                    onClick={() => setShowUploadSection(false)}
                                    className="px-3 py-1 rounded-lg text-sm"
                                    style={{
                                        border: `1px solid ${theme.palette.divider}`,
                                        color: theme.palette.text.secondary,
                                    }}
                                >
                                    Cerrar
                                </button>
                            </div>

                            {/* Instrucciones */}
                            <div
                                className="p-3 rounded-lg mb-3"
                                style={{
                                    backgroundColor: theme.palette.info.main + "15",
                                    border: `1px solid ${theme.palette.info.main}`,
                                }}
                            >
                                <p className="font-semibold" style={{ color: theme.palette.text.primary }}>
                                    Instrucciones
                                </p>
                                <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                                    Sube un archivo Excel o CSV con las rutas. El archivo debe contener las siguientes columnas:
                                </p>
                                <ul className="text-sm mt-2 space-y-1" style={{ color: theme.palette.text.secondary }}>
                                    <li><strong>name</strong> (texto, obligatorio)</li>
                                    <li><strong>origin</strong> (texto, obligatorio)</li>
                                    <li><strong>originLat</strong> (número, obligatorio)</li>
                                    <li><strong>originLng</strong> (número, obligatorio)</li>
                                    <li><strong>destination</strong> (texto, obligatorio)</li>
                                    <li><strong>destinationLat</strong> (número, obligatorio)</li>
                                    <li><strong>destinationLng</strong> (número, obligatorio)</li>
                                    <li><strong>costPerSeat</strong> (número, mayor a 0)</li>
                                    <li><strong>active</strong> (true/false, opcional, default: true)</li>
                                    <li><strong>tripMode</strong> (RESERVED/QUICK/BOTH, opcional, default: QUICK)</li>
                                </ul>
                            </div>

                            {/* Drop zone */}
                            <div
                                className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all"
                                style={{
                                    borderColor: theme.palette.divider,
                                }}
                                onClick={() => fileInputRef.current?.click()}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.borderColor = theme.palette.primary.main;
                                    e.currentTarget.style.backgroundColor = theme.palette.action.hover;
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.borderColor = theme.palette.divider;
                                    e.currentTarget.style.backgroundColor = "transparent";
                                }}
                            >
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept=".xlsx,.xls,.csv"
                                    onChange={handleFileUpload}
                                    className="hidden"
                                />
                                <CloudUploadIcon
                                    sx={{
                                        fontSize: 48,
                                        color: theme.palette.primary.main,
                                        display: 'block',
                                        margin: '0 auto 8px',
                                    }}
                                />
                                <p className="font-medium" style={{ color: theme.palette.text.primary }}>
                                    Arrastra y suelta tu archivo aquí
                                </p>
                                <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                                    o haz clic para seleccionar
                                </p>
                                <p className="text-xs" style={{ color: theme.palette.text.disabled }}>
                                    Formatos soportados: .xlsx, .xls, .csv
                                </p>
                            </div>

                            {/* Descargar plantilla */}
                            <div className="flex justify-center mt-3">
                                <button
                                    onClick={downloadTemplate}
                                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all"
                                    style={{
                                        border: `1px solid ${theme.palette.divider}`,
                                        color: theme.palette.text.primary,
                                    }}
                                >
                                    <DownloadIcon size={16} />
                                    Descargar Plantilla
                                </button>
                            </div>

                            {/* Progress */}
                            {isUploading && (
                                <div className="mt-3">
                                    <p className="text-sm mb-1" style={{ color: theme.palette.text.secondary }}>
                                        Procesando archivo...
                                    </p>
                                    <div
                                        className="h-2 rounded-full overflow-hidden"
                                        style={{ backgroundColor: theme.palette.action.hover }}
                                    >
                                        <div
                                            className="h-full rounded-full transition-all"
                                            style={{
                                                width: `${uploadProgress}%`,
                                                backgroundColor: theme.palette.primary.main,
                                            }}
                                        />
                                    </div>
                                    <p className="text-xs text-right mt-1" style={{ color: theme.palette.text.secondary }}>
                                        {uploadProgress}%
                                    </p>
                                </div>
                            )}

                            {/* Stats */}
                            {uploadStats && (
                                <div
                                    className="mt-3 p-3 rounded-lg"
                                    style={{
                                        backgroundColor: uploadStats.failed === 0
                                            ? theme.palette.success.main + "15"
                                            : theme.palette.warning.main + "15",
                                        border: `1px solid ${uploadStats.failed === 0 ? theme.palette.success.main : theme.palette.warning.main}`,
                                    }}
                                >
                                    <p className="font-semibold" style={{ color: theme.palette.text.primary }}>
                                        Resultado de la carga
                                    </p>
                                    <div className="text-sm space-y-1">
                                        <p style={{ color: theme.palette.text.secondary }}>
                                            <strong>Total procesadas:</strong> {uploadStats.total}
                                        </p>
                                        <p style={{ color: theme.palette.success.main }}>
                                            <strong>Exitosas:</strong> {uploadStats.success}
                                        </p>
                                        {uploadStats.failed > 0 && (
                                            <p style={{ color: theme.palette.error.main }}>
                                                <strong>Fallidas:</strong> {uploadStats.failed}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Errores de validación */}
                            {validationErrors.length > 0 && (
                                <div
                                    className="mt-3 p-3 rounded-lg"
                                    style={{
                                        backgroundColor: theme.palette.error.main + "15",
                                        border: `1px solid ${theme.palette.error.main}`,
                                    }}
                                >
                                    <p className="font-semibold" style={{ color: theme.palette.error.main }}>
                                        Errores de validación
                                    </p>
                                    <div className="max-h-48 overflow-y-auto">
                                        {validationErrors.map((error, index) => (
                                            <p key={index} className="text-sm" style={{ color: theme.palette.error.main }}>
                                                • {error}
                                            </p>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Help */}
                    {showHelp && (
                        <div
                            className="mb-4 p-4 rounded-lg"
                            style={{
                                backgroundColor: theme.palette.background.default,
                                border: `1px solid ${theme.palette.divider}`,
                            }}
                        >
                            <Help theme={theme} />
                        </div>
                    )}

                    {/* Formulario - Organizado en secciones lógicas */}
                    <form id="addRouteForm" onSubmit={handleAddRoute}>
                        {/* Primera fila: Información básica */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
                            <div>
                                <label
                                    className="block text-sm font-medium mb-1"
                                    style={{ color: theme.palette.text.secondary }}
                                >
                                    Nombre de Ruta *
                                </label>
                                <input
                                    type="text"
                                    value={newRouteForm.name}
                                    onChange={(e) => handleNewRouteFormChange('name', e.target.value)}
                                    disabled={createRouteMutation.isPending}
                                    className="w-full rounded-lg p-2.5 text-sm transition-colors focus:outline-none focus:ring-2 disabled:opacity-50"
                                    style={{
                                        backgroundColor: theme.palette.background.default,
                                        border: `1px solid ${theme.palette.divider}`,
                                        color: theme.palette.text.primary,
                                    }}
                                    placeholder="Ej: Ruta Norte"
                                />
                            </div>
                            <div>
                                <label
                                    className="block text-sm font-medium mb-1"
                                    style={{ color: theme.palette.text.secondary }}
                                >
                                    Origen *
                                </label>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={newRouteForm.origin}
                                        onChange={(e) => handleNewRouteFormChange('origin', e.target.value)}
                                        disabled={createRouteMutation.isPending}
                                        className="flex-1 rounded-lg p-2.5 text-sm transition-colors focus:outline-none focus:ring-2 disabled:opacity-50"
                                        style={{
                                            backgroundColor: theme.palette.background.default,
                                            border: `1px solid ${theme.palette.divider}`,
                                            color: theme.palette.text.primary,
                                        }}
                                        placeholder="Ej: Lima"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => fetchCoordinates(newRouteForm.origin, 'origin')}
                                        disabled={isLoadingCoords || !newRouteForm.origin || createRouteMutation.isPending}
                                        className="px-3 py-2 rounded-lg text-sm transition-all disabled:opacity-50 flex items-center gap-1"
                                        style={{
                                            backgroundColor: theme.palette.info.main,
                                            color: "#fff",
                                        }}
                                        title="Obtener coordenadas automáticamente"
                                    >
                                        {isLoadingCoords ? (
                                            <Loader2 size={16} className="animate-spin" />
                                        ) : (
                                            <MapPin size={16} />
                                        )}
                                    </button>
                                </div>
                            </div>
                            <div>
                                <label
                                    className="block text-sm font-medium mb-1"
                                    style={{ color: theme.palette.text.secondary }}
                                >
                                    Destino *
                                </label>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={newRouteForm.destination}
                                        onChange={(e) => handleNewRouteFormChange('destination', e.target.value)}
                                        disabled={createRouteMutation.isPending}
                                        className="flex-1 rounded-lg p-2.5 text-sm transition-colors focus:outline-none focus:ring-2 disabled:opacity-50"
                                        style={{
                                            backgroundColor: theme.palette.background.default,
                                            border: `1px solid ${theme.palette.divider}`,
                                            color: theme.palette.text.primary,
                                        }}
                                        placeholder="Ej: Trujillo"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => fetchCoordinates(newRouteForm.destination, 'destination')}
                                        disabled={isLoadingCoords || !newRouteForm.destination || createRouteMutation.isPending}
                                        className="px-3 py-2 rounded-lg text-sm transition-all disabled:opacity-50 flex items-center gap-1"
                                        style={{
                                            backgroundColor: theme.palette.info.main,
                                            color: "#fff",
                                        }}
                                        title="Obtener coordenadas automáticamente"
                                    >
                                        {isLoadingCoords ? (
                                            <Loader2 size={16} className="animate-spin" />
                                        ) : (
                                            <MapPin size={16} />
                                        )}
                                    </button>
                                </div>
                            </div>
                            <div>
                                <label
                                    className="block text-sm font-medium mb-1"
                                    style={{ color: theme.palette.text.secondary }}
                                >
                                    Costo por Asiento *
                                </label>
                                <div className="relative">
                                    <span
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-sm"
                                        style={{ color: theme.palette.text.secondary }}
                                    >
                                        $
                                    </span>
                                    <input
                                        type="number"
                                        value={newRouteForm.costPerSeat}
                                        onChange={(e) => handleNewRouteFormChange('costPerSeat', parseFloat(e.target.value))}
                                        disabled={createRouteMutation.isPending}
                                        className="w-full rounded-lg p-2.5 pl-7 text-sm transition-colors focus:outline-none focus:ring-2 disabled:opacity-50"
                                        style={{
                                            backgroundColor: theme.palette.background.default,
                                            border: `1px solid ${theme.palette.divider}`,
                                            color: theme.palette.text.primary,
                                        }}
                                        placeholder="0.00"
                                        step="0.01"
                                        min="0"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Segunda fila: Coordenadas - Agrupadas por origen/destino */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                            <div className="p-3 rounded-lg" style={{
                                backgroundColor: theme.palette.background.default,
                                border: `1px solid ${theme.palette.divider}`,
                            }}>
                                <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: theme.palette.text.secondary }}>
                                    Coordenadas de Origen
                                </p>
                                <div className="grid grid-cols-2 gap-2">
                                    <div>
                                        <label
                                            className="block text-xs font-medium mb-1"
                                            style={{ color: theme.palette.text.secondary }}
                                        >
                                            Latitud *
                                        </label>
                                        <input
                                            type="number"
                                            value={newRouteForm.originLat}
                                            onChange={(e) => handleNewRouteFormChange('originLat', parseFloat(e.target.value))}
                                            disabled={createRouteMutation.isPending}
                                            className="w-full rounded-lg p-2 text-sm transition-colors focus:outline-none focus:ring-2 disabled:opacity-50"
                                            style={{
                                                backgroundColor: theme.palette.background.default,
                                                border: `1px solid ${theme.palette.divider}`,
                                                color: theme.palette.text.primary,
                                            }}
                                            placeholder="-12.0464"
                                            step="any"
                                        />
                                    </div>
                                    <div>
                                        <label
                                            className="block text-xs font-medium mb-1"
                                            style={{ color: theme.palette.text.secondary }}
                                        >
                                            Longitud *
                                        </label>
                                        <input
                                            type="number"
                                            value={newRouteForm.originLng}
                                            onChange={(e) => handleNewRouteFormChange('originLng', parseFloat(e.target.value))}
                                            disabled={createRouteMutation.isPending}
                                            className="w-full rounded-lg p-2 text-sm transition-colors focus:outline-none focus:ring-2 disabled:opacity-50"
                                            style={{
                                                backgroundColor: theme.palette.background.default,
                                                border: `1px solid ${theme.palette.divider}`,
                                                color: theme.palette.text.primary,
                                            }}
                                            placeholder="-77.0428"
                                            step="any"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="p-3 rounded-lg" style={{
                                backgroundColor: theme.palette.background.default,
                                border: `1px solid ${theme.palette.divider}`,
                            }}>
                                <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: theme.palette.text.secondary }}>
                                    Coordenadas de Destino
                                </p>
                                <div className="grid grid-cols-2 gap-2">
                                    <div>
                                        <label
                                            className="block text-xs font-medium mb-1"
                                            style={{ color: theme.palette.text.secondary }}
                                        >
                                            Latitud *
                                        </label>
                                        <input
                                            type="number"
                                            value={newRouteForm.destinationLat}
                                            onChange={(e) => handleNewRouteFormChange('destinationLat', parseFloat(e.target.value))}
                                            disabled={createRouteMutation.isPending}
                                            className="w-full rounded-lg p-2 text-sm transition-colors focus:outline-none focus:ring-2 disabled:opacity-50"
                                            style={{
                                                backgroundColor: theme.palette.background.default,
                                                border: `1px solid ${theme.palette.divider}`,
                                                color: theme.palette.text.primary,
                                            }}
                                            placeholder="-12.0464"
                                            step="any"
                                        />
                                    </div>
                                    <div>
                                        <label
                                            className="block text-xs font-medium mb-1"
                                            style={{ color: theme.palette.text.secondary }}
                                        >
                                            Longitud *
                                        </label>
                                        <input
                                            type="number"
                                            value={newRouteForm.destinationLng}
                                            onChange={(e) => handleNewRouteFormChange('destinationLng', parseFloat(e.target.value))}
                                            disabled={createRouteMutation.isPending}
                                            className="w-full rounded-lg p-2 text-sm transition-colors focus:outline-none focus:ring-2 disabled:opacity-50"
                                            style={{
                                                backgroundColor: theme.palette.background.default,
                                                border: `1px solid ${theme.palette.divider}`,
                                                color: theme.palette.text.primary,
                                            }}
                                            placeholder="-77.0428"
                                            step="any"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Tercera fila: Modo de viaje - Select más compacto */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            <div>
                                <label
                                    className="block text-sm font-medium mb-1"
                                    style={{ color: theme.palette.text.secondary }}
                                >
                                    Modo de Viaje *
                                </label>
                                <select
                                    value={newRouteForm.tripMode}
                                    onChange={(e) => handleNewRouteFormChange('tripMode', e.target.value as "RESERVED" | "QUICK" | "BOTH")}
                                    disabled={createRouteMutation.isPending}
                                    className="w-full rounded-lg p-2.5 text-sm transition-colors focus:outline-none focus:ring-2 disabled:opacity-50"
                                    style={{
                                        backgroundColor: theme.palette.background.default,
                                        border: `1px solid ${theme.palette.divider}`,
                                        color: theme.palette.text.primary,
                                    }}
                                >
                                    <option value="RESERVED">{tripModeLabels.RESERVED}</option>
                                    <option value="QUICK">{tripModeLabels.QUICK}</option>
                                    <option value="BOTH">{tripModeLabels.BOTH}</option>
                                </select>
                            </div>
                            <div>
                                <label
                                    className="block text-sm font-medium mb-1"
                                    style={{ color: theme.palette.text.secondary }}
                                >
                                    Estado
                                </label>
                                <select
                                    value={newRouteForm.active ? "true" : "false"}
                                    onChange={(e) => handleNewRouteFormChange('active', e.target.value === "true")}
                                    disabled={createRouteMutation.isPending}
                                    className="w-full rounded-lg p-2.5 text-sm transition-colors focus:outline-none focus:ring-2 disabled:opacity-50"
                                    style={{
                                        backgroundColor: theme.palette.background.default,
                                        border: `1px solid ${theme.palette.divider}`,
                                        color: theme.palette.text.primary,
                                    }}
                                >
                                    <option value="true">Activa</option>
                                </select>
                            </div>
                        </div>

                        <p className="text-xs mt-3" style={{ color: theme.palette.text.disabled }}>
                            * Campos obligatorios
                        </p>
                    </form>
                </div>

                {/* Footer */}
                <div
                    className="flex items-center justify-end gap-3 px-6 py-4 border-t"
                    style={{
                        borderColor: theme.palette.divider,
                        backgroundColor: theme.palette.background.paper,
                    }}
                >
                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={createRouteMutation.isPending}
                        className="px-4 py-2 rounded-lg text-sm font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        style={{
                            color: theme.palette.text.secondary,
                            backgroundColor: theme.palette.action.hover,
                        }}
                    >
                        Cancelar
                    </button>
                    <button
                        type="submit"
                        form="addRouteForm"
                        disabled={createRouteMutation.isPending}
                        className="px-4 py-2 rounded-lg text-sm font-medium text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        style={{
                            backgroundColor: theme.palette.primary.main,
                        }}
                    >
                        {createRouteMutation.isPending && <Loader2 size={16} className="animate-spin" />}
                        {createRouteMutation.isPending ? "Creando..." : "Agregar Ruta"}
                    </button>
                </div>
            </div>
        </div>
    );
};
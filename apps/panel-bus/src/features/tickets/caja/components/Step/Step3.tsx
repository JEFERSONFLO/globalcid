import { useTheme } from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { es } from "date-fns/locale";
import { Bus, Search, ChevronLeft, ChevronRight, Calendar } from "lucide-react";
import { useState, useEffect } from "react";
import type { RoutesResponse } from "../../../../Buses/types/Route.type";
import { useBuses } from "../../hooks/useCaja";
import type { BusResponse } from "../../interface/bus.interface";

interface Step3Props {
    rutaSeleccionada: RoutesResponse
    busSeleccionado: BusResponse
    setBusSeleccionado: (param: BusResponse) => void
    setStep: (param: number) => void
}

const Step3 = ({ rutaSeleccionada, busSeleccionado, setBusSeleccionado, setStep }: Step3Props) => {
    const theme = useTheme();

    // Estado para la fecha seleccionada
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);

    // Usar el hook con fecha y routeId
    const { data: buses = [], isLoading } = useBuses(
        selectedDate ? selectedDate.toISOString().split('T')[0] : "",
        rutaSeleccionada.id
    );

    // Estados para búsqueda y paginación
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 6;

    // Resetear bus seleccionado cuando cambia la fecha
    useEffect(() => {
        setBusSeleccionado(null as any);
    }, [selectedDate]);

    // Filtrar buses según búsqueda usando la nueva estructura
    const filteredBuses = buses.filter(busItem => {
        if (!searchTerm) return true;

        const searchLower = searchTerm.toLowerCase();
        return (
            (busItem.bus.plate && busItem.bus.plate.toLowerCase().includes(searchLower)) ||
            (busItem.bus.name && busItem.bus.name.toLowerCase().includes(searchLower)) ||
            (busItem.bus.model && busItem.bus.model.toLowerCase().includes(searchLower)) ||
            (busItem.bus.type && busItem.bus.type.toLowerCase().includes(searchLower)) ||
            (busItem.departureTime && busItem.departureTime.toLowerCase().includes(searchLower)) ||
            (busItem.arrivalTime && busItem.arrivalTime.toLowerCase().includes(searchLower)) ||
            (busItem.price && busItem.price.toString().includes(searchTerm))
        );
    });

    // Calcular paginación
    const totalPages = Math.ceil(filteredBuses.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const currentBuses = filteredBuses.slice(startIndex, endIndex);

    // Resetear página cuando se busca
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    const handleContinue = () => {
        if (busSeleccionado) {
            setStep(4);
        }
    };

    const handlePrevPage = () => {
        setCurrentPage(prev => Math.max(prev - 1, 1));
    };

    const handleNextPage = () => {
        setCurrentPage(prev => Math.min(prev + 1, totalPages));
    };

    const goToPage = (page: number) => {
        setCurrentPage(page);
    };

    // Generar números de página para mostrar
    const getPageNumbers = () => {
        const pageNumbers = [];
        const maxPagesToShow = 5;

        if (totalPages <= maxPagesToShow) {
            for (let i = 1; i <= totalPages; i++) {
                pageNumbers.push(i);
            }
        } else {
            if (currentPage <= 3) {
                for (let i = 1; i <= 4; i++) {
                    pageNumbers.push(i);
                }
                pageNumbers.push('...');
                pageNumbers.push(totalPages);
            } else if (currentPage >= totalPages - 2) {
                pageNumbers.push(1);
                pageNumbers.push('...');
                for (let i = totalPages - 3; i <= totalPages; i++) {
                    pageNumbers.push(i);
                }
            } else {
                pageNumbers.push(1);
                pageNumbers.push('...');
                pageNumbers.push(currentPage - 1);
                pageNumbers.push(currentPage);
                pageNumbers.push(currentPage + 1);
                pageNumbers.push('...');
                pageNumbers.push(totalPages);
            }
        }

        return pageNumbers;
    };

    return (
        <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={es}>
            <div
                className="rounded-xl p-6"
                style={{ backgroundColor: theme.palette.background.paper }}
            >
                <h2 className="text-xl font-bold mb-6 flex items-center gap-3">
                    <Bus size={24} />
                    Selección de Bus
                </h2>

                {/* Información de la ruta */}
                <div className="mb-6 p-4 rounded-lg" style={{
                    backgroundColor: theme.palette.primary.main + "05",
                    border: `1px solid ${theme.palette.primary.main + "20"}`
                }}>
                    <p className="font-medium mb-1" style={{ color: theme.palette.text.secondary }}>
                        Ruta seleccionada: {rutaSeleccionada.id}
                    </p>
                    <p className="font-bold text-lg">
                        {rutaSeleccionada.origin} → {rutaSeleccionada.destination}
                    </p>
                    {rutaSeleccionada.name && (
                        <p className="text-sm mt-1" style={{ color: theme.palette.text.secondary }}>
                            {rutaSeleccionada.name}
                        </p>
                    )}
                </div>

                {/* Selector de fecha con MUI DatePicker */}
                <div className="mb-6">
                    <label className="block text-sm font-medium mb-2" style={{ color: theme.palette.text.secondary }}>
                        Fecha de viaje *
                    </label>
                    <DatePicker
                        label="Selecciona una fecha"
                        value={selectedDate}
                        onChange={(newValue) => setSelectedDate(newValue)}
                        minDate={new Date()}
                        maxDate={new Date(new Date().setMonth(new Date().getMonth() + 6))}
                        slotProps={{
                            textField: {
                                fullWidth: true,
                                size: "medium",
                                sx: {
                                    '& .MuiOutlinedInput-root': {
                                        backgroundColor: theme.palette.background.default,
                                        '& fieldset': {
                                            borderColor: theme.palette.divider,
                                        },
                                        '&:hover fieldset': {
                                            borderColor: theme.palette.primary.main,
                                        },
                                    },
                                    '& .MuiInputLabel-root': {
                                        color: theme.palette.text.secondary,
                                    },
                                    '& .MuiInputBase-input': {
                                        color: theme.palette.text.primary,
                                    },
                                }
                            },
                            popper: {
                                sx: {
                                    '& .MuiPickersDay-root': {
                                        color: theme.palette.text.primary,
                                    },
                                    '& .MuiPickersDay-root.Mui-selected': {
                                        backgroundColor: theme.palette.primary.main,
                                        color: '#fff',
                                    },
                                    '& .MuiDayPicker-weekDayLabel': {
                                        color: theme.palette.text.secondary,
                                    },
                                    '& .MuiTypography-root': {
                                        color: theme.palette.text.primary,
                                    },
                                }
                            }
                        }}
                    />
                    <p className="text-xs mt-1" style={{ color: theme.palette.text.secondary }}>
                        Selecciona una fecha para ver los buses disponibles (hasta 6 meses)
                    </p>
                </div>

                {/* Mostrar contenido solo si hay fecha seleccionada */}
                {selectedDate ? (
                    <>
                        {/* Barra de búsqueda */}
                        <div className="mb-6">
                            <div className="relative">
                                <Search
                                    className="absolute left-3 top-1/2 transform -translate-y-1/2"
                                    size={20}
                                    style={{ color: theme.palette.text.secondary }}
                                />
                                <input
                                    type="text"
                                    placeholder="Buscar por placa, nombre, modelo, tipo, horario o precio..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-10 pr-4 py-3 rounded-lg border focus:outline-none focus:ring-2 focus:ring-primary/30"
                                    style={{
                                        backgroundColor: theme.palette.background.default,
                                        borderColor: theme.palette.divider,
                                        color: theme.palette.text.primary,
                                    }}
                                />
                                {searchTerm && (
                                    <button
                                        onClick={() => setSearchTerm("")}
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 rounded-full hover:bg-gray-200"
                                        style={{ color: theme.palette.text.secondary }}
                                    >
                                        ✕
                                    </button>
                                )}
                            </div>
                            {searchTerm && (
                                <p className="text-sm mt-2" style={{ color: theme.palette.text.secondary }}>
                                    {filteredBuses.length} {filteredBuses.length === 1 ? 'bus encontrado' : 'buses encontrados'}
                                </p>
                            )}
                        </div>

                        {isLoading ? (
                            <div className="text-center py-12">
                                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                                <p className="mt-4" style={{ color: theme.palette.text.secondary }}>
                                    Cargando buses disponibles...
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <h3 className="font-semibold">
                                        Buses Disponibles para el {selectedDate.toLocaleDateString("es-PE")}
                                    </h3>
                                    <div className="text-right">
                                        <span className="text-sm block" style={{ color: theme.palette.text.secondary }}>
                                            {filteredBuses.length} buses {searchTerm ? 'encontrados' : 'totales'}
                                        </span>
                                        {totalPages > 1 && (
                                            <span className="text-xs block mt-1" style={{ color: theme.palette.text.secondary }}>
                                                Página {currentPage} de {totalPages}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* GRID DE 2 COLUMNAS */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-h-[300px]">
                                    {currentBuses.length > 0 ? (
                                        currentBuses.map((busItem) => (
                                            <button
                                                key={busItem.id}
                                                onClick={() => busItem.available && setBusSeleccionado(busItem)}
                                                disabled={!busItem.available}
                                                className={`text-left p-4 rounded-lg transition-all hover:shadow-lg hover:scale-[1.02] ${!busItem.available ? 'opacity-60 cursor-not-allowed' : ''} ${busItem.id === busSeleccionado?.id ? "ring-2 ring-offset-2 ring-primary" : ""
                                                    }`}
                                                style={{
                                                    backgroundColor:
                                                        busItem.id === busSeleccionado?.id
                                                            ? theme.palette.primary.main + "15"
                                                            : theme.palette.background.paper,
                                                    border: `1px solid ${busItem.id === busSeleccionado?.id
                                                        ? theme.palette.primary.main
                                                        : theme.palette.divider
                                                        }`,
                                                }}
                                            >
                                                <div className="flex flex-col h-full">
                                                    {/* Encabezado con icono y placa */}
                                                    <div className="flex items-start gap-3 mb-4">
                                                        <div className="flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-full"
                                                            style={{ backgroundColor: theme.palette.secondary.main + "10" }}>
                                                            <Bus size={18} style={{ color: theme.palette.secondary.main }} />
                                                        </div>
                                                        <div className="flex-1">
                                                            <p className="font-bold text-lg mb-1">{busItem.bus.plate}</p>
                                                            <p className="text-sm mb-2" style={{ color: theme.palette.text.secondary }}>
                                                                {busItem.bus.name || "Sin nombre"}
                                                            </p>
                                                            <div className="flex flex-wrap gap-2">
                                                                {busItem.bus.type && (
                                                                    <span className="text-xs px-2 py-1 rounded-full"
                                                                        style={{
                                                                            backgroundColor: theme.palette.info.main + "10",
                                                                            color: theme.palette.info.main
                                                                        }}>
                                                                        {busItem.bus.type}
                                                                    </span>
                                                                )}
                                                                <span className="text-xs px-2 py-1 rounded-full"
                                                                    style={{
                                                                        backgroundColor: busItem.available ? theme.palette.success.main + "20" : theme.palette.error.main + "20",
                                                                        color: busItem.available ? theme.palette.success.main : theme.palette.error.main
                                                                    }}>
                                                                    {busItem.available ? 'Disponible' : 'No disponible'}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Detalles del bus */}
                                                    <div className="space-y-3 mb-4">
                                                        <div className="flex justify-between items-center">
                                                            <span className="text-sm" style={{ color: theme.palette.text.secondary }}>
                                                                Modelo:
                                                            </span>
                                                            <span className="font-medium">
                                                                {busItem.bus.model || "No especificado"}
                                                            </span>
                                                        </div>
                                                        <div className="flex justify-between items-center">
                                                            <span className="text-sm" style={{ color: theme.palette.text.secondary }}>
                                                                Asientos:
                                                            </span>
                                                            <span className="font-medium">
                                                                {busItem.bus.seatsTotal}
                                                            </span>
                                                        </div>
                                                        <div className="flex justify-between items-center">
                                                            <span className="text-sm" style={{ color: theme.palette.text.secondary }}>
                                                                Horario:
                                                            </span>
                                                            <span className="font-medium">
                                                                {busItem.departureTime} - {busItem.arrivalTime}
                                                            </span>
                                                        </div>
                                                        <div className="flex justify-between items-center">
                                                            <span className="text-sm" style={{ color: theme.palette.text.secondary }}>
                                                                Duración:
                                                            </span>
                                                            <span className="font-medium">
                                                                {busItem.durationMinutes} min
                                                            </span>
                                                        </div>
                                                        <div className="flex justify-between items-center">
                                                            <span className="text-sm" style={{ color: theme.palette.text.secondary }}>
                                                                Terminal Salida:
                                                            </span>
                                                            <span className="font-medium text-right text-sm">
                                                                {busItem.departureTerminal.name}
                                                            </span>
                                                        </div>
                                                        <div className="flex justify-between items-center">
                                                            <span className="text-sm" style={{ color: theme.palette.text.secondary }}>
                                                                Terminal Llegada:
                                                            </span>
                                                            <span className="font-medium text-right text-sm">
                                                                {busItem.arrivalTerminal.name}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    {/* Separador */}
                                                    <div className="mt-auto pt-3 border-t" style={{ borderColor: theme.palette.divider }}>
                                                        <div className="flex justify-between items-center">
                                                            <span className="text-sm" style={{ color: theme.palette.text.secondary }}>
                                                                Precio por asiento:
                                                            </span>
                                                            <span
                                                                className="font-bold text-lg"
                                                                style={{ color: theme.palette.primary.main }}
                                                            >
                                                                S/ {busItem.price.toFixed(2)}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </button>
                                        ))
                                    ) : (
                                        <div className="col-span-2 text-center py-12" style={{ color: theme.palette.text.secondary }}>
                                            <div className="mb-4">
                                                <Bus size={48} className="mx-auto opacity-50" />
                                            </div>
                                            <p className="text-lg font-medium mb-2">
                                                {searchTerm ? 'No se encontraron buses' : 'No hay buses disponibles para esta fecha'}
                                            </p>
                                            <p className="text-sm">
                                                {searchTerm ? 'Intenta con otros términos de búsqueda' : 'Selecciona otra fecha'}
                                            </p>
                                        </div>
                                    )}
                                </div>

                                {/* PAGINACIÓN */}
                                {filteredBuses.length > itemsPerPage && (
                                    <div className="pt-4 border-t" style={{ borderColor: theme.palette.divider }}>
                                        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                                            <div className="text-sm" style={{ color: theme.palette.text.secondary }}>
                                                Mostrando {startIndex + 1}-{Math.min(endIndex, filteredBuses.length)} de {filteredBuses.length} buses
                                            </div>

                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={handlePrevPage}
                                                    disabled={currentPage === 1}
                                                    className="flex items-center gap-1 px-3 py-2 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed"
                                                    style={{
                                                        backgroundColor: theme.palette.action.hover,
                                                        color: theme.palette.text.primary,
                                                    }}
                                                >
                                                    <ChevronLeft size={16} />
                                                    <span className="hidden sm:inline">Anterior</span>
                                                </button>

                                                <div className="flex items-center gap-1">
                                                    {getPageNumbers().map((pageNum, index) => (
                                                        pageNum === '...' ? (
                                                            <span
                                                                key={`ellipsis-${index}`}
                                                                className="px-2"
                                                                style={{ color: theme.palette.text.secondary }}
                                                            >
                                                                ...
                                                            </span>
                                                        ) : (
                                                            <button
                                                                key={pageNum}
                                                                onClick={() => goToPage(pageNum as number)}
                                                                className={`w-8 h-8 rounded-full flex items-center justify-center ${currentPage === pageNum
                                                                    ? 'font-bold'
                                                                    : ''
                                                                    }`}
                                                                style={{
                                                                    backgroundColor: currentPage === pageNum
                                                                        ? theme.palette.primary.main
                                                                        : theme.palette.action.hover,
                                                                    color: currentPage === pageNum
                                                                        ? 'white'
                                                                        : theme.palette.text.primary,
                                                                }}
                                                            >
                                                                {pageNum}
                                                            </button>
                                                        )
                                                    ))}
                                                </div>

                                                <button
                                                    onClick={handleNextPage}
                                                    disabled={currentPage === totalPages}
                                                    className="flex items-center gap-1 px-3 py-2 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed"
                                                    style={{
                                                        backgroundColor: theme.palette.action.hover,
                                                        color: theme.palette.text.primary,
                                                    }}
                                                >
                                                    <span className="hidden sm:inline">Siguiente</span>
                                                    <ChevronRight size={16} />
                                                </button>
                                            </div>

                                            <div className="flex items-center gap-2 text-sm">
                                                <span style={{ color: theme.palette.text.secondary }}>Ir a:</span>
                                                <select
                                                    value={currentPage}
                                                    onChange={(e) => setCurrentPage(Number(e.target.value))}
                                                    className="px-2 py-1 rounded border"
                                                    style={{
                                                        backgroundColor: theme.palette.background.default,
                                                        borderColor: theme.palette.divider,
                                                        color: theme.palette.text.primary,
                                                    }}
                                                >
                                                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                                                        <option key={page} value={page}>
                                                            {page}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </>
                ) : (
                    <div className="text-center py-12" style={{ color: theme.palette.text.secondary }}>
                        <Calendar size={48} className="mx-auto mb-4 opacity-50" />
                        <p className="text-lg font-medium mb-2">Selecciona una fecha</p>
                        <p className="text-sm">Elige una fecha para ver los buses disponibles</p>
                    </div>
                )}

                {/* Resumen y botón continuar */}
                {busSeleccionado && (
                    <div className="mt-8">
                        <div
                            className="p-4 rounded-lg mb-4"
                            style={{
                                backgroundColor: theme.palette.success.main + "10",
                                border: `1px solid ${theme.palette.success.main + "30"}`,
                                borderLeft: `4px solid ${theme.palette.success.main}`
                            }}
                        >
                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 flex items-center justify-center rounded-full"
                                        style={{ backgroundColor: theme.palette.success.main + "20" }}>
                                        <Bus size={20} style={{ color: theme.palette.success.main }} />
                                    </div>
                                    <div>
                                        <p className="font-bold">
                                            Bus seleccionado
                                        </p>
                                        <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                                            {busSeleccionado.bus.plate} • {busSeleccionado.bus.type || "Sin tipo"}
                                        </p>
                                        <p className="text-xs mt-1" style={{ color: theme.palette.text.secondary }}>
                                            {busSeleccionado.bus.name} • {busSeleccionado.bus.seatsTotal} asientos
                                        </p>
                                        <p className="text-xs" style={{ color: theme.palette.text.secondary }}>
                                            Horario: {busSeleccionado.departureTime} - {busSeleccionado.arrivalTime}
                                        </p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm" style={{ color: theme.palette.text.secondary }}>Precio por asiento:</p>
                                    <p
                                        className="font-bold text-xl"
                                        style={{ color: theme.palette.success.main }}
                                    >
                                        S/ {busSeleccionado.price.toFixed(2)}
                                    </p>
                                    <p className="text-xs mt-1" style={{ color: theme.palette.text.secondary }}>
                                        Fecha: {selectedDate?.toLocaleDateString("es-PE")}
                                    </p>
                                </div>
                            </div>
                        </div>
                        <button
                            onClick={handleContinue}
                            className="w-full px-4 py-3 rounded-lg font-medium text-white hover:opacity-90 transition-all duration-200 hover:scale-[1.02]"
                            style={{ backgroundColor: theme.palette.primary.main }}
                        >
                            Continuar a Selección de Asientos
                        </button>
                    </div>
                )}
            </div>
        </LocalizationProvider>
    );
};

export default Step3;
import { useTheme } from "@mui/material";
import {
    ChevronLeft,
    ChevronRight,
    MapPin,
    Search,
} from "lucide-react";
import { useState } from "react";

import { useCajaRoutes } from "../../hooks/useCajaRoutes";
import type { RoutesResponse } from "../../../../Buses/types/Route.type";

interface Step2Props {
    rutaSeleccionada: RoutesResponse | undefined;
    setRutaSeleccionada: (param: RoutesResponse) => void;
    setStep: (param: number) => void;
}

const Step2 = ({
    rutaSeleccionada,
    setRutaSeleccionada,
    setStep,
}: Step2Props) => {
    const theme = useTheme();

    const { data: routes = [], isPending, isError, refetch } = useCajaRoutes();
    const canContinue = !isPending && !isError && routes.some(
        (route) => route.id === rutaSeleccionada?.id,
    );

    // SEARCH
    const [searchTerm, setSearchTerm] = useState("");

    // PAGINACION
    const [currentPage, setCurrentPage] = useState(1);

    const itemsPerPage = 6;

    // FILTRO (sin incluir precio)
    const filteredRoutes = routes.filter((ruta) => {
        if (!searchTerm) return true;

        const searchLower = searchTerm.toLowerCase();

        return (
            (ruta.name &&
                ruta.name.toLowerCase().includes(searchLower)) ||
            (ruta.origin &&
                ruta.origin.toLowerCase().includes(searchLower)) ||
            (ruta.destination &&
                ruta.destination.toLowerCase().includes(searchLower))
        );
    });

    // PAGINACION
    const totalPages = Math.ceil(
        filteredRoutes.length / itemsPerPage
    );

    const visiblePage = Math.min(currentPage, Math.max(1, totalPages));
    const startIndex =
        (visiblePage - 1) * itemsPerPage;

    const endIndex = startIndex + itemsPerPage;

    const currentRoutes = filteredRoutes.slice(
        startIndex,
        endIndex
    );

    const handleSearch = (value: string) => {
        setSearchTerm(value);
        setCurrentPage(1);
    };

    const handleContinue = () => {
        if (canContinue) {
            setStep(3);
        }
    };

    const handlePrevPage = () => {
        setCurrentPage(Math.max(visiblePage - 1, 1));
    };

    const handleNextPage = () => {
        setCurrentPage(Math.min(visiblePage + 1, totalPages));
    };

    const goToPage = (page: number) => {
        setCurrentPage(page);
    };

    const getPageNumbers = () => {
        const pageNumbers = [];

        const maxPagesToShow = 5;

        if (totalPages <= maxPagesToShow) {
            for (let i = 1; i <= totalPages; i++) {
                pageNumbers.push(i);
            }
        } else {
            if (visiblePage <= 3) {
                for (let i = 1; i <= 4; i++) {
                    pageNumbers.push(i);
                }

                pageNumbers.push("...");
                pageNumbers.push(totalPages);
            } else if (
                visiblePage >= totalPages - 2
            ) {
                pageNumbers.push(1);
                pageNumbers.push("...");

                for (
                    let i = totalPages - 3;
                    i <= totalPages;
                    i++
                ) {
                    pageNumbers.push(i);
                }
            } else {
                pageNumbers.push(1);
                pageNumbers.push("...");

                pageNumbers.push(visiblePage - 1);
                pageNumbers.push(visiblePage);
                pageNumbers.push(visiblePage + 1);

                pageNumbers.push("...");
                pageNumbers.push(totalPages);
            }
        }

        return pageNumbers;
    };

    if (isPending || isError) {
        return (
            <div className="rounded-xl p-6" style={{ backgroundColor: theme.palette.background.paper }}>
                <h2 className="text-xl font-bold mb-6">Selección de Ruta</h2>
                {isPending ? (
                    <p role="status">Cargando rutas de tu empresa...</p>
                ) : (
                    <div role="alert">
                        <p>No se pudieron cargar las rutas de tu empresa. Revisa tu conexión y que tu usuario tenga permiso para ver buses.</p>
                        <button
                            type="button"
                            onClick={() => void refetch()}
                            className="mt-4 px-4 py-2 rounded-lg text-white"
                            style={{ backgroundColor: theme.palette.primary.main }}
                        >
                            Reintentar
                        </button>
                    </div>
                )}
            </div>
        );
    }

    return (
        <div
            className="rounded-xl p-6"
            style={{
                backgroundColor:
                    theme.palette.background.paper,
            }}
        >
            <h2 className="text-xl font-bold mb-6 flex items-center gap-3">
                <MapPin size={24} />
                Selección de Ruta
            </h2>

            {/* SEARCH */}
            <div className="mb-6">
                <div className="relative">
                    <Search
                        className="absolute left-3 top-1/2 transform -translate-y-1/2"
                        size={20}
                        style={{
                            color:
                                theme.palette.text.secondary,
                        }}
                    />

                    <input
                        type="text"
                        placeholder="Buscar por nombre, origen o destino..."
                        value={searchTerm}
                        onChange={(e) =>
                            handleSearch(e.target.value)
                        }
                        className="w-full pl-10 pr-4 py-3 rounded-lg border focus:outline-none focus:ring-2 focus:ring-primary/30"
                        style={{
                            backgroundColor:
                                theme.palette.background
                                    .default,
                            borderColor:
                                theme.palette.divider,
                            color:
                                theme.palette.text.primary,
                        }}
                    />

                    {searchTerm && (
                        <button
                            onClick={() =>
                                handleSearch("")
                            }
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 rounded-full hover:bg-gray-200"
                            style={{
                                color:
                                    theme.palette.text
                                        .secondary,
                            }}
                        >
                            ✕
                        </button>
                    )}
                </div>

                {searchTerm && (
                    <p
                        className="text-sm mt-2"
                        style={{
                            color:
                                theme.palette.text
                                    .secondary,
                        }}
                    >
                        {filteredRoutes.length}{" "}
                        {filteredRoutes.length === 1
                            ? "ruta encontrada"
                            : "rutas encontradas"}
                    </p>
                )}
            </div>

            <div className="space-y-4">
                {/* HEADER */}
                <div className="flex justify-between items-center">
                    <h3 className="font-semibold">
                        Rutas de tu empresa
                    </h3>

                    <div className="text-right">
                        <span
                            className="text-sm block"
                            style={{
                                color:
                                    theme.palette.text
                                        .secondary,
                            }}
                        >
                            {filteredRoutes.length} rutas{" "}
                            {searchTerm
                                ? "encontradas"
                                : "totales"}
                        </span>

                        {totalPages > 1 && (
                            <span
                                className="text-xs block mt-1"
                                style={{
                                    color:
                                        theme.palette
                                            .text
                                            .secondary,
                                }}
                            >
                                Página {visiblePage} de{" "}
                                {totalPages}
                            </span>
                        )}
                    </div>
                </div>

                {/* GRID */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-h-[300px]">
                    {currentRoutes.length > 0 ? (
                        currentRoutes.map((ruta) => (
                            <button
                                key={ruta.id}
                                onClick={() =>
                                    setRutaSeleccionada(
                                        ruta
                                    )
                                }
                                className={`text-left p-4 rounded-lg transition-all hover:shadow-lg hover:scale-[1.02] ${ruta.id ===
                                    rutaSeleccionada?.id
                                    ? "ring-2 ring-offset-2 ring-primary"
                                    : ""
                                    }`}
                                style={{
                                    backgroundColor:
                                        ruta.id ===
                                            rutaSeleccionada?.id
                                            ? theme
                                                .palette
                                                .primary
                                                .main +
                                            "15"
                                            : theme
                                                .palette
                                                .background
                                                .paper,

                                    border: `1px solid ${ruta.id ===
                                        rutaSeleccionada?.id
                                        ? theme
                                            .palette
                                            .primary
                                            .main
                                        : theme
                                            .palette
                                            .divider
                                        }`,
                                }}
                            >
                                <div className="flex flex-col h-full">
                                    {/* HEADER */}
                                    <div className="flex items-start gap-3 mb-3">
                                        <div
                                            className="flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-full"
                                            style={{
                                                backgroundColor:
                                                    theme
                                                        .palette
                                                        .primary
                                                        .main +
                                                    "10",
                                            }}
                                        >
                                            <MapPin
                                                size={18}
                                                style={{
                                                    color:
                                                        theme
                                                            .palette
                                                            .primary
                                                            .main,
                                                }}
                                            />
                                        </div>

                                        <div className="flex-1">
                                            {ruta.name && (
                                                <p
                                                    className="font-medium text-sm mb-1"
                                                    style={{
                                                        color:
                                                            theme
                                                                .palette
                                                                .text
                                                                .secondary,
                                                    }}
                                                >
                                                    {
                                                        ruta.name
                                                    }
                                                </p>
                                            )}

                                            <p className="font-bold text-base">
                                                {ruta.origin ||
                                                    "Origen"}{" "}
                                                →
                                                {" "}
                                                {ruta.destination ||
                                                    "Destino"}
                                            </p>
                                        </div>
                                    </div>

                                    {/* BUSES */}
                                    <div className="space-y-2 mb-4">
                                        <div className="flex justify-between items-center">
                                            <span
                                                className="text-sm"
                                                style={{
                                                    color:
                                                        theme
                                                            .palette
                                                            .text
                                                            .secondary,
                                                }}
                                            >
                                                Buses activos de tu empresa:
                                            </span>

                                            <span
                                                className="font-semibold text-sm px-2 py-1 rounded-md"
                                                style={{
                                                    backgroundColor:
                                                        theme
                                                            .palette
                                                            .info
                                                            .main +
                                                        "15",

                                                    color:
                                                        theme
                                                            .palette
                                                            .info
                                                            .main,
                                                }}
                                            >
                                                {
                                                    ruta.busCount
                                                }{" "}
                                                {ruta.busCount ===
                                                    1
                                                    ? "bus"
                                                    : "buses"}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </button>
                        ))
                    ) : (
                        <div
                            className="col-span-2 text-center py-12"
                            style={{
                                color:
                                    theme.palette.text
                                        .secondary,
                            }}
                        >
                            <div className="mb-4">
                                <MapPin
                                    size={48}
                                    className="mx-auto opacity-50"
                                />
                            </div>

                            <p className="text-lg font-medium mb-2">
                                {searchTerm
                                    ? "No se encontraron rutas"
                                    : "No hay rutas con buses activos en tu empresa"}
                            </p>

                            <p className="text-sm">
                                {searchTerm
                                    ? "Intenta con otros términos de búsqueda"
                                    : "Revisa la asignación de rutas y el estado de los buses."}
                            </p>
                        </div>
                    )}
                </div>

                {/* PAGINACION */}
                {filteredRoutes.length >
                    itemsPerPage && (
                        <div
                            className="pt-4 border-t"
                            style={{
                                borderColor:
                                    theme.palette.divider,
                            }}
                        >
                            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                                <div
                                    className="text-sm"
                                    style={{
                                        color:
                                            theme.palette
                                                .text
                                                .secondary,
                                    }}
                                >
                                    Mostrando{" "}
                                    {startIndex + 1}-
                                    {Math.min(
                                        endIndex,
                                        filteredRoutes.length
                                    )}{" "}
                                    de{" "}
                                    {
                                        filteredRoutes.length
                                    }{" "}
                                    rutas
                                </div>

                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={
                                            handlePrevPage
                                        }
                                        disabled={
                                            visiblePage ===
                                            1
                                        }
                                        className="flex items-center gap-1 px-3 py-2 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed"
                                        style={{
                                            backgroundColor:
                                                theme
                                                    .palette
                                                    .action
                                                    .hover,
                                            color:
                                                theme
                                                    .palette
                                                    .text
                                                    .primary,
                                        }}
                                    >
                                        <ChevronLeft
                                            size={16}
                                        />

                                        <span className="hidden sm:inline">
                                            Anterior
                                        </span>
                                    </button>

                                    <div className="flex items-center gap-1">
                                        {getPageNumbers().map(
                                            (
                                                pageNum,
                                                index
                                            ) =>
                                                pageNum ===
                                                    "..." ? (
                                                    <span
                                                        key={`ellipsis-${index}`}
                                                        className="px-2"
                                                        style={{
                                                            color:
                                                                theme
                                                                    .palette
                                                                    .text
                                                                    .secondary,
                                                        }}
                                                    >
                                                        ...
                                                    </span>
                                                ) : (
                                                    <button
                                                        key={
                                                            pageNum
                                                        }
                                                        onClick={() =>
                                                            goToPage(
                                                                pageNum as number
                                                            )
                                                        }
                                                        className={`w-8 h-8 rounded-full flex items-center justify-center ${visiblePage ===
                                                            pageNum
                                                            ? "font-bold"
                                                            : ""
                                                            }`}
                                                        style={{
                                                            backgroundColor:
                                                                visiblePage ===
                                                                    pageNum
                                                                    ? theme
                                                                        .palette
                                                                        .primary
                                                                        .main
                                                                    : theme
                                                                        .palette
                                                                        .action
                                                                        .hover,

                                                            color:
                                                                visiblePage ===
                                                                    pageNum
                                                                    ? "white"
                                                                    : theme
                                                                        .palette
                                                                        .text
                                                                        .primary,
                                                        }}
                                                    >
                                                        {
                                                            pageNum
                                                        }
                                                    </button>
                                                )
                                        )}
                                    </div>

                                    <button
                                        onClick={
                                            handleNextPage
                                        }
                                        disabled={
                                            visiblePage ===
                                            totalPages
                                        }
                                        className="flex items-center gap-1 px-3 py-2 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed"
                                        style={{
                                            backgroundColor:
                                                theme
                                                    .palette
                                                    .action
                                                    .hover,
                                            color:
                                                theme
                                                    .palette
                                                    .text
                                                    .primary,
                                        }}
                                    >
                                        <span className="hidden sm:inline">
                                            Siguiente
                                        </span>

                                        <ChevronRight
                                            size={16}
                                        />
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
            </div>

            {/* FOOTER */}
            {canContinue && (
                <div className="mt-8">
                    <button
                        onClick={handleContinue}
                        className="w-full px-4 py-3 rounded-lg font-medium text-white hover:opacity-90 transition-all duration-200 hover:scale-[1.02]"
                        style={{
                            backgroundColor:
                                theme.palette.primary.main,
                        }}
                    >
                        Continuar a Selección de Bus
                    </button>
                </div>
            )}
        </div>
    );
};

export default Step2;

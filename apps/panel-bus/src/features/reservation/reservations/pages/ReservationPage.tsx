import { useState } from "react";

import type { SnackbarState } from "../../../../components/types/SnackbarState";

import { ReservationTable } from "../components/table/DataGrid";
import { ReservationFiltersPanel } from "../data/UserFiltersPanel";


import { useFetchReservation } from "../hook/useReservation";
import { ReservationDetailModal } from "../modals/ReservationDetailPanel";
import { getReservationPassengerName, getReservationDocument } from "../utils/reservationDisplay";
import type {
  Reservation,
  ReservationStatus,
} from "../types/reservation.type";

const ReservationPage = () => {
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState<ReservationStatus | null>(
    null
  );
  const [selectedReservations, setSelectedReservations] = useState<(string | number)[]>(
    []
  );
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(
    null
  );
  const [, setSnackbar] = useState<SnackbarState>({
    open: false,
    message: "",
    severity: "success",
  });
  const [viewMode, setViewMode] = useState<"table" | "card">("table");

  // Usar el hook para obtener las reservaciones
  const { data: reservationsData, isLoading, error } = useFetchReservation(
    statusFilter || "ALL"
  );

  // Usamos los datos del hook, con fallback a array vacío
  const allReservations = reservationsData ?? [];

  const filteredReservations = allReservations.filter((reservation) => {
    const normalizedSearch = searchText.toLowerCase();
    const passengerName = getReservationPassengerName(reservation).toLowerCase();
    const reservationCode = reservation.id?.toLowerCase() ?? "";
    const passengerDni = getReservationDocument(reservation).toLowerCase();
    const routeName = reservation.route?.name?.toLowerCase() ?? "";
    const busName = reservation.bus?.name?.toLowerCase() ?? "";

    const matchesSearch =
      passengerName.includes(normalizedSearch) ||
      reservationCode.includes(normalizedSearch) ||
      passengerDni.includes(normalizedSearch) ||
      routeName.includes(normalizedSearch) ||
      busName.includes(normalizedSearch);

    const matchesStatus = statusFilter ? reservation?.status === statusFilter : true;

    return matchesSearch && matchesStatus;
  });

  const handleViewDetails = (reservation: Reservation) => {
    setSelectedReservation(reservation);
  };

  const handleExportData = () => {
    setSnackbar({
      open: true,
      message: "Datos exportados correctamente",
      severity: "info",
    });
  };

  // Manejar error en la carga de datos
  if (error) {
    return (
      <main className="mx-auto w-full max-w-screen-2xl px-4 py-6 sm:px-6">
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
          Error al cargar las reservaciones: {(error as Error).message}
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-screen-2xl px-4 py-6 sm:px-6">
      <div className="space-y-6">
        <header>
          <h1 className="mb-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Verificación de Reservaciones
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-400">
            Revise y valide las reservaciones pendientes
          </p>
        </header>

        <ReservationFiltersPanel
          searchText={searchText}
          setSearchText={setSearchText}
          roleFilter={null}
          setRoleFilter={() => { }}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          viewMode={viewMode}
          setViewMode={setViewMode}
          handleExportData={handleExportData}
          selectedItems={selectedReservations}
          handleBulkDelete={() => { }}
          handleBulkStatusChange={() => { }}
          roleOptions={[]}
          statusOptions={[
            { label: "Pendiente", value: "PENDING" },
            { label: "Aceptado", value: "ACCEPTED" },
            { label: "Rechazado", value: "REJECTED" },
            { label: "Denegado", value: "DENIED" },
          ]}
          showViewToggle
          showExport
          showBulkActions={false}
        />

        {isLoading ? (
          <div className="flex flex-col gap-2" role="status" aria-label="Cargando reservaciones">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-[73px] animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
            ))}
          </div>
        ) : (
          <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="h-[600px] w-full">
              <ReservationTable
                reservations={filteredReservations}
                onView={handleViewDetails}
                viewMode={viewMode}
                selectedItems={selectedReservations}
                onSelectItems={setSelectedReservations}
              />
            </div>
            <div className="mt-2 flex justify-between">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Mostrando {filteredReservations.length} de {allReservations.length}{" "}
                reservaciones
              </p>
            </div>
          </section>
        )}

        {/* Modal con detalles */}
        <ReservationDetailModal
          open={!!selectedReservation}
          reservation={selectedReservation}
          onClose={() => setSelectedReservation(null)}
        />

      </div>
    </main>
  );
};

export default ReservationPage;

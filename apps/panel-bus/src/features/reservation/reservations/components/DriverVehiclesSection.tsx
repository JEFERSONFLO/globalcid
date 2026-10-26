import { BusFront } from "lucide-react";
import { VehicleCard } from "./card/VechicleCard";
import { RejectDialog } from "../../../../ui/Diaglos/RejectDialog";
import { useRejectDialog } from "../hook/useRejectDialog";

import type { Driver } from "../types/driver.type";
import type { SectionDriverState } from "../types/sections.types";
import React from "react";
import { useValidPhoto } from "../hook/useDriver";
import { formatDate, getStatusColor } from "../utils/driverUtils";

interface Props {
  driver: Driver;
  expanded: SectionDriverState; // objeto de secciones
  toggleSection: (section: "vehicles") => void;
  handleImageClick: (imgSrc: string) => void;
  formatDate: (dateString: string) => string;
}

export const DriverVehiclesSection = ({
  driver,
  expanded,
  toggleSection,
  handleImageClick,
}: Props) => {
  const photoReject = useRejectDialog<string>();
  const validPhotoMutation = useValidPhoto();

  const [localVehicles, setLocalVehicles] = React.useState(driver.vehicles);

  React.useEffect(() => {
    setLocalVehicles(driver.vehicles);
  }, [driver]);

  const handleApproveVehiclePhoto = (photoId: string) => {
    validPhotoMutation.mutate(
      { id: photoId, reason: "", status: "Approved" },
      {
        onSuccess: () => {
          setLocalVehicles(prev =>
            prev.map(f => (f.id === photoId ? { ...f, status: "Approved" } : f))
          );
        },
      }
    );
  };

  const handleRejectVehiclePhoto = (photoId: string, reason: string) => {
    validPhotoMutation.mutate(
      { id: photoId, reason, status: "Rejected" },
      {
        onSuccess: () => {
          setLocalVehicles(prev =>
            prev.map(f => (f.id === photoId ? { ...f, status: "Rejected" } : f))
          );
          photoReject.closeDialog();
        },
      }
    );
  };

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <h3 className="text-base font-semibold text-slate-900">Vehículos ({localVehicles.length})</h3>
        <button
          type="button"
          onClick={() => toggleSection("vehicles")}
          aria-expanded={expanded.vehicles}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500"
        >
          <BusFront size={16} aria-hidden="true" />
          {expanded.vehicles ? "Ocultar vehículos" : "Ver vehículos"}
        </button>
      </div>
      <div hidden={!expanded.vehicles} className="space-y-4">
        {localVehicles.map(vehicle => (
          <VehicleCard
            key={vehicle.id}
            vehicle={vehicle}
            onImageClick={handleImageClick}
            onApprovePhoto={handleApproveVehiclePhoto}
            onRejectPhoto={photoReject.openDialog}
            formatDate={formatDate}
            getStatusColor={getStatusColor}
          />
        ))}
      </div>

      <RejectDialog
        open={photoReject.dialog.open}
        onClose={photoReject.closeDialog}
        onConfirm={handleRejectVehiclePhoto}
        itemId={photoReject.dialog.id}
        itemType={`Foto ${photoReject.dialog.type}`}
      />
    </section>
  );
};

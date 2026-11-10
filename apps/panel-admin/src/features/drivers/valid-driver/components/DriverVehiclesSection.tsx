import { Box, Button, Collapse, Typography } from "@mui/material";
import { DirectionsCar as CarIcon } from "@mui/icons-material";
import { VehicleCard } from "../components/card/VechicleCard";
import { RejectDialog } from "../../../../ui/Diaglos/RejectDialog";
import { useRejectDialog } from "../hook/useRejectDialog";

import type { Driver } from "../types/driver.type";
import type { SectionDriverState } from "../types/sections.types";
import React from "react";
import { useValidPhoto } from "../hook/useDriver";
import { formatDate, getStatusColor } from "../utils/driverUtils";

interface Props {
  driver: Driver;
  canReview: boolean;
  expanded: SectionDriverState; // objeto de secciones
  toggleSection: (section: "vehicles") => void;
  handleImageClick: (imgSrc: string) => void;
  formatDate: (dateString: string) => string;
}

export const DriverVehiclesSection = ({
  driver,
  canReview,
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
            prev.map(vehicle => ({
              ...vehicle,
              photos: vehicle.photos.map(photo =>
                photo.id === photoId
                  ? { ...photo, status: "Approved" as const }
                  : photo,
              ),
            }))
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
            prev.map(vehicle => ({
              ...vehicle,
              photos: vehicle.photos.map(photo =>
                photo.id === photoId
                  ? { ...photo, status: "Rejected" as const }
                  : photo,
              ),
            }))
          );
          photoReject.closeDialog();
        },
      }
    );
  };

  return (
    <Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
        <Typography variant="subtitle1" fontWeight="bold">
          Vehículos ({localVehicles.length})
        </Typography>
        <Button
          variant="outlined"
          startIcon={<CarIcon />}
          onClick={() => toggleSection("vehicles")}
          size="small"
        >
          {expanded.vehicles ? "Ocultar vehículos" : "Ver vehículos"}
        </Button>
      </Box>

      <Collapse in={expanded.vehicles}>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
          {localVehicles.map(vehicle => (
            <VehicleCard
              key={vehicle.id}
              vehicle={vehicle}
              onImageClick={handleImageClick}
              onApprovePhoto={handleApproveVehiclePhoto}
              onRejectPhoto={photoReject.openDialog}
              canReview={canReview}
              formatDate={formatDate}
              getStatusColor={getStatusColor}
            />
          ))}
        </Box>
      </Collapse>

      {canReview && (
        <RejectDialog
          open={photoReject.dialog.open}
          onClose={photoReject.closeDialog}
          onConfirm={handleRejectVehiclePhoto}
          itemId={photoReject.dialog.id}
          itemType={`Foto ${photoReject.dialog.type}`}
        />
      )}
    </Box>
  );
};

// DriverSectionsPanel.tsx
import { Alert, Button } from "@mui/material";
import { useState } from "react";
import { DriverDocumentsSection } from "./DriverDocumentsSection";
import { DriverVehiclesSection } from "./DriverVehiclesSection";
import type {
  SectionDriverState,
} from "../types/sections.types";
import { useDriverById } from "../hook/useDriver";
import { DriverInfoSection } from "./DriverInfoSection";

interface DriverSectionsPanelProps {
  driverId: string;
  handleImageClick: (imgSrc: string) => void;
  formatDate: (dateString: string) => string;
  canReview: boolean;
}

export const DriverSectionsPanel = ({
  driverId,
  handleImageClick,
  formatDate,
  canReview,
}: DriverSectionsPanelProps) => {
  const [sections, setSections] = useState<SectionDriverState>({
    faces: false,
    vehicles: false,
    documents: false,
  });
  const [documentTab, setDocumentTab] = useState(0);

  // hook que trae el driver
  const driverQuery = useDriverById(driverId);
  const { data: driver, isLoading } = driverQuery;

  if (isLoading) return <p>Cargando...</p>;
  if (driverQuery.isError) {
    return (
      <Alert
        severity="error"
        action={
          <Button
            color="inherit"
            size="small"
            onClick={() => void driverQuery.refetch()}
          >
            Reintentar
          </Button>
        }
      >
        No se pudo cargar la información completa del conductor.
      </Alert>
    );
  }
  if (!driver) return <p>No se encontró información del conductor.</p>;

  const toggleSection = (section: keyof SectionDriverState) => {
    setSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const handleDocumentTabChange = (
    _event: React.SyntheticEvent,
    newValue: number
  ) => {
    setDocumentTab(newValue);
  };
  return (
    <>
      <DriverInfoSection driver={driver} formatDate={formatDate} />
      <DriverDocumentsSection
        driver={driver}
        expanded={sections}
        documentTab={documentTab}
        toggleSection={toggleSection}
        handleDocumentTabChange={handleDocumentTabChange}
        handleImageClick={handleImageClick}
        formatDate={formatDate}
        canReview={canReview}
      />

      <DriverVehiclesSection
        driver={driver}
        expanded={sections}
        toggleSection={toggleSection}
        handleImageClick={handleImageClick}
        formatDate={formatDate}
        canReview={canReview}
      />
    </>
  );
};

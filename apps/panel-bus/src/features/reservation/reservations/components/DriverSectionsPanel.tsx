// DriverSectionsPanel.tsx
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
}

export const DriverSectionsPanel = ({
  driverId,
  handleImageClick,
  formatDate,
}: DriverSectionsPanelProps) => {
  const [sections, setSections] = useState<SectionDriverState>({
    faces: false,
    vehicles: false,
    documents: false,
  });
  const [documentTab, setDocumentTab] = useState(0);

  // hook que trae el driver
  const { data: driver, isLoading } = useDriverById(driverId);

  if (isLoading) return <p>Cargando...</p>;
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
      />

      <DriverVehiclesSection
        driver={driver}
        expanded={sections}
        toggleSection={toggleSection}
        handleImageClick={handleImageClick}
        formatDate={formatDate}
      />
    </>
  );
};

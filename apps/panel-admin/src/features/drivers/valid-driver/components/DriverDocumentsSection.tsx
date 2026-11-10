import {
    Box,
    Button,
    Card,
    CardContent,
    Collapse,
    ImageList,
    Tab,
    Tabs,
    Typography,
} from "@mui/material";
import { Face as FaceIcon, Description as DocumentIcon } from "@mui/icons-material";
import { FaceCard } from "../components/card/FaceCard";
import { DocumentGrid } from "../components/card/DocumentGrid";
import type { Driver, DriverFace, VehicleDocument } from "../types/driver.type";
import { RejectDialog } from "../../../../ui/Diaglos/RejectDialog";
import { useRejectDialog } from "../hook/useRejectDialog";
import type { DocumentType } from "../types/driverDialogs.type";
import React from "react";
import { useValidDocument, useValidFace } from "../hook/useDriver";
import { getStatusColor } from "../utils/driverUtils";
import type { SectionDriverState } from "../types/sections.types";

interface Props {
    driver: Driver;
    canReview: boolean;
    expanded: SectionDriverState;
    documentTab: number;
    toggleSection: (section: "faces" | "documents") => void;
    handleDocumentTabChange: (event: React.SyntheticEvent, newValue: number) => void;
    handleImageClick: (imgSrc: string) => void;
    formatDate: (dateString: string) => string;
}

export const DriverDocumentsSection = ({
    driver,
    canReview,
    expanded,
    documentTab,
    toggleSection,
    handleDocumentTabChange,
    handleImageClick,
    formatDate,
}: Props) => {
    // estado inicial
    const [localFaces, setLocalFaces] = React.useState<DriverFace[]>(driver.faces ?? []);
    const [localDocuments, setLocalDocuments] = React.useState<VehicleDocument[]>(
        driver.vehicles?.flatMap(vehicle =>
            vehicle.documents.map(doc => ({
                ...doc,
                vehiclePlate: vehicle.plate,
                vehicleInfo: `${vehicle.brand} ${vehicle.model} (${vehicle.year})`,
            }))
        ) ?? []
    );

    // sincronización cuando cambie driver
    React.useEffect(() => {
        setLocalFaces(driver.faces ?? []);
        setLocalDocuments(
            driver.vehicles?.flatMap(vehicle =>
                vehicle.documents.map(doc => ({
                    ...doc,
                    vehiclePlate: vehicle.plate,
                    vehicleInfo: `${vehicle.brand} ${vehicle.model} (${vehicle.year})`,
                }))
            ) ?? []
        );
    }, [driver]);


    const faceReject = useRejectDialog<string>();
    const docReject = useRejectDialog<string>();
    // Hooks de mutación
    const validFaceMutation = useValidFace();
    const validDocumentMutation = useValidDocument();

    const handleApproveFace = (faceId: string) => {
        validFaceMutation.mutate(
            { id: faceId, reason: "", status: "Approved" },
            {
                onSuccess: () => {
                    setLocalFaces(prev =>
                        prev.map(f =>
                            f.id === faceId ? { ...f, status: "Approved" } : f
                        )
                    );
                },
            }
        );
    };


    const handleRejectFace = (faceId: string, reason: string) => {
        validFaceMutation.mutate(
            { id: faceId, reason, status: "Rejected" },
            {
                onSuccess: () => {
                    setLocalFaces(prev =>
                        prev.map(f =>
                            f.id === faceId ? { ...f, status: "Rejected" } : f
                        )
                    );
                    faceReject.closeDialog();
                },
            }
        );
    };
    const handleApproveDocument = (docId: string) => {
        validDocumentMutation.mutate(
            { id: docId, reason: "", status: "Approved" },
            {
                onSuccess: () => {
                    setLocalDocuments(prev =>
                        prev.map(d =>
                            d.id === docId ? { ...d, status: "Approved" } : d
                        )
                    );
                },
            }
        );
    };


    const handleRejectDocument = (docId: string, reason: string) => {
        validDocumentMutation.mutate(
            { id: docId, reason, status: "Rejected" },
            {
                onSuccess: () => {
                    setLocalDocuments(prev =>
                        prev.map(d =>
                            d.id === docId ? { ...d, status: "Rejected" } : d
                        )
                    );
                    docReject.closeDialog();
                },
            }
        );
    };
    const documentTypes: DocumentType[] = [
        { key: "SOAT", label: "SOAT" },
        { key: "PROPERTY", label: "Propiedad" },
        { key: "LICENSE", label: "Licencia" },
        { key: "ALL", label: "Todos" },
    ];

    const documentsByType = {
        SOAT: localDocuments.filter(doc => doc.type === "SOAT"),
        PROPERTY: localDocuments.filter(doc => doc.type === "PROPERTY"),
        LICENSE: localDocuments.filter(doc => doc.type === "LICENSE"),
        ALL: localDocuments,
    };

    return (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap" }}>
                <Typography variant="subtitle1" fontWeight="bold">
                    Documentos y Imágenes
                </Typography>

                <Button
                    variant="outlined"
                    startIcon={<FaceIcon />}
                    onClick={() => toggleSection("faces")}
                    size="small"
                >
                    {expanded.faces ? "Ocultar rostros" : "Ver rostros"} ({localFaces.length})
                </Button>

                <Button
                    variant="outlined"
                    startIcon={<DocumentIcon />}
                    onClick={() => toggleSection("documents")}
                    size="small"
                >
                    {expanded.documents ? "Ocultar documentos" : "Ver documentos"} ({localDocuments.length})
                </Button>
            </Box>

            <Collapse in={expanded.faces}>
                <Typography variant="subtitle2" gutterBottom>
                    Fotos de Rostro ({localFaces.length})
                </Typography>
                <ImageList cols={3} gap={16} sx={{ m: 0 }}>
                    {localFaces.map(face => (
                        <FaceCard
                            key={face.id}
                            face={face}
                            onImageClick={handleImageClick}
                            onApprove={canReview ? handleApproveFace : undefined}
                            onReject={canReview ? faceReject.openDialog : undefined}
                            formatDate={formatDate}
                            getStatusColor={getStatusColor}
                        />
                    ))}
                </ImageList>
            </Collapse>

            <Collapse in={expanded.documents}>
                <Card variant="outlined">
                    <CardContent>
                        <Typography variant="subtitle1" gutterBottom>
                            Documentos de Vehículos ({localDocuments.length})
                        </Typography>

                        <Tabs value={documentTab} onChange={handleDocumentTabChange} sx={{ mb: 2 }}>
                            {documentTypes.map(doc => (
                                <Tab
                                    key={doc.key}
                                    label={`${doc.label} (${documentsByType[doc.key].length})`}
                                />
                            ))}
                        </Tabs>

                        <DocumentGrid
                            documents={documentsByType[documentTypes[documentTab].key]}
                            onImageClick={handleImageClick}
                            onApprove={canReview ? handleApproveDocument : undefined}
                            onReject={canReview ? docReject.openDialog : undefined}
                            formatDate={formatDate}
                            getStatusColor={getStatusColor}
                        />
                    </CardContent>
                </Card>
            </Collapse>

            {canReview && (
                <>
                    <RejectDialog
                        open={faceReject.dialog.open}
                        onClose={faceReject.closeDialog}
                        onConfirm={handleRejectFace}
                        itemId={faceReject.dialog.id}
                        itemType={`Cara ${faceReject.dialog.type}`}
                    />
                    <RejectDialog
                        open={docReject.dialog.open}
                        onClose={docReject.closeDialog}
                        onConfirm={handleRejectDocument}
                        itemId={docReject.dialog.id}
                        itemType={`Documento ${docReject.dialog.type}`}
                    />
                </>
            )}
        </Box>
    );
};

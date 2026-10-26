import { ScanFace, FileText } from "lucide-react";
import { FaceCard } from "./card/FaceCard";
import { DocumentGrid } from "./card/DocumentGrid";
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
    expanded: SectionDriverState;
    documentTab: number;
    toggleSection: (section: "faces" | "documents") => void;
    handleDocumentTabChange: (event: React.SyntheticEvent, newValue: number) => void;
    handleImageClick: (imgSrc: string) => void;
    formatDate: (dateString: string) => string;
}

export const DriverDocumentsSection = ({
    driver,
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
        <section className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-3">
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    Documentos y fotografías
                </h3>
                <button
                    type="button"
                    aria-expanded={expanded.faces}
                    onClick={() => toggleSection("faces")}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                    <ScanFace size={17} aria-hidden="true" />
                    {expanded.faces ? "Ocultar rostros" : "Ver rostros"} ({localFaces.length})
                </button>
                <button
                    type="button"
                    aria-expanded={expanded.documents}
                    onClick={() => toggleSection("documents")}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                    <FileText size={17} aria-hidden="true" />
                    {expanded.documents ? "Ocultar documentos" : "Ver documentos"} ({localDocuments.length})
                </button>
            </div>

            {expanded.faces && (
                <div>
                    <h4 className="mb-3 text-sm font-semibold text-slate-800 dark:text-slate-100">
                        Fotos de rostro ({localFaces.length})
                    </h4>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {localFaces.map(face => (
                            <FaceCard
                                key={face.id}
                                face={face}
                                onImageClick={handleImageClick}
                                onApprove={handleApproveFace}
                                onReject={faceReject.openDialog}
                                formatDate={formatDate}
                                getStatusColor={getStatusColor}
                            />
                        ))}
                    </div>
                </div>
            )}

            {expanded.documents && (
                <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
                    <h4 className="mb-3 text-sm font-semibold text-slate-800 dark:text-slate-100">
                        Documentos de vehículos ({localDocuments.length})
                    </h4>
                    <div role="tablist" aria-label="Tipo de documento" className="mb-4 flex flex-wrap gap-2 border-b border-slate-200 pb-2 dark:border-slate-700">
                        {documentTypes.map((doc, index) => (
                            <button
                                key={doc.key}
                                type="button"
                                role="tab"
                                aria-selected={documentTab === index}
                                onClick={event => handleDocumentTabChange(event, index)}
                                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                                    documentTab === index
                                        ? "bg-blue-600 text-white"
                                        : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                                }`}
                            >
                                {doc.label} ({documentsByType[doc.key].length})
                            </button>
                        ))}
                    </div>
                    <DocumentGrid
                        documents={documentsByType[documentTypes[documentTab].key]}
                        onImageClick={handleImageClick}
                        onApprove={handleApproveDocument}
                        onReject={docReject.openDialog}
                        formatDate={formatDate}
                        getStatusColor={getStatusColor}
                    />
                </section>
            )}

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
        </section>
    );
};

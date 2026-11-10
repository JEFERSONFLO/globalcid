import { Typography } from "@mui/material";
import { ComponentGrid } from "../../../../../ui/grilla/Grilla";

export const DocumentGrid = ({
    documents,
    onImageClick,
    onApprove,
    onReject,
    formatDate,
    getStatusColor,
}: {
    documents: any[];
    onImageClick: (url: string) => void;
    onApprove?: (docId: string) => void;
    onReject?: (docId: string, docType: string) => void;
    formatDate: (date: string) => string;
    getStatusColor: (
        status: string
    ) => "success" | "error" | "warning" | "default";
}) => {
    if (documents.length === 0) {
        return (
            <Typography color="text.secondary" textAlign="center" py={3}>
                No hay documentos de este tipo
            </Typography>
        );
    }

    return (
        <ComponentGrid
            documents={documents}
            onImageClick={(url) => onImageClick(url)}
            onApprove={onApprove ? (doc) => onApprove(doc.id) : undefined}
            onReject={onReject ? (doc) => onReject(doc.id, doc.type) : undefined}
            formatDate={formatDate}
            getStatusColor={getStatusColor}
        />
    );
};

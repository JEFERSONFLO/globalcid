import {
    Box,
    Chip,
    IconButton,
    ImageList,
    ImageListItem,
    ImageListItemBar,
    Tooltip,
    Typography,
} from "@mui/material";
import ZoomInIcon from "@mui/icons-material/ZoomIn";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import type { ReactNode } from "react";


export type GenericDocument = {
    id: string;
    fileUrl: string;
    type: string;
    number?: string;
    status?: string;
    vehiclePlate?: string;
    validFrom?: string;
    validUntil?: string;
    [key: string]: any; // extensible
};

type DocumentGridProps<T extends GenericDocument> = {
    documents: T[];
    onImageClick?: (url: string, doc: T) => void;
    onApprove?: (doc: T) => void;
    onReject?: (doc: T) => void;
    formatDate?: (date: string) => string;
    getStatusColor?: (
        status: string
    ) => "success" | "error" | "warning" | "default";
    emptyMessage?: string | ReactNode;
    renderExtraInfo?: (doc: T) => ReactNode;
    renderActions?: (doc: T) => ReactNode;
};

export function ComponentGrid<T extends GenericDocument>({
    documents,
    onImageClick,
    onApprove,
    onReject,
    formatDate = (d) => d,
    getStatusColor = () => "default",
    emptyMessage = "No hay documentos",
    renderExtraInfo,
    renderActions,
}: DocumentGridProps<T>) {
    if (!documents.length) {
        return (
            <Typography color="text.secondary" textAlign="center" py={3}>
                {emptyMessage}
            </Typography>
        );
    }

    return (
        <ImageList cols={3} gap={16} sx={{ m: 0 }}>
            {documents.map((doc) => (
                <ImageListItem key={doc.id} sx={{ cursor: "pointer", height: 320 }}>
                    <img
                        src={doc.fileUrl}
                        alt={doc.type}
                        loading="lazy"
                        style={{
                            width: "100%",
                            height: "200px",
                            objectFit: "contain",
                            backgroundColor: "#f5f5f5",
                        }}
                        onClick={() => onImageClick?.(doc.fileUrl, doc)}
                    />
                    <ImageListItemBar
                        title={
                            <Box>
                                <Typography variant="subtitle2">{doc.type}</Typography>
                                {doc.number && (
                                    <Typography variant="caption">N°: {doc.number}</Typography>
                                )}
                            </Box>
                        }
                        subtitle={
                            <Box sx={{ mt: 1 }}>
                                {doc.status && (
                                    <Chip
                                        label={doc.status}
                                        color={getStatusColor(doc.status)}
                                        size="small"
                                        sx={{ mb: 1 }}
                                    />
                                )}
                                {doc.vehiclePlate && (
                                    <Typography variant="caption" display="block">
                                        Vehículo: {doc.vehiclePlate}
                                    </Typography>
                                )}
                                {doc.validFrom && doc.validUntil && (
                                    <Typography variant="caption" display="block">
                                        Válido: {formatDate(doc.validFrom)} -{" "}
                                        {formatDate(doc.validUntil)}
                                    </Typography>
                                )}
                                {renderExtraInfo?.(doc)}
                            </Box>
                        }
                        actionIcon={
                            <IconButton
                                sx={{ color: "rgba(255, 255, 255, 0.54)" }}
                                onClick={() => onImageClick?.(doc.fileUrl, doc)}
                            >
                                <ZoomInIcon />
                            </IconButton>
                        }
                    />

                    {/* Acciones */}
                    {(renderActions || onApprove || onReject) && (
                        <Box sx={{ p: 1, display: "flex", gap: 1, justifyContent: "center" }}>
                            {renderActions ? (
                                renderActions(doc)
                            ) : (
                                <>
                                    {(!doc.status || doc.status === "Pending") && (
                                        <>
                                            {onApprove && (
                                                <Tooltip title="Aprobar">
                                                    <IconButton
                                                        color="success"
                                                        size="small"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            onApprove(doc);
                                                        }}
                                                    >
                                                        <CheckCircleIcon />
                                                    </IconButton>
                                                </Tooltip>
                                            )}
                                            {onReject && (
                                                <Tooltip title="Rechazar">
                                                    <IconButton
                                                        color="error"
                                                        size="small"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            onReject(doc);
                                                        }}
                                                    >
                                                        <CancelIcon />
                                                    </IconButton>
                                                </Tooltip>
                                            )}
                                        </>
                                    )}
                                </>
                            )}
                        </Box>
                    )}
                </ImageListItem>
            ))}
        </ImageList>
    );
}

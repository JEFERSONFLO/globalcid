
import {
    Box,
    Chip,
    IconButton,
    ImageListItem,
    ImageListItemBar,
    Tooltip,
    Typography,
} from "@mui/material";
import { type ReactNode } from "react";
import type { DriverStatus } from "../features/reservation/reservations/types/driver.type";

type StatusColor = "success" | "error" | "warning" | "default";

export type FaceCardData = {
    id: string;
    type: "FRONTAL" | "SIDE" | "OTHER"; // puedes expandir
    url: string;
    status: DriverStatus;
    rejectionReason: string | null;
    createdAt: string;
};

type FaceCardProps = {
    data: FaceCardData;
    onImageClick: (url: string) => void;
    onApprove?: (id: string) => void;
    onReject?: (id: string, type: string) => void;
    formatDate: (date: string) => string;
    getStatusColor: (status: string) => StatusColor;

    // textos customizables
    approveTooltip?: string;
    rejectTooltip?: string;

    // íconos customizables
    zoomIcon?: ReactNode;
    approveIcon?: ReactNode;
    rejectIcon?: ReactNode;

    // estilos
    height?: number;
};

export const FaceCardComponent = ({
    data,
    onImageClick,
    onApprove,
    onReject,
    formatDate,
    getStatusColor,
    approveTooltip = "Aprobar",
    rejectTooltip = "Rechazar",
    zoomIcon,
    approveIcon,
    rejectIcon,
    height = 280,
}: FaceCardProps) => {


    return (
        <ImageListItem sx={{ cursor: "pointer", height }}>
            <img
                src={data.url}
                alt={data.type}
                loading="lazy"
                style={{
                    width: "100%",
                    height: "180px",
                    objectFit: "cover",
                    objectPosition: "center",
                }}
                onClick={() => onImageClick(data.url)}
            />
            <ImageListItemBar
                title={data.type}
                subtitle={
                    <Box>
                        <Chip
                            label={data.status}
                            color={getStatusColor(data.status)}
                            size="small"
                            sx={{ mb: 1 }}
                        />
                        {data.rejectionReason && (
                            <Typography variant="caption" color="error" sx={{ display: "block" }}>
                                {data.rejectionReason}
                            </Typography>
                        )}
                        <Typography variant="caption" sx={{ display: "block" }}>
                            {formatDate(data.createdAt)}
                        </Typography>
                    </Box>
                }
                actionIcon={
                    <IconButton
                        sx={{ color: "rgba(255, 255, 255, 0.54)" }}
                        onClick={() => onImageClick(data.url)}
                    >
                        {zoomIcon}
                    </IconButton>
                }
            />

            {data.status === "Pending" && (
                <Box sx={{ p: 1, display: "flex", gap: 1, justifyContent: "center" }}>
                    {onApprove && (
                        <Tooltip title={approveTooltip}>
                            <IconButton
                                color="success"
                                size="small"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onApprove(data.id);
                                }}
                            >
                                {approveIcon}
                            </IconButton>
                        </Tooltip>
                    )}
                    {onReject && (
                        <Tooltip title={rejectTooltip}>
                            <IconButton
                                color="error"
                                size="small"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onReject(data.id, data.type);
                                }}
                            >
                                {rejectIcon}
                            </IconButton>
                        </Tooltip>
                    )}
                </Box>
            )}
        </ImageListItem>
    );
};

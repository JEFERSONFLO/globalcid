import {
    Cancel as CancelIcon,
    CheckCircle as CheckCircleIcon,
    ZoomIn as ZoomInIcon
} from "@mui/icons-material";

import { FaceCardComponent } from "../../../../../ui/FaceCard";
import type { DriverFace } from "../../types/driver.type";

export const FaceCard = ({
    face,
    onImageClick,
    onApprove,
    onReject,
    formatDate,
    getStatusColor,
}: {
    face: DriverFace;
    onImageClick: (url: string) => void;
    onApprove?: (faceId: string) => void;
    onReject?: (faceId: string, faceType: string) => void;
    formatDate: (date: string) => string;
    getStatusColor: (
        status: string
    ) => "success" | "error" | "warning" | "default";
}) => {
    return (
        <FaceCardComponent
            data={face}
            onImageClick={onImageClick}
            onApprove={onApprove}
            onReject={onReject}
            formatDate={formatDate}
            getStatusColor={getStatusColor}
            approveTooltip="Aprobar esta foto"
            rejectTooltip="Rechazar esta foto"
            zoomIcon={<ZoomInIcon />}
            approveIcon={<CheckCircleIcon />}
            rejectIcon={<CancelIcon />}
        />
    );
};

import {
    Paper
} from "@mui/material";
import { useState } from "react";
import { useAccess } from "../../../../hooks/useAccess";
import { DriverActionsPanel } from "../components/DriverActionsPanel";
import { DriverDialog } from "../components/DriverDialog";
import { DriverSectionsPanel } from "../components/DriverSectionsPanel";
import { ImageModal } from "../components/ImageModal";
import { useValidGeneral } from "../hook/useDriver";
import type { Driver } from "../types/driver.type";
import { formatDate } from "../utils/driverUtils";

const DriverDetailPanel = ({ driver }: { driver: Driver }) => {
    const { data: access } = useAccess();
    const canReview = access?.permissions.some(({ key }) => key === "review_drivers") ?? false;
    const [openModal, setOpenModal] = useState(false);
    const [selectedImage, setSelectedImage] = useState("");
    const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
    const [approveDialogOpen, setApproveDialogOpen] = useState(false);
    const [approveDialogData, setApproveDialogData] = useState<{
        invalidFaces?: any[];
        invalidDocuments?: any[];
        invalidPhotos?: any[];
    } | null>(null);

    const handleImageClick = (imgSrc: string) => {
        setSelectedImage(imgSrc);
        setOpenModal(true);
    };
    const handleCloseModal = () => setOpenModal(false);

    // Rechazo
    const handleRejectClick = () => setRejectDialogOpen(true);
    const validGeneral = useValidGeneral();
    const driverId = driver.id;

    const handleCancelReject = () => {
        setRejectDialogOpen(false);
    };

    const handleConfirmReject = async () => {
        await validGeneral.mutateAsync({ id: driverId, status: "Rejected" });
        setRejectDialogOpen(false);
        handleCloseModal()
    };

    // Aprobación
    const handleApproveClick = () => {
        setApproveDialogOpen(true);
    };

    const handleConfirmApprove = async () => {
        // Llamada a la mutación que devuelve los elementos rechazados
        const response = await validGeneral.mutateAsync({
            id: driverId,
            status: "Approved",
        });

        // Guardamos los datos rechazados si existen
        if (response.hasInvalidItems) {
            setApproveDialogData({
                invalidFaces: response.invalidFaces,
                invalidDocuments: response.invalidDocuments,
                invalidPhotos: response.invalidPhotos,
            });
        } else {
            setApproveDialogData(null);
            setApproveDialogOpen(false); // No hay elementos rechazados, cerrar modal
        }
    };

    const handleCancelApprove = () => {
        setApproveDialogData(null);
        setApproveDialogOpen(false);
    };

    return (
        <Paper
            elevation={3}
            sx={{ p: 3, display: "flex", flexDirection: "column", gap: 3 }}
        >
            <DriverSectionsPanel
                driverId={driver.id}
                handleImageClick={handleImageClick}
                formatDate={formatDate}
                canReview={canReview}
            />
            {canReview && (
                <DriverActionsPanel
                    status={driver.status}
                    onApproveAll={handleApproveClick}
                    onRejectAll={handleRejectClick}
                />
            )}
            <ImageModal
                open={openModal}
                imageUrl={selectedImage}
                onClose={handleCloseModal}
            />

            {canReview && (
                <>
                    <DriverDialog
                        type="reject"
                        open={rejectDialogOpen}
                        onClose={handleCancelReject}
                        onConfirm={handleConfirmReject}
                    />
                    <DriverDialog
                        type="approve"
                        open={approveDialogOpen}
                        onClose={handleCancelApprove}
                        onConfirm={handleConfirmApprove}
                        approveDialogData={approveDialogData}
                    />
                </>
            )}
        </Paper>
    );
};

export default DriverDetailPanel;

import AddRoadIcon from "@mui/icons-material/AddRoad";
import TuneIcon from "@mui/icons-material/Tune";
import { Alert, Snackbar, useTheme } from "@mui/material";
import React, { useState } from "react";

import { HeaderSection } from "../../../../ui/HeaderSection";
import ConfigRoutes from "../Components/config.routes";
import ConfigRouteRadius from "../Components/config.routes.radio";
import { AddRouteModal } from "../Components/modals/add.route.modal";

const RoutesManagement: React.FC = () => {
    const theme = useTheme();

    const [snackbar, setSnackbar] = useState({
        open: false,
        message: "",
        severity: "success" as "success" | "error",
    });
    const showSnackbar = (message: string, severity: "success" | "error") => {
        setSnackbar({ open: true, message, severity });
    };

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isModalConfigOpen, setIsModalConfigOpen] = useState(false);

    const handleOpenCreateRoute = () => {
        setIsModalOpen(true);
    };

    const handleOpenRadiusConfig = () => {
        setIsModalConfigOpen(true);
    };
    return (
        <div
            className="min-h-screen p-6"
            style={{ backgroundColor: theme.palette.background.default }}
        >
            {/* Header */}
            <AddRouteModal
                open={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                showSnackbar={showSnackbar}
            />
            <HeaderSection
                title="Gestión de Rutas de Viaje"
                description="Administra las rutas de viaje, definiendo origen, destino, horarios, distancias y el estado de cada recorrido."
                secondaryButtonText="Configurar radio"
                secondaryButtonIcon={<TuneIcon fontSize="small" />}
                onSecondaryButtonClick={handleOpenRadiusConfig}
                buttonText="Agregar ruta"
                buttonIcon={<AddRoadIcon fontSize="small" />}
                onButtonClick={handleOpenCreateRoute}
            />
            <ConfigRouteRadius
                open={isModalConfigOpen}
                onClose={() => setIsModalConfigOpen(false)}
                showSnackbar={showSnackbar}
            />
            <ConfigRoutes theme={theme} showSnackbar={showSnackbar} />
            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
            >
                <Alert
                    severity={snackbar.severity}
                    onClose={() => setSnackbar({ ...snackbar, open: false })}
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </div>
    );
};

export default RoutesManagement;

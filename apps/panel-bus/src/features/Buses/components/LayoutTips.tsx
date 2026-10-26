import { Box, Typography } from "@mui/material";
import React from "react";
import type { VehicleFormData, VehicleLayout } from "../types/Route.type";

interface LayoutTipsProps {
    vehicleData: VehicleFormData;
    layoutData: VehicleLayout;
}

export const LayoutTips: React.FC<LayoutTipsProps> = ({ vehicleData, layoutData }) => (
    <Box sx={{ mt: 2, p: 2, borderRadius: 1 }}>
        <Typography variant="body2" sx={{ fontWeight: "bold" }}>
            Capacidad del vehículo: {vehicleData.seatsTotal} asientos
        </Typography>
        <Typography variant="body2" sx={{ mt: 1, fontStyle: "italic" }}>
            💡 Click en los asientos para marcarlos como especiales (ej: preferenciales)
        </Typography>
        <Typography variant="body2" sx={{ mt: 1 }}>
            🖱️ Doble click en los asientos para asignar números/letras únicos
        </Typography>
        <Typography variant="body2" sx={{ mt: 1 }}>
            🚌 Vista horizontal: Delantera ← Asientos →{" "}
            {layoutData.showRearSeats ? "Trasera" : "Final"}
        </Typography>
        {layoutData.showRearSeats && (
            <Typography variant="body2" sx={{ mt: 1, color: "success.main" }}>
                ✅ Asientos traseros activados (máx. 2 asientos adicionales)
            </Typography>
        )}
    </Box>
);

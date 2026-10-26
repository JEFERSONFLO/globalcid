import { Paper, Typography } from "@mui/material";
import React from "react";
import type { VehicleFormData } from "../types/Route.type";

interface LayoutVehicleInfoProps {
    vehicleData: VehicleFormData;
}

export const LayoutVehicleInfo: React.FC<LayoutVehicleInfoProps> = ({ vehicleData }) => (
    <Paper elevation={1} sx={{ p: 2, mb: 3, mt: 3, bgcolor: "background.default" }}>
        <Typography variant="subtitle1" gutterBottom>
            Vehículo: {vehicleData.brand} {vehicleData.model}
        </Typography>
        <Typography variant="body2">
            Pisos: {vehicleData.floors} | Asientos totales: {vehicleData.seatsTotal}
        </Typography>
    </Paper>
);

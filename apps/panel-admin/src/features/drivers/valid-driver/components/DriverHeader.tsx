import { Box, Chip, Typography } from "@mui/material";
import type { Driver } from "../types/driver.type";

export const DriverHeader = ({
    driver,
    getStatusColor,
}: {
    driver: Driver;
    getStatusColor: (status: string) => "success" | "error" | "warning" | "default";
}) => (
    <Box sx={{ display: "flex", alignItems: "center", gap: 2, flex: 1 }}>
        <img
            src={driver.avatar}
            alt="Avatar"
            style={{
                width: 60,
                height: 60,
                borderRadius: "50%",
                objectFit: "cover",
            }}
        />
        <Box>
            <Typography variant="h6" gutterBottom>
                {driver.user.first_name} {driver.user.last_name}
            </Typography>
            <Box
                sx={{
                    display: "flex",
                    gap: 1,
                    alignItems: "center",
                    flexWrap: "wrap",
                }}
            >
                <Chip
                    label={driver.status}
                    color={getStatusColor(driver.status) as any}
                    size="small"
                />
                <Typography variant="body2" color="text.secondary">
                    Alias: {driver.alias}
                </Typography>
            </Box>
        </Box>
    </Box>
);

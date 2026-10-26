// DriverInfoSection.tsx
import {
    CalendarToday as CalendarIcon,
    Email as EmailIcon,
    Person as PersonIcon,
    Phone as PhoneIcon
} from "@mui/icons-material";
import {
    Avatar,
    Box,
    CardContent,
    Chip,
    Grid,
    Typography
} from "@mui/material";
import type { Driver } from "../types/driver.type";

interface DriverInfoSectionProps {
    driver: Driver;
    formatDate: (dateString: string) => string;
}

export const DriverInfoSection = ({
    driver,
    formatDate
}: DriverInfoSectionProps) => {
    return (
        <CardContent>
            {/* Header con avatar e información básica */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
                <Avatar
                    src={driver.avatar}
                    sx={{ width: 80, height: 80 }}
                >
                    {!driver.avatar && <PersonIcon fontSize="large" />}
                </Avatar>

                <Box sx={{ flex: 1 }}>
                    <Typography variant="h5" fontWeight="bold" gutterBottom>
                        {driver.user.first_name} {driver.user.last_name}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                        <Typography variant="subtitle1" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                            @{driver.alias}
                        </Typography>
                        <Chip
                            label="Conductor"
                            color="primary"
                            variant="outlined"
                            size="small"
                        />
                        <Chip
                            label={driver.status || "Approved"}
                            color={
                                driver.status === "Approved"
                                    ? "success"
                                    : driver.status === "Rejected"
                                        ? "error"
                                        : "warning" // Pending
                            }
                            variant="outlined"
                            size="small"
                        />
                    </Box>
                </Box>
            </Box>

            {/* Información de contacto en grid */}
            <Box sx={{ mt: 3 }}>
                <Grid container spacing={3}>
                    {/* Email */}
                    <Grid>
                        <Box sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 2
                        }}>
                            <Box sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                width: 40,
                                height: 40,
                                borderRadius: '50%',
                                bgcolor: 'primary.light',

                            }}>
                                <EmailIcon fontSize="small" />
                            </Box>
                            <Box>
                                <Typography variant="body2" color="text.secondary" fontWeight="medium">
                                    Email
                                </Typography>
                                <Typography variant="body1" fontWeight="medium">
                                    {driver.user.account.email}
                                </Typography>
                            </Box>
                        </Box>
                    </Grid>

                    {/* Teléfono */}
                    <Grid>
                        <Box sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 2
                        }}>
                            <Box sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                width: 40,
                                height: 40,
                                borderRadius: '50%',
                                bgcolor: 'secondary.light',

                            }}>
                                <PhoneIcon fontSize="small" />
                            </Box>
                            <Box>
                                <Typography variant="body2" color="text.secondary" fontWeight="medium">
                                    Teléfono
                                </Typography>
                                <Typography variant="body1" fontWeight="medium">
                                    {driver.user.account.phone}
                                </Typography>
                            </Box>
                        </Box>
                    </Grid>

                    {/* Fecha de registro */}
                    <Grid >
                        <Box sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 2
                        }}>
                            <Box sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                width: 40,
                                height: 40,
                                borderRadius: '50%',
                                bgcolor: 'success.light',
                            }}>
                                <CalendarIcon fontSize="small" />
                            </Box>
                            <Box>
                                <Typography variant="body2" color="text.secondary" fontWeight="medium">
                                    Fecha de registro
                                </Typography>
                                <Typography variant="body1" fontWeight="medium">
                                    {formatDate(driver.createdAt)}
                                </Typography>
                            </Box>
                        </Box>
                    </Grid>
                </Grid>
            </Box>
        </CardContent>
    );
};
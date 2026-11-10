import {
    Cancel as CancelIcon,
    CheckCircle as CheckCircleIcon,
    ZoomIn as ZoomInIcon
} from "@mui/icons-material";

import {
    Box,
    Card,
    CardContent,
    Chip,
    IconButton,
    ImageList,
    ImageListItem,
    ImageListItemBar,
    List,
    ListItem,
    ListItemText,
    Typography
} from "@mui/material";
import type { VehiclePhoto } from "../../types/driver.type";

export const VehicleCard = ({
    vehicle,
    onImageClick,
    onApprovePhoto,
    onRejectPhoto,
    canReview,
    formatDate,
    getStatusColor,
}: {
    vehicle: any;
    onImageClick: (url: string) => void;
    onApprovePhoto: (photoId: string) => void;
    onRejectPhoto: (photoId: string, photoType: string) => void;
    canReview: boolean;
    formatDate: (date: string) => string;
    getStatusColor: (
        status: string
    ) => "success" | "error" | "warning" | "default";
}) => (
    <Card variant="outlined">
        <CardContent>
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "start",
                    mb: 2,
                }}
            >
                <Typography variant="subtitle1" fontWeight="bold">
                    {vehicle.brand} {vehicle.model} ({vehicle.year})
                </Typography>
                <Chip label={vehicle.plate} color="primary" variant="outlined" />
            </Box>

            <Box
                sx={{
                    display: "flex",
                    gap: 3,
                    flexDirection: { xs: "column", md: "row" },
                }}
            >
                <Box sx={{ flex: 1 }}>
                    <List dense>
                        <ListItem>
                            <ListItemText primary="Color" secondary={vehicle.color} />
                        </ListItem>
                        <ListItem>
                            <ListItemText primary="Placa" secondary={vehicle.plate} />
                        </ListItem>
                    </List>
                </Box>

                <Box sx={{ flex: 4 }}>
                    <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                        Fotos del Vehículo ({vehicle.photos.length})
                    </Typography>
                    <ImageList cols={3} gap={8}>
                        {vehicle.photos.map((photo: VehiclePhoto) => (
                            <ImageListItem
                                key={photo.id}
                                sx={{ cursor: "pointer" }}
                            >
                                <img
                                    src={photo.url || ""}
                                    alt={photo.type}
                                    loading="lazy"
                                    style={{
                                        height: 120,
                                        objectFit: "cover",
                                        width: "100%"
                                    }}
                                    onClick={() => onImageClick(photo.url || "")}
                                />
                                <ImageListItemBar
                                    title={
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <Typography variant="body2">{photo.type}</Typography>
                                            {photo.status && (
                                                <Chip
                                                    label={photo.status}
                                                    color={getStatusColor(photo.status)}
                                                    size="small"
                                                />
                                            )}
                                        </Box>
                                    }
                                    subtitle={
                                        <Box>
                                            <Typography variant="caption">
                                                {formatDate(photo.createdAt)}
                                            </Typography>
                                            {photo.rejectionReason && (
                                                <Typography variant="caption" display="block" sx={{ mt: 0.5 }}>
                                                    Razón: {photo.rejectionReason}
                                                </Typography>
                                            )}
                                        </Box>
                                    }
                                    actionIcon={
                                        <Box>
                                            <IconButton
                                                sx={{ color: "rgba(255, 255, 255, 0.54)" }}
                                                onClick={() => onImageClick(photo.url || "")}
                                            >
                                                <ZoomInIcon />
                                            </IconButton>
                                            {canReview && (photo.status === "Pending" || !photo.status) && (
                                                <Box sx={{ display: "flex", flexDirection: "column" }}>
                                                    <IconButton
                                                        color="success"
                                                        size="small"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            onApprovePhoto(photo.id);
                                                        }}
                                                    >
                                                        <CheckCircleIcon fontSize="small" />
                                                    </IconButton>
                                                    <IconButton
                                                        color="error"
                                                        size="small"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            onRejectPhoto(photo.id, photo.type);
                                                        }}
                                                    >
                                                        <CancelIcon fontSize="small" />
                                                    </IconButton>
                                                </Box>
                                            )}
                                        </Box>
                                    }
                                />
                            </ImageListItem>
                        ))}
                    </ImageList>
                </Box>
            </Box>
        </CardContent>
    </Card>
);

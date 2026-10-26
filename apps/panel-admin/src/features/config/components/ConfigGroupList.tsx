import {
    Box,
    Card,
    CardActionArea,
    CardContent,
    Grid,
    Typography,
    alpha,
    useTheme,
} from "@mui/material";
import React, { useState } from "react";
import type { ConfigGroup } from "../types/config.type";


interface ConfigGroupListProps {
    configGroups: ConfigGroup[];
    onOpen: (key: string) => void;
}

const ConfigGroupList: React.FC<ConfigGroupListProps> = ({
    configGroups,
    onOpen,
}) => {
    const theme = useTheme();
    const [hoveredCard, setHoveredCard] = useState<string | null>(null);

    return (
        <>
            {configGroups.map((group) => (
                <Box key={group.header} sx={{ mb: 5 }}>
                    {/* Encabezado del grupo */}
                    <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                width: 40,
                                height: 40,
                                borderRadius: 2,
                                bgcolor: alpha(theme.palette.primary.main, 0.1),
                                color: theme.palette.primary.main,
                                mr: 2,
                            }}
                        >
                            {group.icon}
                        </Box>
                        <Typography variant="h5" fontWeight={600} color="text.primary">
                            {group.header}
                        </Typography>
                    </Box>

                    {/* Tarjetas del grupo */}
                    <Grid container spacing={3}>
                        {group.items.map((section) => (
                            <Grid key={section.key}>
                                <Card
                                    elevation={hoveredCard === section.key ? 6 : 2}
                                    sx={{
                                        borderRadius: 3,
                                        transition: "all 0.3s ease",
                                        height: "100%",
                                        border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                                        "&:hover": {
                                            transform: "translateY(-8px)",
                                            boxShadow: 6,
                                            borderColor: alpha(theme.palette.primary.main, 0.3),
                                        },
                                    }}
                                    onMouseEnter={() => setHoveredCard(section.key)}
                                    onMouseLeave={() => setHoveredCard(null)}
                                >
                                    <CardActionArea onClick={() => onOpen(section.key)} sx={{ height: "100%" }}>
                                        <CardContent sx={{ p: 3, position: "relative" }}>
                                            <Box
                                                sx={{
                                                    display: "flex",
                                                    flexDirection: "column",
                                                    alignItems: "center",
                                                    textAlign: "center",
                                                    pt: 1,
                                                    pb: 2,
                                                }}
                                            >
                                                <Box
                                                    sx={{
                                                        display: "flex",
                                                        alignItems: "center",
                                                        justifyContent: "center",
                                                        width: 60,
                                                        height: 60,
                                                        borderRadius: "50%",
                                                        bgcolor: alpha(theme.palette.primary.main, 0.1),
                                                        color: theme.palette.primary.main,
                                                        mb: 2,
                                                    }}
                                                >
                                                    {section.icon}
                                                </Box>

                                                <Typography variant="h6" fontWeight={600} gutterBottom>
                                                    {section.title}
                                                </Typography>

                                                <Typography
                                                    variant="body2"
                                                    color="text.secondary"
                                                    sx={{ mb: 2, minHeight: 40 }}
                                                >
                                                    {section.description}
                                                </Typography>

                                                <Box
                                                    sx={{
                                                        width: "100%",
                                                        bgcolor: alpha(theme.palette.divider, 0.2),
                                                        height: 1,
                                                        my: 2,
                                                    }}
                                                />

                                                <Typography
                                                    variant="caption"
                                                    sx={{
                                                        fontWeight: 500,
                                                        color: theme.palette.primary.main,
                                                        display: "block",
                                                        textAlign: "center",
                                                    }}
                                                >
                                                    {section.detail}
                                                </Typography>
                                            </Box>
                                        </CardContent>
                                    </CardActionArea>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>
                </Box>
            ))}
        </>
    );
};

export default ConfigGroupList;

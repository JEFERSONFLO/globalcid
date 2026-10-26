import {
    alpha,
    Box,
    Divider,
    Paper,
    Stack,
    Typography,
    useTheme
} from "@mui/material";
import { sideInfo } from "../sideInfo";


const Info = () => {
    const theme = useTheme();
    return (
        <Paper
            elevation={1}
            sx={{
                p: 3,
                width: { md: 320 },
                flexShrink: 0,
                borderRadius: 3,
                background: `linear-gradient(135deg, ${alpha(
                    theme.palette.primary.dark,
                    0.05
                )} 0%, ${alpha(theme.palette.background.paper, 0.8)} 100%)`,
                border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
            }}
        >
            <Stack spacing={3}>
                {sideInfo.map((item, idx) => (
                    <Box key={idx}>
                        <Typography
                            variant="subtitle1"
                            fontWeight="600"
                            gutterBottom
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1,
                                color: item.color || "text.primary",
                                fontSize: "1rem",
                            }}
                        >
                            {item.icon}
                            {item.title}
                        </Typography>

                        {Array.isArray(item.description) ? (
                            <Box component="ul" sx={{ pl: 2.5, mt: 1.5, mb: 0 }}>
                                {item.description.map((line, i) => (
                                    <Typography
                                        component="li"
                                        variant="body2"
                                        key={i}
                                        sx={{
                                            color: "text.secondary",
                                            lineHeight: 1.6,
                                            mb: 0.5,
                                        }}
                                    >
                                        {line}
                                    </Typography>
                                ))}
                            </Box>
                        ) : (
                            <Typography
                                variant="body2"
                                color="text.secondary"
                                sx={{ lineHeight: 1.6 }}
                            >
                                {item.description}
                            </Typography>
                        )}
                        {idx < sideInfo.length - 1 && (
                            <Divider sx={{ my: 2, opacity: 0.5 }} />
                        )}
                    </Box>
                ))}
            </Stack>
        </Paper>
    )
}

export default Info
// components/ui/ToastNotification.tsx
import { Alert, Snackbar, type AlertColor, Box, Typography, IconButton } from "@mui/material";
import { useState, useEffect } from "react";
import CloseIcon from '@mui/icons-material/Close';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import WarningIcon from '@mui/icons-material/Warning';
import InfoIcon from '@mui/icons-material/Info';

interface ToastNotificationProps {
    open?: boolean;
    autoHideDuration?: number;
    title?: string;
    message: string;
    severity?: AlertColor;
    onClose?: () => void;
    variant?: 'elevated' | 'filled';
}

const getSeverityIcon = (severity: AlertColor) => {
    const iconProps = { sx: { fontSize: 20 } };

    switch (severity) {
        case 'success':
            return <CheckCircleIcon {...iconProps} />;
        case 'error':
            return <ErrorIcon {...iconProps} />;
        case 'warning':
            return <WarningIcon {...iconProps} />;
        case 'info':
        default:
            return <InfoIcon {...iconProps} />;
    }
};

const getSeverityStyles = (severity: AlertColor, variant: 'elevated' | 'filled') => {
    const baseStyles = {
        borderRadius: '12px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
        backdropFilter: variant === 'elevated' ? 'blur(10px)' : 'none',
        minWidth: '320px',
        maxWidth: '400px',
        border: variant === 'elevated' ? '1px solid rgba(255, 255, 255, 0.1)' : 'none',
    };

    if (variant === 'filled') {
        const colors = {
            success: { bgcolor: '#2e7d32', color: 'white' },
            error: { bgcolor: '#d32f2f', color: 'white' },
            warning: { bgcolor: '#ed6c02', color: 'white' },
            info: { bgcolor: '#0288d1', color: 'white' },
        };
        return { ...baseStyles, ...colors[severity] };
    }

    // Elevated variant
    const colors = {
        success: {
            bgcolor: 'rgba(76, 175, 80, 0.95)',
            color: 'white',
            border: '1px solid rgba(76, 175, 80, 0.3)'
        },
        error: {
            bgcolor: 'rgba(211, 47, 47, 0.95)',
            color: 'white',
            border: '1px solid rgba(211, 47, 47, 0.3)'
        },
        warning: {
            bgcolor: 'rgba(237, 108, 2, 0.95)',
            color: 'white',
            border: '1px solid rgba(237, 108, 2, 0.3)'
        },
        info: {
            bgcolor: 'rgba(2, 136, 209, 0.95)',
            color: 'white',
            border: '1px solid rgba(2, 136, 209, 0.3)'
        },
    };
    return { ...baseStyles, ...colors[severity] };
};

export const ToastNotification = ({
    open: openProp,
    autoHideDuration = 6000,
    title,
    message,
    severity = "info",
    onClose,
    variant = 'elevated',
}: ToastNotificationProps) => {
    const [open, setOpen] = useState(openProp ?? true);

    useEffect(() => {
        if (openProp !== undefined) setOpen(openProp);
    }, [openProp]);

    const handleClose = (_?: React.SyntheticEvent | Event, reason?: string) => {
        if (reason === "clickaway") return;
        setOpen(false);
        if (onClose) onClose();
    };

    const severityStyles = getSeverityStyles(severity, variant);

    return (
        <Snackbar
            open={open}
            autoHideDuration={autoHideDuration}
            onClose={handleClose}
            anchorOrigin={{ vertical: "top", horizontal: "right" }}
            sx={{
                '& .MuiSnackbar-root': {
                    marginTop: '80px',
                },
                '& .MuiSnackbar-anchorOriginTopRight': {
                    top: '90px',
                }
            }}
        >
            <Alert
                onClose={handleClose}
                severity={severity}
                icon={getSeverityIcon(severity)}
                sx={{
                    ...severityStyles,
                    alignItems: 'flex-start',
                    padding: '16px',
                    '& .MuiAlert-message': {
                        padding: '0',
                        width: '100%',
                    },
                    '& .MuiAlert-action': {
                        padding: '0',
                        marginLeft: '16px',
                        alignItems: 'flex-start',
                    }
                }}
                action={
                    <IconButton
                        size="small"
                        aria-label="close"
                        color="inherit"
                        onClick={handleClose}
                        sx={{
                            padding: '4px',
                            backgroundColor: 'rgba(255, 255, 255, 0.2)',
                            '&:hover': {
                                backgroundColor: 'rgba(255, 255, 255, 0.3)',
                            }
                        }}
                    >
                        <CloseIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                }
            >
                <Box sx={{ width: '100%' }}>
                    {title && (
                        <Typography
                            variant="subtitle1"
                            sx={{
                                fontWeight: 600,
                                fontSize: '15px',
                                lineHeight: 1.3,
                                marginBottom: '4px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                            }}
                        >
                            {title}
                        </Typography>
                    )}
                    <Typography
                        variant="body2"
                        sx={{
                            fontSize: '14px',
                            lineHeight: 1.4,
                            opacity: 0.95,
                            fontWeight: title ? 400 : 500,
                        }}
                    >
                        {message}
                    </Typography>

                    {/* Progress bar for auto-hide */}
                    {autoHideDuration && (
                        <Box
                            sx={{
                                position: 'absolute',
                                bottom: 0,
                                left: 0,
                                width: '100%',
                                height: '3px',
                                backgroundColor: 'rgba(255, 255, 255, 0.3)',
                                borderRadius: '0 0 12px 12px',
                                overflow: 'hidden',
                            }}
                        >
                            <Box
                                sx={{
                                    height: '100%',
                                    backgroundColor: 'rgba(255, 255, 255, 0.8)',
                                    animation: `shrinkWidth ${autoHideDuration}ms linear forwards`,
                                    '@keyframes shrinkWidth': {
                                        '0%': { width: '100%' },
                                        '100%': { width: '0%' },
                                    }
                                }}
                            />
                        </Box>
                    )}
                </Box>
            </Alert>
        </Snackbar>
    );
};
import { Snackbar, Alert, type AlertColor, type SxProps } from '@mui/material';

interface SnackbarUIProps {
    open: boolean;
    message: string;
    severity?: AlertColor; // 'error' | 'warning' | 'info' | 'success'
    autoHideDuration?: number;
    onClose: () => void;
    sx?: SxProps;
    anchorOrigin?: {
        vertical: 'top' | 'bottom';
        horizontal: 'left' | 'center' | 'right';
    };
}

export const SnackbarUI = ({
    open,
    message,
    severity = 'info',
    autoHideDuration = 6000,
    onClose,
    sx,
    anchorOrigin = { vertical: 'top', horizontal: 'right' },
}: SnackbarUIProps) => {
    return (
        <Snackbar
            open={open}
            autoHideDuration={autoHideDuration}
            onClose={onClose}
            anchorOrigin={anchorOrigin}
        >
            <Alert onClose={onClose} severity={severity} sx={{ width: '100%', ...sx }}>
                {message}
            </Alert>
        </Snackbar>
    );
};

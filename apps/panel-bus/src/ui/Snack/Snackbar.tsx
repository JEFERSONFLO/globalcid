import React, { useEffect, useState } from 'react';
import {
    CheckCircle as CheckCircleIcon,
    Error as ErrorIcon,
    Info as InfoIcon,
    Warning as WarningIcon,
    Close as CloseIcon,
} from '@mui/icons-material';

export type AlertColor = "error" | "warning" | "info" | "success";

export interface SnackbarUIProps {
    open: boolean;
    message: string;
    severity?: AlertColor;
    autoHideDuration?: number;
    onClose: () => void;
    sx?: React.CSSProperties;
    anchorOrigin?: {
        vertical: 'top' | 'bottom';
        horizontal: 'left' | 'center' | 'right';
    };
}

export const SnackbarUI = ({
    open,
    message,
    severity = 'info',
    autoHideDuration = 1000,
    onClose,
    sx,
    anchorOrigin = { vertical: 'top', horizontal: 'right' },
}: SnackbarUIProps) => {
    const [isVisible, setIsVisible] = useState(false);
    const [shouldRender, setShouldRender] = useState(false);

    useEffect(() => {
        if (open) {
            setShouldRender(true);
            // Pequeño delay para activar la animación de entrada
            requestAnimationFrame(() => {
                setIsVisible(true);
            });
        } else {
            setIsVisible(false);
            // Esperar a que termine la animación de salida antes de desmontar
            const timer = setTimeout(() => {
                setShouldRender(false);
            }, 300); // Duración de la animación
            return () => clearTimeout(timer);
        }
    }, [open]);

    useEffect(() => {
        if (open && autoHideDuration > 0) {
            const timer = setTimeout(() => {
                onClose();
            }, autoHideDuration);
            return () => clearTimeout(timer);
        }
    }, [open, autoHideDuration, onClose]);

    if (!shouldRender) return null;

    const severityConfig = {
        success: {
            backgroundColor: '#dcfce7',
            borderColor: '#86efac',
            textColor: '#166534',
            icon: <CheckCircleIcon style={{ fontSize: '1.25rem' }} />,
        },
        error: {
            backgroundColor: '#fee2e2',
            borderColor: '#fca5a5',
            textColor: '#991b1b',
            icon: <ErrorIcon style={{ fontSize: '1.25rem' }} />,
        },
        warning: {
            backgroundColor: '#fef3c7',
            borderColor: '#fcd34d',
            textColor: '#92400e',
            icon: <WarningIcon style={{ fontSize: '1.25rem' }} />,
        },
        info: {
            backgroundColor: '#dbeafe',
            borderColor: '#93c5fd',
            textColor: '#1e40af',
            icon: <InfoIcon style={{ fontSize: '1.25rem' }} />,
        },
    };

    const config = severityConfig[severity];

    const getPositionStyles = (): React.CSSProperties => {
        const styles: React.CSSProperties = {
            position: 'fixed',
            zIndex: 99999,
            padding: '0.75rem 1rem',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        };

        switch (anchorOrigin.vertical) {
            case 'top':
                styles.top = isVisible ? '1rem' : '-100px';
                break;
            case 'bottom':
                styles.bottom = isVisible ? '1rem' : '-100px';
                break;
        }

        switch (anchorOrigin.horizontal) {
            case 'left':
                styles.left = '1rem';
                styles.right = 'auto';
                break;
            case 'right':
                styles.right = '1rem';
                styles.left = 'auto';
                break;
            case 'center':
                styles.left = '50%';
                styles.transform = isVisible 
                    ? 'translateX(-50%) translateY(0)' 
                    : 'translateX(-50%) translateY(0)';
                break;
        }

        // Opacidad
        styles.opacity = isVisible ? 1 : 0;

        return styles;
    };

    return (
        <div
            style={{
                ...getPositionStyles(),
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                borderRadius: '8px',
                minWidth: '280px',
                maxWidth: '600px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                backgroundColor: config.backgroundColor,
                border: `1px solid ${config.borderColor}`,
                color: config.textColor,
                ...sx,
                pointerEvents: isVisible ? 'auto' : 'none',
            }}
            role="alert"
            aria-live="polite"
        >
            <span style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
                {config.icon}
            </span>

            <span
                style={{
                    flex: 1,
                    fontSize: '0.875rem',
                    fontWeight: 500,
                    lineHeight: 1.4,
                    wordBreak: 'break-word',
                }}
            >
                {message}
            </span>

            <button
                onClick={onClose}
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '0.25rem',
                    borderRadius: '4px',
                    border: 'none',
                    background: 'transparent',
                    cursor: 'pointer',
                    color: config.textColor,
                    opacity: 0.7,
                    transition: 'opacity 0.2s, background-color 0.2s',
                    flexShrink: 0,
                }}
                onMouseEnter={(e) => {
                    e.currentTarget.style.opacity = '1';
                    e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.05)';
                }}
                onMouseLeave={(e) => {
                    e.currentTarget.style.opacity = '0.7';
                    e.currentTarget.style.backgroundColor = 'transparent';
                }}
                aria-label="Cerrar notificación"
            >
                <CloseIcon style={{ fontSize: '1rem' }} />
            </button>
        </div>
    );
};
// src/theme/overlay.ts

export const overlay = {
    // Overlay base: morado translúcido, ideal para dar identidad
    primary: "rgba(113, 41, 184, 0.85)", // basado en colors.primary (#7129B8)

    // Variante oscura: para modales o fondos
    dark: "rgba(70, 54, 87, 0.9)", // basado en colors.dark (#463657)

    // Variante clara: útil para overlays invertidos sobre fondos oscuros
    light: "rgba(243, 242, 245, 0.8)", // basado en colors.light (#F3F2F5)

    // Overlay de estado (feedback al usuario)
    success: "rgba(50, 205, 50, 0.85)",  // verde éxito
    error: "rgba(229, 57, 53, 0.85)",    // rojo error
    warning: "rgba(255, 215, 0, 0.8)",   // amarillo alerta
    info: "rgba(30, 144, 255, 0.8)",     // azul informativo

    // Neutral genérico (cuando no quieras imponer color corporativo)
    backdrop: "rgba(0, 0, 0, 0.5)", // clásico para modal
};
export const overlayStyles = {
    primary: {
        backgroundColor: overlay.primary,
    },
    dark: {
        backgroundColor: overlay.dark,
    },
    light: {
        backgroundColor: overlay.light,
    },
    success: {
        backgroundColor: overlay.success,
    },
    error: {
        backgroundColor: overlay.error,
    },
    warning: {
        backgroundColor: overlay.warning,
    },
    info: {
        backgroundColor: overlay.info,
    },
    backdrop: {
        backgroundColor: overlay.backdrop,
    },
};
export type SnackbarSeverity = "success" | "error" | "info" | "warning";

export interface SnackbarState {
    open: boolean;
    message: string;
    severity: SnackbarSeverity;
}

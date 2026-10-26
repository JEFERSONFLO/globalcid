// src/hooks/useRejectDialog.ts
import { useState } from "react";

export interface RejectDialogState<T> {
    open: boolean;
    id: T;
    type: string;
}

export const useRejectDialog = <T extends string | number>() => {
    const [dialog, setDialog] = useState<RejectDialogState<T>>({
        open: false,
        id: "" as any,
        type: "",
    });

    const openDialog = (id: T, type: string) => setDialog({ open: true, id, type });
    const closeDialog = () => setDialog({ open: false, id: "" as any, type: "" });

    return { dialog, openDialog, closeDialog, setDialog };
};

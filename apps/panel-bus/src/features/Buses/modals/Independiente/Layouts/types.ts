// components/layouts/types.ts
import type { JSX } from "react";

export interface LayoutProps {
    floor: number;
    rows: number;
    columnsLeft: number;
    columnsRight: number;
    specialSeats: string[];
    toggleSpecialSeat: (row: number, col: number, floor: number) => void;
    seatsTotal: number;
    seatsRenderedSoFar: number;
    seatLabels: Record<string, string>;
    handleLabelChange: (seatId: string, label: string) => void;
    getAllLabels: () => string[];
    isLabelUnique: (label: string, excludeSeatId?: string) => boolean;
}

export interface SeatCreator {
    createSeat: (row: number, position: "L" | "R" |"C", colNum: number) => JSX.Element;
    createRearSeat: (position: number) => JSX.Element;
    seatsCount: number;
}
import type { Meta } from "../../Terminales/interfaces/Terminal.interface";

export interface Terminal {
    id: string;
    name: string;
}


export interface CajaResponse {
    data: Caja[]
    meta: Meta
}

export interface Caja {
    id: string;
    name: string;
    code: string;
    isActive: boolean;
    terminal: Terminal;
    createdAt: string;
}

export interface CreateCaja {
    code: string;
    name: string;
    terminalId: string;
}
export type UpdateCaja = Partial<CreateCaja>;
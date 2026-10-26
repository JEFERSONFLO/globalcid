export type DriverResponse = {
    id: string;
    name: string;
    licencia: string;
    telefono: string;
    isActiver: boolean;
    bus: Bus;
    createdAt: string;
};
export type Bus = {
    plate: string
}

export type CreateDriver = {
    name: string;
    licencia: string;
    telefono: string;
    busId: string;
};

export type UpdateDriver = Omit<CreateDriver, "busId">;

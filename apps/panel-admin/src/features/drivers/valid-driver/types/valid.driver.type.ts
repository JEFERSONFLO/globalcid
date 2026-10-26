export type StatusValidDriver = "Pending" | "Approved" | "Rejected";

export type ValidDriver = {
    id: string;
    reason: string;
    status: StatusValidDriver;
};

export type ValidDriverGeneral = {
    id: string;

    status: StatusValidDriver;
};

export type WaitingPoint = {
    id: string;
    name: string;
    address: string;
    type: "origin" | "destination";
    routeId: string;
};

export type Route = {
    id: string;
    name: string;
};

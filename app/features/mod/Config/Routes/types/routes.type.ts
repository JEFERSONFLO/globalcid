export interface RoutesPreferred {
    id: string;
}

export type AssignPointDto = {
    id: string;
    originStreetName: string;
    originAddress: string;
    destinationStreetName: string;
    destinationAddress: string;
};

export type Points = {
    destinationAddress: string;
    destinationStreetName: string;
    originAddress: string;
    originStreetName: string;
};

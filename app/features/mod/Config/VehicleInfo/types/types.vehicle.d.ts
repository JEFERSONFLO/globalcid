export type Account = {
    id: string;
    email: string;
    phone: string;
    status: string;
};
export type Photos = {
    id: string;
    url: string;
    description: string | null;
};
export type Vehicles = {
    id: string;
    brand: string;
    model: string;
    plate: string;
    seats: number;
    type: string;
    year: number;
    color: string;
    floors: number;
    photos: Photos[];
};
export type DriverScore = {
    id: string;
    currentScore: number;
}
export type MpAccount = {
    id: true
}
export type DriverProfile = {
    id: string;
    status: string;
    vehicles: Vehicles[];
    driverScore: DriverScore
    mpAccount: MpAccount
};
export type DriverResponse = {
    id: string;
    first_name: string;
    last_name: string;
    avatar: string;
    account: Account;
    driverProfile: DriverProfile;
    starRating: number;
};

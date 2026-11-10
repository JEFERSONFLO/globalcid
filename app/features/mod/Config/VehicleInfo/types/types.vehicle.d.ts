export type Account = {
    id: string;
    email: string;
    phone: string;
    status: string;
};
export type ReviewStatus = "Pending" | "Approved" | "Rejected";
export type ReviewItem = {
    id: string;
    type: string;
    status: ReviewStatus;
    rejectionReason: string | null;
};
export type Photos = ReviewItem & {
    url: string;
    description: string | null;
};
export type VehicleDocument = ReviewItem & {
    fileUrl: string | null;
    number: string | null;
    validFrom: string | null;
    validUntil: string | null;
};
export type DriverFace = ReviewItem & { url: string };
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
    documents: VehicleDocument[];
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
    rejectionReason: string | null;
    faces: DriverFace[];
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

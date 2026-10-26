export type VehiclePhotoType =
    | "back"
    | "interior_back_seats"
    | "interior_front_seats"
    | "front"
    | "dashboard"
    | "right_side"
    | "plate";

export interface VehiclePhoto {
    uri: string;
    type: VehiclePhotoType;
}

export interface PhotoRequirement {
    type: VehiclePhotoType;
    label: string;
    required: boolean;
}
/* export type VehiclePhoto = {
    uri: string;
    type: "front" | "back" | "left" | "right" | "interior" | "plate";
}; */
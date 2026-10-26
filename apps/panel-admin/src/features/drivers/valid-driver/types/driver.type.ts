export type DriverStatus = "Pending" | "Approved" | "Rejected"; // mismo casing que API

export type DriverAccount = {
  email: string;
  phone: string;
};

export type DriverUser = {
  id: string;
  index_id: string;
  first_name: string;
  last_name: string;
  dni: string | null;
  avatar: string;
  created_at: string;
  is_driver: boolean;
  account: DriverAccount;
};

export type DriverFace = {
  id: string;
  type: "FRONTAL" | "DERECHA" | "IZQUIERDA";
  url: string;
  status: DriverStatus;
  rejectionReason: string | null;
  createdAt: string;
};

export type VehicleDocument = {
  id: string;
  type: "SOAT" | "PROPERTY" | "LICENSE"; // puedes expandir
  number: string;
  validFrom: string;
  validUntil: string;
  fileUrl: string;
  createdAt: string;
};

export type VehiclePhoto = {
  id: string;
  type:
    | "FRONT"
    | "BACK"
    | "LEFT_SIDE"
    | "RIGHT_SIDE"
    | "DASHBOARD"
    | "FRONT_SEATS"
    | "REAR_SEATS"
    | "LICENSE_PLATE";
  description: string | null;
  createdAt: string;
  url: string;
  status: DriverStatus
  rejectionReason: string
};

export type Vehicle = {
  id: string;
  model: string;
  brand: string;
  year: number;
  plate: string;
  color: string;
  documents: VehicleDocument[];
  photos: VehiclePhoto[];
};

export type Driver = {
  id: string;
  index_id: string;
  avatar: string;
  alias: string;
  createdAt: string;
  verifiedAt: string | null;
  reviewedBy: string | null;
  status: DriverStatus;
  user: DriverUser;
  faces: DriverFace[];
  vehicles: Vehicle[];
};

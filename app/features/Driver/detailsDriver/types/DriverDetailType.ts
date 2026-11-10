export type VehiclePhoto = {
  id: string;
  url: string | null;
  description: string;
};

export type SeatInfo = {
  id: string;
  vehicleId: string;
  position: string;
  seatIndex: number;
  isAvailable: boolean;
  createdAt: string;
};

export type Vehicle = {
  id: string;
  brand: string;
  model: string;
  plate: string;
  seats: number;
  type: string;
  year: string;
  color: string;
  floors: number;
  soatValidUntil: string;
  seatsInfo: SeatInfo[];
  photos: VehiclePhoto[]; // Puedes tipar esto mejor si sabes la forma de las fotos
};

export type AccountInfo = {
  id: string;
  email: string;
  phone: string;
};

export type User = {
  first_name: string;
  last_name: string;
  avatar: string | null;
  account: AccountInfo;
};

export type DriverScore = {
  id: string;
  currentScore: number;
};

export type DriverDetail = {
  id: string;
  alias: string;
  avatar: string
  user: User;
  driverScore: DriverScore;
  vehicles: Vehicle[];
  completedTripsCount: string;
  farePerSeat: number | null;
  online: string;
  starRating: string;
};

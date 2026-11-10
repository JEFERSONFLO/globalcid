export type HeaderProps = {
  filteredDrivers: Driver[];
};

export type Driver = {
  id: string;
  ownerId: string;
  brand: string;
  model: string;
  plate: string;
  seats: number;
  color: string;
  year: number | null;
  type: string;
  status: "Available" | "Unavailable";
  floors: number;
  soatValidUntil: string;
  licenseNumber: string;
  photoUrl: string;
  createdAt: string;
  totalAvailableSeats: number;
  farePerSeat: number | null;
  owner: Owner;
  lastConnection: string;
};
export type Owner = {
  driverScore: {
    currentScore: number;
  };
  alias: string;
  id: string
};
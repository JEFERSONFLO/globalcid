// components/layouts/types.ts

import { BusSeatResponse } from "../interfaces/Seat.driver.interface";

export interface AutoLayoutProps {
  data: BusSeatResponse;
  onSeatSelect?: (seatIds: string[]) => void;
}


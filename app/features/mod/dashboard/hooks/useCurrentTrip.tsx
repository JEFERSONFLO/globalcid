// context/CurrentTripContext.tsx
import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
// hooks/useCurrentTrip.ts
import { CurrentTripInterface } from "../interfaces/currentTrip.interface";
import {
  CurrenTripsResponse,
  CurrentsTrips,
} from "../services/reservation.service";

type CurrentTripContextType = {
  currentTrip: CurrentTripInterface | null;
  refetch: () => Promise<void>;
};

const CurrentTripContext = createContext<CurrentTripContextType | undefined>(undefined);

export const CurrentTripProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentTrip, setCurrentTrip] = useState<CurrentTripInterface | null>(null);

  const fetchCurrentTrip = useCallback(async () => {
    try {
      const trip: CurrenTripsResponse | undefined = await CurrentsTrips();
      if (trip) {
        const mappedTrip: CurrentTripInterface = {
          trip: trip.id,
          id: trip.id,
          passengerName: "N/A",
          pickup: trip.origin,
          destination: trip.destination,
          fare: "0",
          time: new Date().toISOString(),
          distance: "N/A",
          rating: 0,
          paymentMethod: "N/A",
          estimatedArrival: "N/A",
          seats: trip.totalSeats.toString(),
          seatsAvailable: trip.availableSeats.toString(),
          status: trip.status as CurrentTripInterface["status"],
          activeTripsCount: "1",
          totalCost: trip.creditsTotal,
          reservedSeats: `${trip.totalSeats - trip.availableSeats}`,
        };
        setCurrentTrip(mappedTrip);
      }
    } catch (error) {
      //console.log("Error al cargar current trip:", error);
    }
  }, []);

  useEffect(() => {
    fetchCurrentTrip(); // 🔹 solo API, sin socket
  }, [fetchCurrentTrip]);

  return (
    <CurrentTripContext.Provider value={{ currentTrip, refetch: fetchCurrentTrip }}>
      {children}
    </CurrentTripContext.Provider>
  );
};

export const useCurrentTrip = () => {
  const context = useContext(CurrentTripContext);
  if (!context) throw new Error("useCurrentTrip debe usarse dentro de CurrentTripProvider");
  return context;
};

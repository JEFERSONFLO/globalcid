import TripCard from "@/components/TripCard";
import React from "react";
import { Text, View } from "react-native";
import { TripRequestInterface } from "../../interfaces/TripsRequest.interface";
import { styles } from "../../styles/styles.dashboard";

interface TripResponseProps {
  tripRequests: TripRequestInterface[];
  viewTripDetails: (trip: TripRequestInterface) => void;
  rejectTrip: (tripId: string) => void;
  acceptTrip: (trip: TripRequestInterface) => void;
}

function TripRequests({
  tripRequests,
  viewTripDetails,
  rejectTrip,
  acceptTrip,
}: TripResponseProps) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Solicitudes de Viaje</Text>
      </View>

      {tripRequests.length === 0 ? (
        <Text style={{ textAlign: "center", marginTop: 10 }}>
          No hay solicitudes pendientes
        </Text>
      ) : (
        tripRequests.map((trip) => (
          <TripCard
            key={trip.id}
            trip={trip}
            onViewDetails={viewTripDetails}
            onReject={() => rejectTrip(trip.id)}
            onAccept={() => acceptTrip(trip)}
          />
        ))
      )}
    </View>
  );
}

export default TripRequests;

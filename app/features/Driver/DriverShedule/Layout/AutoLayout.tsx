import { colors } from "@/theme/colors";
import React, { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { SeatInde } from "../components/Seat";
import {
  BusSeatResponse,
  SeatBookingStatus,
} from "../interfaces/Seat.driver.interface";
import { AutoLayoutProps } from "./types";



export const AutoLayout = ({ data, onSeatSelect }: AutoLayoutProps) => {
  const [selectedSeats, setSelectedSeats] = useState<Map<string, string>>(
    new Map()
  );
  if (!data || !data.seats || data.seats.length === 0) return null;

  const { seats } = data;

  const driverSeat = seats.find((s) => s.position === "driver");
  const copilotSeat = seats.find((s) => s.position === "copilot");
  const rearSeats = seats.filter(
    (s) => s.position !== "driver" && s.position !== "copilot"
  );

  const toggleSeat = (
    seatId: string,
    seatName: string,
    bookingStatus: SeatBookingStatus
  ) => {
    if (bookingStatus === "RESERVED") return;
    setSelectedSeats((prev) => {
      const newSelected = new Map(prev);
      if (newSelected.has(seatId)) newSelected.delete(seatId);
      else newSelected.set(seatId, seatName);
      return newSelected;
    });
  };

  useEffect(() => {
    if (!onSeatSelect || !data?.seats?.length) return;

    const ids = Array.from(selectedSeats.keys());
    onSeatSelect(ids);
  }, [selectedSeats]);

  return (
    <View style={styles.carFrame}>
      {/* Fila delantera */}
      <View style={styles.frontRow}>
        {driverSeat && (
          <SeatInde
            key={driverSeat.id}
            seatId={driverSeat.id}
            seatLabel={driverSeat.name}
            isSpecial={driverSeat.isSpecial}
            width={45}
            bookingStatus={driverSeat.bookingStatus}
            position="driver"
            isDriver
            isSelected={selectedSeats.has(driverSeat.id)}
            onPress={() =>
              toggleSeat(
                driverSeat.id,
                driverSeat.name,
                driverSeat.bookingStatus
              )
            }
          />
        )}
        {copilotSeat && (
          <SeatInde
            key={copilotSeat.id}
            seatId={copilotSeat.id}
            seatLabel={copilotSeat.name || "Copiloto"}
            isSpecial={copilotSeat.isSpecial}
            width={45}
            bookingStatus={copilotSeat.bookingStatus}
            position="copilot"
            isSelected={selectedSeats.has(copilotSeat.id)}
            onPress={() =>
              toggleSeat(
                copilotSeat.id,
                copilotSeat.name,
                copilotSeat.bookingStatus
              )
            }
          />
        )}
      </View>

      {/* Fila trasera */}
      <View
        style={[
          styles.rearRow,
          { width: `${Math.min(100, rearSeats.length * 25)}%` },
        ]}
      >
        {rearSeats
          .sort((a, b) => a.positionIndex - b.positionIndex)
          .map((seat) => (
            <SeatInde
              key={seat.id}
              seatId={seat.id}
              seatLabel={seat.name}
              isSpecial={seat.isSpecial}
              width={30}
              bookingStatus={seat.bookingStatus}
              position={
                seat.position as "rear_center" | "rear_right" | "rear_left"
              }
              isSelected={selectedSeats.has(seat.id)}
              onPress={() => toggleSeat(seat.id, seat.name, seat.bookingStatus)}
            />
          ))}
      </View>
    </View>
  );
};

export const styles = StyleSheet.create({
  carFrame: {
    borderWidth: 3,
    borderColor: colors.primary,
    borderRadius: 20,
    paddingVertical: 24,
    paddingHorizontal: 16,
    backgroundColor: colors.primary + "20",
    alignItems: "center",
    justifyContent: "center",
    gap: 30,
    marginBottom: 24,
    width: "100%",
    alignSelf: "center",
  },
  frontRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "60%",
    alignItems: "center",
  },
  rearRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
});

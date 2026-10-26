import { colors } from "@/theme/colors";
import React, { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { AutoLayoutProps } from "./types";
import { SeatInde } from "../components/Seat";
import { SeatBookingStatus } from "../interfaces/Seat.driver.interface";

export const CamionetaLayout = ({ data, onSeatSelect }: AutoLayoutProps) => {
    const [selectedSeats, setSelectedSeats] = useState<Map<string, string>>(
        new Map()
    );
    if (!data || !data.seats || data.seats.length === 0) return null;

    const { seats } = data;

    const driverSeat = seats.find((s) => s.position === "driver");
    const copilotSeat = seats.find((s) => s.position === "copilot");

    // Separar filas y ordenarlas por columna
    const secondRowSeats = seats
        .filter((s) => s.row === 2)
        .sort((a, b) => a.column - b.column);

    const thirdRowSeats = seats
        .filter((s) => s.row === 3)
        .sort((a, b) => a.column - b.column);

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

    const renderRow = (rowSeats: typeof seats) => (
        <View style={styles.row}>
            {rowSeats.map((seat) => (
                <SeatInde
                    key={seat.id}
                    seatId={seat.id}
                    seatLabel={seat.name}
                    isSpecial={seat.isSpecial}
                    width={40}
                    bookingStatus={seat.bookingStatus}
                    position={seat.position as any}
                    isDriver={seat.position === "driver"}
                    isSelected={selectedSeats.has(seat.id)}
                    onPress={() => toggleSeat(seat.id, seat.name, seat.bookingStatus)}
                />
            ))}
        </View>
    );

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
            {renderRow(secondRowSeats)}
            {renderRow(thirdRowSeats)}
        </View>
    );
};

const styles = StyleSheet.create({
    carFrame: {
        borderWidth: 3,
        borderColor: colors.primary,
        borderRadius: 20,
        paddingVertical: 24,
        paddingHorizontal: 16,
        backgroundColor: colors.primary + "20",
        alignItems: "center",
        justifyContent: "center",
        gap: 20,
        marginBottom: 24,
        width: "100%",
    },
    frontRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        width: "60%",
        alignItems: "center",
        marginBottom: 15,
    },
    row: {
        flexDirection: "row",
        justifyContent: "space-around",
        alignItems: "center",
        width: "80%",
        marginBottom: 15,
    },
});

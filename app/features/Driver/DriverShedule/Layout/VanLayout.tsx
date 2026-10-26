import { colors } from "@/theme/colors";
import React, { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { AutoLayoutProps } from "./types";
import { SeatInde } from "../components/Seat";
import { SeatBookingStatus } from "../interfaces/Seat.driver.interface";

export const VanLayout = ({ data, onSeatSelect }: AutoLayoutProps) => {
    const [selectedSeats, setSelectedSeats] = useState<Map<string, string>>(
        new Map()
    );


    if (!data || !data.seats || data.seats.length === 0) return null;

    const { seats } = data;

    const driverSeat = seats.find((s) => s.position === "driver");
    const copilotSeat = seats.find((s) => s.position === "copilot");

    const totalRows = Math.max(...seats.map((s) => s.row)); // última fila

    const getRowSeats = (row: number) =>
        seats.filter((s) => s.row === row).sort((a, b) => a.column - b.column);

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

    const renderRow = (rowSeats: typeof seats, rowNumber: number) => {
        // Si es la última fila, no aplicamos el pasillo
        const applyAisle = rowNumber !== totalRows;

        const leftSeats = rowSeats.filter(
            (s) => s.position.includes("left") || s.position.includes("center")
        );
        const rightSeats = rowSeats.filter(
            (s) => s.position.includes("right") || s.position.includes("extra")
        );

        return (
            <View style={styles.row}>
                <View style={styles.leftGroup}>
                    {leftSeats.map((seat) => (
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

                {/* Gap solo si no es la última fila */}
                {applyAisle && <View style={styles.aisle} />}

                <View style={styles.rightGroup}>
                    {rightSeats.map((seat) => (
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
                            onPress={() =>
                                toggleSeat(
                                    seat.id,
                                    seat.name,
                                    seat.bookingStatus
                                )
                            }
                        />
                    ))}
                </View>
            </View>
        );
    };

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

            {/* Filas traseras */}
            {Array.from({ length: totalRows }, (_, i) =>
                renderRow(getRowSeats(i + 2), i + 2)
            )}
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
        alignItems: "center",
        marginBottom: 15,
    },
    leftGroup: {
        flexDirection: "row",
        gap: 10,
    },
    rightGroup: {
        flexDirection: "row",
        gap: 10,
    },
    aisle: {
        width: 40,
    },
});

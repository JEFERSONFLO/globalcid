import { useSocket } from "@/context/WebSocketContext";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import { Alert, Animated } from "react-native";
import { useRideActions } from "../hook/useRideActions";
import { useTripDetails } from "../hook/useTripDetails";

export const useActiveRide = (tripIdOverride?: string) => {
    const { tripId: routeTripId } = useLocalSearchParams();
    const tripId = tripIdOverride ?? (typeof routeTripId === "string" ? routeTripId : undefined);
    const [showRateModal, setShowRateModal] = useState(false);
    const fadeAnim = useState(new Animated.Value(0))[0];
    const { trip: tripdata, sendTripDetails, refreshTrip } = useTripDetails();
    const driver = tripdata?.driver;
    const vehicle = tripdata?.vehicle;
    const route = tripdata?.route;
    const passenger = tripdata?.passenger;
    const statusReservation = tripdata?.reservation?.status;
    const Reservation = tripdata?.reservation;
    const statusTrip = tripdata?.trip?.status;
    const TripId = tripdata?.trip.id
    const [reservationStatus, setReservationStatus] =
        useState<string>("Cargando...");
    const [tripStatus, setTripStatus] = useState<string>("Cargando...");
    const tripStatusMap: Record<string, string> = {
        Available: "Disponible 🟢",
        InProgress: "En progreso 🚗",
        Completed: "Completado ✅",
        Canceled: "Cancelado ❌",
    };
    const reservationStatusMap: Record<string, string> = {
        ON_THE_WAY: "Conductor en camino",
        ACCEPTED: "Viaje aceptado",
        CANCELLED: "Viaje cancelado",
        REJECTED: "Viaje rechazado",
        PICKED_UP: "Ya a bordo",
    };
    const { handleChat, handleCallDriver, handleOpenMaps } = useRideActions({
        driver,
        route,
    });
    const { lastReservationStatus, lastRunTrip, lastCompleted } = useSocket();
    useEffect(() => {
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
        }).start();
    }, []);
    useEffect(() => {
        const fetchDetails = async () => {
            await sendTripDetails({ TripId: String(tripId) });
        };
        fetchDetails();
    }, [tripId]);
    useEffect(() => {
        if (statusReservation) {
            setReservationStatus(
                reservationStatusMap[statusReservation] ?? statusReservation
            );
        }
        if (statusTrip) {
            setTripStatus(tripStatusMap[statusTrip] ?? statusTrip);
        }
    }, [statusReservation, statusTrip]);
    useEffect(() => {
        if (!lastReservationStatus) return;

        setReservationStatus(
            reservationStatusMap[lastReservationStatus.status] ??
            lastReservationStatus.status ??
            "Estado desconocido"
        );
    }, [lastReservationStatus]);
    useEffect(() => {
        if (lastRunTrip) setTripStatus(tripStatusMap["InProgress"]);
    }, [lastRunTrip]);

    useEffect(() => {
        if (lastCompleted) setTripStatus(tripStatusMap["Completed"]);
    }, [lastCompleted]);

    useEffect(() => {
        if (lastRunTrip) {
            setTripStatus(tripStatusMap["InProgress"]);
            // importante: mantener statusTrip crudo
            tripdata!.trip.status = "InProgress";
        }
    }, [lastRunTrip]);

    useEffect(() => {
        if (lastCompleted) {
            setTripStatus(tripStatusMap["Completed"]);
            tripdata!.trip.status = "Completed";
        }
    }, [lastCompleted]);

    const handleCancelRide = () => {
        Alert.alert(
            "Cancelar viaje",
            "¿Estás seguro de que deseas cancelar el viaje?",
            [
                { text: "No", style: "cancel" },
                {
                    text: "Sí, cancelar",
                    style: "destructive",
                    onPress: () => console.log("Viaje cancelado"),
                },
            ]
        );
    };
    const handleRateDriver = () => setShowRateModal(true);
    const handleViewPhotos = () => {
        router.push({
            pathname: "/driver/CarGallery",
            params: { vehicleId: vehicle?.id || "" },
        });
    };
    React.useEffect(() => {
        if (statusTrip === "Completed" && (Reservation?.rating ?? 0) === 0) {
            setShowRateModal(true);
        }
    }, [statusTrip, Reservation?.rating]);



    return {
        driver,
        vehicle,
        route,
        passenger,
        tripStatus,
        reservationStatus,
        showRateModal,
        fadeAnim,
        handleChat,
        handleCallDriver,
        handleOpenMaps,
        handleCancelRide,
        handleRateDriver,
        Reservation,
        handleViewPhotos,
        setShowRateModal,
        statusTrip, TripId, refreshTrip
    };
};

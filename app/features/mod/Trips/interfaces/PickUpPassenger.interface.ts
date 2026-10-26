export interface PickUpPassengerInterface {
    reservationId: string;
    goingto: "ON_THE_WAY" | string;
}
/* "WAITING" | "PICKED_UP" | "DROPPED_OFF" */
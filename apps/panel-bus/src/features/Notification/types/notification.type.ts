export type NotificationType =
    | "Common"
    | "System"
    | "Alert"
    | "Warning"
    | "Info"
    | "Payment"
    | "Reservation"
    | "ReservationRating"
    | "driver_verified"
    | "driver_low_rating"
    | "user_low_rating"
    | "bad_rating"
    | "good_rating"
    | "new_feature"
    | "system_alert"
    | "promotion";
;


export interface Notification {
    id: string;
    type: NotificationType;
    title: string;
    message: string;
    date: string | Date;
    read: boolean;
    relatedId?: string;
    actorName?: string;
    rating?: number;
}

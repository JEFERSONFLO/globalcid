export interface TripInfo {
    origin: string;
    destination: string;
    date: string;
    tripTime: string;
    passengers: number;
    payment: string;

}

export interface ChatDriver {
    id: string;
    clientName: string;
    lastMessage: string;
    time: string; // hora del último mensaje
    unread: boolean;
    unreadCount: number; // <-- nuevo campo
    tripInfo: TripInfo;
}

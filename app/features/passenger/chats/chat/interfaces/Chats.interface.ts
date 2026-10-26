export interface ChatInterface {
    id: string;
    name: string;
    lastMessage: string;
    time: string;
    unread: number;
    avatar: string;
    phone: string;


    online?: "online" | "offline";
    userId?: string;
    driverId?: string;
    passengerId?: string;

    position?: string;
}
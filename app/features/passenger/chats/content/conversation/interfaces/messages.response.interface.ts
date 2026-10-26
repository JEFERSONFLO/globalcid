// interfaces/MessagesResponse.interface.ts

export interface ReceiverDriver {
    id: string;
}

export interface ReceiverUser {
    id: string;
}

export interface Message {
    id: string;
    senderType: "USER" | "DRIVER";
    receiverType: "USER" | "DRIVER";
    content: string;
    read: boolean;
    createdAt: string; // ISO date string
    receiverDriver: ReceiverDriver | null;
    receiverUser: ReceiverUser | null;
}

export interface MessagesResponse {
    sentMessages: Message[];
    receivedMessages: Message[];
}

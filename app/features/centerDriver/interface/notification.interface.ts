export interface NotificationInterface {
    id: string;
    title: string;
    body: string;
    type: string;
    isRead: boolean;
    senderUser: {
        id: string;
        first_name: string;
        last_name: string;
        avatar: string | null;
        account: {
            id: string;
            email: string;
            phone: string;
        };
    };
    createdAt: string;
}

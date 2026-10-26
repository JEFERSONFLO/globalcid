export interface ChatInterfaceResponse {
    id: string
    name: string
    position?: string
    lastMessage: string
    time: string
    unread: number
    avatar: string
    driverId?: string
}

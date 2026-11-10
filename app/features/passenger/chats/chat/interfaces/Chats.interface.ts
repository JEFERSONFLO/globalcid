export interface ChatInterface {
  id: string;
  name: string;
  lastMessage: string;
  time: string;
  unread: number;
  lastMessageIsMine?: boolean;
  lastMessageRead?: boolean;
  avatar: string;
  phone: string;

  online?: "online" | "offline";
  userId?: string;
  driverId?: string;
  passengerId?: string;
  canWrite?: boolean;
  closedMessage?: string | null;

  position?: string;
}

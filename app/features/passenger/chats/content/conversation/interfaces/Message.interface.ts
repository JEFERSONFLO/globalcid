export type MessageType = "text";

export interface Message {
  id: string;
  text: string;
  type: MessageType;
  sender: "USER" | "DRIVER";
  timestamp: Date ;
  from?: string;
  isRead?: boolean;
}

export type MessageType = "text";

export interface Message {
  id: string;               // ID único del mensaje (puede ser timestamp)
  text: string;             // Contenido del mensaje
  type: MessageType;        // Tipo de mensaje
  sender: "user" | "other"; // "user" si lo envía el usuario, "other" si viene del chat
  timestamp: Date;          // Fecha/hora del mensaje
  from?: string;            // ID del remitente (opcional, útil para mensajes de chat)
  isRead?: boolean;         // Estado de lectura (opcional)
}

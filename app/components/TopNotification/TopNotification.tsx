import NotificationWrapper from "./NotificationWrapper";
import ChatNotification from "./ChatNotification";
import SimpleNotification from "./SimpleNotification";
import DriverNotification from "./DriverNotification";

type Props = {
  title?: string;
  message: string;
  onClose?: () => void;
  avatarUrl?: string;
  senderName?: string;
  isChatMessage?: boolean;
  isDriverMessage?: boolean; // 🔹 Nueva bandera
  time?: string;
  driverName?: string;
  driverAvatar?: string;
  car?: {
    brand: string;
    model: string;
    color: string;
    plate: string;
  };
  eta?: string;
};

export default function TopNotification({
  title,
  message,
  onClose,
  avatarUrl,
  senderName,
  isChatMessage = false,
  isDriverMessage = false,
  time,
  driverName,
  driverAvatar,
  car,
  eta,
}: Props) {
  return (
    <NotificationWrapper onClose={onClose}>
      {isDriverMessage ? (
        <DriverNotification
          driverName={driverName || "Conductor"}
          driverAvatar={driverAvatar}
          car={car}
          eta={eta}
          message={message}
        />
      ) : isChatMessage ? (
        <ChatNotification
          avatarUrl={avatarUrl}
          senderName={senderName}
          message={message}
          time={time}
        />
      ) : (
        <SimpleNotification title={title} message={message} />
      )}
    </NotificationWrapper>
  );
}

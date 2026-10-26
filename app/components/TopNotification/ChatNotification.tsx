import { Image, Text, View } from "react-native";
import { colors } from "@/theme/colors";

type Props = {
    avatarUrl?: string;
    senderName?: string;
    message: string;
    time?: string;
};

export default function ChatNotification({ avatarUrl, senderName, message, time }: Props) {
    const MAX_MESSAGE_LENGTH = 70;
    const truncatedMessage =
        message.length > MAX_MESSAGE_LENGTH
            ? message.substring(0, MAX_MESSAGE_LENGTH) + "..."
            : message;

    return (
        <View style={{ flexDirection: "row", alignItems: "center" }}>
            {avatarUrl && (
                <Image
                    source={{ uri: avatarUrl }}
                    style={{
                        width: 50,
                        height: 50,
                        borderRadius: 60,
                        marginRight: 10,
                        borderWidth: 2,
                        borderColor: colors.white,
                    }}
                />
            )}
            <View style={{ flex: 1 }}>
                {senderName && (
                    <Text style={{ color: colors.white, fontWeight: "bold", fontSize: 15, marginBottom: 2 }}>
                        {senderName}
                    </Text>
                )}
                <Text style={{ color: colors.white, fontSize: 14 }}>{truncatedMessage}</Text>
                {time && (
                    <Text style={{ color: colors.white, fontSize: 12, marginTop: 4, textAlign: "right" }}>
                        {time}
                    </Text>
                )}
            </View>
        </View>
    );
}

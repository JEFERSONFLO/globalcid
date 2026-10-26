import { Text } from "react-native";
import { colors } from "@/theme/colors";

type Props = {
    title?: string;
    message: string;
};

export default function SimpleNotification({ title, message }: Props) {
    return (
        <>
            {title && (
                <Text
                    style={{
                        color: colors.white,
                        fontWeight: "bold",
                        marginBottom: 4,
                        textAlign: "left",
                        fontSize: 16,
                    }}
                >
                    {title}
                </Text>
            )}
            <Text style={{ color: colors.white, textAlign: "center", fontSize: 14 }}>{message}</Text>
        </>
    );
}

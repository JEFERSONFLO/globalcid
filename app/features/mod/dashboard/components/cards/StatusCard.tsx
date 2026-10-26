import { colors } from "@/theme/colors";
import {
    Text,
    TouchableOpacity,
    View
} from "react-native";
import { styles } from "../../styles/styles.dashboard";

interface StatusCardProps {
    isOnline: boolean
    toggleOnlineStatus: () => void;
}
const StatusCard = ({ isOnline, toggleOnlineStatus }: StatusCardProps) => {
    return (
        <View
            style={[
                styles.statusCard,
                { backgroundColor: isOnline ? colors.success : colors.muted },
            ]}
        >
            <View style={styles.statusContent}>
                <Text style={styles.statusText}>
                    {isOnline ? "EN LÍNEA" : "FUERA DE LÍNEA"}
                </Text>
                <TouchableOpacity
                    style={[styles.toggleButton, { backgroundColor: colors.white }]}
                    onPress={toggleOnlineStatus}
                >
                    <Text
                        style={[
                            styles.toggleText,
                            { color: isOnline ? colors.success : colors.muted },
                        ]}
                    >
                        {isOnline ? "DESACTIVAR" : "ACTIVAR"}
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    )
}

export default StatusCard
import { FontAwesome, Ionicons, MaterialIcons } from "@expo/vector-icons";
import { router } from "expo-router";

import { Text, TouchableOpacity, View } from "react-native";
import { ChatDriver } from "../../interface/chat.drive.interface";
import { styles } from "../../styles/centerdriver.styles";
import { colors } from "@/theme/colors";

interface PropsChat {
    item: ChatDriver;
}

const ChatsDriver = ({ item }: PropsChat) => {
    return (
        <>
            <TouchableOpacity
                style={styles.chatItem}
                activeOpacity={0.7}
                onPress={() => router.push("/(tabs)/mod/driver/chat/chat")}
            >
                <View style={styles.chatAvatar}>
                    <Ionicons name="person" size={32} color={colors.primary} />
                </View>

                <View style={styles.chatContent}>
                    <View style={styles.chatHeader}>
                        <Text style={styles.chatName}>{item.clientName}</Text>
                        <Text style={styles.chatTime}>{item.time}</Text>
                    </View>

                    <Text style={styles.chatMessage} numberOfLines={1}>
                        {item.lastMessage}
                    </Text>

                    <View style={styles.tripInfo}>
                        <View style={styles.tripDetail}>
                            <Ionicons name="people" size={16} color="#666" />
                            <Text style={styles.tripText}>
                                {item.tripInfo.passengers} pasajero(s)
                            </Text>
                        </View>
                    </View>
                </View>

                {item.unreadCount > 0 && (
                    <View style={styles.unreadBadge}>
                        <Text style={styles.unreadBadgeText}>{item.unreadCount}</Text>
                    </View>
                )}

            </TouchableOpacity>
        </>
    );
};

export default ChatsDriver;
{
    /* <View style={styles.tripDetail}>
                                <MaterialIcons name="location-searching" size={16} color="#666" />
                                <Text style={styles.tripText}>{item.tripInfo.destination}</Text>
                            </View>
                            <View style={styles.tripDetail}>
                                <Ionicons name="calendar" size={16} color="#666" />
                                <Text style={styles.tripText}>
                                    {item.tripInfo.date} - {item.tripInfo.tripTime}
                                </Text>
                            </View>
                             <View style={styles.tripDetail}>
                  <MaterialIcons name="location-on" size={16} color="#666" />
                  <Text style={styles.tripText}>{item.tripInfo.origin}</Text>
                </View>
                            
                            */
}
{
    /* <View style={styles.tripDetail}>
                                <FontAwesome name="money" size={16} color="#666" />
                                <Text style={styles.tripText}>Pago: {item.tripInfo.payment}</Text>
                            </View> */
}

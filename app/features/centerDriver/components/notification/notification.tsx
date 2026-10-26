import React from "react";
import {
    Text,
    View
} from "react-native";
import { NotificationInterface } from "../../interface/notification.interface";
import { styles } from "../../styles/centerdriver.styles";

interface PropsNotification {
    item: NotificationInterface;
}

const Notifications = ({ item }: PropsNotification) => {
    const formattedTime = new Date(item.createdAt).toLocaleString("es-ES", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
    });


    return (
        <View
            style={[
                styles.notificationItem,
                !item.isRead && styles.unreadNotification,
            ]}
        >
            <Text style={styles.notificationTitle}>{item.title}</Text>
            <Text style={styles.notificationBody}>{item.body}</Text>
            <Text style={styles.notificationSender}>
                {item.senderUser.first_name} {item.senderUser.last_name}
            </Text>
            <Text style={styles.notificationTime}>{formattedTime}</Text>
        </View>
    );
};

export default Notifications;

import HeaderNoti from "@/components/HeaderNoti";
import React, { useEffect, useState } from "react";
import { FlatList, StatusBar, View } from "react-native";
import ChatsDriver from "../components/chat/chatDriver";
import DriverTabs from "../components/DriverTabs";
import ProfileDriver from "../components/profile/profileDriver";
import { useProfileDriver } from "../hooks/useProfileDriver";
import { ChatDriver } from "../interface/chat.drive.interface";
import { NotificationInterface } from "../interface/notification.interface";
import chatData from "../service/chatService.json";
import notificationData from "../service/notificationService.json";
import { styles } from "../styles/centerdriver.styles";

const CenterDriverScreen = () => {
    const [activeTab, setActiveTab] = useState("chats");
    const [notificationsVisible, setNotificationsVisible] = useState(false);
    const { profile, loading, error, fetchProfile } = useProfileDriver();
    const [notifications, setNotifications] = useState<NotificationInterface[]>(
        []
    );
    const [chats, setChats] = useState<ChatDriver[]>([]);
    useEffect(() => {
        setNotifications(notificationData);
    }, []);
    useEffect(() => {
        setChats(chatData);
    }, []);

    const toggleNotifications = () => {
        setNotificationsVisible(!notificationsVisible);
        if (!notificationsVisible) {
            setNotifications(notifications.map((n) => ({ ...n, read: true })));
        }
    };

    return (
        <>
            <StatusBar
                backgroundColor="#7129B8"
                barStyle="light-content"
                translucent={false}
            />
            <View style={styles.container}>
                {/* Header */}
                <HeaderNoti
                    title="Perfil del Conductor"
                    showBackButton={true}
                    notifications={notifications}
                    unreadCount={notifications.filter((n) => !n.isRead).length}
                    onNotificationPress={toggleNotifications}
                    showNotificationIcon={true}
                />
                {/* Tabs */}
                <DriverTabs activeTab={activeTab} setActiveTab={setActiveTab} />

                {/* Content */}
                {activeTab === "chats" ? (
                    <FlatList
                        data={chats}
                        renderItem={({ item }) => <ChatsDriver item={item} />}
                        keyExtractor={(item) => item.id}
                        contentContainerStyle={styles.chatsList}
                    />
                ) : (
                    <>
                        <ProfileDriver profile={profile!} />
                    </>
                )}
            </View>
        </>
    );
};

export default CenterDriverScreen;

import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { styles } from "../styles/centerdriver.styles";

interface DriverTabsProps {
    activeTab: string;
    setActiveTab: (tab: string) => void;
}

const DriverTabs: React.FC<DriverTabsProps> = ({ activeTab, setActiveTab }) => {
    return (
        <View style={styles.tabs}>
            <TouchableOpacity
                style={[styles.tab, activeTab === "chats" && styles.activeTab]}
                onPress={() => setActiveTab("chats")}
            >
                <Text style={[styles.tabText, activeTab === "chats" && styles.activeTabText]}>
                    Clientes
                </Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={[styles.tab, activeTab === "profile" && styles.activeTab]}
                onPress={() => setActiveTab("profile")}
            >
                <Text style={[styles.tabText, activeTab === "profile" && styles.activeTabText]}>
                    Perfil
                </Text>
            </TouchableOpacity>
        </View>
    );
};

export default DriverTabs;

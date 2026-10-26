import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, TextStyle, TouchableOpacity, View, ViewStyle } from 'react-native';

export type SettingsItem = {
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    onPress?: () => void;

    iconColor?: string;
    labelStyle?: TextStyle;
    itemStyle?: ViewStyle;
    hasNotification?: boolean;
};

type SettingsCardProps = {
    title: string;
    items: SettingsItem[];
};


export default function SettingsCard({ title, items }: SettingsCardProps) {
    return (
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>{title}</Text>
            <View style={styles.menuList}>
                {items.map((item, index) => (
                    <TouchableOpacity
                        key={index}
                        style={styles.menuItem}
                        onPress={item.onPress}>
                        <Ionicons name={item.icon} size={20} color={item.iconColor || '#000'} />
                        <Text style={[styles.menuText, item.labelStyle]}>{item.label}</Text>

                        {item.hasNotification && (
                            <View style={styles.notificationDot} />
                        )}
                        <Ionicons name="chevron-forward-outline" size={16} color="#666" />
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    section: {
        backgroundColor: '#fff',
        marginBottom: 16,
        paddingHorizontal: 24,
        paddingVertical: 16,
    },

    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#000',
    },
    seeAll: {
        fontSize: 14,
        color: '#666',
    },
    menuList: {
        borderRadius: 12,
        overflow: 'hidden',
    }, menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 16,
        paddingHorizontal: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    menuText: {
        flex: 1,
        fontSize: 16,
        color: '#000',
        marginLeft: 12,
    }, notificationDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: 'red',
        marginRight: 8,
    },

});

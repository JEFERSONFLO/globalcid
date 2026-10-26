import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { GestureResponderEvent, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type MainActionCardProps = {
    iconName: keyof typeof MaterialCommunityIcons.glyphMap;
    title: string;
    subtitle?: string;
    onPress: (event: GestureResponderEvent) => void;
};

export default function MainActionCard({
    iconName,
    title,
    subtitle,
    onPress,
}: MainActionCardProps) {
    return (
        <TouchableOpacity style={styles.mainButton} onPress={onPress}>
            <View style={styles.iconCircle}>
                <MaterialCommunityIcons name={iconName} size={32} color="#000000" />
            </View>
            <Text style={styles.mainButtonText}>{title}</Text>
            {subtitle && <Text style={styles.subText}>{subtitle}</Text>}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    mainButton: {
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        paddingVertical: 32,
        paddingHorizontal: 24,
        marginBottom: 32,
        borderWidth: 2,
        borderColor: '#000000',
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 6,
    },
    iconCircle: {
        backgroundColor: '#F5F5F5',
        width: 64,
        height: 64,
        borderRadius: 32,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        borderWidth: 2,
        borderColor: '#000000',
    },
    mainButtonText: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#000000',
        marginBottom: 8,
        textAlign: 'center',
    },
    subText: {
        fontSize: 14,
        color: '#666666',
        textAlign: 'center',
    },
});

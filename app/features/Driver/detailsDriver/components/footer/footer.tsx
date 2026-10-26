import { colors } from '@/theme/colors';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import {
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { InfoProps } from '../../types/Props';

export default function Footer({ driver, route, origin, destination }: InfoProps) {
    return (
        <View style={styles.footer}>
            <TouchableOpacity
                style={styles.confirmButton}
                onPress={
                    () => router.push({
                        pathname: '/Seat',
                        params: { driver: JSON.stringify(driver), route: JSON.stringify(route), origin: JSON.stringify(origin), destination: JSON.stringify(destination) },

                    })
                }
            /* */
            >
                <Text style={styles.confirmButtonText}>
                    Reservar ahora
                </Text>
                <Ionicons name="arrow-forward" size={20} color="#fff" style={styles.buttonIcon} />
            </TouchableOpacity>
        </View>
    )
}
const styles = StyleSheet.create({
    footer: {
        paddingHorizontal: 20,
        paddingTop: 10,
    },
    confirmButton: {
        backgroundColor: colors.primary,
        borderRadius: 14,
        padding: 18,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 8,
    },
    confirmButtonDisabled: {
        backgroundColor: '#999',
    }, confirmButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
    },
    buttonIcon: {
        marginLeft: 8,
    },
})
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
export default function Header() {
    return (
        <View style={styles.header}>
            <TouchableOpacity
                onPress={() => router.push('/driver/AvailableDrivers')}
                style={styles.backButton}
            >
                <Ionicons name="chevron-back" size={24} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Detalle del Conductor</Text>
        </View>
    )

}
const styles = StyleSheet.create({
    header: {
        backgroundColor: colors.primary,
        padding: 20,
        paddingTop: 20,
        paddingBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 10,
        flexDirection: 'row',
        alignItems: 'center',
    },
    headerTitle: {
        color: '#fff',
        fontSize: 20,
        fontWeight: '700',
        marginLeft: 16,
    },
    backButton: {
        padding: 4,
    },
})

import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import {
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { HeaderProps } from '../../types/props';
export default function Header({ filteredDrivers }: HeaderProps) {

    return (
        <View style={styles.header}>
            <TouchableOpacity
                onPress={() => router.push('/(tabs)')}
                style={styles.backButton}
            >
                <Ionicons name="arrow-back-outline" size={20} color="#fff" />
            </TouchableOpacity>
            <View>
                <Text style={styles.headerTitle}>Conductores Disponibles</Text>
                <Text style={styles.headerSubtitle}>
                    {filteredDrivers.length} conductor{filteredDrivers.length !== 1 ? 'es' : ''} encontrado{filteredDrivers.length !== 1 ? 's' : ''}
                </Text>
            </View>
        </View>

    )
}
const styles = StyleSheet.create({
    header: {
        backgroundColor: '#000',
        padding: 24,
        paddingBottom: 32,
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 8,
    },
    headerTitle: {
        color: '#fff',
        fontSize: 28,
        fontWeight: '800',
        marginBottom: 8,
        fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
    },
    headerSubtitle: {
        color: '#ccc',
        fontSize: 16,
        fontWeight: '500',
    },
    backButton: {
        padding: 4,
        marginBottom: 16,
    },
})
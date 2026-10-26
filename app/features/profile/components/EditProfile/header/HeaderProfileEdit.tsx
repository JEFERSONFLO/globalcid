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
export default function HeaderProfileEdit() {
    return (
        <View style={styles.header}>
            <TouchableOpacity
                onPress={() => router.push('/(tabs)/mod/passenger/profile/profile')}
                style={styles.backButton}
            >
                <Ionicons name="arrow-back-outline" size={20} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Editar perfil</Text>
            <View style={styles.headerRightPlaceholder} />
        </View>
    );
}
const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#000',
        paddingHorizontal: 16,
        paddingVertical: 12,
        paddingTop: Platform.OS === 'ios' ? 40 : 12,
    },
    backButton: {
        padding: 4,
    },
    headerTitle: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    headerRightPlaceholder: {
        width: 24,
    },

})

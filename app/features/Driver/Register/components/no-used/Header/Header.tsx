import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';


export default function Header() {
    return <View style={styles.header}>
        <TouchableOpacity
            onPress={() => router.push('/(tabs)/mod/passenger/profile/profile')}
            style={styles.backButton}
        >
            <Ionicons name="arrow-back-outline" size={20} color="#fff" />
        </TouchableOpacity>
        <View>
            <Text style={styles.headerTitle}>Registro de Conductor</Text>
            <Text style={styles.headerSubtitle}>Completa tus datos para ofrecer viajes</Text>
        </View>
    </View>
}
const styles = StyleSheet.create({
    header: {
        backgroundColor: '#000',
        padding: 24,
        paddingBottom: 32,
    },
    headerSubtitle: {
        color: '#ccc',
        fontSize: 16,
        fontWeight: '500',
    },
    headerTitle: {
        color: '#fff',
        fontSize: 28,
        fontWeight: '800',
        marginBottom: 8,
        fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
    },

    backButton: {
        padding: 4,
    },

})

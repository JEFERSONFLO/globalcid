import { Ionicons } from '@expo/vector-icons';
import { useCallback, useRef } from 'react';
import { Alert, AlertButton, Animated, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

type Device = {
    id: string;
    name: string;
    model: string;
    active: boolean;
    lastActive: string;
    os: string;
    osVersion: string;
    ip: string;
    location: string;
    loginDate: string;
};

export default function ActiveDevicesScreen() {
    const scrollY = useRef(new Animated.Value(0)).current;
    const headerHeight = scrollY.interpolate({
        inputRange: [0, 100],
        outputRange: [160, 100],
        extrapolate: 'clamp'
    });
    const devices: Device[] = [
        {
            id: '1',
            name: 'Mi teléfono principal',
            model: 'Xiaomi Redmi Note 10',
            active: true,
            lastActive: 'Activo ahora',
            os: 'Android',
            osVersion: '12',
            ip: '192.168.1.45',
            location: 'Lima, PE',
            loginDate: 'Hoy, 9:20 AM'
        },
        {
            id: '2',
            name: 'Tablet de trabajo',
            model: 'Samsung Galaxy Tab S7',
            active: false,
            lastActive: 'Hace 3 días',
            os: 'Android',
            osVersion: '13',
            ip: '192.168.1.100',
            location: 'Lima, PE',
            loginDate: '14 Jun, 5:30 PM'
        },
        {
            id: '3',
            name: 'iPhone personal',
            model: 'iPhone 13 Pro',
            active: false,
            lastActive: 'Hace 1 semana',
            os: 'iOS',
            osVersion: '16.5',
            ip: '192.168.1.75',
            location: 'Lima, PE',
            loginDate: '10 Jun, 2:15 PM'
        },
        {
            id: '4',
            name: 'iPhone personal',
            model: 'iPhone 13 Pro',
            active: false,
            lastActive: 'Hace 1 semana',
            os: 'iOS',
            osVersion: '16.5',
            ip: '192.168.1.75',
            location: 'Lima, PE',
            loginDate: '10 Jun, 2:15 PM'
        },
        {
            id: '5',
            name: 'iPhone personal',
            model: 'iPhone 13 Pro',
            active: false,
            lastActive: 'Hace 1 semana',
            os: 'iOS',
            osVersion: '16.5',
            ip: '192.168.1.75',
            location: 'Lima, PE',
            loginDate: '10 Jun, 2:15 PM'
        }
    ];

    const handleLogout = useCallback((device: Device) => {
        Alert.alert(
            'Cerrar sesión remota',
            `¿Seguro que deseas cerrar sesión en ${device.name} (${device.model})?`,
            [
                {
                    text: 'Cancelar',
                    style: 'cancel'
                },
                {
                    text: 'Cerrar sesión',
                    style: 'destructive',
                    onPress: () => {
                        console.log(`Sesión cerrada en ${device.name}`);
                    },
                },
            ]
        );
    }, []);

    const handleDevicePress = useCallback((device: Device) => {
        const buttons: AlertButton[] = [
            { text: 'OK', style: 'default' },
        ];

        if (!device.active) {
            buttons.push({
                text: 'Cerrar sesión',
                style: 'destructive',
                onPress: () => handleLogout(device),
            });
        }

        Alert.alert(
            device.name,
            `${device.model}\n${device.os} ${device.osVersion}\n\nIP: ${device.ip}\nUbicación: ${device.location}`,
            buttons
        );
    }, [handleLogout]);

    return (
        <SafeAreaView style={styles.safeArea}>
            <Animated.View style={[styles.header, { height: headerHeight }]}>
                <Text style={styles.headerTitle}>Sesiones Activas</Text>
                <Text style={styles.headerSubtitle}>
                    {devices.filter(d => d.active).length} dispositivo(s) activo(s)
                </Text>
            </Animated.View>

            <ScrollView style={styles.container} onScroll={Animated.event(
                [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                { useNativeDriver: false }
            )}>
                <View style={styles.devicesContainer}>
                    {devices.map((device) => (
                        <TouchableOpacity
                            key={device.id}
                            style={[
                                styles.deviceCard,
                                device.active && styles.activeDeviceCard
                            ]}
                            onPress={() => handleDevicePress(device)}
                            activeOpacity={0.9}
                        >
                            <View style={styles.deviceHeader}>
                                <View style={[
                                    styles.deviceIcon,
                                    device.active && styles.activeDeviceIcon
                                ]}>
                                    <Ionicons
                                        name={device.os === 'iOS' ? 'logo-apple' : 'logo-android'}
                                        size={24}
                                        color={device.active ? '#fff' : '#000'}
                                    />
                                </View>

                                <View style={styles.deviceInfo}>
                                    <Text style={[
                                        styles.deviceName,
                                        device.active && styles.activeText
                                    ]}>
                                        {device.name}
                                    </Text>
                                    <Text style={[
                                        styles.deviceModel,
                                        device.active && styles.activeTextLight
                                    ]}>
                                        {device.model}
                                    </Text>
                                </View>

                                <View style={styles.deviceStatus}>
                                    <View style={[
                                        styles.statusBadge,
                                        device.active ? styles.activeBadge : styles.inactiveBadge
                                    ]}>
                                        <Text style={styles.statusText}>
                                            {device.active ? 'ACTIVO' : 'INACTIVO'}
                                        </Text>
                                    </View>
                                </View>
                            </View>

                            <View style={styles.deviceDetails}>
                                <View style={styles.detailRow}>
                                    <Ionicons
                                        name="time-outline"
                                        size={16}
                                        color={device.active ? '#fff' : '#666'}
                                    />
                                    <Text style={[
                                        styles.detailText,
                                        device.active && styles.activeTextLight
                                    ]}>
                                        {device.lastActive} • {device.loginDate}
                                    </Text>
                                </View>

                                <View style={styles.detailRow}>
                                    <Ionicons
                                        name="information-circle-outline"
                                        size={16}
                                        color={device.active ? '#fff' : '#666'}
                                    />
                                    <Text style={[
                                        styles.detailText,
                                        device.active && styles.activeTextLight
                                    ]}>
                                        {device.os} {device.osVersion}
                                    </Text>
                                </View>

                                <View style={styles.detailRow}>
                                    <Ionicons
                                        name="location-outline"
                                        size={16}
                                        color={device.active ? '#fff' : '#666'}
                                    />
                                    <Text style={[
                                        styles.detailText,
                                        device.active && styles.activeTextLight
                                    ]}>
                                        {device.location} • IP: {device.ip}
                                    </Text>
                                </View>
                            </View>

                            {!device.active && (
                                <TouchableOpacity
                                    style={styles.logoutButton}
                                    onPress={() => handleLogout(device)}
                                    activeOpacity={0.7}
                                >
                                    <Text style={styles.logoutButtonText}>Cerrar sesión en este dispositivo</Text>
                                    <Ionicons name="log-out-outline" size={18} color="#F44336" />
                                </TouchableOpacity>
                            )}
                        </TouchableOpacity>
                    ))}
                </View>

                <View style={styles.securityNote}>
                    <Ionicons name="shield-checkmark" size={20} color="#4CAF50" />
                    <Text style={styles.securityText}>Protege tu cuenta - Cierra sesiones que no reconozcas</Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#f8f8f8',
    },
    header: {
        backgroundColor: '#000',
        paddingHorizontal: 24,
        paddingTop: 24,
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 6,
    },
    headerTitle: {
        color: '#fff',
        fontSize: 28,
        fontWeight: '800',
        marginBottom: 4,
    },
    headerSubtitle: {
        color: 'rgba(255,255,255,0.7)',
        fontSize: 14,
    },
    container: {
        flex: 1,
    },
    devicesContainer: {
        padding: 16,
    },
    deviceCard: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#eee',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 6,
        elevation: 2,
    },
    activeDeviceCard: {
        backgroundColor: '#000',
        borderColor: '#333',
        shadowColor: '#4CAF50',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 10,
        elevation: 6,
    },
    deviceHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    deviceIcon: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: 'rgba(0,0,0,0.05)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    activeDeviceIcon: {
        backgroundColor: 'rgba(255,255,255,0.1)',
    },
    deviceInfo: {
        flex: 1,
    },
    deviceName: {
        fontSize: 16,
        fontWeight: '700',
        color: '#000',
        marginBottom: 2,
    },
    deviceModel: {
        fontSize: 14,
        color: '#666',
    },
    deviceStatus: {
        marginLeft: 8,
    },
    statusBadge: {
        borderRadius: 12,
        paddingHorizontal: 10,
        paddingVertical: 4,
    },
    activeBadge: {
        backgroundColor: '#4CAF50',
    },
    inactiveBadge: {
        backgroundColor: '#FF9800',
    },
    statusText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '700',
    },
    deviceDetails: {
        marginBottom: 12,
    },
    detailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    detailText: {
        fontSize: 14,
        color: '#666',
        marginLeft: 8,
    },
    activeText: {
        color: '#fff',
    },
    activeTextLight: {
        color: 'rgba(255,255,255,0.8)',
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-end',
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#eee',
    },
    logoutButtonText: {
        color: '#F44336',
        fontSize: 14,
        fontWeight: '600',
        marginRight: 8,
    },
    securityNote: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 16,
        marginBottom: 32,
        paddingHorizontal: 24,
    },
    securityText: {
        fontSize: 14,
        color: '#666',
        marginLeft: 8,
        textAlign: 'center',
    },
});
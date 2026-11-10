import { useDriverMode } from '@/context/DriverModeContext';
import { useSession } from '@/context/SessionProvider';
import { getDriverModeDecision } from '@/features/profile/driverMode/driverModeDecision';
import { validStatusDriver } from '@/features/profile/service/statusDriver.service';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Href, Redirect, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Button, Text, View } from 'react-native';

const pendingShortcutKey = 'globalcidShortcutAfterLogin';
const passengerRoute: Href = '/initialscreen';
const driverRoute: Href = '/(tabs)/mod/driver/dashboard/dashboard';

// Solo se monta cuando la sesión es válida y DriverModeProvider está disponible.
function AuthenticatedEntry({ entry }: { entry?: string }) {
    const { setIsDriverMode } = useDriverMode();
    const [redirectTo, setRedirectTo] = useState<Href | null>(null);

    useEffect(() => {
        let active = true;
        const enter = async () => {
            try {
                if (entry === 'passenger') {
                    await setIsDriverMode(false);
                    if (active) setRedirectTo(passengerRoute);
                    return;
                }

                if (entry === 'driver') {
                    // Reutiliza la misma comprobación que «Modo conductor» en Mi perfil.
                    const driver = await validStatusDriver();
                    const decision = getDriverModeDecision(driver);
                    if (!active) return;
                    if (decision.type === 'dashboard') {
                        await setIsDriverMode(true);
                        if (active) setRedirectTo(driverRoute);
                        return;
                    }

                    await setIsDriverMode(false);
                    if (!active) return;
                    if (decision.type === 'registration') {
                        setRedirectTo({
                            pathname: '/register/driver-account/registerAccountDriver',
                            params: { stepsItem: decision.step },
                        });
                    } else if (driver?.status === 'Pending' || driver?.status === 'Rejected') {
                        // Permite ver documentos y observaciones, no entrar al panel.
                        setRedirectTo('/mod/config/Verification/VerificationScreen');
                    } else {
                        Alert.alert(decision.title, decision.message);
                        setRedirectTo(passengerRoute);
                    }
                    return;
                }

                // Apertura tradicional: conservar el comportamiento existente.
                const saved = await AsyncStorage.getItem('isDriverMode');
                await setIsDriverMode(saved === 'true');
                if (active) setRedirectTo(saved === 'true' ? driverRoute : passengerRoute);
            } catch {
                if (!active) return;
                await setIsDriverMode(false);
                Alert.alert('Modo conductor', 'No se pudo comprobar el estado del conductor. Inténtalo nuevamente.');
                if (active) setRedirectTo(passengerRoute);
            }
        };
        void enter();
        return () => { active = false; };
    }, [entry, setIsDriverMode]);

    if (!redirectTo) return <Loading />;
    return <Redirect href={redirectTo} />;
}

function Loading() {
    return <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}><ActivityIndicator /></View>;
}

export default function Index() {
    const { sessionValid, isLoading, isNetworkError, refetch } = useSession();
    const { entry } = useLocalSearchParams<{ entry?: string }>();
    const [loginReady, setLoginReady] = useState(false);

    useEffect(() => {
        if (isLoading || isNetworkError || sessionValid) return;
        let active = true;
        const saveDestination = async () => {
            try {
                if (entry === 'driver' || entry === 'passenger') {
                    await AsyncStorage.setItem(pendingShortcutKey, entry);
                } else {
                    await AsyncStorage.removeItem(pendingShortcutKey);
                }
            } catch {
                // No bloquea el login si falla el almacenamiento local.
            }
            if (active) setLoginReady(true);
        };
        void saveDestination();
        return () => { active = false; };
    }, [entry, isLoading, isNetworkError, sessionValid]);

    if (isLoading) return <Loading />;
    if (isNetworkError) return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
            <Text>No se pudo comprobar tu sesión. Revisa la conexión.</Text>
            <Button title="Reintentar" onPress={() => { void refetch(); }} />
        </View>
    );
    if (!sessionValid) return loginReady ? <Redirect href="/login" /> : <Loading />;
    return <AuthenticatedEntry entry={entry} />;
}

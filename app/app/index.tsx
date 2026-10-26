// app/index.tsx
import { useSession } from '@/context/SessionProvider';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Href, Redirect } from 'expo-router';
import { useEffect, useState } from 'react';

export default function Index() {
    const { sessionValid, isLoading, isNetworkError } = useSession();
    const [redirectTo, setRedirectTo] = useState<Href | null>(null);

    useEffect(() => {
        const check = async () => {
            if (isLoading || isNetworkError) return;
            if (!sessionValid) {
                setRedirectTo('/login');
            } else {
                const isDriverMode = await AsyncStorage.getItem('isDriverMode');
                if (isDriverMode === 'true') {
                    setRedirectTo('/(tabs)/mod/driver/dashboard/dashboard');
                } else {
                    setRedirectTo('/initialscreen');
                }
            }

        };

        check();
    }, [isLoading, isNetworkError, sessionValid]);

    if (isLoading || isNetworkError || !redirectTo) return null;

    return <Redirect href={redirectTo} />;
}

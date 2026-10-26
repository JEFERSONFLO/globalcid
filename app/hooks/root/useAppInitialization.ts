import { useFonts } from 'expo-font';

export function useAppInitialization() {
    const [fontsLoaded] = useFonts({
        SpaceMono: require('../../assets/fonts/SpaceMono-Regular.ttf'),
    });

    return { fontsLoaded };
}

import { Alert, Linking, Platform } from "react-native";
import { router } from "expo-router";

type Props = {
    driver?: any;
    route?: any;
};

export const useRideActions = ({ driver, route }: Props) => {


    const handleChat = () => {
        router.push({
            pathname: "/(tabs)/mod/passenger/chat/chats",
            params: {
                alias: driver?.fullName,
            },
        });
    };

    const handleCallDriver = () => {
        Linking.openURL(`tel:${driver?.number}`).catch((err) =>
            Alert.alert("Error", "No se pudo realizar la llamada")
        );
    };


    const handleOpenMaps = () => {
        if (
            !route?.latorigin ||
            !route?.longorigin ||
            !route?.latdestination ||
            !route?.longdestination
        ) {
            Alert.alert("Error", "No se pudo obtener la ruta");
            return;
        }

        const origin = `${route.latorigin},${route.longorigin}`;
        const destination = `${route.latdestination},${route.longdestination}`;

        let url = "";

        if (Platform.OS === "ios") {
            // Apple Maps
            url = `http://maps.apple.com/?saddr=${origin}&daddr=${destination}&dirflg=d`;
        } else {
            // Google Maps (Android)
            url = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&travelmode=driving`;
        }

        Linking.openURL(url).catch(() =>
            Alert.alert("Error", "No se pudo abrir la aplicación de mapas")
        );
    };

    return { handleChat, handleCallDriver, handleOpenMaps };
};

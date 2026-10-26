import * as Location from "expo-location";

export async function requestLocationPermission(): Promise<boolean> {
    try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
           // console.warn("🚫 Permiso de ubicación denegado");
            return false;
        }
        //console.log("📍 Permiso de ubicación otorgado");
        return true;
    } catch (e) {
        console.error("Error solicitando permiso de ubicación", e);
        return false;
    }
}

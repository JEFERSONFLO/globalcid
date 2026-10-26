import { Image, Text, View } from "react-native";
import { colors } from "@/theme/colors";

type Props = {
    driverName: string;
    driverAvatar?: string;
    car?: {
        brand: string;
        model: string;
        color: string;
        plate: string;
    };
    eta?: string; // Tiempo estimado de llegada
    message?: string; // Texto adicional, ej: "Tu conductor ya está en camino"
};

export default function DriverNotification({
    driverName,
    driverAvatar,
    car,
    eta,
    message = "Tu conductor ya está en camino",
}: Props) {
    return (
        <View style={{ flexDirection: "row", alignItems: "center" }}>
            {driverAvatar && (
                <Image
                    source={{ uri: driverAvatar }}
                    style={{
                        width: 50,
                        height: 50,
                        borderRadius: 60,
                        marginRight: 10,
                        borderWidth: 2,
                        borderColor: colors.white,
                    }}
                />
            )}
            <View style={{ flex: 1 }}>
                <Text
                    style={{
                        color: colors.white,
                        fontWeight: "bold",
                        fontSize: 15,
                        marginBottom: 2,
                    }}
                >
                    {driverName}
                </Text>

                {car && (
                    <Text style={{ color: colors.white, fontSize: 13 }}>
                        {`${car.color} • ${car.brand} ${car.model}`} ({car.plate})
                    </Text>
                )}

                <Text style={{ color: colors.white, fontSize: 14, marginTop: 4 }}>
                    {message}
                </Text>


            </View>
        </View>
    );
}

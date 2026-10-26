import { colors } from "@/theme/colors";
import { MaterialIcons } from "@expo/vector-icons";
import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

type Props = {
    name: string;
    photoUrl?: string;
    score?: number;
    onPress: () => void;
};

export default function CompanyDriverCard({ name, photoUrl, score, onPress }: Props) {
    return (
        <TouchableOpacity style={styles.driverCard} onPress={onPress}>
            <View style={styles.logoContainer}>
                {photoUrl ? (
                    <Image source={{ uri: photoUrl }} style={styles.driverPhoto} />
                ) : (
                    <MaterialIcons name="person" size={40} color={colors.primary} />
                )}
            </View>

            <View style={styles.driverInfo}>
                <Text style={styles.driverName}>{name}</Text>
                <View style={styles.ratingContainer}>
                    <MaterialIcons name="star" size={16} color={colors.warning} />
                    <Text style={styles.ratingText}>
                        {score?.toFixed(1) ?? "N/A"}
                    </Text>
                </View>
            </View>

            <MaterialIcons name="chevron-right" size={24} color={colors.primary} />
        </TouchableOpacity>
    );
}
const styles = StyleSheet.create({
    driverCard: {
        flexDirection: "row",
        alignItems: "center",
        padding: 16,
        marginBottom: 12,
        backgroundColor: colors.cardBackground,
        borderRadius: 16,
        shadowColor: colors.black,
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 3.84,
        elevation: 5,
        borderWidth: 1,
        borderColor: colors.lightPurple,
    },
    logoContainer: {
        backgroundColor: colors.white,
        borderRadius: 20,
        padding: 8,
        shadowColor: colors.black,
        shadowOffset: {
            width: 0,
            height: 1,
        },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    driverPhoto: {
        width: 48,
        height: 48,
        borderRadius: 20,
    },
    driverInfo: {
        flex: 1,
        marginLeft: 16,
    },
    driverName: {
        fontSize: 17,
        fontWeight: "700",
        color: colors.text,
        marginBottom: 4,
    },
    ratingContainer: {
        flexDirection: "row",
        alignItems: "center",
    },
    ratingText: {
        fontSize: 14,
        color: colors.muted,
        marginLeft: 6,
        fontWeight: "600",
    },
});
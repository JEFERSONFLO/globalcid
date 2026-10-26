import { colors } from "@/theme/colors";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

type WalletProps = {
    amount?: number;
    credits?: number;
    loading: boolean;
    errorMessage?: string | null;
    subscription?: any;
    isSubscribed: boolean;
};

export default function Wallet({
    amount,
    credits,
    loading,
    errorMessage,
    subscription,
    isSubscribed,
}: WalletProps) {
    return (
        <View style={styles.container}>
            {isSubscribed && subscription && (
                <View style={styles.subscriptionInfo}>
                    <Text style={styles.planName}>
                        {subscription.subscription.plan.name}
                    </Text>
                    <View style={styles.subscriptionDetails}>
                        <Text style={styles.planTrips}>
                            {subscription.tripsRemaining}/
                            {subscription.subscription.plan.tripsAllowed} viajes
                        </Text>
                        <Text style={styles.planDates}>
                            {new Date(subscription.startAt).toLocaleDateString()} -{" "}
                            {new Date(subscription.endAt).toLocaleDateString()}
                        </Text>
                    </View>
                </View>
            )}

            <View style={styles.balanceContainer}>
                <View style={styles.row}>
                    <Text style={styles.balanceLabel}>Créditos disponibles</Text>
                </View>

                {loading ? (
                    <Text
                        style={[
                            styles.balanceAmount,
                            isSubscribed ? styles.balanceSmall : styles.balanceLarge,
                        ]}
                    >
                        0
                    </Text>
                ) : errorMessage ? (
                    <Text style={styles.error}>{errorMessage}</Text>
                ) : (
                    <Text
                        style={[
                            styles.balanceAmount,
                            isSubscribed ? styles.balanceSmall : styles.balanceLarge,
                        ]}
                    >
                        {credits ?? 0} créditos
                    </Text>
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    subscriptionInfo: { marginBottom: 8 },
    planName: {
        fontSize: 14,
        fontWeight: "700",
        color: colors.primary,
        marginBottom: 2,
    },
    subscriptionDetails: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 8,
    },
    planTrips: { fontSize: 12, fontWeight: "600", color: colors.dark },
    planDates: { fontSize: 11, color: colors.muted },
    balanceContainer: { paddingVertical: 2 },
    row: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 8,
    },
    balanceLabel: {
        fontSize: 12,
        fontWeight: "500",
        color: colors.muted,
    },
    toggleButton: {
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 16,
        backgroundColor: colors.primary + "15",
    },
    toggleContent: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
    },
    balanceAmount: { fontWeight: "700", color: colors.primary },
    balanceLarge: { fontSize: 24, lineHeight: 28 },
    balanceSmall: { fontSize: 18, lineHeight: 22 },
    error: { fontSize: 13, color: colors.error, fontWeight: "500" },
});
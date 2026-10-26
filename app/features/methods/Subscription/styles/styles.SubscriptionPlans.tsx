import { colors } from "@/theme/colors";
import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
    // Agregar a styles.payments.ts
    subscriptionCard: {
        width: "100%",
        backgroundColor: colors.cardBackground,
        borderRadius: 16,
        padding: 20,
        marginBottom: 15,
        borderWidth: 2,
        borderColor: colors.border,
        position: "relative",
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    subscriptionCardActive: {
        borderColor: colors.primary,
        backgroundColor: colors.lightPurple,
        shadowColor: colors.primary,
        shadowOpacity: 0.2,
    },
    popularSubscription: {
        borderColor: colors.warning,
        borderWidth: 3,
    },
    popularBadge: {
        position: 'absolute',
        top: -10,
        alignSelf: 'center',
        backgroundColor: colors.warning,
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 12,
    },
    popularBadgeText: {
        color: colors.white,
        fontSize: 10,
        fontWeight: 'bold',
    },
    subscriptionName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.text,
        textAlign: 'center',
        marginBottom: 10,
    },
    monthlyPrice: {
        fontSize: 24,
        fontWeight: 'bold',
        color: colors.primary,
    },
    billingText: {
        fontSize: 14,
        color: colors.muted,
        marginLeft: 4,
    },
    creditsText: {
        fontSize: 16,
        color: colors.muted,
        textAlign: 'center',
        marginVertical: 8,
    },
    benefitsList: {
        marginTop: 15,
        width: '100%',
    },
    benefitText: {
        fontSize: 14,
        color: colors.text,
        marginBottom: 6,
        fontWeight: '500',
    },
    selectedIndicator: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: colors.primary,
        padding: 8,
        borderBottomRightRadius: 16,
        borderBottomLeftRadius: 16,
    },
});
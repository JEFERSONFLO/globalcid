import { colors } from "@/theme/colors";
import {
    StyleSheet
} from "react-native";
export const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingBottom: 10,
        backgroundColor: colors.background,
    },
    header: {
        alignItems: "center",
        marginBottom: 24,
        paddingTop: 10,
    },
    backButton: {
        position: "absolute",
        left: 0,
        top: 10,
        padding: 8,
        zIndex: 10,
    },
    iconContainer: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: colors.lightPurple,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 12,
    },
    title: {
        fontSize: 22,
        fontWeight: "bold",
        color: colors.text,
        marginBottom: 6,
        textAlign: "center",
    },
    subtitle: {
        fontSize: 14,
        color: colors.muted,
        textAlign: "center",
        paddingHorizontal: 20,
    },
    vehicleTypeContainer: {
        marginBottom: 20,
    },
    vehicleTypeButton: {
        backgroundColor: colors.cardBackground,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        alignItems: "center",
    },
    vehicleTypeButtonSelected: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
    },
    vehicleTypeIconContainer: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: colors.lightPurple,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 10,
    },
    vehicleTypeName: {
        fontSize: 18,
        fontWeight: "600",
        color: colors.text,
        marginBottom: 4,
    },
    vehicleTypeNameSelected: {
        color: colors.white,
    },
    vehicleTypeDescription: {
        fontSize: 14,
        color: colors.muted,
        textAlign: "center",
    },
    inputContainer: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 10,
        paddingHorizontal: 12,
        height: 50,
        backgroundColor: colors.cardBackground,
        marginBottom: 16,
    },
    inputError: {
        borderColor: colors.error,
    },
    icon: {
        marginRight: 10,
    },
    input: {
        flex: 1,
        height: "100%",
        color: colors.text,
        fontSize: 16,
    },
    infoContainer: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 20,
        padding: 12,
        backgroundColor: colors.lightPurple,
        borderRadius: 8,
    },
    infoText: {
        flex: 1,
        fontSize: 13,
        color: colors.dark,
    },
    submitButton: {
        backgroundColor: colors.primary,
        padding: 16,
        borderRadius: 10,
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "row",
        marginTop: 10,
    },
    submitButtonDisabled: {
        backgroundColor: colors.mediumGray,
    },
    submitButtonText: {
        color: colors.white,
        fontWeight: "600",
        fontSize: 16,
        marginRight: 8,
    },
    errorText: {
        color: colors.error,
        textAlign: "center",
        marginBottom: 16,
        fontSize: 14,
    }
});

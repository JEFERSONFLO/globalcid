import { colors } from "@/theme/colors";
import {
    StyleSheet
} from "react-native";
export const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
        backgroundColor: colors.background,
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: colors.text,
        marginBottom: 8,
    },
    sectionSubtitle: {
        fontSize: 14,
        color: colors.muted,
        marginBottom: 16,
        lineHeight: 20,
    },
    inputContainer: {
        flexDirection: "column",
        gap: 12,
    },
    selectContainer: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        padding: 16,
        backgroundColor: colors.cardBackground,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: colors.border,
    },
    selectedText: {
        fontSize: 16,
        fontWeight: "600",
        color: colors.text,
    },
    placeholderText: {
        fontSize: 14,
        color: colors.muted,
    },
    inputLabel: {
        fontSize: 14,
        color: colors.muted,
        textAlign: "left",
    },
    errorText: {
        color: colors.error,
        fontSize: 12,
        marginTop: 8,
    },
    modelSelector: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        padding: 16,
        backgroundColor: colors.cardBackground,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: colors.border,
    },
    modelSelectedContainer: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    modelPlaceholder: {
        fontSize: 14,
        color: colors.muted,
        flex: 1,
    },
    modelSelectedText: {
        fontSize: 14,
        fontWeight: "600",
        color: colors.text,
    },
    previewButton: {
        padding: 8,
        backgroundColor: colors.primary,
        borderRadius: 8,
        marginLeft: 12,
    },
    previewButtonText: {
        color: colors.white,
        fontSize: 12,
        fontWeight: "600",
    },
    infoContainer: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 12,
        padding: 16,
        backgroundColor: colors.lightPurple,
        borderRadius: 12,
        marginTop: 15,
    },
    infoText: {
        flex: 1,
        fontSize: 14,
        color: colors.text,
        lineHeight: 20,
    },
    updateNamesButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.primary,
        padding: 14,
        borderRadius: 12,
        marginTop: 10,
    },
    updateNamesButtonText: {
        color: colors.white,
        fontWeight: "600",
        fontSize: 14,
        marginLeft: 8,
    },
    buttonDisabled: {
        opacity: 0.5,
    },
    // Modal styles
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        justifyContent: "center",
        padding: 20,
    },
    modalContainer: {
        backgroundColor: colors.background,
        borderRadius: 16,
        maxHeight: "80%",
    },
    modalHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: colors.text,
    },
    modalSubtitle: {
        fontSize: 14,
        color: colors.muted,
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 20,
    },
    closeButton: {
        padding: 4,
    },
    optionsList: {
        padding: 20,
    },
    optionItem: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        padding: 16,
        borderRadius: 12,
        marginBottom: 8,
        backgroundColor: colors.cardBackground,
        borderWidth: 1,
        borderColor: colors.border,
    },
    optionItemSelected: {
        borderColor: colors.primary,
        backgroundColor: colors.lightPurple,
    },
    optionText: {
        fontSize: 16,
        color: colors.text,
    },
    optionTextSelected: {
        fontWeight: "600",
        color: colors.primary,
    },
});
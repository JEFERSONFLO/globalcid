import { StyleSheet } from "react-native";
export const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f5f5f5",
    },
    scrollContainer: {
        padding: 20,
        paddingBottom: 100,
    },
    title: {
        fontSize: 24,
        fontWeight: "bold",
        marginBottom: 8,
        color: "#333",
    },
    subtitle: {
        fontSize: 16,
        color: "#666",
        marginBottom: 24,
    },
    photoSection: {
        marginBottom: 24,
        backgroundColor: "#fff",
        borderRadius: 10,
        padding: 16,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    photoLabel: {
        fontSize: 16,
        fontWeight: "600",
        marginBottom: 12,
        color: "#444",
    },
    required: {
        color: "red",
    },
    photoContainer: {
        alignItems: "center",
        marginBottom: 12,
    },
    photo: {
        width: "100%",
        height: 200,
        borderRadius: 8,
        resizeMode: "cover",
    },
    photoPlaceholder: {
        width: "100%",
        height: 200,
        borderRadius: 8,
        backgroundColor: "#f0f0f0",
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#e0e0e0",
        borderStyle: "dashed",
    },
    buttonGroup: {
        flexDirection: "row",
        justifyContent: "space-between",
    },
    actionButton: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        padding: 12,
        borderRadius: 8,
        marginHorizontal: 4,
    },
    galleryButton: {
        backgroundColor: "#828382ff",
    },
    cameraButton: {
        backgroundColor: "rgba(53, 53, 53, 1)",
    },
    buttonText: {
        color: "#fff",
        marginLeft: 8,
        fontWeight: "600",
    },
    footer: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        padding: 20,
        backgroundColor: "#fff",
        borderTopWidth: 1,
        borderTopColor: "#e0e0e0",
    },
    submitButton: {
        backgroundColor: "#000000ff",
        padding: 16,
        borderRadius: 8,
        alignItems: "center",
    },
    disabledButton: {
        backgroundColor: "#cccccc",
    },
    submitButtonText: {
        color: "#fff",
        fontWeight: "bold",
        fontSize: 16,
    },
});

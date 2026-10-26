import { colors } from "@/theme/colors";
import {
    StyleSheet
} from "react-native";
export const styles = StyleSheet.create({
    card: {
        borderColor: colors.border,
        borderWidth: 2,
        borderRadius: 10,
        padding: 20,
        marginBottom: 15,
    },
    viewTitle: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 15,
    },
    contentDetails: {
        flexDirection: "row",
        alignItems: "center",
        marginVertical: 10,
    },
    detailsColumn: {
        flex: 1,
        flexDirection: "column",
        gap: 5,
    },
    svgContainer: {
        marginLeft: 15,
        justifyContent: "center",
        alignItems: "center",
    },
    title: {
        color: "black",
        fontWeight: "bold",
        fontSize: 16,
    },
    detailText: {
        color: "black",
        fontSize: 14,
    },
    description: {
        color: "black",
        fontSize: 13,
        marginTop: 5,
    },
    contentSvg: {
        borderRadius: 10,
        paddingVertical: 10,
        borderWidth: 2,
        borderColor: "#F0F0F0",
        marginBottom: 10,
        justifyContent: "center",
        alignItems: "center",
    },
});
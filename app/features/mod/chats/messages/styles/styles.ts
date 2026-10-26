import { colors } from "@/theme/colors";
import {
    StyleSheet
} from "react-native";
export const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.light,
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        padding: 16,
        backgroundColor: colors.white,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    headerInfo: {
        flexDirection: "row",
        alignItems: "center",
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        marginRight: 12,
    },
    contactName: {
        fontSize: 16,
        fontWeight: "bold",
        color: colors.text,
    },
    status: {
        fontSize: 12,
        color: colors.muted,
    },
    callButton: {
        padding: 8,
    },
    callIcon: {
        width: 24,
        height: 24,
        tintColor: colors.primary,
    },
    chatContainer: {
        flex: 1,
    },
    messagesList: {
        flex: 1,
        paddingHorizontal: 16,
    },
    messageContainer: {
        marginVertical: 8,
    },
    userMessageContainer: {
        alignItems: "flex-end",
    },
    otherMessageContainer: {
        alignItems: "flex-start",
    },
    messageBubble: {
        maxWidth: "80%",
        padding: 12,
        borderRadius: 18,
    },
    userBubble: {
        backgroundColor: colors.primary,
    },
    otherBubble: {
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: colors.border,
    },
    userMessageText: {
        color: colors.white,
        fontSize: 16,
    },
    otherMessageText: {
        color: colors.text,
        fontSize: 16,
    },
    timestamp: {
        fontSize: 10,
        color: colors.muted,
        marginTop: 4,
        alignSelf: "flex-end",
    },

});
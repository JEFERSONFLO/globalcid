import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, ViewStyle, TextStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "@/theme/colors";

type InfoBoxProps = {
    icon?: keyof typeof Ionicons.glyphMap;
    iconColor?: string;
    iconSize?: number;
    text?: string;
    containerStyle?: ViewStyle;
    textStyle?: TextStyle;
    onPress?: () => void;
};

const InfoBox: React.FC<InfoBoxProps> = ({
    icon = "information-circle-outline",
    iconColor = colors.info,
    iconSize = 18,
    text = "Texto de información editable. Pasa lo que quieras por props.",
    containerStyle,
    textStyle,
    onPress,
}) => {
    const Wrapper: React.ElementType = onPress ? TouchableOpacity : View;

    return (
        <Wrapper
            style={[styles.infoContainer, containerStyle]}
            onPress={onPress}
            activeOpacity={onPress ? 0.7 : 1}
        >
            <Ionicons
                name={icon}
                size={iconSize}
                color={iconColor}
                style={{ marginRight: 8 }}
            />
            <Text style={[styles.infoText, textStyle]}>{text}</Text>
        </Wrapper>
    );
};

const styles = StyleSheet.create({
    infoContainer: {
        flexDirection: "row",
        alignItems: "center",
        padding: 16,
        backgroundColor: colors.lightPurple,
        borderRadius: 8,
        marginBottom: 20,
    },
    infoText: {
        flex: 1,
        fontSize: 13,
        color: colors.dark,
    },
});

export default InfoBox;

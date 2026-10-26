import React from "react";
import { View, Text, StyleSheet, ViewStyle, TextStyle } from "react-native";
import { colors } from "@/theme/colors";

type ProgressProps = {
    completed: number;
    total: number;
    label?: string;
    containerStyle?: ViewStyle;
    textStyle?: TextStyle;
    barStyle?: ViewStyle;
    fillStyle?: ViewStyle;
};

const Progress: React.FC<ProgressProps> = ({
    completed,
    total,
    label,
    containerStyle,
    textStyle,
    barStyle,
    fillStyle,
}) => {
    const percentage = total > 0 ? (completed / total) * 100 : 0;

    return (
        <View style={[styles.progressContainer, containerStyle]}>
            <Text style={[styles.progressText, textStyle]}>
                {label ?? `${completed} de ${total} documentos completos`}
            </Text>
            <View style={[styles.progressBar, barStyle]}>
                <View
                    style={[
                        styles.progressFill,
                        { width: `${percentage}%` },
                        fillStyle,
                    ]}
                />
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    progressContainer: {
        backgroundColor: colors.cardBackground,
        padding: 16,
        borderRadius: 12,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: colors.border,
    },
    progressText: {
        fontSize: 16,
        fontWeight: "600",
        color: colors.text,
        marginBottom: 8,
        textAlign: "center",
    },
    progressBar: {
        height: 8,
        backgroundColor: colors.light,
        borderRadius: 4,
        overflow: "hidden",
    },
    progressFill: {
        height: "100%",
        backgroundColor: colors.primary,
        borderRadius: 4,
    },
});

export default Progress;

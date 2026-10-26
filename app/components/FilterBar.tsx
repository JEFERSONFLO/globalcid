// components/FilterBar.tsx
import { colors } from "@/theme/colors";
import React from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity } from "react-native";

interface FilterOption {
    value: string;
    label: string;
}

interface Props {
    options: FilterOption[];
    selected: string;
    onSelect: (value: string) => void;
    containerStyle?: object;
}

export default function FilterBar({ options, selected, onSelect, containerStyle }: Props) {
    return (
        <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={[styles.filterContainer, containerStyle]}
            contentContainerStyle={styles.filterContentContainer}
        >
            {options.map((opt) => (
                <TouchableOpacity
                    key={opt.value}
                    style={[
                        styles.filterButton,
                        selected === opt.value && styles.filterButtonActive,
                    ]}
                    onPress={() => onSelect(opt.value)}
                >
                    <Text
                        style={[
                            styles.filterText,
                            selected === opt.value && styles.filterTextActive,
                        ]}
                    >
                        {opt.label}
                    </Text>
                </TouchableOpacity>
            ))}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    filterContainer: {
        backgroundColor: colors.white,
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        maxHeight: 60,
    },
    filterContentContainer: {
        paddingHorizontal: 12,
        alignItems: "center",
        maxHeight: 50,
    },
    filterButton: {
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 16,
        backgroundColor: colors.light,
        marginHorizontal: 4,
        minHeight: 32,
        justifyContent: "center",
    },
    filterButtonActive: {
        backgroundColor: colors.primary,
    },
    filterText: {
        color: colors.muted,
        fontWeight: "500",
        fontSize: 13,
    },
    filterTextActive: {
        color: colors.white,
    },
});

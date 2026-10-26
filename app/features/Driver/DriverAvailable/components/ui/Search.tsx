import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
    StyleSheet,
    TextInput,
    TouchableOpacity,
    View,
    ViewStyle
} from 'react-native';

type Props = {
    placeholder?: string;
    editable?: boolean;
    showFilter?: boolean;
    onPressFilter?: () => void;
    onChangeText?: (text: string) => void;
    value?: string;
    containerStyle?: ViewStyle;
    searchIconName?: keyof typeof Ionicons.glyphMap;  // por defecto: 'search'
    filterIconName?: keyof typeof Ionicons.glyphMap;  // por defecto: 'filter'
};

export default function SearchBar({
    placeholder = 'Buscar...',
    editable = true,
    showFilter = false,
    onPressFilter,
    onChangeText,
    value,
    containerStyle,
    searchIconName = 'search',
    filterIconName = 'filter',
}: Props) {
    return (
        <View style={[styles.searchContainer, containerStyle]}>
            <Ionicons
                name={searchIconName}
                size={20}
                color="#666"
                style={styles.searchIcon}
            />
            <TextInput
                style={styles.searchInput}
                placeholder={placeholder}
                placeholderTextColor="#999"
                editable={editable}
                onChangeText={onChangeText}
                value={value}
            />
            {showFilter && (
                <TouchableOpacity style={styles.filterButton} onPress={onPressFilter}>
                    <Ionicons name={filterIconName} size={20} color="#000" />
                </TouchableOpacity>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
        marginHorizontal: 20,
        marginTop: 20,
        marginBottom: 10,
        shadowColor: '#000',
        shadowOpacity: 0.08,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
        elevation: 4,
    },
    searchIcon: {
        marginRight: 10,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        color: '#000',
    },
    filterButton: {
        padding: 4,
    },
});

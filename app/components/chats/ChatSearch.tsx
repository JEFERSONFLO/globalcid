import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, TextInput, TouchableOpacity, View } from "react-native";

interface ChatSearchProps {
  value: string;
  onChangeText: (text: string) => void;
  onSubmitEditing?: () => void;
  onClear?: () => void; // agregado
}

const ChatSearch: React.FC<ChatSearchProps> = ({
  value,
  onChangeText,
  onSubmitEditing,
  onClear,
}) => (
  <View style={styles.searchContainer}>
    <Ionicons
      name="search"
      size={20}
      color={colors.muted}
      style={styles.searchIcon}
    />
    <TextInput
      style={styles.searchInput}
      placeholder="Buscar conversaciones..."
      value={value}
      onChangeText={onChangeText}
      placeholderTextColor={colors.muted}
      onSubmitEditing={onSubmitEditing}
    />
    {value.length > 0 && (
      <TouchableOpacity onPress={onClear}>
        <Ionicons name="close-circle" size={20} color={colors.muted} />
      </TouchableOpacity>
    )}
  </View>
);

const styles = StyleSheet.create({
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.light,
    margin: 16,
    borderRadius: 10,
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 40,
    color: colors.text,
  },
});

export default ChatSearch;

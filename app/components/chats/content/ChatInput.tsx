import React from "react";
import { TextInput, TouchableOpacity, View } from "react-native";
import { FontAwesome, Ionicons } from "@expo/vector-icons";
import { colors } from "@/theme/colors";
import { StyleSheet } from "react-native";

interface ChatInputProps {
  inputText: string;
  setInputText: (text: string) => void;
  onSend: () => void;
  onAudioPress?: () => void;
}

const ChatInput: React.FC<ChatInputProps> = ({
  inputText,
  setInputText,
  onSend,
  onAudioPress,
}) => {
  return (
    <View style={styles.inputContainer}>
      {/* Botón de audio */}
      {/*       <TouchableOpacity style={styles.audioButton} onPress={onAudioPress}>
        <FontAwesome name="microphone" size={24} color={colors.primary} />
      </TouchableOpacity>
 */}
      {/* Input de texto */}
      <TextInput
        style={styles.textInput}
        value={inputText}
        onChangeText={setInputText}
        placeholder="Escribe un mensaje..."
        multiline
      />

      {/* Botón de enviar */}
      <TouchableOpacity onPress={onSend} style={styles.sendButton}>
        <Ionicons name="send" size={20} color={colors.white} />
      </TouchableOpacity>
    </View>
  );
};
export const styles = StyleSheet.create({
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  audioButton: {
    padding: 8,
    marginRight: 8,
  },
  audioIcon: {
    width: 24,
    height: 24,
    tintColor: colors.primary,
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    maxHeight: 100,
    backgroundColor: colors.light,
    color: colors.text,
  },

  sendButton: {
    backgroundColor: colors.primary,
    borderRadius: 100,
    padding: 10,
    marginLeft: 8,
  },
});
export default ChatInput;

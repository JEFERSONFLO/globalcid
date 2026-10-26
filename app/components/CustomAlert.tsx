import { colors } from "@/theme/colors";
import Checkbox from "expo-checkbox";
import React from "react";
import {
  GestureResponderEvent,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

type AlertMode = "default" | "danger" | "success";

export interface ButtonConfig {
  text: string;
  onPress?: (event: GestureResponderEvent) => void;
  mode?: AlertMode;
}

interface CustomAlertProps {
  visible: boolean;
  title: string;
  message: string;
  warningMessage?: string;
  buttons: ButtonConfig[];
  showCheckbox?: boolean;
  checkboxValue?: boolean;
  onToggleCheckbox?: (value: boolean) => void;
  onClose?: () => void;
}

const CustomAlert: React.FC<CustomAlertProps> = ({
  visible,
  title,
  message,
  buttons,
  showCheckbox = false,
  checkboxValue = false,
  onToggleCheckbox,
  onClose,
  warningMessage,
}) => {
  return (
    <Modal transparent animationType="fade" visible={visible}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <View style={styles.container}>
          {onClose && (
            <TouchableOpacity
              style={styles.closeButton}
              onPress={onClose}
              hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
            >
              <Text style={styles.closeText}>×</Text>
            </TouchableOpacity>
          )}

          <View style={styles.content}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.message}>{message}</Text>

            <View>
              {showCheckbox && (
                <Pressable
                  style={styles.checkboxContainer}
                  onPress={() => onToggleCheckbox?.(!checkboxValue)}
                >
                  <Checkbox
                    value={checkboxValue}
                    onValueChange={(value) => onToggleCheckbox?.(value)}
                    color={checkboxValue ? "#000" : undefined}
                  />
                  <Text style={styles.checkboxLabel}>{warningMessage}</Text>
                </Pressable>
              )}
            </View>
          </View>

          <View style={styles.separator} />

          <View style={styles.buttonsContainer}>
            {buttons.map((btn, index) => {
              const modeStyle = getModeStyle(btn.mode || "default");
              const isLast = index === buttons.length - 1;
              return (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.button,
                    modeStyle.button,
                    isLast && styles.lastButton,
                  ]}
                  onPress={btn.onPress}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.buttonText, modeStyle.text]}>
                    {btn.text}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </Pressable>
    </Modal>
  );
};

export default CustomAlert;

const getModeStyle = (mode: AlertMode) => {
  switch (mode) {
    case "danger":
      return {
        button: {
          backgroundColor: "#D32F2F",
          borderWidth: 0,
        },
        text: { color: "#fff" },
      };
    case "success":
      return {
        button: {
          backgroundColor: colors.primary,
          borderWidth: 0,
        },
        text: { color: "#fff" },
      };
    case "default":
    default:
      return {
        button: {
          backgroundColor: "#fff",
          borderWidth: 1,
          borderColor: " colors.primary",
        },
        text: { color: "#000" },
      };
  }
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  container: {
    width: "100%",
    maxWidth: 340,
    backgroundColor: "#fff",
    borderRadius: 12,
    overflow: "hidden",
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 16,
  },
  closeButton: {
    position: "absolute",
    right: 16,
    top: 16,
    zIndex: 1,
    backgroundColor: "rgba(0,0,0,0.1)",
    borderRadius: 15,
    width: 30,
    height: 30,
    justifyContent: "center",
    alignItems: "center",
  },
  closeText: {
    fontSize: 20,
    fontWeight: "300",
    color: "#000",
    lineHeight: 24,
    marginTop: -2,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 8,
    textAlign: "left",
    color: "#000",
  },
  message: {
    fontSize: 15,
    marginBottom: 16,
    textAlign: "left",
    color: "#666",
    lineHeight: 22,
  },
  separator: {
    height: 1,
    backgroundColor: "rgba(0,0,0,0.08)",
  },
  buttonsContainer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    padding: 12,
  },
  button: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 6,
    marginLeft: 8,
    minWidth: 80,
    justifyContent: "center",
    alignItems: "center",
  },
  lastButton: {
    marginRight: 0,
  },
  buttonText: {
    fontSize: 15,
    fontWeight: "500",
    textAlign: "center",
  },
  checkboxContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginTop: 12,
    gap: 8,
    alignSelf: "flex-start",
    padding: 4,
  },
  checkboxLabel: {
    fontSize: 14,
    color: "#666",
  },
});

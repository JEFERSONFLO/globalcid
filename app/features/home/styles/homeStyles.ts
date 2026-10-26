import { colors } from "@/theme/colors";
import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  wrapperbg: { flex: 1, backgroundColor: colors.primary },
  wrapper: { flex: 1, backgroundColor: "#F7F5FA" },
  safeArea: { flex: 1, backgroundColor: "#F7F5FA" },
  scrollContent: { paddingBottom: 36, flexGrow: 1 },
  mainArea: { paddingTop: 22, backgroundColor: "#F7F5FA" },
  options: { paddingHorizontal: 16, paddingBottom: 25 },
  optionsContainer: { flexDirection: "row", gap: 10, width: "100%" },
  option: {
    flex: 1,
    minWidth: 0,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 46,
    borderRadius: 24,
    borderWidth: 1.2,
    borderColor: colors.primary,
    backgroundColor: "transparent",
    paddingHorizontal: 8,
    paddingVertical: 11,
  },
  optionActive: { backgroundColor: colors.primary },
  optionText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.dark,
    textAlign: "center",
  },
  optionTextActive: { color: colors.white },
});

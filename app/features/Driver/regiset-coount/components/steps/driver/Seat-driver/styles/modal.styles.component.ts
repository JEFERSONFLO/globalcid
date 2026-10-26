import { colors } from "@/theme/colors";
import {
  StyleSheet
} from "react-native";
export const styles = StyleSheet.create({
  modalContainer: { flex: 1, backgroundColor: colors.background },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.cardBackground,
  },
  modalTitle: { fontSize: 18, fontWeight: "700", color: colors.text },
  closeButton: { padding: 4 },
  scrollContent: { flexGrow: 1, padding: 20, alignItems: "center", justifyContent: "center" },
  contentSvg: {
    borderRadius: 10,
    padding: 20,
    borderWidth: 2,
    borderColor: "#F0F0F0",
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
    minHeight: 400,
    backgroundColor: colors.cardBackground,
  },
  svgStyle: { aspectRatio: 1, maxWidth: "100%" },
  noSvgText: { color: colors.text, fontSize: 16 },
  modalFooter: {
    flexDirection: "row",
    gap: 12, // mejor que space-between para control fino
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.cardBackground,
  },

  button: {
    flex: 1,
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
  },

  confirmButton: {
    backgroundColor: colors.primary,
  },

  cancelButton: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: colors.border,
  },
  cancelButtonText: {
    color: colors.text,
    fontWeight: "500",
  },
  confirmButtonText: { color: colors.white, fontWeight: "600", fontSize: 16 },
  controlContainer: { width: "100%", alignItems: "center", marginTop: 20 },
  controlLabel: { marginBottom: 5, fontWeight: "600" },
  seatButton: {
    padding: 10,
    marginHorizontal: 5,
    borderWidth: 1,
    borderColor: "#aaa",
    borderRadius: 8,
    backgroundColor: "#eee",
  },
  seatButtonSelected: {
    backgroundColor: "#cce5ff",
    borderColor: "#3399ff",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    width: "60%",
    marginBottom: 10,
    textAlign: "center",
    color: "black",
  },
});

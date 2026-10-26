import { colors } from "@/theme/colors";
import { Dimensions, StyleSheet } from "react-native";

const { width, height } = Dimensions.get("window");
export const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 24,
    paddingTop: 10,
    flex: 1,
    backgroundColor: colors.white,
  },
  header: {
    alignSelf: "flex-start",
  },
  logoPlaceholder: {
    width: 40,
    height: 40,
    backgroundColor: colors.muted,
    borderRadius: 10,
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: colors.text,
    marginBottom: 4,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 16,
    marginBottom: 20,
  },
  headerSubcontent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 24,
    marginBottom: 24,
    backgroundColor: colors.primary,
    borderRadius: 16,
  },
  textsSubcontent: {
    flexDirection: "row",
    alignItems: "center",
  },
  titleSubcontent: {
    color: colors.white,
    fontWeight: "500",
    marginBottom: 4,
  },
  subtitleSubcontent: {
    color: colors.white,
    fontSize: 20,
    fontWeight: "bold",
  },
  headerIcon: {
    marginLeft: "auto",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.white,
    color: colors.white,
    paddingVertical: 6,
    paddingHorizontal: 12,
    fontSize: 14,
  },
  seatsContainer: {},
  seatButton: {
    padding: width * 0.04, // 4% del ancho de la pantalla
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: width * 0.025, // radio dinámico
    marginBottom: height * 0.015, // margen relativo a la altura
    backgroundColor: colors.white,
  },
  seatInfoContainer: {
    flexDirection: "column",
  },
  seatText: {
    color: colors.muted,
    fontSize: 16,
    fontWeight: "500",
  },
  seatPositionText: {
    color: colors.muted,
    fontSize: 14,
    marginTop: 4,
  },
  seatPositionTextSelected: {
    color: colors.light,
  },
  seatSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  seatTextSelected: {
    color: colors.white,
    fontWeight: "bold",
  },
  registerButton: {
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 10,
    marginTop: 24,
    marginBottom: 12,
  },
  registerButtonDisabled: {
    opacity: 0.5,
  },
  registerButtonText: {
    color: colors.white,
    textAlign: "center",
    fontWeight: "bold",
    fontSize: 16,
  },
  backButton: {
    backgroundColor: colors.white,
    paddingVertical: 16,
    borderRadius: 10,
    marginTop: 8,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  backButtonText: {
    color: colors.primary,
    textAlign: "center",
    fontWeight: "bold",
    fontSize: 16,
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    padding: 20,
  },
  modalContent: {
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 25,
    alignItems: "center",
    width: "90%",
  },
  modalText: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 20,
    marginBottom: 5,
    textAlign: "center",
    color: colors.text,
  },
  modalSubText: {
    fontSize: 14,
    color: colors.muted,
    textAlign: "center",
    marginBottom: 20,
  },
  cancelButton: {
    marginTop: 15,
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  cancelButtonText: {
    color: colors.error,
    fontSize: 16,
    fontWeight: "600",
  },
  layout6: { gap: 12 },
  layout10: { gap: 12 },
  layout14: { gap: 12 },
  layoutDefault: { gap: 12 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginVertical: 8,
  },

  driverBox: {
    backgroundColor: colors.dark,
    borderRadius: 8,
    marginRight: 16,
    paddingVertical: 25,
    paddingHorizontal: 25,
  },

  driverText: {
    color: colors.white,
    fontWeight: "bold",
  },
  seatOccupied: {
    backgroundColor: colors.error,
    borderColor: colors.border,
  },
  seatTextOccupied: {
    color: colors.white,
    textDecorationLine: "line-through",
  },
});

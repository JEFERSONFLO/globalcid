import { colors } from "@/theme/colors";
import { StyleSheet } from "react-native";
export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 16,
    paddingTop: 30,
    elevation: 6,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  backButton: {
    padding: 6,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
  },
  headerTitle: {
    color: colors.white,
    fontSize: 18, // Reducido de 20 a 18
    fontWeight: "700",
    marginLeft: 12,
    flex: 1,
  },
  tripIdHeader: {
    color: colors.white,
    fontSize: 14, // Reducido de 16 a 14
    fontWeight: "600",
    opacity: 0.9,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  statusSection: {
    borderRadius: 12, // Reducido de 16 a 12
    padding: 16, // Reducido de 20 a 16
    marginBottom: 16, // Reducido de 20 a 16
    borderWidth: 0,
    elevation: 2,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statusRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    backgroundColor: colors.white,
  },
  statusIndicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 6,
  },
  statusText: {
    fontSize: 14,
    fontWeight: "700",
  },
  tripTime: {
    fontSize: 12,
    color: colors.muted,
    fontWeight: "500",
  },
  section: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 0,
    elevation: 2,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16, // Reducido de 20 a 16
  },
  sectionTitle: {
    fontSize: 14, // Reducido de 16 a 14
    fontWeight: "700",
    color: colors.text,
    marginLeft: 8, // Reducido de 10 a 8
  },
  routeContainer: {
    marginBottom: 8,
  },
  routePoint: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  pointMarker: {
    width: 12, // Reducido de 15 a 12
    height: 12, // Reducido de 15 a 12
    borderRadius: 6, // Reducido de 10 a 6
    marginRight: 10, // Reducido de 12 a 10
    marginTop: 4,
  },
  startMarker: {
    backgroundColor: colors.success,
  },
  endMarker: {
    backgroundColor: colors.primary,
  },
  pointDetails: {
    flex: 1,
  },
  pointLabel: {
    fontSize: 12, // Reducido de 13 a 12
    color: colors.muted,
    marginBottom: 4,
    fontWeight: "600",
  },
  pointAddress: {
    fontSize: 13, // Reducido de 15 a 13
    color: colors.text,
    lineHeight: 18, // Reducido de 20 a 18
    fontWeight: "500",
  },
  routeDivider: {
    height: 20, // Reducido de 24 a 20
    justifyContent: "center",
    alignItems: "flex-start",
    marginLeft: 7, // Reducido de 9 a 7
    marginBottom: 8,
  },
  routeLine: {
    width: 2,
    height: 16, // Reducido de 20 a 16
    backgroundColor: colors.border,
  },
  infoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  infoItem: {
    width: "48%",
    alignItems: "center",
    padding: 12, // Reducido de 16 a 12
    backgroundColor: colors.light,
    borderRadius: 12, // Reducido de 14 a 12
    marginBottom: 10, // Reducido de 12 a 10
    borderWidth: 0,
  },
  infoIconContainer: {
    width: 40, // Reducido de 44 a 40
    height: 40, // Reducido de 44 a 40
    borderRadius: 20, // Reducido de 22 a 20
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 6, // Reducido de 8 a 6
  },
  infoValue: {
    fontSize: 15, // Reducido de 20 a 18
    fontWeight: "700",
    color: colors.primary,
    marginVertical: 4,
  },
  infoLabel: {
    fontSize: 12, // Reducido de 14 a 12
    color: colors.muted,
    fontWeight: "500",
  },
  passengerCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 12, // Reducido de 16 a 12
    backgroundColor: colors.light,
    borderRadius: 12, // Reducido de 14 a 12
    marginBottom: 10, // Reducido de 12 a 10
    borderWidth: 0,
  },
  passengerCardHighlighted: {
    backgroundColor: "#E8F5E9",
    borderLeftWidth: 3, // Reducido de 4 a 3
    borderLeftColor: colors.success,
  },
  passengerInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  passengerAvatar: {
    width: 44, // Reducido de 50 a 44
    height: 44, // Reducido de 50 a 44
    borderRadius: 22, // Reducido de 25 a 22
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10, // Reducido de 12 a 10
  },
  passengerDetails: {
    flex: 1,
    gap: 15
  },
  passengerName: {
    fontSize: 14, // Reducido de 16 a 14
    fontWeight: "600",
    color: colors.text,
    marginBottom: 4,
  },
  passengerSeats: {
    fontSize: 12, // Reducido de 14 a 12
    color: colors.muted,
  },
  passengerActions: {
    flexDirection: "row",
    alignItems: "center",

  },
  pickupButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10, // Reducido de 12 a 10
    paddingVertical: 6, // Reducido de 8 a 6
    borderRadius: 16, // Reducido de 20 a 16
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.primary,
    marginRight: 6, // Reducido de 8 a 6
    minWidth: 70, // Reducido de 80 a 70
  },
  pickupButtonActive: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  pickupButtonText: {
    fontSize: 11, // Reducido de 12 a 11
    fontWeight: "600",
    color: colors.primary,
    marginLeft: 4,
  },
  pickupButtonTextActive: {
    color: colors.white,
  },
  detailsButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10, // Reducido de 12 a 10
    paddingVertical: 6, // Reducido de 8 a 6
    borderRadius: 16, // Reducido de 20 a 16
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.primary,
    minWidth: 70, // Reducido de 80 a 70
  },
  detailsButtonText: {
    fontSize: 11, // Reducido de 12 a 11
    fontWeight: "600",
    color: colors.primary,
    marginLeft: 4,
  },
  noPassengers: {
    padding: 20, // Reducido de 24 a 20
    alignItems: "center",
    justifyContent: "center",
  },
  noPassengersText: {
    fontSize: 13, // Reducido de 14 a 13
    color: colors.muted,
    textAlign: "center",
    marginTop: 8,
  },
  actionsContainer: {
    flexDirection: "row",
    padding: 16, // Reducido de 20 a 16
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    elevation: 6,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.1,
    shadowRadius: 4,

  },
  actionButton: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    padding: 14, // Reducido de 16 a 14
    borderRadius: 12, // Reducido de 14 a 12
    marginHorizontal: 6, // Reducido de 8 a 6
    elevation: 3,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  startButton: {
    backgroundColor: colors.success,
  },
  cancelButton: {
    backgroundColor: colors.error,
  },
  actionButtonText: {
    color: colors.white,
    fontSize: 14, // Reducido de 16 a 14
    fontWeight: "600",
    marginLeft: 6, // Reducido de 8 a 6
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContent: {
    width: "90%",
    backgroundColor: colors.white,
    borderRadius: 16, // Reducido de 20 a 16
    padding: 16, // Reducido de 20 a 16
    elevation: 5,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16, // Reducido de 20 a 16
  },
  modalTitle: {
    fontSize: 18, // Reducido de 20 a 18
    fontWeight: "700",
    color: colors.text,
  },
  closeButton: {
    padding: 4,
  },
  passengerModalInfo: {
    alignItems: "center",
  },
  passengerModalAvatar: {
    width: 70, // Reducido de 80 a 70
    height: 70, // Reducido de 80 a 70
    borderRadius: 35, // Reducido de 40 a 35
    backgroundColor: colors.primary + "20",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12, // Reducido de 16 a 12
  },
  passengerModalName: {
    fontSize: 16, // Reducido de 18 a 16
    fontWeight: "700",
    color: colors.text,
    marginBottom: 16, // Reducido de 20 a 16
    textAlign: "center",
  },
  modalInfoItem: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    paddingVertical: 10, // Reducido de 12 a 10
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalInfoText: {
    fontSize: 14, // Reducido de 16 a 14
    color: colors.text,
    marginLeft: 10, // Reducido de 12 a 10
    flex: 1,
  },
  addressContainer: {
    flex: 1,
    marginLeft: 10, // Reducido de 12 a 10
  },
  additionalInfo: {
    fontSize: 12, // Reducido de 14 a 12
    color: colors.muted,
    marginTop: 4,
    fontStyle: "italic",
  },
  locationButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primary,
    padding: 14,
    borderRadius: 12,
    marginTop: 16,
    flex: 1,
  },
  locationButtonText: {
    color: colors.white,
    fontSize: 14, // Reducido de 16 a 14
    fontWeight: "600",
    marginLeft: 6, // Reducido de 8 a 6
  },
  loadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
    zIndex: 1000,
  },
  loadingModal: {
    padding: 20,
    borderRadius: 10,
    backgroundColor: colors.primary,
  }

});

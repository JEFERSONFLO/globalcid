import { colors } from "@/theme/colors";
import { StyleSheet } from "react-native";
export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light,
  },
  header: {
    padding: 16,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.text,
    textAlign: "center",
  },
  filterContainer: {
    flexDirection: "row",
    padding: 16,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: colors.light,
    marginHorizontal: 4,
    alignItems: "center",
  },
  filterButtonActive: {
    backgroundColor: colors.primary,
  },
  filterText: {
    color: colors.muted,
    fontWeight: "500",
  },
  filterTextActive: {
    color: colors.white,
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  rideCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  rideHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  dateTimeContainer: {
    flex: 1,
  },
  dateText: {
    fontSize: 14,
    fontWeight: "500",
    color: colors.text,
  },
  timeText: {
    fontSize: 12,
    color: colors.muted,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusCompleted: {
    backgroundColor: colors.success + "20",
  },
  statusCancelled: {
    backgroundColor: colors.error + "20",
  },
  statusText: {
    fontSize: 12,
    fontWeight: "500",
    color: colors.text
  },
  statusCompletedText: {
    color: colors.success,
  },
  statusCancelledText: {
    color: colors.error,
  },
  passengerInfo: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  avatarPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  passengerDetails: {
    flex: 1,
  },
  passengerName: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 4,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  ratingText: {
    fontSize: 14,
    color: colors.muted,
    marginLeft: 4,
  },
  routeContainer: {
    flexDirection: "row",
    marginBottom: 16,
  },
  locationMarker: {
    alignItems: "center",
    marginRight: 12,
  },
  marker: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  pickupMarker: {
    backgroundColor: colors.success,
  },
  destinationMarker: {
    backgroundColor: colors.error,
  },
  dotLine: {
    width: 2,
    height: 20,
    backgroundColor: colors.border,
    marginVertical: 2,
  },
  locationTexts: {
    flex: 1,
  },
  location: {
    fontSize: 14,
    color: colors.text,
    marginBottom: 8,
  },
  fareContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  fareLabel: {
    fontSize: 14,
    color: colors.muted,
  },
  fareAmount: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.primary,
  },
  detailsButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 8,
  },
  detailsButtonText: {
    color: colors.primary,
    fontWeight: "500",
    marginRight: 4,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.muted,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    color: colors.muted,
    textAlign: "center",
  },
  filterScrollContent: {
    paddingHorizontal: 10,
    flexDirection: "row",
    alignItems: "center",
  },
});

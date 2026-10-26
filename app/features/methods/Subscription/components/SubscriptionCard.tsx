import { colors } from "@/theme/colors";
import React from "react";
import {
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SubscriptionPlan } from "../types/types.subscription";

const { width } = Dimensions.get("window");
const isSmallScreen = width < 375;

type Props = {
  plan: SubscriptionPlan;
  isSelected: boolean;
  onSelect: (plan: SubscriptionPlan) => void;
};

const SubscriptionCard = ({ plan, isSelected, onSelect }: Props) => {
  const cardStyle = [
    styles.card,
    isSelected && styles.cardSelected,
    plan.popular && styles.popularCard,
  ];

  return (
    <TouchableOpacity style={cardStyle} onPress={() => onSelect(plan)}>
      {plan.popular && (
        <View style={styles.popularBadge}>
          <Text style={styles.popularText}>MÁS POPULAR</Text>
        </View>
      )}

      <View style={styles.cardHeader}>
        <Text style={styles.planName}>{plan.name}</Text>
        <View style={styles.priceContainer}>
          <Text style={styles.price}>S/ {plan.price}</Text>
          <Text style={styles.duration}>por mes</Text>
        </View>
      </View>

      <View style={styles.cardBody}>
        <View style={styles.feature}>
          <Text style={styles.featureIcon}>🚗</Text>
          <Text style={styles.featureText}>
            {plan.tripsAllowed} viajes mensuales
          </Text>
        </View>
        <View style={styles.feature}>
          <Text style={styles.featureIcon}>💺</Text>
          <Text style={styles.featureText}>
            {plan.tripsAllowed} asientos totales
          </Text>
        </View>
        <View style={styles.feature}>
          <Text style={styles.featureIcon}>🚙</Text>
          <Text style={styles.featureText}>
            Válido para autos y vehículos mayores
          </Text>
        </View>
        <View style={styles.feature}>
          <Text style={styles.featureIcon}>📋</Text>
          <Text style={styles.featureText}>Acceso a contratos de carrera</Text>
        </View>
      </View>

      <View style={styles.cardFooter}>
        <Text style={styles.description}>{plan.description}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.cardBackground,
    borderRadius: 16,
    padding: isSmallScreen ? 16 : 20,
    borderWidth: 2,
    borderColor: colors.border,
    position: "relative",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  cardSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.lightPurple,
    shadowColor: colors.primary,
    shadowOpacity: 0.2,
    elevation: 5,
  },
  popularCard: {
    borderColor: colors.info,
  },
  popularBadge: {
    position: "absolute",
    top: -10,
    right: 20,
    backgroundColor: colors.info,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  popularText: {
    color: colors.white,
    fontSize: 10,
    fontWeight: "bold",
  },
  cardHeader: {
    alignItems: "center",
    marginBottom: 16,
  },
  planName: {
    fontSize: isSmallScreen ? 18 : 20,
    fontWeight: "bold",
    color: colors.text,
    marginBottom: 8,
  },
  priceContainer: {
    alignItems: "center",
  },
  price: {
    fontSize: isSmallScreen ? 24 : 28,
    fontWeight: "bold",
    color: colors.primary,
  },
  duration: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 2,
  },
  cardBody: {
    marginBottom: 16,
  },
  feature: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  featureIcon: {
    fontSize: 16,
    marginRight: 12,
    width: 24,
  },
  featureText: {
    fontSize: isSmallScreen ? 13 : 14,
    color: colors.text,
    flex: 1,
  },
  cardFooter: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 12,
  },
  description: {
    fontSize: 12,
    color: colors.muted,
    fontStyle: "italic",
    textAlign: "center",
  },
});

export default SubscriptionCard;

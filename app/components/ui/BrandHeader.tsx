// GLOBALCID_BRAND_HEADERS_V6
// Identidad visual compartida: mismo degradado, radios, decoraciones y navegación.
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { type ReactNode } from "react";
import { StyleSheet, Text, TouchableOpacity, View, type StyleProp, type ViewStyle } from "react-native";

export const BRAND = {
  gradient: ["#6022A8", "#8136C6"] as const,
  primary: "#7129B8",
  canvas: "#F7F5FA",
  bottomRadius: 28,
  heroHeight: 245,
};

type BrandHeroProps = {
  children: ReactNode;
  variant?: "home" | "overlap";
  style?: StyleProp<ViewStyle>;
};

function Decorations() {
  return (
    <>
      <View pointerEvents="none" style={styles.decorationTop} />
      <View pointerEvents="none" style={styles.decorationBottom} />
    </>
  );
}

/**
 * home: el fondo envuelve la bienvenida y el score.
 * overlap: fondo de la misma familia, fijo en 245dp, con la tarjeta superpuesta.
 * Los hijos deciden el contenido; no se duplican colores, curvas ni decoración.
 */
export function BrandHero({ children, variant = "home", style }: BrandHeroProps) {
  if (variant === "home") {
    return (
      <LinearGradient
        colors={BRAND.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.homeHero, style]}
      >
        <Decorations />
        {children}
      </LinearGradient>
    );
  }
  return (
    <View style={[styles.overlapHero, style]}>
      <LinearGradient
        pointerEvents="none"
        colors={BRAND.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.overlapBackground}
      >
        <Decorations />
      </LinearGradient>
      {children}
    </View>
  );
}

type BrandCompactHeaderProps = {
  title: string;
  subtitle?: string;
  showBackButton?: boolean;
  onBackPress?: () => void;
};

/** Header de páginas funcionales: no resta espacio a filtros ni listas. */
export function BrandCompactHeader({
  title, subtitle, showBackButton = true, onBackPress,
}: BrandCompactHeaderProps) {
  return (
    <LinearGradient
      colors={BRAND.gradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.compact}
    >
      <Decorations />
      {showBackButton && (
        <TouchableOpacity
          style={styles.backButton}
          onPress={onBackPress ?? (() => router.back())}
          accessibilityRole="button"
          accessibilityLabel="Volver"
          hitSlop={8}
        >
          <Ionicons name="arrow-back" size={21} color="#FFFFFF" />
        </TouchableOpacity>
      )}
      <View style={styles.textBlock}>
        <Text style={styles.compactTitle} accessibilityRole="header" numberOfLines={2}>
          {title}
        </Text>
        {!!subtitle && <Text style={styles.compactSubtitle} numberOfLines={2}>{subtitle}</Text>}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  homeHero: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 28,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: "hidden",
  },
  overlapHero: {
    paddingTop: 18,
    paddingBottom: 10,
  },
  overlapBackground: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: BRAND.heroHeight,
    borderBottomLeftRadius: BRAND.bottomRadius,
    borderBottomRightRadius: BRAND.bottomRadius,
    overflow: "hidden",
  },
  compact: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 62,
    paddingHorizontal: 16,
    paddingVertical: 9,
    gap: 12,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    overflow: "hidden",
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(25,9,45,0.28)",
  },
  textBlock: { flex: 1, minWidth: 0 },
  compactTitle: { fontSize: 18, lineHeight: 24, fontWeight: "700", color: "#FFFFFF" },
  compactSubtitle: { marginTop: 2, fontSize: 12, color: "#EFE5FA" },
  decorationTop: {
    width: 230,
    height: 230,
    borderRadius: 115,
    backgroundColor: "rgba(255,255,255,0.035)",
    position: "absolute",
    right: -112,
    top: 35,
  },
  decorationBottom: {
    width: 170,
    height: 170,
    borderRadius: 85,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.09)",
    position: "absolute",
    right: -45,
    bottom: -105,
  },
});

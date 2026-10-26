import Header from "@/components/Header";
import { colors } from "@/theme/colors";
import * as WebBrowser from "expo-web-browser";
import {
  AlertCircle,
  ArrowRight,
  Coins,
  Flame,
  Package,
  Sparkles,
  Tag
} from "lucide-react-native";
import React, { useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import PurchaseSummary from "../components/PurchaseSummary";
import PackagesPayments from "../components/packages/Packages.payments";
import { useCreditPackages } from "../hook/useCreditPackages";
import { usePaymentPreference } from "../hook/usePaymentPackages";
import { styles } from "../styles/styles.payments";

const PaymentMethodsScreen = () => {
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"ofertas" | "normales">("normales");

  const hasOffer = activeTab === "ofertas";
  const {
    data: creditPackages,
    isLoading: loadingCredit,
    error: errorCredit,
  } = useCreditPackages({ hasOffer });

  const {
    mutateAsync,
    isPending: prefLoading,
    error: prefError,
  } = usePaymentPreference();
  const selectedPkg =
    creditPackages?.find((pkg) => pkg.id === selectedPackage) || null;

  const handlePayment = async () => {
    if (!selectedPkg) return;

    try {
      const res = await mutateAsync({
        id: selectedPkg.id,
        quantity: 1,
      });

      if (!res?.checkoutUrl) {
        alert("No se pudo obtener el enlace de pago.");
        return;
      }

      await WebBrowser.openBrowserAsync(res.checkoutUrl);
    } catch {
      alert("Error al iniciar el pago");
    }
  };

  if (loadingCredit) {
    return (
      <View
        style={[
          styles.container,
          { flex: 1, justifyContent: "center", backgroundColor: colors.background },
        ]}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (errorCredit || !creditPackages) {
    return (
      <View
        style={[
          styles.container,
          { flex: 1, justifyContent: "center", backgroundColor: colors.background },
        ]}
      >
        <Text style={{ textAlign: "center", color: colors.error, fontSize: 16 }}>
          Error al cargar los paquetes
        </Text>
      </View>
    );
  }

  return (
    <>
      <StatusBar
        backgroundColor={colors.primary}
        barStyle="light-content"
      />

      <Header
        title="Compra de Créditos"
        subtitle="Recarga tu monedero virtual"
      />

      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Tabs Mejorados */}
        <View style={styles.tabsContainer}>
          <TouchableOpacity
            style={[
              styles.tabButton,
              activeTab === "normales" && styles.tabButtonActive,
            ]}
            onPress={() => setActiveTab("normales")}
            activeOpacity={0.7}
          >
            <View style={styles.tabContent}>
              <Package
                size={18}
                color={activeTab === "normales" ? colors.primary : colors.muted}
                style={styles.tabIcon}
              />
              <Text
                style={[
                  styles.tabText,
                  activeTab === "normales" && styles.tabTextActive,
                ]}
              >
                Paquetes Regulares
              </Text>
              {activeTab === "normales" && <View style={styles.tabIndicator} />}
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.tabButton,
              activeTab === "ofertas" && styles.tabButtonActive,
            ]}
            onPress={() => setActiveTab("ofertas")}
            activeOpacity={0.7}
          >
            <View style={styles.tabContent}>
              <View style={styles.offerBadgeContainer}>
                <Tag
                  size={18}
                  color={activeTab === "ofertas" ? colors.primary : colors.muted}
                  style={styles.tabIcon}
                />
                <Text
                  style={[
                    styles.tabText,
                    activeTab === "ofertas" && styles.tabTextActive,
                  ]}
                >
                  Ofertas Especiales
                </Text>
                <View style={styles.offerBadge}>
                  <Flame size={10} color={colors.white} />
                </View>
              </View>
              {activeTab === "ofertas" && <View style={styles.tabIndicator} />}
            </View>
          </TouchableOpacity>
        </View>

        {/* Mensaje informativo */}
        <View style={styles.tabInfoContainer}>
          {activeTab === "normales" ? (
            <Package size={18} color={colors.primary} style={styles.infoIcon} />
          ) : (
            <Sparkles size={18} color={colors.warning} style={styles.infoIcon} />
          )}
          <Text style={styles.tabInfoText}>
            {activeTab === "normales"
              ? "Elige el paquete que mejor se adapte a tus necesidades"
              : "¡Aprovecha descuentos exclusivos por tiempo limitado!"}
          </Text>
        </View>

        {/* Paquetes */}
        <PackagesPayments
          creditPackages={creditPackages}
          selectedPackage={selectedPackage}
          setSelectedPackage={setSelectedPackage}
        />

        {selectedPkg && <PurchaseSummary selectedPkg={selectedPkg} />}

        {selectedPkg && (
          <TouchableOpacity
            style={[
              styles.confirmButton,
              prefLoading && styles.confirmButtonDisabled,
            ]}
            disabled={prefLoading}
            onPress={handlePayment}
            activeOpacity={0.9}
          >
            {prefLoading ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <View style={styles.confirmButtonContent}>
                <View style={styles.buttonIconContainer}>
                  <Coins size={22} color={colors.white} />
                </View>
                <View style={styles.buttonTextContainer}>
                  <Text style={styles.confirmButtonText}>
                    Comprar Ahora
                  </Text>
                  <Text style={styles.confirmButtonSubtext}>
                    {selectedPkg.finalCredits} créditos • S/{" "}
                    {selectedPkg.finalPrice.toFixed(2)}
                  </Text>
                </View>
                <ArrowRight size={20} color={colors.white} />
              </View>
            )}
          </TouchableOpacity>
        )}
        {prefError && (
          <View style={styles.errorContainer}>
            <AlertCircle size={24} color={colors.error} />
            <View style={styles.errorTextContainer}>
              <Text style={styles.errorTitle}>Error en el pago</Text>
              <Text style={styles.errorText}>
                {prefError.message || "Inténtalo de nuevo más tarde"}
              </Text>
            </View>
          </View>
        )}
      </ScrollView>
    </>
  );
};

export default PaymentMethodsScreen;
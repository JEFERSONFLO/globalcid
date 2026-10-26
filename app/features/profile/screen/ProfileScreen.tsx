// GLOBALCID_PROFILE_V6_4_COMPACT — identidad integrada en el hero del Home.
import { BrandHero, BRAND } from "@/components/ui/BrandHeader";
import React from "react";
import { ScrollView, StatusBar, StyleSheet, Text, View } from "react-native";

import Account from "../components/account/account";
import Config from "../components/config/config";
import Support from "../components/support/support";
import InfoUser from "../components/user/infoUser";

export default function ProfileScreen() {
  return (
    <>
      <StatusBar backgroundColor={BRAND.gradient[0]} barStyle="light-content" translucent={false} />
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Exactamente el hero compartido del Home: degradado, curvas y decoraciones. */}
        <BrandHero variant="home" style={styles.hero}>
          <Text style={styles.title} accessibilityRole="header">Mi perfil</Text>
          <View style={styles.identity}>
            <InfoUser />
          </View>
        </BrandHero>

        <View style={styles.sections}>
          <Config />
          <Support />
          <Account />
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BRAND.canvas },
  content: { flexGrow: 1, paddingBottom: 32 },
  // El alto sigue el contenido: sin espacio muerto debajo de los datos del usuario.
  hero: { paddingTop: 16, paddingBottom: 18 },
  title: {
    color: "#FFFFFF",
    fontSize: 25,
    lineHeight: 31,
    fontWeight: "700",
  },
  identity: { marginTop: 10 },
  sections: { paddingHorizontal: 16, paddingTop: 18, gap: 20 },
});

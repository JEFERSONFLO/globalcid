import { useState } from "react";
import { RefreshControl, ScrollView, StatusBar, View } from "react-native";
import { colors } from "@/theme/colors";
import HomeContent from "../components/HomeContent";
import { useHomeRefresh } from "../hooks/useHomeRefresh";
import { styles } from "../styles/homeStyles";

export default function HomeScreen() {
  const [activeTab, setActiveTab] = useState<"reservar" | "programar">("reservar");
  const { refreshing, refreshHome } = useHomeRefresh();

  return (
    <>
      <StatusBar backgroundColor="#6022A8" barStyle="light-content" translucent={false} />
      <View style={styles.wrapperbg}>
        <ScrollView
          style={styles.wrapper}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={refreshHome}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
          showsVerticalScrollIndicator={false}
        >
          <HomeContent activeTab={activeTab} setActiveTab={setActiveTab} />
        </ScrollView>
      </View>
    </>
  );
}

import { Text, TouchableOpacity, View } from "react-native";
import { styles } from "../styles/homeStyles";
import HomeHeader from "./header/HomeHeader";
import QuickReservations from "./tabs/QuickReservations";
import ScheduleTrip from "./tabs/ScheduledTrips";

type HomeTab = "reservar" | "programar";

interface HomeContentProps {
  activeTab: HomeTab;
  setActiveTab: (tab: HomeTab) => void;
}

export default function HomeContent({ activeTab, setActiveTab }: HomeContentProps) {
  return (
    <>
      <HomeHeader />
      <View style={styles.mainArea}>
        {/* Se conservan los dos tabs y su comportamiento original. */}
        <View style={styles.options}>
          <View style={styles.optionsContainer}>
            <TouchableOpacity
              accessibilityRole="tab"
              accessibilityState={{ selected: activeTab === "reservar" }}
              style={[styles.option, activeTab === "reservar" && styles.optionActive]}
              onPress={() => setActiveTab("reservar")}
              activeOpacity={0.8}
            >
              <Text style={[styles.optionText, activeTab === "reservar" && styles.optionTextActive]}>
                Reservas rápidas
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              accessibilityRole="tab"
              accessibilityState={{ selected: activeTab === "programar" }}
              style={[styles.option, activeTab === "programar" && styles.optionActive]}
              onPress={() => setActiveTab("programar")}
              activeOpacity={0.8}
            >
              <Text style={[styles.optionText, activeTab === "programar" && styles.optionTextActive]}>
                Programar viaje
              </Text>
            </TouchableOpacity>
          </View>
        </View>
        {activeTab === "reservar" ? <QuickReservations /> : <ScheduleTrip />}
      </View>
    </>
  );
}

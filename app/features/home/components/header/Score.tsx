import { useScore } from "@/features/user/hooks/score/useScore";
import { getDisplayedScore } from "@/features/user/score/getDisplayedScore";
import { colors } from "@/theme/colors";
import { StyleSheet, Text, View } from "react-native";

export default function Score() {
  const { score, loading, errorMessage } = useScore();
  const unavailable = (loading && score === null) || !!errorMessage;
  const displayScore = unavailable ? "—" : getDisplayedScore(score);

  return (
    <View style={styles.container} accessibilityLabel={`Score: ${unavailable ? "no disponible" : displayScore}`}>
      <Text style={styles.value} numberOfLines={1} adjustsFontSizeToFit>
        {displayScore}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { minWidth: 40, maxWidth: 112, alignItems: "flex-end" },
  value: { color: colors.primary, fontSize: 30, fontWeight: "800" },
});

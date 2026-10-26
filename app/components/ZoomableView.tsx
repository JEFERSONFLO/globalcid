import React from "react";
import { StyleSheet, ViewStyle } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";

interface ZoomableViewProps {
  children: React.ReactNode;
  minScale?: number;
  maxScale?: number;
  containerStyle?: ViewStyle;
}

const clamp = (value: number, min: number, max: number) => {
  "worklet";
  return Math.max(min, Math.min(value, max));
};

export const ZoomableView = ({
  children,
  minScale = 1,
  maxScale = 3,
  containerStyle,
}: ZoomableViewProps) => {
  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);

  const pinch = Gesture.Pinch()
    .onUpdate((e) => {
      scale.value = clamp(savedScale.value * e.scale, minScale, maxScale);
    })
    .onEnd(() => {
      savedScale.value = scale.value;
    });

  const doubleTap = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd(() => {
      if (scale.value > minScale) {
        scale.value = minScale;
        savedScale.value = minScale;
      } else {
        const next = Math.min(2, maxScale);
        scale.value = next;
        savedScale.value = next;
      }
    });

  const gesture = Gesture.Exclusive(doubleTap, pinch);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={[styles.container, containerStyle, animatedStyle]}>
        {children}
      </Animated.View>
    </GestureDetector>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
});

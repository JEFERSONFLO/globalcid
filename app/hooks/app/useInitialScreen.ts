// useInitialScreen.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

export const shouldShowInitialScreen = async () => {
  const shown = await AsyncStorage.getItem('initialScreenShown');
  return !shown;
};

export const markInitialScreenShown = async () => {
  await AsyncStorage.setItem('initialScreenShown', 'true');
};

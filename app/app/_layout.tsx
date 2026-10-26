import CustomAlert from "@/components/CustomAlert";
import { ProvidersResetBoundary } from "@/context/context/useProvidersReset";
import { DriverModeProvider } from "@/context/DriverModeContext";
import { NotificationProviderMessage } from "@/context/NotificationProvider";
import { SessionProvider, useSession } from "@/context/SessionProvider";
import { ChatSocketProvider } from "@/context/sockets/ChatSocketProvider";
import { WalletProvider } from "@/context/WalletContext";
import {
  useWalletValidation,
  WalletValidationProvider,
} from "@/context/WalletValidationContext";
import { SocketProvider } from "@/context/WebSocketContext";
import { CurrentTripProvider } from "@/features/mod/dashboard/hooks/useCurrentTrip";
import { UserMeProvider } from "@/features/user/hooks/useUserMe";
import { useAppInitialization } from "@/hooks/root/useAppInitialization";
import { initFirebase } from "@/lib/firebase/init";
import "@/lib/firebase/notifee/background";
import { initNotifee } from "@/lib/firebase/notifee/notifee";
import { useFirebaseNotifications } from "@/lib/firebase/useFirebaseNotifications";
import "@react-native-firebase/app";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { router, Stack } from "expo-router";
import "intl";
import "intl/locale-data/jsonp/en";
import React, { useEffect } from "react";
import { StatusBar } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";

const queryClient = new QueryClient();

initFirebase();

function NotificationsWrapper({ children }: { children: React.ReactNode }) {
  useFirebaseNotifications();
  return <>{children}</>;
}

function WalletAlert() {
  const { showAlert, alertMessage, alertType, setShowAlert } =
    useWalletValidation();

  return (
    <CustomAlert
      visible={showAlert}
      title={alertType === "error" ? "Sin saldo disponible" : "Información"}
      message={alertMessage || "Para continuar, necesitas recargar tu wallet."}
      buttons={[
        alertType === "error"
          ? {
              text: "Recargar",
              onPress: () => {
                router.push("/paymentmethodsScreen");
                setShowAlert(false);
              },
              mode: "default",
            }
          : {
              text: "Aceptar",
              onPress: () => setShowAlert(false),
              mode: "default",
            },
      ]}
    />
  );
}

function AppNavigator() {
  return (
    <>
      <StatusBar hidden />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="UpdateScreen" />
        <Stack.Screen name="passenger/panel/ride/ActiveRide" />
        <Stack.Screen name="passenger/conversation/Conversation" />
        <Stack.Screen name="mod/chat/messages/Messages" />
        <Stack.Screen name="mod/config/payments/Payments" />
        <Stack.Screen name="Shedule/reservation/ReservationDetails" />
        <Stack.Screen name="sucess" />
        <Stack.Screen name="Shedule/driver/Success" />
        <Stack.Screen name="Delete/DeleteAccountConfirm" />
        <Stack.Screen name="initialscreen" />
        <Stack.Screen name="index" />
        <Stack.Screen name="login" />
        <Stack.Screen name="+not-found" />
      </Stack>
      <Toast />
    </>
  );
}

function AuthenticatedProviders({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DriverModeProvider>
      <WalletProvider>
        <WalletValidationProvider>
          <NotificationProviderMessage>
            <NotificationsWrapper>
              <CurrentTripProvider>
                <SocketProvider>
                  <ChatSocketProvider>
                    <UserMeProvider>
                      {children}
                      <WalletAlert />
                    </UserMeProvider>
                  </ChatSocketProvider>
                </SocketProvider>
              </CurrentTripProvider>
            </NotificationsWrapper>
          </NotificationProviderMessage>
        </WalletValidationProvider>
      </WalletProvider>
    </DriverModeProvider>
  );
}

function SessionAwareApp() {
  const { sessionValid } = useSession();

  if (!sessionValid) return <AppNavigator />;

  return (
    <AuthenticatedProviders>
      <AppNavigator />
    </AuthenticatedProviders>
  );
}

export default function RootLayout() {
  useEffect(() => {
    initNotifee();
  }, []);

  const { fontsLoaded } = useAppInitialization();

  if (!fontsLoaded) return null;

  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <ProvidersResetBoundary>
          <QueryClientProvider client={queryClient}>
            <SessionProvider>
              <SessionAwareApp />
            </SessionProvider>
          </QueryClientProvider>
        </ProvidersResetBoundary>
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}

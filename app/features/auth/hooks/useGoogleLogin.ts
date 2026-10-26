import * as AuthSession from "expo-auth-session";
import * as Google from "expo-auth-session/providers/google";
import * as WebBrowser from "expo-web-browser";

WebBrowser.maybeCompleteAuthSession();

const CLIENT_ID = process.env.EXPO_PUBLIC_CLIENT_ID || "";

export const useGoogleIdToken = () => {
  const redirectUri = AuthSession.makeRedirectUri({
    native: "com.fflorescuba.appreservas:/",
  });

  const [request, response, promptAsync] = Google.useAuthRequest({
    androidClientId: CLIENT_ID,
    redirectUri, // 👈 muy importante
  });

  const idToken =
    response?.type === "success" &&
    typeof response.params.id_token === "string"
      ? response.params.id_token
      : null;
  const error =
    response?.type === "error"
      ? "Error en el inicio de sesión"
      : response?.type === "success" && !idToken
        ? "No se obtuvo id_token"
        : null;

  return {
    idToken,
    error,
    request,
    promptAsync,
  };
};

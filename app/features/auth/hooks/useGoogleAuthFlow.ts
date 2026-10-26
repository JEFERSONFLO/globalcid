import { useEffect, useRef } from "react";
import { useGoogleIdToken } from "./useGoogleLogin";
import { useGoogleLoginToken } from "./useGoogleLoginToken";
import { getProcessableGoogleToken } from "../utils/googleTokenGate";

export function useGoogleAuthFlow() {
  const { idToken, error, request, promptAsync } = useGoogleIdToken();
  const { handleGoogleLogin, loading, errorMessage } = useGoogleLoginToken();
  const lastProcessedToken = useRef<string | null>(null);

  useEffect(() => {
    const processableToken = getProcessableGoogleToken(
      idToken,
      lastProcessedToken.current,
    );
    if (processableToken) {
      lastProcessedToken.current = processableToken;
      void handleGoogleLogin({ idToken: processableToken });
    }
  }, [handleGoogleLogin, idToken]);

  return {
    loading,
    error: error || errorMessage,
    promptAsync, // para disparar el login de Google
    request,
  };
}

import React, {
  createContext,
  ReactNode,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface DriverModeContextProps {
  isDriverMode: boolean;
  setIsDriverMode: (value: boolean) => void;
}

const DriverModeContext = createContext<DriverModeContextProps | undefined>(
  undefined
);

interface DriverModeProviderProps {
  children: ReactNode;
}

export const DriverModeProvider: React.FC<DriverModeProviderProps> = ({
  children,
}) => {
  const [isDriverMode, setIsDriverModeState] = useState(false);
  const modeSetManually = useRef(false);

  // Cargar el modo conductor al iniciar la app
  useEffect(() => {
    const loadMode = async () => {
      const value = await AsyncStorage.getItem("isDriverMode");
      if (!modeSetManually.current && value === "true") setIsDriverModeState(true);
    };
    loadMode();
  }, []);

  // Función que cambia el estado y lo guarda
  const setIsDriverMode = useCallback(async (value: boolean) => {
    modeSetManually.current = true;
    setIsDriverModeState(value);
    await AsyncStorage.setItem("isDriverMode", value ? "true" : "false");
  }, []);

  return (
    <DriverModeContext.Provider value={{ isDriverMode, setIsDriverMode }}>
      {children}
    </DriverModeContext.Provider>
  );
};

export const useDriverMode = (): DriverModeContextProps => {
  const context = useContext(DriverModeContext);
  if (!context)
    throw new Error("useDriverMode must be used within a DriverModeProvider");
  return context;
};

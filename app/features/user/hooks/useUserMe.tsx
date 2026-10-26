import { Me } from "@/features/user/service/UserService";
import { UserMeResponse } from "@/features/user/types/user.dto";
import {
  createUserTable,
  deleteUser,
  getUser,
  saveUser,
} from "@/services/sqlite/sqliteService";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

// 🔁 Estado compartido entre instancias (igual que en tu hook original)
let globalUserData: UserMeResponse | null = null;
let listeners: ((data: UserMeResponse | null) => void)[] = [];

interface UserMeContextType {
  data: UserMeResponse | null;
  loading: boolean;
  error: Error | null;
  source: "sqlite" | "api" | null;
  refetch: () => Promise<void>;
  clearUser: () => Promise<void>;
}

const UserMeContext = createContext<UserMeContextType | undefined>(undefined);

export const UserMeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [data, setData] = useState<UserMeResponse | null>(globalUserData);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);
  const [source, setSource] = useState<"sqlite" | "api" | null>(null);

  // 🔄 Carga completa del usuario (siempre se ejecutará al montar)
  const loadUser = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      await createUserTable();

      // 1️⃣ Leer desde SQLite
      const cachedUser = await getUser();
      if (cachedUser) {
        globalUserData = cachedUser;
        setData(cachedUser);
        setSource("sqlite");
        listeners.forEach((cb) => cb(cachedUser));
      }

      // 2️⃣ Refrescar desde API
      const response = await Me();
      globalUserData = response;
      setData(response);
      setSource("api");
      await saveUser(response);
      listeners.forEach((cb) => cb(response));
    } catch (err: any) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  // 🧹 Limpieza total (logout)
  const clearUser = useCallback(async () => {
    try {
      globalUserData = null;
      setData(null);
      setSource(null);
      listeners.forEach((cb) => cb(null));
      if (deleteUser) await deleteUser();
    } catch (err) {
      console.error("Error limpiando usuario:", err);
    }
  }, []);

  // 🚀 Ejecutar SIEMPRE al montar el provider
  useEffect(() => {
    loadUser(); // 👉 se ejecuta siempre, haya o no globalUserData

    const listener = (newData: UserMeResponse | null) => {
      setData(newData);
    };

    listeners.push(listener);
    return () => {
      listeners = listeners.filter((cb) => cb !== listener);
    };
  }, [loadUser]);

  return (
    <UserMeContext.Provider
      value={{
        data,
        loading,
        error,
        source,
        refetch: loadUser,
        clearUser,
      }}
    >
      {children}
    </UserMeContext.Provider>
  );
};

// ✅ Hook para acceder fácilmente al contexto
export const useUserMe = () => {
  const context = useContext(UserMeContext);
  if (!context) {
    throw new Error("useUserMe must be used within a UserMeProvider");
  }
  return context;
};

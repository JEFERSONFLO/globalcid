// hooks/useTheme.ts
import { useState, useMemo, useEffect } from "react";
import { createTheme } from "@mui/material/styles";

export const useTheme = () => {
  const [mode, setMode] = useState<"light" | "dark">(() => {
    if (typeof window !== "undefined") {
      // Primero revisar si hay valor en localStorage
      const storedMode = localStorage.getItem("themeMode") as "light" | "dark" | null;
      if (storedMode) return storedMode;

      // Si no hay, usar la preferencia del sistema
      return window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
    }
    return "light";
  });

  const toggleTheme = () => {
    setMode((prevMode) => {
      const nextMode = prevMode === "light" ? "dark" : "light";
      localStorage.setItem("themeMode", nextMode); // Guardar en localStorage
      return nextMode;
    });
  };

  useEffect(() => {
    if (typeof window === "undefined") return;

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = (e: MediaQueryListEvent) => {
      const newMode = e.matches ? "dark" : "light";
      setMode(newMode);
      localStorage.setItem("themeMode", newMode); // Actualizar si cambia la preferencia del sistema
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode,
          ...(mode === "dark"
            ? {
              primary: { main: "#1e90ff", light: "#63b3ff", dark: "#0066cc" }, // azul intenso y oscuro
              secondary: {
                main: "#f85149",
                light: "#ff7b72",
                dark: "#d73a49",
              },
              background: { default: "#0d1117", paper: "#161b22" },
              text: {
                primary: "#c9d1d9",
                secondary: "#8b949e",
                disabled: "#6e7681",
              },
              info: { main: "#1e90ff" }, // mismo azul que primary
              success: { main: "#3fb950" },
              warning: { main: "#d29922" },
              error: { main: "#f85149" },
            }
            : {
              // Tema light mejorado - Colores suaves y cálidos
              primary: {
                main: "#1976d2",
                light: "#42a5f5",
                dark: "#1565c0"
              },
              secondary: {
                main: "#dc004e",
                light: "#ff5c8d",
                dark: "#9a0036"
              },
              background: {
                default: "#fafafa",    // blanco muy suave
                paper: "#f5f5f5"       // gris muy claro y cálido
              },
              text: {
                primary: "#1a1a1a",     // negro suave, no puro
                secondary: "#666666",   // gris medio
                disabled: "#999999",    // gris más claro
              },
              info: {
                main: "#2196f3",
                light: "#64b5f6",
                dark: "#1976d2"
              },
              success: {
                main: "#4caf50",
                light: "#81c784",
                dark: "#388e3c"
              },
              warning: {
                main: "#ff9800",
                light: "#ffb74d",
                dark: "#f57c00"
              },
              error: {
                main: "#f44336",
                light: "#ef5350",
                dark: "#d32f2f"
              },
            }),
        },
        components: {
          MuiCssBaseline: {
            styleOverrides: {
              body: {
                backgroundColor: mode === "light" ? "#fafafa" : "#0d1117",
                transition: "background-color 0.3s ease",
              },
            },
          },
        },
      }),
    [mode]
  );

  return { theme, toggleTheme, mode };
};
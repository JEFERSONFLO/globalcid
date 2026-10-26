import { useState, useMemo, useEffect } from "react";
import { createTheme } from "@mui/material/styles";

const THEME_KEY = "theme-mode";

export const useTheme = () => {
  const [mode, setMode] = useState<"light" | "dark">(() => {
    if (typeof window === "undefined") return "light";

    // Si ya existe una preferencia guardada
    const savedMode = localStorage.getItem(THEME_KEY) as
      | "light"
      | "dark"
      | null;

    if (savedMode) return savedMode;

    // Si no existe, usar la preferencia del sistema
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  });

  const toggleTheme = () => {
    setMode((prev) => {
      const newMode = prev === "light" ? "dark" : "light";
      localStorage.setItem(THEME_KEY, newMode);
      return newMode;
    });
  };

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

    const handleChange = (e: MediaQueryListEvent) => {
      // Solo cambiar automáticamente si el usuario no ha elegido un tema
      if (!localStorage.getItem(THEME_KEY)) {
        setMode(e.matches ? "dark" : "light");
      }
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
              primary: { main: "#0969da" },
              secondary: { main: "#cf222e" },
              background: { default: "#ffffff", paper: "#f6f8fa" },
              text: {
                primary: "#24292f",
                secondary: "#57606a",
                disabled: "#6e7681",
              },
            }),
        },
      }),
    [mode]
  );

  return { theme, toggleTheme, mode };
};

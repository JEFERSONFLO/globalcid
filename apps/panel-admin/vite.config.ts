import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    target: "esnext",
    chunkSizeWarningLimit: 2000,
    rollupOptions: {
      /*  external: (id) => id.startsWith("class-variance-authority"), */
      // O específicamente solo class-variance-authority:
      // external: ["class-variance-authority"],
      onwarn(warning, warn) {
        if (warning.code === "CIRCULAR_DEPENDENCY") return;
        warn(warning);
      },
    },
  },
  server: {
    host: "0.0.0.0",
    port: 5173,
    allowedHosts: [
      "admin.vynacode.dev", "paneladmin.vynacode.com"
    ],
    watch: {
      usePolling: true,
      interval: 100
    }
  }

});

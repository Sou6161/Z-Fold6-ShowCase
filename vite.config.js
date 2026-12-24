import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Keep small images out of the JavaScript so it downloads and starts sooner.
  build: { assetsInlineLimit: 0 },
  server: {
    host: true, // This exposes the server to your network
    port: 5173, // Default Vite port, change if needed
  },
});

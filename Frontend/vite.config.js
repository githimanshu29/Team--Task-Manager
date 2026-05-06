import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // All /api calls in dev are forwarded to the Express server
      // This means no CORS issue in development — both frontend and backend appear on same origin
      "/api": {
        target: "http://localhost:6000",
        changeOrigin: true,
      },
    },
  },
});

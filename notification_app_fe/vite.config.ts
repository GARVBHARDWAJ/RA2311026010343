import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "logging-middleware": path.resolve(
        __dirname,
        "../logging_middleware/src/index.ts"
      ),
    },
  },
  server: {
    port: 3000,
    proxy: {
      "/evaluation-service": {
        target: "http://20.207.122.201",
        changeOrigin: true,
        secure: false,
        configure: (proxy) => {
          proxy.on("error", (err) => {
            console.log("proxy error:", err.message);
          });
        },
      },
    },
  },
});
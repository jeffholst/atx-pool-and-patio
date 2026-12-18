import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  build: {
    // Keep Vite 5's browser support (its former 'modules' target). Vite 7's default,
    // 'baseline-widely-available', would drop Safari 14-15 (older iPhones) and
    // Chrome/Edge < 107.
    target: ["es2020", "edge88", "firefox78", "chrome87", "safari14"],
  },
  plugins: [
    react()
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));

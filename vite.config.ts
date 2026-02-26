import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    // Proxy to handle CORS during development if needed
    // Uncomment and update the target URL if you're having CORS issues
    // proxy: {
    //   '/weaviate-api': {
    //     target: 'http://172.188.121.127:8080',
    //     changeOrigin: true,
    //     rewrite: (path) => path.replace(/^\/weaviate-api/, '/v1'),
    //   },
    // },
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));

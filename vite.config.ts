import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { ssgPlugin } from "./src/plugins/ssgPlugin";

export default defineConfig({
  plugins: [
    react(),
    ssgPlugin(),
  ],
  assetsInclude: ["**/*.md"],
  build: {
    outDir: "dist",
  },
  server: {
    fs: {
      strict: false,
    },
  },
});

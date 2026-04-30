import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { ssgPlugin } from "./src/plugins/ssgPlugin";

export default defineConfig({
  plugins: [
    react(),
    ssgPlugin({
      siteUrl: "https://yoursite.com",
      siteTitle: "devlog",
      siteDescription: "Writing about code, craft & things I'm learning.",
    }),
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
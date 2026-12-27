import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import seo from "./seo/plugin.js";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), seo()],
  // One small stylesheet, so styles always apply in the same order
  build: { cssCodeSplit: false },
});

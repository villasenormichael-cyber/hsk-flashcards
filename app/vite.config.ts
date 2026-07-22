import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// vocab.json lives one level above the app root (../data/vocab.json),
// so allow the repo root in the dev server's fs sandbox.
export default defineConfig(({ command }) => ({
  // Served from https://<user>.github.io/hsk-flashcards/ in production,
  // but from the root in local dev.
  base: command === "build" ? "/mini-mark-companion/" : "/",
  plugins: [react(), tailwindcss()],
  server: {
    fs: { allow: [".."] },
  },
}));

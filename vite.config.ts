import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import fs from "fs";
import path from "path";
import type { Plugin } from "vite";
import { componentTagger } from "lovable-tagger";

/**
 * Copie la page de l'application en 404.html (non indexée) : Vercel la sert
 * avec un vrai code 404 pour toute URL hors des routes déclarées dans
 * vercel.json, et l'application y affiche sa page NotFound.
 */
const notFoundPage = (): Plugin => ({
  name: "eyespilot-404",
  apply: "build",
  writeBundle({ dir }) {
    const out = dir ?? "dist";
    const html = fs.readFileSync(path.join(out, "index.html"), "utf-8");
    const page = html.replace(/(<meta charset[^>]*>)/i, '$1\n    <meta name="robots" content="noindex" />');
    fs.writeFileSync(path.join(out, "404.html"), page);
  },
});

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [react(), notFoundPage(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime"],
  },
}));

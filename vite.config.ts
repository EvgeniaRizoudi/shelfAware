import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
    // a phone only opens its camera on https, and reaches the API through this server
    server:
        mode === "phone" && existsSync(".cert/key.pem")
            ? {
                  https: {
                      key: readFileSync(".cert/key.pem"),
                      cert: readFileSync(".cert/cert.pem"),
                  },
                  proxy: { "/api": "http://localhost:8000" },
              }
            : undefined,
    plugins: [react(), tailwindcss()],
    resolve: {
        alias: {
            "@": fileURLToPath(new URL("./src", import.meta.url)),
        },
    },
}));

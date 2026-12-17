import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";

const LIVE_API = "https://shatably-api-bice.vercel.app";

// The API sets cookies for its own domain; rewrite them so they work on localhost.
const toLocalCookie = (cookie) =>
  cookie
    .replace(/;\s*(Secure|Partitioned)/gi, "")
    .replace(/;\s*(Domain|SameSite)=[^;]+/gi, "") + "; SameSite=Lax";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const proxy = {
    "/api": {
      // Set API_PROXY_TARGET=http://localhost:3000 to develop against a local backend
      target: [env.API_PROXY_TARGET, env.VITE_API_BASE_URL].find((url) => /^https?:/.test(url ?? "")) ?? LIVE_API,
      changeOrigin: true,
      configure: (server) => {
        server.on("proxyReq", (req) => req.removeHeader("origin"));
        server.on("proxyRes", (res) => {
          const cookies = res.headers["set-cookie"];
          if (cookies) res.headers["set-cookie"] = cookies.map(toLocalCookie);
        });
      },
    },
  };

  return {
    plugins: [react(), tailwindcss()],
    resolve: { alias: { "@": path.resolve(import.meta.dirname, "./src") } },
    server: { proxy },
    preview: { proxy },
  };
});

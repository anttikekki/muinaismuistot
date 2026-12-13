import { mkdirSync, cpSync, readFileSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import basicSsl from "@vitejs/plugin-basic-ssl"

const server = { host: "0.0.0.0", port: 8091, strictPort: true }

export default defineConfig(({ mode, command }) => {
  const preview = mode === "preview"
  return {
    root: "src",
    appType: "mpa",
    server,
    preview: {
      ...server,
      proxy: {
        "/api/museovirasto/": {
          target: "https://muinaismuistot-preview.antti-kekki.workers.dev",
          changeOrigin: true
        }
      }
    },
    build: {
      outDir: "../dist",
      emptyOutDir: true,
      rolldownOptions: {
        input: {
          muinaismuistot: resolve("src/index.html"),
          models: resolve("src/3d/index.html"),
          maisemanmuisti: resolve("src/maisemanmuisti/index.html")
        },
        output: {
          // All three pages import Bootstrap. Keep the automatic chunk boundaries.
          chunkFileNames: ({ moduleIds }) =>
            moduleIds.some((id) =>
              id.endsWith("/bootstrap/dist/css/bootstrap.min.css")
            )
              ? "assets/shared-[hash].js"
              : "assets/[name]-[hash].js",
          assetFileNames: ({ names, originalFileNames }) =>
            names[0].endsWith(".css") && originalFileNames.length === 0
              ? "assets/shared-[hash].css"
              : "assets/[name]-[hash][extname]"
        }
      }
    },
    plugins: [
      react(),
      command === "serve" && basicSsl(),
      {
        name: "site-assets",
        transformIndexHtml() {
          if (preview)
            return [
              {
                tag: "meta",
                attrs: {
                  name: "robots",
                  content: "noindex, nofollow, noarchive"
                }
              }
            ]
        },
        writeBundle() {
          mkdirSync("dist/viabundus", { recursive: true })
          for (const path of ["images", "maisemanmuisti/images", "_headers"]) {
            cpSync("src/" + path, "dist/" + path, { recursive: true })
          }
          for (const path of [
            "3d/3d.json",
            "maisemanmuisti/maisemanmuisti.json",
            "viabundus/Viabundus-finland.geojson"
          ]) {
            const data = JSON.parse(readFileSync("src/" + path, "utf8"))
            writeFileSync("dist/" + path, JSON.stringify(data))
          }
          if (preview) cpSync("src/robots.preview.txt", "dist/robots.txt")
        }
      }
    ]
  }
})

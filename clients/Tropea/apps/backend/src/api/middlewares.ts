import { defineMiddlewares } from "@medusajs/framework/http"
import fs from "fs"
import path from "path"

const UPLOADS_DIR = path.resolve("C:/Users/RP.Escritorio/Proyectos/Tiendas/uploads")

const MIME_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
}

export default defineMiddlewares({
  routes: [
    {
      matcher: "/static/*",
      middlewares: [
        (req: any, res: any, next: any) => {
          // req.url tiene el prefijo stripped por Express ("/"), usar originalUrl
          let urlPath: string = (req.originalUrl || req.url || "").split("?")[0]

          // Extraer nombre de archivo después de /static/
          const match = urlPath.match(/^\/static\/(.+)$/)
          if (!match || !match[1]) {
            return res.status(404).send("Not found")
          }
          const fileName = match[1]

          const filePath = path.join(UPLOADS_DIR, fileName)

          // Verificar que el path resuelto queda dentro de UPLOADS_DIR
          if (!filePath.startsWith(UPLOADS_DIR + path.sep) && filePath !== UPLOADS_DIR) {
            return res.status(403).send("Forbidden")
          }

          if (!fs.existsSync(filePath)) {
            return res.status(404).send("Not found")
          }

          // Evitar EISDIR: verificar que es un archivo, no directorio
          const stat = fs.statSync(filePath)
          if (stat.isDirectory()) {
            return res.status(404).send("Not found")
          }

          const ext = path.extname(filePath).toLowerCase()
          const mimeType = MIME_TYPES[ext] || "application/octet-stream"
          res.setHeader("Content-Type", mimeType)
          res.setHeader("Cache-Control", "public, max-age=31536000")
          fs.createReadStream(filePath).pipe(res)
        },
      ],
    },
  ],
})

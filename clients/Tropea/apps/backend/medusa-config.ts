import { loadEnv, defineConfig } from '@medusajs/framework/utils'
import path from 'path'

loadEnv(process.env.NODE_ENV || 'development', process.cwd())

module.exports = defineConfig({
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    http: {
      storeCors: process.env.STORE_CORS!,
      adminCors: process.env.ADMIN_CORS!,
      authCors: process.env.AUTH_CORS!,
      jwtSecret: process.env.JWT_SECRET || "supersecret",
      cookieSecret: process.env.COOKIE_SECRET || "supersecret",
    }
  },
  modules: [
    // ── Archivos locales (puerto correcto) ────────────────────────────────
    {
      resolve: "@medusajs/file",
      options: {
        providers: [
          {
            resolve: "@medusajs/file-local",
            id: "local",
            options: {
              upload_dir: "C:/Users/RP.Escritorio/Proyectos/Tiendas/uploads",
              backend_url: "http://localhost:9001/static",
            },
          },
        ],
      },
    },
    // ── MercadoPago Payment Provider ─────────────────────────────────────
    {
      resolve: "@medusajs/payment",
      options: {
        providers: [
          {
            resolve: path.resolve(__dirname, '../../../../packages/mercadopago-provider/src'),
            id: "mercadopago",
            options: {
              // Selecciona automáticamente el token según MERCADOPAGO_SANDBOX
              accessToken: process.env.MERCADOPAGO_SANDBOX === "true"
                ? process.env.MERCADOPAGO_ACCESS_TOKEN_TEST
                : process.env.MERCADOPAGO_ACCESS_TOKEN_PROD,
              webhookSecret: process.env.MERCADOPAGO_WEBHOOK_SECRET,
              // true = usa sandbox_init_point (checkout de pruebas)
              // false = usa init_point (checkout real)
              sandbox: process.env.MERCADOPAGO_SANDBOX === "true",
            },
          },
        ],
      },
    },
  ],
})

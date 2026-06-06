import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import fs from "fs"
import path from "path"

const CONFIG_PATH = path.join(process.cwd(), "static", "page-config.json")

export const DEFAULT_PAGE_CONFIG = {
  store: {
    reservation_only: false,
  },
  home: {
    sections: [
      { collectionHandle: "new-arrivals", enabled: true, title: "", ctaText: "VER NEW ARRIVALS", ctaHref: "", bannerImage: "", maxProducts: 8 },
      { collectionHandle: "carteras",     enabled: true, title: "", ctaText: "VER CARTERAS",     ctaHref: "", bannerImage: "", maxProducts: 8 },
      { collectionHandle: "billeteras",   enabled: true, title: "", ctaText: "VER BILLETERAS",   ctaHref: "", bannerImage: "", maxProducts: 8 },
      { collectionHandle: "accesorios",   enabled: true, title: "", ctaText: "VER ACCESORIOS",   ctaHref: "", bannerImage: "", maxProducts: 8 },
      { collectionHandle: "calzados",     enabled: true, title: "", ctaText: "VER CALZADOS",     ctaHref: "", bannerImage: "", maxProducts: 8 },
      { collectionHandle: "equipajes",    enabled: true, title: "", ctaText: "VER EQUIPAJES",    ctaHref: "", bannerImage: "", maxProducts: 8 },
    ],
  },
}

export function readPageConfig() {
  try {
    const raw = fs.readFileSync(CONFIG_PATH, "utf-8")
    return JSON.parse(raw)
  } catch {
    return DEFAULT_PAGE_CONFIG
  }
}

export function writePageConfig(data: Record<string, unknown>) {
  const dir = path.dirname(CONFIG_PATH)
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }
  const current = readPageConfig()
  const updated = { ...current, ...data }
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(updated, null, 2), "utf-8")
  return updated
}

// ── Admin routes ────────────────────────────────────────────────────────────

export const GET = async (_req: MedusaRequest, res: MedusaResponse) => {
  res.json(readPageConfig())
}

export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  const body = req.body as Record<string, unknown>
  const updated = writePageConfig(body)
  res.json(updated)
}

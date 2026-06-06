/**
 * setup-categories.js
 * Crea las categorías del menú y asigna productos a cada una según keywords en el título.
 *
 * Uso: node scripts/setup-categories.js
 * (correr desde la raíz del workspace o desde apps/backend)
 */

const fetch = (...args) => import("node-fetch").then((m) => m.default(...args))

const BASE = "http://localhost:9001"
const EMAIL = "admin@tropea.com"
const PASSWORD = "Admin1234!"

// ─── Categorías a crear ───────────────────────────────────────────────────────
// name: nombre visible · handle: slug en la URL · keywords: palabras en el título del producto
const CATEGORIES = [
  {
    name: "Carteras",
    handle: "carteras",
    keywords: ["cartera", "bolso", "tote", "hobo", "shopper", "clutch", "satchel"],
  },
  {
    name: "Billeteras",
    handle: "billeteras",
    keywords: ["billetera", "wallet", "monedero", "porta"],
  },
  {
    name: "Accesorios",
    handle: "accesorios",
    keywords: ["bandolera", "cinturon", "correa", "llavero", "accesorio", "riñonera", "mochila"],
  },
  {
    name: "Calzados",
    handle: "calzados",
    keywords: ["zapato", "zapatilla", "bota", "sandalia", "calzado", "mocasin", "stiletto"],
  },
  {
    name: "Equipajes",
    handle: "equipajes",
    keywords: ["valija", "equipaje", "maleta", "trolley", "travel", "viaje"],
  },
  {
    name: "Sale",
    handle: "sale",
    keywords: ["sale", "oferta", "liquidacion", "descuento"],
  },
]

// ─── Helpers ──────────────────────────────────────────────────────────────────

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms))
}

function matchesCategory(productTitle, keywords) {
  const title = productTitle.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  return keywords.some((kw) =>
    title.includes(kw.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""))
  )
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  // 1. Login
  console.log("🔑 Autenticando...")
  const loginRes = await fetch(`${BASE}/auth/user/emailpass`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
  })
  const { token } = await loginRes.json()
  if (!token) throw new Error("No se pudo obtener el token")
  const h = { "Content-Type": "application/json", Authorization: `Bearer ${token}` }

  // 2. Obtener categorías existentes
  console.log("📋 Verificando categorías existentes...")
  const existingRes = await fetch(`${BASE}/admin/product-categories?limit=100`, { headers: h })
  const existingData = await existingRes.json()
  const existingCategories = existingData.product_categories ?? []
  console.log(`   → ${existingCategories.length} categorías existentes`)

  // 3. Crear o reusar cada categoría
  const categoryMap = {} // handle → id
  for (const cat of CATEGORIES) {
    const existing = existingCategories.find((c) => c.handle === cat.handle)
    if (existing) {
      console.log(`✅ Ya existe: "${cat.name}" (${existing.id})`)
      categoryMap[cat.handle] = existing.id
    } else {
      const res = await fetch(`${BASE}/admin/product-categories`, {
        method: "POST",
        headers: h,
        body: JSON.stringify({ name: cat.name, handle: cat.handle, is_active: true, is_internal: false }),
      })
      const data = await res.json()
      if (data.product_category?.id) {
        console.log(`🆕 Creada: "${cat.name}" (${data.product_category.id})`)
        categoryMap[cat.handle] = data.product_category.id
      } else {
        console.error(`❌ Error creando "${cat.name}":`, JSON.stringify(data))
      }
      await sleep(200)
    }
  }

  // 4. Obtener todos los productos
  console.log("\n📦 Obteniendo productos...")
  let allProducts = []
  let offset = 0
  let total = Infinity
  while (offset < total) {
    const res = await fetch(
      `${BASE}/admin/products?limit=100&offset=${offset}&fields=id,title,categories`,
      { headers: h }
    )
    const data = await res.json()
    total = data.count ?? 0
    allProducts = allProducts.concat(data.products ?? [])
    offset += 100
    process.stdout.write(`   → ${allProducts.length}/${total} productos cargados\r`)
  }
  console.log(`\n   → Total: ${allProducts.length} productos`)

  // 5. Asignar categorías a productos por keywords
  console.log("\n🏷️  Asignando categorías...")
  let assigned = 0
  let skipped = 0

  for (const product of allProducts) {
    const matchedCategoryIds = []

    for (const cat of CATEGORIES) {
      if (!categoryMap[cat.handle]) continue
      if (matchesCategory(product.title, cat.keywords)) {
        matchedCategoryIds.push(categoryMap[cat.handle])
      }
    }

    if (matchedCategoryIds.length === 0) {
      skipped++
      continue
    }

    // Combinar con categorías existentes del producto (sin duplicar)
    const existingIds = (product.categories ?? []).map((c) => c.id)
    const allIds = [...new Set([...existingIds, ...matchedCategoryIds])]

    const res = await fetch(`${BASE}/admin/products/${product.id}`, {
      method: "POST",
      headers: h,
      body: JSON.stringify({ categories: allIds.map((id) => ({ id })) }),
    })

    if (res.ok) {
      process.stdout.write(`✓`)
      assigned++
    } else {
      const err = await res.json()
      console.error(`\n❌ Error en ${product.title}:`, err.message)
    }

    await sleep(80)
  }

  console.log(`\n\n✅ Listo!`)
  console.log(`   Asignados: ${assigned} productos`)
  console.log(`   Sin categoría: ${skipped} productos`)
  console.log(`\nCategorías creadas:`)
  for (const [handle, id] of Object.entries(categoryMap)) {
    console.log(`   /categories/${handle} → ${id}`)
  }
}

main().catch((err) => {
  console.error("Error:", err.message)
  process.exit(1)
})

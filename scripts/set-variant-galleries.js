#!/usr/bin/env node
/**
 * set-variant-galleries.js
 *
 * Para cada producto en Medusa, detecta automáticamente qué imágenes del producto
 * pertenecen a cada variante comparando el prefijo del nombre de archivo con la
 * image_url ya guardada en metadata de cada variante.
 *
 * Ejemplo:
 *   Variante NEGRO tiene image_url = ".../cartera-piana-negro-1.webp"
 *   → extrae prefijo "cartera-piana-negro"
 *   → busca en las imágenes del producto todas las que contengan ese prefijo
 *   → asigna gallery_images: ["...negro-1.webp", "...negro-2.webp", "...negro-3.webp"]
 *
 * Uso: node set-variant-galleries.js [--dry-run]
 */

const MEDUSA_URL = 'http://localhost:9001'
const ADMIN_EMAIL = 'admin@tropea.com'
const ADMIN_PASS = 'Admin1234!'

const DRY_RUN = process.argv.includes('--dry-run')
const sleep = (ms) => new Promise(r => setTimeout(r, ms))

/** Extrae el prefijo del nombre de archivo quitando el sufijo numérico final.
 *  "cartera-piana-negro-1.webp"  →  "cartera-piana-negro"
 *  "cartera-piana-negro-12.webp" →  "cartera-piana-negro"
 *  Si no hay sufijo numérico, devuelve el nombre sin extensión.
 */
function extractPrefix(url) {
  const filename = url.split('/').pop().split('?')[0] // "cartera-piana-negro-1.webp"
  const noExt = filename.replace(/\.[^.]+$/, '')      // "cartera-piana-negro-1"
  // quita el último segmento si es puramente numérico
  const parts = noExt.split('-')
  if (parts.length > 1 && /^\d+$/.test(parts[parts.length - 1])) {
    parts.pop()
  }
  return parts.join('-').toLowerCase()
}

async function main() {
  // ── Auth ──
  const authRes = await fetch(`${MEDUSA_URL}/auth/user/emailpass`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASS }),
  })
  const { token } = await authRes.json()
  if (!token) { console.error('❌ No se pudo autenticar'); process.exit(1) }
  const h = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }

  // ── Obtener todos los productos ──
  let allProducts = []
  let offset = 0
  const limit = 50
  while (true) {
    const r = await fetch(`${MEDUSA_URL}/admin/products?limit=${limit}&offset=${offset}&fields=*,+images,+variants,+variants.metadata,+variants.options`, { headers: h })
    const data = await r.json()
    const prods = data.products ?? []
    allProducts = allProducts.concat(prods)
    if (prods.length < limit) break
    offset += limit
  }

  console.log(`\n📦 Total de productos: ${allProducts.length}\n`)

  let updated = 0
  let skipped = 0
  let noImageUrl = 0

  for (const product of allProducts) {
    const productImages = (product.images ?? []).map(img => img.url).filter(Boolean)

    if (!product.variants?.length) continue

    for (const variant of product.variants) {
      const meta = variant.metadata ?? {}
      const imageUrl = meta.image_url

      if (!imageUrl) {
        noImageUrl++
        continue
      }

      // Calcular prefijo de la imagen de esta variante
      const prefix = extractPrefix(imageUrl)

      // Filtrar las imágenes del producto que matcheen el prefijo
      const matched = productImages.filter(url => {
        const p = extractPrefix(url)
        return p === prefix || url.toLowerCase().includes(prefix)
      })

      // Ordenar por nombre de archivo para que queden en orden
      matched.sort((a, b) => {
        const fa = a.split('/').pop()
        const fb = b.split('/').pop()
        return fa.localeCompare(fb, undefined, { numeric: true })
      })

      // Si solo hay 1 imagen (o coincide con image_url), no tiene sentido poner gallery_images
      // pero igual lo guardamos para consistencia
      const galleryImages = matched.length > 0 ? matched : [imageUrl]

      // Verificar si ya tiene gallery_images y son iguales (para no re-patchear)
      const existing = meta.gallery_images
      if (Array.isArray(existing) && existing.length === galleryImages.length &&
          existing.every((v, i) => v === galleryImages[i])) {
        skipped++
        continue
      }

      const variantHandle = `${product.handle} / variante ${variant.id.slice(-6)}`
      const optionStr = variant.options?.map(o => o.value).join(' / ') ?? ''
      console.log(`✏️  ${product.title} [${optionStr}]`)
      console.log(`   prefijo detectado: "${prefix}"`)
      console.log(`   imágenes: ${galleryImages.length} → ${galleryImages.map(u => u.split('/').pop()).join(', ')}`)

      if (!DRY_RUN) {
        await fetch(`${MEDUSA_URL}/admin/products/${product.id}/variants/${variant.id}`, {
          method: 'POST',
          headers: h,
          body: JSON.stringify({
            metadata: {
              ...meta,
              gallery_images: galleryImages,
            },
          }),
        })
        await sleep(150)
      }

      updated++
    }
  }

  console.log(`\n✅ Listo!`)
  console.log(`   Actualizados: ${updated}`)
  console.log(`   Sin cambios:  ${skipped}`)
  console.log(`   Sin image_url: ${noImageUrl}`)
  if (DRY_RUN) console.log('\n⚠️  Modo dry-run — no se guardó nada. Corré sin --dry-run para aplicar.')
}

main().catch(err => { console.error(err); process.exit(1) })

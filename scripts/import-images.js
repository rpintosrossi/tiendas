#!/usr/bin/env node
/**
 * import-images.js — Scrapeá imágenes de Tienda Nube y subílas a Medusa
 *
 * Para cada producto en Medusa:
 *   1. Accede a sucursaltropea.mitiendanube.com/<handle>
 *   2. Extrae URLs de imágenes del CDN de Tienda Nube
 *   3. Descarga cada imagen a /tmp/tropea-images/
 *   4. La sube a Medusa vía POST /admin/uploads
 *   5. Asocia las URLs resultantes al producto vía POST /admin/products/:id/images
 *
 * Uso:
 *   node import-images.js              (todos los productos)
 *   node import-images.js cartera-euphoria-n1ydp  (un solo handle para testear)
 */

const fs   = require('fs')
const path = require('path')
const https = require('https')
const http  = require('http')

const BACKEND_UPLOADS_DIR = 'c:\\Users\\RP.Escritorio\\Proyectos\\Tiendas\\uploads'
const UPLOADS_BASE_URL    = 'http://localhost:9001/static'
const ADMIN_EMAIL   = 'admin@tropea.com'
const ADMIN_PASS    = 'Admin1234!'
const MEDUSA_URL    = 'http://localhost:9001'
const TIENDANUBE    = 'https://sucursaltropea.mitiendanube.com'
const IMAGES_DIR    = path.join(__dirname, 'downloaded-images')
const DELAY_MS      = 200

const ERRORS_FILE   = path.join(__dirname, 'image-errors.json')

const sleep = ms => new Promise(r => setTimeout(r, ms))

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
}

/**
 * Descarga una URL a un archivo local. Sigue redirecciones (máx 5).
 */
function downloadFile(url, destPath, redirectsLeft = 5) {
  return new Promise((resolve, reject) => {
    if (redirectsLeft === 0) return reject(new Error('Demasiadas redirecciones: ' + url))
    const lib = url.startsWith('https') ? https : http
    lib.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return downloadFile(res.headers.location, destPath, redirectsLeft - 1)
          .then(resolve).catch(reject)
      }
      if (res.statusCode !== 200) return reject(new Error(`HTTP ${res.statusCode} para ${url}`))
      const file = fs.createWriteStream(destPath)
      res.pipe(file)
      file.on('finish', () => file.close(resolve))
      file.on('error', reject)
    }).on('error', reject)
  })
}

/**
 * Fetch simple para la API de Medusa (retorna JSON).
 */
let token = null

async function apiReq(method, endpoint, body) {
  const res = await fetch(`${MEDUSA_URL}${endpoint}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  const text = await res.text()
  let data
  try { data = JSON.parse(text) } catch { data = text }
  if (!res.ok) throw new Error(`${method} ${endpoint} → ${res.status}: ${JSON.stringify(data)}`)
  return data
}

async function login() {
  const data = await apiReq('POST', '/auth/user/emailpass', {
    email: ADMIN_EMAIL,
    password: ADMIN_PASS,
  })
  token = data.token
  console.log('✓ Login exitoso')
}

// ─── Obtener todos los productos de Medusa ───────────────────────────────────

async function getAllProducts() {
  const products = []
  let offset = 0
  const limit  = 100

  while (true) {
    const data = await apiReq('GET', `/admin/products?limit=${limit}&offset=${offset}`)
    const page  = data.products || []
    products.push(...page)
    if (page.length < limit) break
    offset += limit
    await sleep(200)
  }

  return products
}

// ─── Scraping de imágenes en Tienda Nube ─────────────────────────────────────

/**
 * Extrae todas las URLs de imágenes de un producto en Tienda Nube.
 * Las URLs del CDN de TN son del tipo:
 *   https://d3ugyf2ht6aenh.cloudfront.net/stores/.../products/.../.../...jpg
 *   https://acdn.mitiendanube.com/stores/...
 *
 * Las encontramos en:
 *   - og:image meta tags
 *   - <img> con data-src o src dentro de .product-gallery o similar
 *   - JSON-LD schema con "image" array
 */
async function scrapeProductImages(handle) {
  const url = `${TIENDANUBE}/productos/${handle}`
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; TiendasphyBot/1.0)' },
  })

  if (!res.ok) {
    throw new Error(`HTTP ${res.status} para ${url}`)
  }

  const html = await res.text()
  const imageUrls = new Set()

  // Solo usamos JSON-LD — contiene exactamente las imágenes del producto
  // sin incluir imágenes de productos relacionados que aparecen en la página.
  // Fallback a data-zoom-image si JSON-LD no da resultados.

  // 1. JSON-LD con "@type": "Product" y "image"
  const jsonldRe = /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
  let m
  while ((m = jsonldRe.exec(html)) !== null) {
    try {
      const obj = JSON.parse(m[1])
      const items = Array.isArray(obj) ? obj : [obj]
      for (const item of items) {
        if (item['@type'] === 'Product') {
          const imgs = Array.isArray(item.image) ? item.image : [item.image]
          imgs.forEach(u => u && typeof u === 'string' && imageUrls.add(u.split('?')[0]))
          if (item.offers) {
            const offers = Array.isArray(item.offers) ? item.offers : [item.offers]
            offers.forEach(o => o.image && imageUrls.add(o.image.split('?')[0]))
          }
        }
      }
    } catch {}
  }

  // 4. URLs en data-zoom-image — fallback si JSON-LD no dio resultados
  // (data-zoom-image es exclusivo del carrusel principal, no de relacionados)
  if (imageUrls.size === 0) {
    const zoomRe = /data-zoom-image=["']([^"']+)["']/gi
    while ((m = zoomRe.exec(html)) !== null) {
      imageUrls.add(m[1].split('?')[0])
    }
  } else {
    // Eliminar métodos 2 y 3 — solo usamos JSON-LD para evitar imágenes
    // de productos relacionados que aparecen en la página
  }

  // Normalizar: quitar sufijos de tamaño del CDN (/NxN, /NxN/smart, etc.)
  // Así evitamos duplicados de la misma imagen a distintas resoluciones
  const normalized = new Set()
  for (const u of imageUrls) {
    const clean = u.replace(/\/\d+x\d+(\/smart)?\/?$/, '')
    normalized.add(clean)
  }

  return [...normalized].filter(u => u.startsWith('http'))
}

// ─── Subir imagen a Medusa ───────────────────────────────────────────────────

/**
 * Sube un archivo local a Medusa usando multipart/form-data.
 * Endpoint: POST /admin/uploads
 * Devuelve la URL pública de la imagen subida.
 */
/**
 * Copia el archivo directamente al directorio uploads del backend
 * y retorna la URL pública. Evita usar la API de upload para no
 * disparar el watcher de Medusa que reinicia el servidor.
 */
async function uploadImageToMedusa(filePath) {
  ensureDir(BACKEND_UPLOADS_DIR)
  const fileName = path.basename(filePath)
  const destPath = path.join(BACKEND_UPLOADS_DIR, fileName)
  fs.copyFileSync(filePath, destPath)
  return `${UPLOADS_BASE_URL}/${fileName}`
}

// ─── Asociar imágenes al producto en Medusa ──────────────────────────────────

async function setProductImages(productId, imageUrls, retries = 5) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      await apiReq('POST', `/admin/products/${productId}`, {
        images: imageUrls.map(url => ({ url })),
      })
      return
    } catch (err) {
      if (attempt < retries) {
        // El watcher puede estar reiniciando el servidor, esperar y re-login
        await sleep(10000)
        try { await login() } catch {}
      } else {
        throw err
      }
    }
  }
}

// ─── Procesar un producto ────────────────────────────────────────────────────

async function processProduct(product, stats) {
  const { id, handle, title } = product

  // Saltar si ya tiene imágenes con URLs correctas (/static/) Y los archivos existen
  if (product.images && product.images.length > 0) {
    const allCorrect = product.images.every(img => {
      if (!img.url || !img.url.includes('/static/')) return false
      // Verificar que el archivo físico existe en uploads
      const fileName = img.url.split('/static/')[1]
      if (!fileName) return false
      return fs.existsSync(path.join(BACKEND_UPLOADS_DIR, fileName))
    })
    if (allCorrect) {
      stats.skipped++
      return
    }
  }

  // 1. Scrapeá URLs de Tienda Nube
  let sourceUrls
  try {
    sourceUrls = await scrapeProductImages(handle)
  } catch (err) {
    stats.errors.push({ handle, error: `Scraping: ${err.message}` })
    stats.failed++
    return
  }

  if (!sourceUrls.length) {
    stats.errors.push({ handle, error: 'Sin imágenes encontradas en Tienda Nube' })
    stats.notFound++
    return
  }

  // 2. Descargá + subí cada imagen
  const uploadedUrls = []
  const productDir   = path.join(IMAGES_DIR, handle)
  ensureDir(productDir)

  for (let i = 0; i < sourceUrls.length; i++) {
    const srcUrl  = sourceUrls[i]
    const ext     = path.extname(srcUrl.split('/').pop()).split('?')[0] || '.jpg'
    const fname   = `${handle}-${i + 1}${ext}`
    const fpath   = path.join(productDir, fname)

    // Descargar
    try {
      if (!fs.existsSync(fpath)) {
        await downloadFile(srcUrl, fpath)
      }
    } catch (err) {
      stats.errors.push({ handle, error: `Descarga imagen ${i + 1}: ${err.message}` })
      continue
    }

    // Copiar a uploads del backend (sin API para no disparar watcher)
    try {
      const medusaUrl = await uploadImageToMedusa(fpath)
      uploadedUrls.push(medusaUrl)
    } catch (err) {
      stats.errors.push({ handle, error: `Upload imagen ${i + 1}: ${err.message}` })
    }
  }

  // El directorio de uploads es externo, no dispara el watcher de Medusa.
  // Un delay corto es suficiente para que el FS flush los archivos.
  if (uploadedUrls.length > 0) await sleep(500)

  if (!uploadedUrls.length) {
    stats.errors.push({ handle, error: 'Ninguna imagen se pudo subir' })
    stats.failed++
    return
  }

  // 3. Asociá al producto
  try {
    await setProductImages(id, uploadedUrls)
    stats.success++
  } catch (err) {
    stats.errors.push({ handle, error: `Asociar imágenes: ${err.message}` })
    stats.failed++
  }
}

// ─── Main ────────────────────────────────────────────────────────────────────

async function main() {
  const targetHandle = process.argv[2] || null
  console.log('🖼️  Tiendasphy — Importador de Imágenes')
  console.log(`   Fuente  : ${TIENDANUBE}`)
  console.log(`   Destino : Medusa ${MEDUSA_URL}`)
  console.log(`   Carpeta : ${IMAGES_DIR}`)
  if (targetHandle) console.log(`   Handle  : ${targetHandle} (modo test)`)
  console.log()

  ensureDir(IMAGES_DIR)

  await login()

  // Obtener productos de Medusa
  let products = await getAllProducts()
  console.log(`✓ ${products.length} productos en Medusa`)

  if (targetHandle) {
    products = products.filter(p => p.handle === targetHandle)
    if (!products.length) {
      console.error(`✗ No se encontró el handle "${targetHandle}" en Medusa`)
      process.exit(1)
    }
  }

  const stats = { success: 0, skipped: 0, notFound: 0, failed: 0, errors: [] }
  const total = products.length

  for (let i = 0; i < products.length; i++) {
    const p = products[i]
    const pct = String(i + 1).padStart(String(total).length)
    process.stdout.write(`\r  Procesando ${pct}/${total}  ✅ ${stats.success}  ⏭  ${stats.skipped}  ❓ ${stats.notFound}  ❌ ${stats.failed}   `)
    await processProduct(p, stats)
    await sleep(DELAY_MS)
  }

  console.log('\n')
  console.log('──────────────────────────────────────────')
  console.log(`  ✅ Con imágenes   : ${stats.success}`)
  console.log(`  ⏭  Ya tenían     : ${stats.skipped}`)
  console.log(`  ❓ No encontradas : ${stats.notFound} (no están en TN o URL diferente)`)
  console.log(`  ❌ Fallidos       : ${stats.failed}`)
  console.log('──────────────────────────────────────────')

  if (stats.errors.length) {
    fs.writeFileSync(ERRORS_FILE, JSON.stringify(stats.errors, null, 2))
    console.log(`\n  ⚠  Errores guardados en: ${ERRORS_FILE}`)
  }

  // Si las imágenes quedan en disco, podés respaldarlas y reutilizarlas
  const dirSize = getDirSizeMB(IMAGES_DIR)
  console.log(`\n  📁 Imágenes guardadas en: ${IMAGES_DIR}  (${dirSize} MB)`)
  console.log('     → Hacé un backup de esta carpeta: son independientes de Tienda Nube.\n')
}

function getDirSizeMB(dir) {
  let total = 0
  try {
    const files = fs.readdirSync(dir, { withFileTypes: true })
    for (const f of files) {
      const fp = path.join(dir, f.name)
      if (f.isDirectory()) total += parseInt(getDirSizeMB(fp)) * 1024 * 1024
      else total += fs.statSync(fp).size
    }
  } catch {}
  return (total / (1024 * 1024)).toFixed(1)
}

main().catch(err => {
  console.error('\n✗ Error fatal:', err.message)
  process.exit(1)
})

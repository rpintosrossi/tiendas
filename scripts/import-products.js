#!/usr/bin/env node
/**
 * import-products.js — Importa productos desde CSV de Tienda Nube a Medusa v2
 * Uso: node import-products.js productos.csv
 */

const fs = require('fs')
const path = require('path')

const MEDUSA_URL   = 'http://localhost:9001'
const ADMIN_EMAIL  = 'admin@tropea.com'
const ADMIN_PASS   = 'Admin1234!'
const CURRENCY     = 'ars'
const DELAY_MS     = 200 // pausa entre requests para no sobrecargar

// ─── Helpers ────────────────────────────────────────────────────────────────

const sleep = (ms) => new Promise(r => setTimeout(r, ms))

function parsePrice(str) {
  if (!str || str.trim() === '') return null
  // "55,000.00" → 55000 (el storefront usa el valor directo, no centavos)
  const clean = str.replace(/,/g, '')
  const n = parseFloat(clean)
  if (isNaN(n)) return null
  return Math.round(n)
}

function parseTSV(content) {
  // Normaliza saltos de línea
  const text = content.replace(/\r\n/g, '\n').replace(/\r/g, '\n')
  const lines = text.split('\n')

  // Auto-detectar separador: tab o punto y coma
  const firstLine = lines[0]
  const sep = firstLine.includes('\t') ? '\t' : ';'

  const headers = firstLine.split(sep).map(h => h.trim().replace(/^"|"$/g, ''))

  const rows = []
  let i = 1

  while (i < lines.length) {
    if (!lines[i] || !lines[i].trim()) { i++; continue }

    // Juntar líneas hasta que las comillas estén balanceadas
    let raw = lines[i]
    while ((raw.split('"').length - 1) % 2 !== 0 && i + 1 < lines.length) {
      i++
      raw += '\n' + lines[i]
    }

    // Parsear celdas respetando comillas
    const cells = []
    let cell = ''
    let inQ = false
    for (let c = 0; c < raw.length; c++) {
      const ch = raw[c]
      if (ch === '"') {
        if (inQ && raw[c + 1] === '"') { cell += '"'; c++ }
        else inQ = !inQ
      } else if (ch === sep && !inQ) {
        cells.push(cell.trim())
        cell = ''
      } else {
        cell += ch
      }
    }
    cells.push(cell.trim())

    const row = {}
    headers.forEach((h, idx) => { row[h] = (cells[idx] || '').trim() })
    if (row['Identificador de URL']) rows.push(row)
    i++
  }

  return rows
}

function groupByHandle(rows) {
  const map = new Map()
  for (const row of rows) {
    const h = row['Identificador de URL']
    if (!map.has(h)) map.set(h, [])
    map.get(h).push(row)
  }
  return map
}

// ─── Medusa API ─────────────────────────────────────────────────────────────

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

// ─── Categorías ─────────────────────────────────────────────────────────────

const catCache = new Map() // "Nombre" o "Padre > Hijo" → id

async function loadExistingCategories() {
  const data = await apiReq('GET', '/admin/product-categories?limit=500&include_descendants_tree=true')
  const flat = (cats, parentPath = '') => {
    for (const c of cats || []) {
      const key = parentPath ? `${parentPath} > ${c.name}` : c.name
      catCache.set(key.toLowerCase(), c.id)
      if (c.category_children?.length) flat(c.category_children, key)
    }
  }
  flat(data.product_categories)
  console.log(`✓ ${catCache.size} categorías pre-cargadas`)
}

async function ensureCategory(fullPath) {
  const parts = fullPath.split('>').map(p => p.trim())
  let parentId = null
  let keyAccum = ''

  for (const part of parts) {
    keyAccum = keyAccum ? `${keyAccum} > ${part}` : part
    const cacheKey = keyAccum.toLowerCase()

    if (catCache.has(cacheKey)) {
      parentId = catCache.get(cacheKey)
      continue
    }

    const body = { name: part, is_active: true, is_internal: false }
    if (parentId) body.parent_category_id = parentId

    const res = await apiReq('POST', '/admin/product-categories', body)
    const id = res.product_category.id
    catCache.set(cacheKey, id)
    parentId = id
  }

  return parentId
}

// ─── Chequear productos existentes ──────────────────────────────────────────

const existingHandles = new Set()

async function loadExistingProducts() {
  let offset = 0
  const limit = 500
  while (true) {
    const data = await apiReq('GET', `/admin/products?limit=${limit}&offset=${offset}&fields=handle`)
    const prods = data.products || []
    prods.forEach(p => existingHandles.add(p.handle))
    if (prods.length < limit) break
    offset += limit
  }
  console.log(`✓ ${existingHandles.size} productos ya existentes (se omitirán)`)
}

// ─── Creación de producto ────────────────────────────────────────────────────

async function createProduct(handle, variantRows) {
  if (existingHandles.has(handle)) return null // ya existe

  const base = variantRows[0]
  const title = base['Nombre']
  const status = base['Mostrar en tienda'] === 'SI' ? 'published' : 'draft'
  const description = base['Descripción'] || ''

  // Categorías
  let categories = []
  const catPath = base['Categorías']?.trim()
  if (catPath) {
    const catId = await ensureCategory(catPath)
    if (catId) categories = [{ id: catId }]
  }

  // Opciones (Color, Talle, etc.)
  const propKeys = [
    ['Nombre de propiedad 1', 'Valor de propiedad 1'],
    ['Nombre de propiedad 2', 'Valor de propiedad 2'],
    ['Nombre de propiedad 3', 'Valor de propiedad 3'],
  ]

  const optionNames = propKeys
    .map(([nameKey]) => base[nameKey]?.trim())
    .filter(Boolean)

  // Si no hay propiedades, usar opción "Default" para cumplir requisito de Medusa
  const hasOptions = optionNames.length > 0
  const effectiveOptions = hasOptions ? optionNames : ['Default']

  // Opciones del producto con todos sus valores únicos
  const optionValuesMap = {}
  for (const name of effectiveOptions) optionValuesMap[name] = new Set()

  if (hasOptions) {
    for (const row of variantRows) {
      propKeys.forEach(([nameKey, valKey]) => {
        const name = base[nameKey]?.trim()
        const val  = row[valKey]?.trim()
        if (name && val) optionValuesMap[name].add(val)
      })
    }
  } else {
    optionValuesMap['Default'].add('Default')
  }

  const options = effectiveOptions.map(name => ({
    title: name,
    values: [...optionValuesMap[name]],
  }))

  // Variantes
  const variants = variantRows.map(row => {
    const price     = parsePrice(row['Precio'])
    const salePrice = parsePrice(row['Precio promocional'])
    const sku       = row['SKU'] || undefined
    const stock     = parseInt(row['Stock'] || '0', 10)

    // Valores de opciones para esta variante
    const optValues = {}
    if (hasOptions) {
      propKeys.forEach(([nameKey, valKey]) => {
        const name = base[nameKey]?.trim()
        const val  = row[valKey]?.trim()
        if (name && val) optValues[name] = val
      })
    } else {
      optValues['Default'] = 'Default'
    }

    const variantTitle = Object.values(optValues).filter(v => v !== 'Default').join(' / ') || 'Default'

    const variant = {
      title: variantTitle,
      sku,
      manage_inventory: true,
      allow_backorder: false,
      prices: [],
    }

    if (price) {
      variant.prices.push({ currency_code: CURRENCY, amount: price })
    }
    // Precio promocional como precio base más bajo (opcional — se puede ajustar)
    // if (salePrice) variant.prices.push({ currency_code: CURRENCY, amount: salePrice })

    if (optionNames.length > 0 || !hasOptions) variant.options = optValues

    return variant
  })

  const body = {
    title,
    handle,
    description,
    status,
    variants,
  }
  body.options = options  // siempre se incluye (mínimo Default)
  if (categories.length > 0) body.categories = categories

  const result = await apiReq('POST', '/admin/products', body)
  return result.product
}

// ─── Main ────────────────────────────────────────────────────────────────────

async function main() {
  const csvPath = process.argv[2]
  if (!csvPath) {
    console.error('Uso: node import-products.js <ruta-al-csv>')
    process.exit(1)
  }
  const fullPath = path.resolve(csvPath)
  if (!fs.existsSync(fullPath)) {
    console.error(`❌ Archivo no encontrado: ${fullPath}`)
    process.exit(1)
  }

  console.log(`\n📦 Tiendasphy — Importador de Productos`)
  console.log(`   Archivo : ${fullPath}`)
  console.log(`   Backend : ${MEDUSA_URL}\n`)

  const content = fs.readFileSync(fullPath, 'utf-8')
  const rows    = parseTSV(content)
  console.log(`✓ ${rows.length} filas leídas del CSV`)

  const grouped = groupByHandle(rows)
  console.log(`✓ ${grouped.size} productos únicos detectados`)

  await login()
  await loadExistingCategories()
  await loadExistingProducts()

  let created = 0
  let skipped = 0
  let failed  = 0
  const errors = []

  const total = grouped.size
  let i = 0

  for (const [handle, variantRows] of grouped) {
    i++
    process.stdout.write(`\r  Procesando ${i}/${total}  (✅ ${created}  ⏭  ${skipped}  ❌ ${failed})   `)

    try {
      const prod = await createProduct(handle, variantRows)
      if (prod === null) skipped++
      else created++
    } catch (err) {
      failed++
      errors.push({ handle, error: err.message })
    }

    await sleep(DELAY_MS)
  }

  console.log(`\n\n──────────────────────────────────────────`)
  console.log(`  ✅ Creados  : ${created}`)
  console.log(`  ⏭  Omitidos : ${skipped} (ya existían)`)
  console.log(`  ❌ Fallidos : ${failed}`)
  console.log(`──────────────────────────────────────────\n`)

  if (errors.length > 0) {
    const errPath = path.join(path.dirname(fullPath), 'import-errors.json')
    fs.writeFileSync(errPath, JSON.stringify(errors, null, 2))
    console.log(`⚠️  Errores guardados en: ${errPath}`)
  }
}

main().catch(err => { console.error('\n❌ Error fatal:', err.message); process.exit(1) })

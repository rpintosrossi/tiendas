/**
 * Elimina TODOS los productos y categorías de Medusa.
 * Uso: node clear-products.js
 */

const BACKEND_URL = 'http://localhost:9001'
const EMAIL = 'admin@tropea.com'
const PASSWORD = 'Admin1234!'

async function login() {
  const res = await fetch(`${BACKEND_URL}/auth/user/emailpass`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
  })
  const data = await res.json()
  if (!data.token) throw new Error('Login fallido: ' + JSON.stringify(data))
  return data.token
}

async function getAll(token, path) {
  const results = []
  let offset = 0
  const limit = 100
  while (true) {
    const res = await fetch(`${BACKEND_URL}${path}?limit=${limit}&offset=${offset}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    const data = await res.json()
    const key = Object.keys(data).find(k => Array.isArray(data[k]))
    const items = data[key] ?? []
    results.push(...items)
    if (items.length < limit) break
    offset += limit
  }
  return results
}

async function del(token, path) {
  const res = await fetch(`${BACKEND_URL}${path}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`DELETE ${path} → ${res.status}: ${text}`)
  }
}

async function main() {
  console.log('🔑 Login...')
  const token = await login()

  // ── Productos ──────────────────────────────────────────────────────────
  console.log('📦 Obteniendo productos...')
  const products = await getAll(token, '/admin/products')
  console.log(`   ${products.length} productos encontrados`)

  let i = 0
  for (const p of products) {
    await del(token, `/admin/products/${p.id}`)
    i++
    process.stdout.write(`\r   Eliminando productos: ${i}/${products.length}`)
  }
  console.log(`\n✅ ${i} productos eliminados`)

  // ── Categorías ─────────────────────────────────────────────────────────
  console.log('📁 Obteniendo categorías...')
  const cats = await getAll(token, '/admin/product-categories')
  console.log(`   ${cats.length} categorías encontradas`)

  // Ordenar: primero las hijas (sin children), luego las padres
  const sorted = [...cats].sort((a, b) => {
    const aHasChildren = (a.category_children?.length ?? 0) > 0
    const bHasChildren = (b.category_children?.length ?? 0) > 0
    return aHasChildren - bHasChildren
  })

  let j = 0
  for (const c of sorted) {
    try {
      await del(token, `/admin/product-categories/${c.id}`)
      j++
      process.stdout.write(`\r   Eliminando categorías: ${j}/${sorted.length}`)
    } catch (e) {
      // Puede fallar si todavía tiene hijos — reintentar al final
    }
  }

  // Segundo intento para las que fallaron (padres con hijos)
  const remaining = await getAll(token, '/admin/product-categories')
  for (const c of remaining) {
    try {
      await del(token, `/admin/product-categories/${c.id}`)
      j++
      process.stdout.write(`\r   Eliminando categorías: ${j}/${cats.length}`)
    } catch {}
  }

  console.log(`\n✅ ${j} categorías eliminadas`)
  console.log('\n🎉 Base de datos limpia. Podés volver a importar.')
}

main().catch(e => { console.error('❌', e.message); process.exit(1) })

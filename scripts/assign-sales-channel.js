// Asigna todos los productos al Default Sales Channel de Medusa v2
const MEDUSA_URL = 'http://localhost:9001'
const ADMIN_EMAIL = 'admin@tropea.com'
const ADMIN_PASS = 'Admin1234!'
const SC_ID = 'sc_01KSTAAZMF1CK7BA5BGW2RZTXS'
const BATCH = 100

async function run() {
  // Login
  const loginRes = await fetch(`${MEDUSA_URL}/auth/user/emailpass`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASS })
  })
  const { token } = await loginRes.json()
  const headers = { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }

  // Obtener todos los IDs de productos
  const ids = []
  let offset = 0
  while (true) {
    const r = await fetch(`${MEDUSA_URL}/admin/products?limit=100&offset=${offset}&fields=id`, { headers })
    const { products, count } = await r.json()
    ids.push(...products.map(p => p.id))
    offset += products.length
    if (offset >= count) break
  }
  console.log(`Total productos: ${ids.length}`)

  // Asignar en batches
  let done = 0
  for (let i = 0; i < ids.length; i += BATCH) {
    const batch = ids.slice(i, i + BATCH)
    const r = await fetch(`${MEDUSA_URL}/admin/sales-channels/${SC_ID}/products`, {
      method: 'POST', headers,
      body: JSON.stringify({ add: batch })
    })
    if (!r.ok) {
      const err = await r.text()
      console.error(`Batch ${Math.floor(i/BATCH)+1} error:`, err)
    } else {
      done += batch.length
      process.stdout.write(`\r  ${done}/${ids.length} asignados`)
    }
  }
  console.log('\n✓ Todos los productos asignados al Default Sales Channel')
}

run().catch(console.error)

#!/usr/bin/env node
/**
 * assign-shipping-profile.js
 * Asigna el Default Shipping Profile a todos los productos que no lo tienen.
 * Uso: node assign-shipping-profile.js
 */

const MEDUSA_URL = 'http://localhost:9001'
const ADMIN_EMAIL = 'admin@tropea.com'
const ADMIN_PASS = 'Admin1234!'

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
  if (!res.ok) throw new Error(`${method} ${endpoint} → ${res.status}: ${JSON.stringify(data).slice(0, 400)}`)
  return data
}

async function main() {
  // Login
  const loginData = await apiReq('POST', '/auth/user/emailpass', {
    email: ADMIN_EMAIL,
    password: ADMIN_PASS,
  })
  token = loginData.token
  console.log('✓ Login exitoso')

  // Obtener el default shipping profile
  const profilesData = await apiReq('GET', '/admin/shipping-profiles?limit=50')
  const defaultProfile = profilesData.shipping_profiles?.find(p => p.type === 'default') ?? profilesData.shipping_profiles?.[0]
  if (!defaultProfile) throw new Error('No se encontró ningún shipping profile')
  console.log(`✓ Usando shipping profile: ${defaultProfile.id} (${defaultProfile.name})`)

  // Paginar todos los productos y asignar el perfil
  let offset = 0
  let updated = 0
  let skipped = 0

  while (true) {
    const data = await apiReq('GET', `/admin/products?limit=50&offset=${offset}&fields=id,title,shipping_profile_id`)
    const products = data.products ?? []
    if (!products.length) break

    for (const p of products) {
      if (!p.shipping_profile_id) {
        await apiReq('POST', `/admin/products/${p.id}`, { shipping_profile_id: defaultProfile.id })
        process.stdout.write('.')
        updated++
      } else {
        skipped++
      }
    }

    offset += products.length
    if (products.length < 50) break
  }

  console.log(`\n✓ Actualizados: ${updated} productos`)
  console.log(`  Ya tenían perfil: ${skipped} productos`)
}

main().catch(err => { console.error('Error:', err.message); process.exit(1) })

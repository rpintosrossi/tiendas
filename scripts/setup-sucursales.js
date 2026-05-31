#!/usr/bin/env node
/**
 * setup-sucursales.js
 * 
 * Configura las 5 sucursales de Tropea en Medusa v2:
 * - Crea Stock Locations (una por sucursal)
 * - Crea Fulfillment Sets de tipo "pickup" en cada ubicación
 * - Crea Service Zones dentro de cada fulfillment set
 * - Crea Shipping Options (retiro en local, $0) en cada service zone
 * - Vincula cada stock location al sales channel principal
 * - Crea niveles de inventario (quantity=0) en cada ubicación para todos
 *   los product variants existentes
 *
 * Uso: node setup-sucursales.js
 */

const MEDUSA_URL       = 'http://localhost:9001'
const ADMIN_EMAIL      = 'admin@tropea.com'
const ADMIN_PASS       = 'Admin1234!'
const SALES_CHANNEL_ID = 'sc_01KSTAAZMF1CK7BA5BGW2RZTXS'
const REGION_ID        = 'reg_01KSX15EDJMYY8VEBAHG25WFY7'

const SUCURSALES = [
  {
    nombre: 'Sucursal Padua',
    direccion: 'Noguera 11',
    ciudad: 'San Antonio de Padua',
    provincia: 'Buenos Aires',
    pais: 'AR',
    telefono: '0220-486-6630',
  },
  {
    nombre: 'Sucursal Ituzaingó',
    direccion: 'Las Heras 189',
    ciudad: 'Ituzaingó',
    provincia: 'Buenos Aires',
    pais: 'AR',
    telefono: '4624-0396',
  },
  {
    nombre: 'Sucursal Luján',
    direccion: 'San Martín 460',
    ciudad: 'Luján',
    provincia: 'Buenos Aires',
    pais: 'AR',
    telefono: '0232-342-1306',
  },
  {
    nombre: 'Sucursal Ciudad Jardín',
    direccion: 'Blvd. San Martín 2943',
    ciudad: 'Ciudad Jardín',
    provincia: 'Buenos Aires',
    pais: 'AR',
    telefono: '4758-6041',
  },
  {
    nombre: 'Sucursal Hurlingham',
    direccion: 'Arturo Jauretche 1049',
    ciudad: 'Hurlingham',
    provincia: 'Buenos Aires',
    pais: 'AR',
    telefono: null,
  },
]

// ─── Helpers ────────────────────────────────────────────────────────────────

let token = null
const sleep = (ms) => new Promise(r => setTimeout(r, ms))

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

async function login() {
  const data = await apiReq('POST', '/auth/user/emailpass', {
    email: ADMIN_EMAIL,
    password: ADMIN_PASS,
  })
  token = data.token
  console.log('✓ Login exitoso')
}

// ─── Stock Locations ─────────────────────────────────────────────────────────

async function createStockLocation(sucursal) {
  const data = await apiReq('POST', '/admin/stock-locations', {
    name: sucursal.nombre,
    address: {
      address_1: sucursal.direccion,
      city: sucursal.ciudad,
      province: sucursal.provincia,
      country_code: sucursal.pais,
      phone: sucursal.telefono ?? undefined,
    },
  })
  return data.stock_location
}

// ─── Fulfillment Set (pickup) + Service Zone + Shipping Option ────────────────

async function createPickupFulfillmentSet(stockLocationId, sucursalNombre) {
  // 1. Crear fulfillment set vinculado a la stock location
  await apiReq(
    'POST',
    `/admin/stock-locations/${stockLocationId}/fulfillment-sets`,
    {
      name: `${sucursalNombre} — Retiro`,
      type: 'pickup',
    }
  )

  // La respuesta no incluye el ID del fulfillment set, así que lo buscamos
  await sleep(300)
  const locData = await apiReq('GET', `/admin/stock-locations/${stockLocationId}?fields=*fulfillment_sets`)
  const fulfillmentSets = locData.stock_location.fulfillment_sets ?? []
  const fulfillmentSetId = fulfillmentSets.at(-1)?.id

  if (!fulfillmentSetId) {
    throw new Error(`No se pudo obtener ID del fulfillment set para ${sucursalNombre}`)
  }

  // 2. Crear service zone (zona = toda Argentina)
  const szData = await apiReq(
    'POST',
    `/admin/fulfillment-sets/${fulfillmentSetId}/service-zones`,
    {
      name: `${sucursalNombre} — Zona`,
      geo_zones: [{ type: 'country', country_code: 'ar' }],
    }
  )
  const serviceZones = szData.fulfillment_set?.service_zones ?? []
  const serviceZoneId = serviceZones.at(-1)?.id

  if (!serviceZoneId) {
    throw new Error(`No se pudo obtener ID del service zone para ${sucursalNombre}`)
  }

  // 3. Crear shipping option (retiro gratis)
  const soData = await apiReq('POST', '/admin/shipping-options', {
    name: `Retiro en ${sucursalNombre}`,
    service_zone_id: serviceZoneId,
    shipping_profile_id: await getDefaultShippingProfileId(),
    provider_id: 'manual_manual',
    price_type: 'flat',
    type: {
      label: 'Retiro en local',
      description: `Retiro en ${sucursalNombre}`,
      code: 'pickup',
    },
    prices: [
      { currency_code: 'ars', amount: 0 },
      { region_id: REGION_ID, amount: 0 },
    ],
  })

  return {
    fulfillmentSetId,
    serviceZoneId,
    shippingOptionId: soData.shipping_option?.id,
  }
}

let _shippingProfileId = null
async function getDefaultShippingProfileId() {
  if (_shippingProfileId) return _shippingProfileId
  const data = await apiReq('GET', '/admin/shipping-profiles?limit=1')
  _shippingProfileId = data.shipping_profiles?.[0]?.id
  if (!_shippingProfileId) throw new Error('No se encontró ningún shipping profile')
  return _shippingProfileId
}

// ─── Vincular stock location al sales channel ─────────────────────────────────

async function linkStockLocationToSalesChannel(stockLocationId) {
  await apiReq(
    'POST',
    `/admin/sales-channels/${SALES_CHANNEL_ID}/stock-locations`,
    { add: [stockLocationId] }
  )
}

// ─── Inventario: crear niveles en cada stock location ─────────────────────────

async function getInventoryItems() {
  const items = []
  let offset = 0
  const limit = 100
  while (true) {
    const data = await apiReq('GET', `/admin/inventory-items?limit=${limit}&offset=${offset}`)
    items.push(...(data.inventory_items ?? []))
    if (items.length >= (data.count ?? 0)) break
    offset += limit
    await sleep(100)
  }
  return items
}

async function createInventoryLevel(inventoryItemId, stockLocationId, quantity = 0) {
  try {
    await apiReq('POST', `/admin/inventory-items/${inventoryItemId}/location-levels`, {
      location_id: stockLocationId,
      stocked_quantity: quantity,
    })
  } catch (err) {
    // Si ya existe, ignorar
    if (err.message.includes('already exists') || err.message.includes('409')) return
    throw err
  }
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log('=== Setup Sucursales Tropea ===\n')

  await login()

  const createdLocations = []

  for (const sucursal of SUCURSALES) {
    console.log(`\n📍 Configurando ${sucursal.nombre}...`)

    // 1. Crear stock location
    const location = await createStockLocation(sucursal)
    console.log(`   ✓ Stock Location creada: ${location.id}`)
    await sleep(300)

    // 2. Crear fulfillment set + service zone + shipping option
    const { shippingOptionId } = await createPickupFulfillmentSet(location.id, sucursal.nombre)
    console.log(`   ✓ Shipping option "Retiro en ${sucursal.nombre}" creada: ${shippingOptionId}`)
    await sleep(300)

    // 3. Vincular al sales channel
    await linkStockLocationToSalesChannel(location.id)
    console.log(`   ✓ Vinculada al sales channel`)
    await sleep(200)

    createdLocations.push({ ...sucursal, locationId: location.id })
  }

  // 4. Crear niveles de inventario (quantity=0) para todos los productos
  console.log('\n📦 Creando niveles de inventario para todos los productos...')
  const inventoryItems = await getInventoryItems()
  console.log(`   Encontrados ${inventoryItems.length} inventory items`)

  let createdLevels = 0
  for (const item of inventoryItems) {
    for (const loc of createdLocations) {
      await createInventoryLevel(item.id, loc.locationId, 0)
      createdLevels++
    }
    await sleep(50)
  }
  console.log(`   ✓ ${createdLevels} niveles de inventario creados`)

  console.log('\n✅ ¡Listo! Sucursales configuradas:')
  for (const loc of createdLocations) {
    console.log(`   • ${loc.nombre} → ${loc.locationId}`)
  }
  console.log('\n⚠️  Acordate de:')
  console.log('   1. Ir al admin (localhost:9001/app) para asignar el stock real por sucursal')
  console.log('   2. Verificar que las shipping options de retiro estén habilitadas en la región Argentina')
}

main().catch(err => {
  console.error('\n❌ Error:', err.message)
  process.exit(1)
})

const http = require('http')

async function main() {
  // Login
  const loginRes = await fetch('http://localhost:9001/auth/user/emailpass', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@tropea.com', password: 'Admin1234!' })
  })
  const { token } = await loginRes.json()

  // Contar productos
  const prodRes = await fetch('http://localhost:9001/admin/products?limit=1', {
    headers: { Authorization: `Bearer ${token}` }
  })
  const data = await prodRes.json()

  console.log(`Total productos en Medusa: ${data.count}`)

  // Ver si hay errores guardados
  const fs = require('fs'), path = require('path')
  const errFile = path.join(__dirname, 'import-errors.json')
  if (fs.existsSync(errFile)) {
    const errors = JSON.parse(fs.readFileSync(errFile, 'utf8'))
    console.log(`Errores registrados: ${errors.length}`)
    errors.slice(0, 5).forEach(e => console.log(' -', e.handle, ':', e.error))
  } else {
    console.log('Sin errores registrados ✓')
  }
}

main().catch(console.error)

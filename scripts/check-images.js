async function main() {
  const loginRes = await fetch('http://localhost:9001/auth/user/emailpass', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@tropea.com', password: 'Admin1234!' })
  })
  const { token } = await loginRes.json()

  // Buscar cartera-euphoria
  const res = await fetch('http://localhost:9001/admin/products?handle=cartera-euphoria-n1ydp', {
    headers: { Authorization: `Bearer ${token}` }
  })
  const data = await res.json()
  const prod = data.products?.[0]
  if (!prod) { console.log('Producto no encontrado'); return }
  
  console.log(`Producto: ${prod.title}`)
  console.log(`Imágenes (${prod.images?.length || 0}):`)
  prod.images?.forEach((img, i) => console.log(`  [${i+1}] ${img.url}`))
}
main().catch(console.error)

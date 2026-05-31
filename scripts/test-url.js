const https = require('https')

async function testUrl(url) {
  const res = await fetch(url, { 
    redirect: 'follow',
    headers: { 'User-Agent': 'Mozilla/5.0' }
  })
  console.log(`${res.status} → ${res.url}`)
  return res.status
}

async function main() {
  const handle = 'cartera-euphoria-n1ydp'
  const base = 'https://sucursaltropea.mitiendanube.com'
  
  const urls = [
    `${base}/${handle}`,
    `${base}/productos/${handle}`,
    `${base}/product/${handle}`,
    `${base}/tienda/${handle}`,
  ]
  
  for (const url of urls) {
    try {
      await testUrl(url)
    } catch(e) {
      console.log(`ERROR: ${url} → ${e.message}`)
    }
  }
  
  // También ver la home para entender la estructura
  console.log('\n--- Home page (primeras URLs de productos) ---')
  const home = await fetch(base, { headers: { 'User-Agent': 'Mozilla/5.0' } })
  const html = await home.text()
  const matches = [...html.matchAll(/href="(https?:\/\/sucursaltropea[^"]*\/[a-z0-9-]+)"/g)]
  const unique = [...new Set(matches.map(m => m[1]))].slice(0, 10)
  unique.forEach(u => console.log(u))
}

main().catch(console.error)

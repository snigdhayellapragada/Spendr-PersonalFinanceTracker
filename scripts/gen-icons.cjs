// Generates PNG icons for Spendr PWA
const sharp = require('sharp')
const path = require('path')

// Orb with coin/money symbol design — indigo orb + gold coin overlay
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <defs>
    <radialGradient id="bg" cx="50%" cy="30%" r="80%">
      <stop offset="0%" stop-color="#13132b"/>
      <stop offset="100%" stop-color="#0a0a0f"/>
    </radialGradient>
    <radialGradient id="orb" cx="34%" cy="28%" r="70%">
      <stop offset="0%" stop-color="#a5b4fc"/>
      <stop offset="38%" stop-color="#818cf8"/>
      <stop offset="68%" stop-color="#6366f1"/>
      <stop offset="100%" stop-color="#1e1b4b"/>
    </radialGradient>
    <radialGradient id="glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="rgba(99,102,241,0.55)"/>
      <stop offset="100%" stop-color="rgba(99,102,241,0)"/>
    </radialGradient>
    <radialGradient id="gloss" cx="34%" cy="28%" r="50%">
      <stop offset="0%" stop-color="rgba(255,255,255,0.42)"/>
      <stop offset="100%" stop-color="rgba(255,255,255,0)"/>
    </radialGradient>
    <!-- Gold coin gradient -->
    <radialGradient id="coinBg" cx="40%" cy="35%" r="65%">
      <stop offset="0%" stop-color="#fde68a"/>
      <stop offset="45%" stop-color="#f59e0b"/>
      <stop offset="100%" stop-color="#b45309"/>
    </radialGradient>
    <radialGradient id="coinGloss" cx="35%" cy="30%" r="50%">
      <stop offset="0%" stop-color="rgba(255,255,255,0.55)"/>
      <stop offset="100%" stop-color="rgba(255,255,255,0)"/>
    </radialGradient>
    <filter id="shadow">
      <feDropShadow dx="0" dy="4" stdDeviation="8" flood-color="rgba(0,0,0,0.55)"/>
    </filter>
    <filter id="coinShadow">
      <feDropShadow dx="2" dy="4" stdDeviation="6" flood-color="rgba(0,0,0,0.5)"/>
    </filter>
  </defs>

  <!-- Background -->
  <rect width="512" height="512" fill="url(#bg)"/>

  <!-- Outer halo -->
  <circle cx="256" cy="256" r="196" fill="url(#glow)"/>

  <!-- Main orb sphere -->
  <circle cx="256" cy="256" r="160" fill="url(#orb)"/>

  <!-- Specular gloss on orb -->
  <ellipse cx="212" cy="210" rx="70" ry="52" fill="url(#gloss)"/>
  <circle cx="208" cy="196" r="22" fill="rgba(255,255,255,0.28)"/>

  <!-- Rim light bottom-right on orb -->
  <ellipse cx="308" cy="310" rx="44" ry="32" fill="rgba(167,139,250,0.32)"/>

  <!-- Gold coin circle (overlapping orb, lower-right) -->
  <circle cx="290" cy="290" r="110" fill="url(#coinBg)" filter="url(#coinShadow)"/>
  <!-- Coin edge ring -->
  <circle cx="290" cy="290" r="110" fill="none" stroke="rgba(180,83,9,0.6)" stroke-width="5"/>
  <!-- Coin inner ring -->
  <circle cx="290" cy="290" r="92" fill="none" stroke="rgba(253,230,138,0.4)" stroke-width="3"/>
  <!-- Coin gloss -->
  <ellipse cx="268" cy="260" rx="52" ry="38" fill="url(#coinGloss)"/>

  <!-- Dollar sign on coin -->
  <text
    x="290" y="313"
    text-anchor="middle"
    font-family="Arial Black, Arial, Helvetica, sans-serif"
    font-size="128"
    font-weight="900"
    fill="#7c2d12"
    opacity="0.85"
  >$</text>
  <!-- Dollar sign highlight -->
  <text
    x="288" y="310"
    text-anchor="middle"
    font-family="Arial Black, Arial, Helvetica, sans-serif"
    font-size="128"
    font-weight="900"
    fill="rgba(254,243,199,0.7)"
    opacity="0.7"
  >$</text>
</svg>`

async function generate() {
  const outDir = path.join(__dirname, '..', 'public', 'icons')
  const buf = Buffer.from(svg)

  await sharp(buf).resize(192, 192).png().toFile(path.join(outDir, 'icon-192x192.png'))
  console.log('✓ icon-192x192.png')

  await sharp(buf).resize(512, 512).png().toFile(path.join(outDir, 'icon-512x512.png'))
  console.log('✓ icon-512x512.png')

  await sharp(buf).resize(180, 180).png().toFile(path.join(outDir, 'apple-touch-icon.png'))
  console.log('✓ apple-touch-icon.png')

  console.log('All icons generated!')
}

generate().catch(err => { console.error(err); process.exit(1) })

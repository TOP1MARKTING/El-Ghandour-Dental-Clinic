/**
 * One-off: generate PWA icons from public/favicon.svg
 * Run: node scripts/generate-pwa-icons.mjs  (requires sharp available, e.g. npm i --no-save sharp)
 */
import { mkdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const srcSvg = path.join(root, 'public', 'favicon.svg')
const iconsDir = path.join(root, 'public', 'icons')
const THEME = '#2563eb'

await mkdir(iconsDir, { recursive: true })
const svg = await readFile(srcSvg)

async function resizeSquare(size, outPath) {
  await sharp(svg, { density: 384 })
    .resize(size, size, { fit: 'contain', background: THEME })
    .flatten({ background: THEME })
    .png()
    .toFile(outPath)
  console.log('wrote', path.relative(root, outPath))
}

/** Maskable: ~20% safe padding → icon content ≈ 60% of canvas on solid theme bg */
async function maskable(size, outPath) {
  const inner = Math.round(size * 0.6)
  const icon = await sharp(svg, { density: 384 })
    .resize(inner, inner, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer()

  await sharp({
    create: {
      width: size,
      height: size,
      channels: 3,
      background: THEME,
    },
  })
    .composite([{ input: icon, gravity: 'centre' }])
    .png()
    .toFile(outPath)
  console.log('wrote', path.relative(root, outPath))
}

await resizeSquare(192, path.join(iconsDir, 'icon-192.png'))
await resizeSquare(512, path.join(iconsDir, 'icon-512.png'))
await maskable(512, path.join(iconsDir, 'icon-maskable-512.png'))
await resizeSquare(180, path.join(root, 'public', 'apple-touch-icon.png'))
console.log('done')

import sharp from 'sharp'
import { writeFileSync } from 'node:fs'

const SRC =
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/v41.png-KjyGUjPFB274QR31PoDUIscHNaDnQB.jpeg'

// Pixels darker than this (all channels) are treated as background -> transparent
const THRESHOLD = 45

const res = await fetch(SRC)
const inputBuf = Buffer.from(await res.arrayBuffer())

const { data, info } = await sharp(inputBuf)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true })

const { width, height, channels } = info
const px = Buffer.from(data)

for (let i = 0; i < px.length; i += channels) {
  const r = px[i]
  const g = px[i + 1]
  const b = px[i + 2]
  if (r <= THRESHOLD && g <= THRESHOLD && b <= THRESHOLD) {
    px[i + 3] = 0 // fully transparent
  }
}

const outPng = await sharp(px, { raw: { width, height, channels } })
  .png()
  .toBuffer()

writeFileSync(new URL('../public/wall-avatar.png', import.meta.url), outPng)
writeFileSync(new URL('../app/icon.png', import.meta.url), outPng)

console.log(`Done: ${width}x${height}, wrote wall-avatar.png and app/icon.png`)
